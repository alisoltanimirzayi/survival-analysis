"""Both Rossi workshops. Run normally for results, or with --export to rebuild slide data."""
import argparse
import json
from pathlib import Path
import numpy as np
import pandas as pd
from lifelines import (CoxPHFitter, KaplanMeierFitter, NelsonAalenFitter,
                      WeibullAFTFitter, LogNormalAFTFitter, LogLogisticAFTFitter)
from lifelines.statistics import logrank_test, proportional_hazard_test

ROOT = Path(__file__).resolve().parents[1]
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
    options=parser.parse_args()
    df=pd.read_csv(ROOT/"data/rossi.csv")
    print("Rows / missing values by variable", len(df), df.isna().sum().to_dict())
    print("Week range", (df.week.min(), df.week.max()))
    assert df.week.between(1,52).all() and df[["arrest","fin"]].isin([0,1]).all().all()
    binary = ["fin","race","wexp","mar","paro","arrest"]
    assert df[binary].isin([0,1]).all().all()
    assert df.age.gt(0).all() and df.prio.ge(0).all()
    print("Observed age and previous convictions ranges",df[["age","prio"]].agg(["min","max"]))
    print(pd.crosstab(df.fin,df.arrest))
    assert set(df.loc[df.arrest==0,"week"])=={52}
    pooled=KaplanMeierFitter(label="All participants").fit(df.week,df.arrest)
    print("Pooled survival at weeks 26 and 52", pooled.predict([26,52]).to_dict())
    print("Pooled median", pooled.median_survival_time_)
    for f,g in df.groupby("fin"):
        fit=KaplanMeierFitter().fit(g.week,g.arrest)
        print("Group / survival at weeks 26 and 52", f, fit.predict([26,52]).to_dict())
        print("At risk before 0,13,26,39,52", [sum(g.week>=w) for w in [0,13,26,39,52]])
    results=analyse(df)
    for i,g in enumerate(results["groups"]):
        print(f"fin={i}: n={g['n']}, events={g['events']}, WEEK / KM / N-A / 95% CI",g["curve"][-1])
    print("Log-rank",results["logrank"])
    simple = CoxPHFitter().fit(df[["week","arrest","fin"]],"week","arrest")
    print("Assistance alone, HR", simple.hazard_ratios_["fin"])
    primary = CoxPHFitter().fit(df,"week","arrest")
    print(primary.summary[["coef","se(coef)","exp(coef)","exp(coef) lower 95%","exp(coef) upper 95%"]])
    print("Primary model, identity-time PH tests",results["cox"]["ph"])
    strata_fit = CoxPHFitter().fit(df,"week","arrest",strata=["wexp"])
    print("Sensitivity model: separate baselines by wexp", strata_fit.summary)
    strata_ph = proportional_hazard_test(strata_fit,df,time_transform="identity")
    print("Stratified model, PH tests", strata_ph.summary)
    if options.export:
        sensitivity = {"finHR":float(strata_fit.hazard_ratios_["fin"]),
                       "ageP":float(strata_ph.summary.loc["age","p"])}
        residual = primary.compute_residuals(df,kind="scaled_schoenfeld")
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
        (ROOT/"data/rossi-stratified.json").write_text(json.dumps(sensitivity,indent=2)+"\n")
    print("Primary model, week / adjusted survival for two profiles",results["cox"]["prediction"][-1])
    weibull = WeibullAFTFitter().fit(df, "week", "arrest")
    shape = np.exp(weibull.params_["rho_", "Intercept"])
    gamma = weibull.params_["lambda_", "fin"]
    print("Weibull shape, assistance coefficient, time ratio", shape, gamma, np.exp(gamma))
    for level in (0.9, 0.5):
        times = weibull.predict_percentile(PROFILES, p=level)
        print("Survival level / weeks without and with aid / ratio", level, *times, times.iloc[1]/times.iloc[0])
    print(pd.DataFrame(results["aft"]).T[["trFin","ll","aic","bic","s52","median"]].to_string())
    for fitted in [weibull, LogNormalAFTFitter().fit(df,"week","arrest"),
                   LogLogisticAFTFitter().fit(df,"week","arrest")]:
        print(type(fitted).__name__, "without aid, S(52) and extrapolated S(104)",
              fitted.predict_survival_function(PROFILES, times=[52,104]).iloc[:,0].tolist())
    if options.export:
        (ROOT/"data/rossi-analysis.json").write_text(json.dumps(results,indent=2,allow_nan=False)+"\n")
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

