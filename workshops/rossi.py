"""From the CSV folder: python rossi.py --session-two
Both workshops: python rossi.py. In the course only: --export rebuilds slide data.
Requires pandas, numpy and lifelines. Optional plots require matplotlib.
"""
import argparse
import json
from pathlib import Path
import numpy as np
import pandas as pd
from lifelines import (CoxPHFitter, KaplanMeierFitter, NelsonAalenFitter,
                      WeibullAFTFitter, LogNormalAFTFitter, LogLogisticAFTFitter)
from lifelines.statistics import logrank_test, proportional_hazard_test

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / "data"
IN_PROJECT = HERE.name == "workshops" and (HERE.parent / "js/main.js").is_file()
TERMS = ["fin","age","race","wexp","mar","paro","prio"]
PROFILES = pd.DataFrame([dict(fin=f,age=25,race=1,wexp=1,mar=0,paro=1,prio=3) for f in (0,1)])

def curves(frame):
    km = KaplanMeierFitter().fit(frame.week, frame.arrest)
    na = NelsonAalenFitter(nelson_aalen_smoothing=False).fit(frame.week, frame.arrest)
    out = []
    for t, s in km.survival_function_.iloc[:,0].items():
        lo, hi = km.confidence_interval_.loc[t]
        out.append([int(t), float(s), float(na.cumulative_hazard_.loc[t].iloc[0]), float(lo), float(hi)])
    return out

def analyse(df):
    assert len(df)==432 and df.arrest.sum()==114 and df.notna().all().all()
    groups = [df[df.fin==f] for f in (0,1)]
    test = logrank_test(groups[0].week,groups[1].week,groups[0].arrest,groups[1].arrest)
    cox = CoxPHFitter().fit(df,"week","arrest")
    ph = proportional_hazard_test(cox, df, time_transform="identity").summary
    residuals = cox.compute_residuals(df,kind="scaled_schoenfeld")
    week = df.loc[residuals.index,"week"].to_numpy()
    models = {}
    for model in [WeibullAFTFitter(), LogNormalAFTFitter(), LogLogisticAFTFitter()]:
        model.fit(df,"week","arrest")
        p = len(model.params_)
        main = model.params_.loc[{"WeibullAFTFitter":"lambda_","LogNormalAFTFitter":"mu_","LogLogisticAFTFitter":"alpha_"}[model.__class__.__name__]]
        models[model.__class__.__name__.replace("AFTFitter","")] = {
            "aic":model.AIC_, "bic":-2*model.log_likelihood_+p*np.log(len(df)),
            "ll":model.log_likelihood_, "parameters":p, "trFin":np.exp(main.loc["fin"]),
            "median":model.predict_median(PROFILES).tolist(),
            "s52":model.predict_survival_function(PROFILES,times=[52]).iloc[0].tolist()
        }
    pred = cox.predict_survival_function(PROFILES)
    return dict(n=len(df),events=int(df.arrest.sum()),groups=[
        dict(n=len(g),events=int(g.arrest.sum()),curve=curves(g),
             atRisk=[int((g.week>=t).sum()) for t in (0,13,26,39,52)]) for g in groups],
        pooled=curves(df),logrank=dict(stat=test.test_statistic,p=test.p_value),
        cox=dict(loglik=cox.log_likelihood_,concordance=cox.concordance_index_,
                 prediction=[[0,1,1]]+[[int(t),*row.tolist()] for t,row in pred.iterrows()],
                 ph={k:float(v) for k,v in ph.p.items()},
                 ageResiduals=np.column_stack([week,residuals.age.to_numpy()]).tolist()),
        aft=models)

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--export",action="store_true")
    parser.add_argument("--plots",action="store_true",help="Draw both workshops in a four-panel figure")
    parser.add_argument("--plot-file",type=Path,help="Save the workshop figure at this path")
    parser.add_argument("--session-two",action="store_true",help="Run just the second workshop")
    options=parser.parse_args()
    # Step 01 Keep the student's input independent of the developer export destination.
    if options.export and not IN_PROJECT:
        parser.error("--export requires the course repository")
    paths = [Path.cwd() / "rossi.csv"]
    if IN_PROJECT:
        paths.append(OUTPUT / "rossi.csv")
    if options.export:
        paths = [OUTPUT / "rossi.csv"]
    source = next((p for p in paths if p.is_file()), None)
    if source is None:
        parser.error("Missing rossi.csv. Put it beside the code. Checked: " + " ; ".join(map(str, paths)))
    print("Reading", source)
    df = pd.read_csv(source)
    if list(df.columns) != ["week","arrest", *TERMS] or len(df)!=432 or df.arrest.sum()!=114 or df.isna().any().any():
        parser.error("Expected the complete nine-column Rossi CSV (432 rows, 114 events)")
    print("Rows / missing values by variable", len(df), df.isna().sum().to_dict())
    print("Week range", (df.week.min(), df.week.max()))
    assert df.week.between(1,52).all() and df[["arrest","fin"]].isin([0,1]).all().all()
    binary = ["fin","race","wexp","mar","paro","arrest"]
    assert df[binary].isin([0,1]).all().all()
    assert df.age.gt(0).all() and df.prio.ge(0).all()
    print("Observed age and previous convictions ranges",df[["age","prio"]].agg(["min","max"]))
    if not options.session_two or options.plots or options.plot_file:
        pooled=KaplanMeierFitter(label="All participants").fit(df.week,df.arrest)
        print("Pooled survival at weeks 26 and 52", pooled.predict([26,52]).to_dict())
        print("Pooled median", pooled.median_survival_time_)
        for f,g in df.groupby("fin"):
            fit=KaplanMeierFitter().fit(g.week,g.arrest)
            print("Group / survival at weeks 26 and 52", f, fit.predict([26,52]).to_dict())
            print("At risk before 0,13,26,39,52", [sum(g.week>=w) for w in [0,13,26,39,52]])
        results=analyse(df)
        print("Log-rank",results["logrank"])
    elif options.export:
        results=analyse(df)

    # Workshop II
    # [02] Counts and raw week-52 survival
    print(pd.crosstab(df.fin, df.arrest))
    print(df.loc[df.arrest == 0, 'week'].unique())
    assert df.loc[df.arrest == 0,'week'].eq(52).all()
    print(1 - df.groupby('fin').arrest.mean())
    # [end]

    # [03] Cox models: simple and adjusted
    simple = CoxPHFitter().fit(
        df[['week','arrest','fin']], 'week','arrest')
    fit = CoxPHFitter().fit(df,'week','arrest')
    print(simple.hazard_ratios_['fin'])
    print(fit.summary.to_string())
    # [end]

    # [04] PH checks: untransformed event weeks
    from lifelines.statistics import (
        proportional_hazard_test as ph_test)
    z = ph_test(fit, df, time_transform='identity')
    print(z.summary.loc[['age','wexp','fin']])
    res = fit.compute_residuals(
        df, 'scaled_schoenfeld')
    # [end]

    # [05] Separate baselines by work experience
    alt = CoxPHFitter().fit(
        df,'week','arrest',strata=['wexp'])
    print(alt.hazard_ratios_['fin'])
    check = ph_test(alt, df, time_transform='identity')
    print(check.summary.loc['age'])
    # [end]

    # [06] Primary Cox predictions: fin=0, then fin=1
    profiles = pd.DataFrame(dict(
        fin=[0,1], age=25, race=1, wexp=1,
        mar=0, paro=1, prio=3))
    pred = fit.predict_survival_function(profiles)
    # [end]

    # [06B] Week 52: Breslow increments with Efron coefficients
    print('Cox S52, fin 0 / 1:', *pred.loc[52])
    # [end]

    # [07] Weibull AFT: shape, coefficient and time ratio
    from lifelines import WeibullAFTFitter
    w = WeibullAFTFitter().fit(df,'week','arrest')
    k = np.exp(w.params_['rho_', 'Intercept'])
    g = w.params_['lambda_', 'fin']
    print('Shape, coefficient, TR:', k,g,np.exp(g))
    # [end]

    # [07B] Weeks at survival 90% and 50%, fin=0 then fin=1
    for s in (0.9, 0.5):
        weeks = w.predict_percentile(profiles, p=s)
        print('S=', s, 'weeks:', *weeks)
    # [end]

    # [08] Compare full likelihoods on the time scale: -2 log L, AIC, BIC
    from lifelines import (
        LogNormalAFTFitter, LogLogisticAFTFitter)
    models = [w, LogNormalAFTFitter(),
              LogLogisticAFTFitter()]
    for m in models:
        m.fit(df,'week','arrest')
        dev = -2*m.log_likelihood_
        print(type(m).__name__, dev, m.AIC_,
              dev + 9*np.log(len(df)))
    # [end]

    # [09] Model survival at weeks 52 and 104 (extrapolated), fin=0 then fin=1
    for m in models:
        print(type(m).__name__, 'fin 0 / 1')
        print(m.predict_survival_function(
            profiles, times=[52,104]).to_string())
    # [end]
    if options.export:
        sensitivity = {"finHR":float(alt.hazard_ratios_["fin"]),
                       "ageP":float(check.summary.loc["age","p"])}
        residual = fit.compute_residuals(df,kind="scaled_schoenfeld")
        sensitivity["workResiduals"] = np.column_stack(
            [df.loc[residual.index,"week"], residual.wexp]).tolist()
        weeks = [0,13,26,39,52,65,78,91,104,117,130,143,156]
        sensitivity["profileCurves"] = {}
        for family in [WeibullAFTFitter,LogNormalAFTFitter,LogLogisticAFTFitter]:
            fitted = family().fit(df,"week","arrest")
            survival = fitted.predict_survival_function(PROFILES,times=weeks[1:])
            name = family.__name__.replace("AFTFitter","")
            sensitivity["profileCurves"][name] = [[0,1,1]] + [
                [int(t), *row.tolist()] for t,row in survival.iterrows()]
        (OUTPUT/"rossi-stratified.json").write_text(json.dumps(sensitivity,indent=2)+"\n")
        (OUTPUT/"rossi-analysis.json").write_text(json.dumps(results,indent=2,allow_nan=False)+"\n")
    if options.plots or options.plot_file:
        import matplotlib.pyplot as plt
        fig, axes=plt.subplots(2,2,figsize=(11,8),constrained_layout=True)
        pooled.plot_survival_function(ax=axes[0,0],ci_show=False,linestyle=":")
        for f,g in df.groupby("fin"):
            label=f"fin={f}"
            KaplanMeierFitter(label=label).fit(g.week,g.arrest).plot_survival_function(ax=axes[0,0])
            NelsonAalenFitter(label=label,nelson_aalen_smoothing=False).fit(
                g.week,g.arrest).plot_cumulative_hazard(ax=axes[0,1],ci_show=False)
        pred=np.asarray(results["cox"]["prediction"])
        for f in (0,1):
            axes[1,0].step(pred[:,0],pred[:,1+f],where="post",label=f"fin={f}")
        axes[1,0].legend()
        residuals=pd.DataFrame(results["cox"]["ageResiduals"],columns=["week","residual"])
        axes[1,1].scatter(residuals.week,residuals.residual,s=10,color="0.6")
        bins=pd.cut(residuals.week,bins=[0,13,26,39,52])
        means=residuals.groupby(bins,observed=True).mean()
        axes[1,1].plot(means.week,means.residual,marker="o")
        for ax,label in zip(axes.flat,["Observed survival","Cumulative hazard",
                                      "Conditional survival","Scaled Schoenfeld residual for age"]):
            ax.set(xlabel="Weeks since release",ylabel=label)
        if options.plot_file:
            fig.savefig(options.plot_file)
        else:
            plt.show()

