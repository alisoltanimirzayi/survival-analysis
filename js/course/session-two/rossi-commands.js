// Generated from workshops/rossi.* by npm run build.
export default {
  "02": {
    "Stata": [
      "count",
      "tabulate fin arrest, missing",
      "summarize week if arrest == 0",
      "assert week == 52 if arrest == 0",
      "generate free52 = 1-arrest",
      "tabstat free52, by(fin) format(%9.6f)"
    ],
    "Python": [
      "print(pd.crosstab(df.fin, df.arrest))",
      "print(df.loc[df.arrest == 0, 'week'].unique())",
      "assert df.loc[df.arrest == 0,'week'].eq(52).all()",
      "print(1 - df.groupby('fin').arrest.mean())"
    ],
    "R": [
      "print(with(d, table(fin, arrest)))",
      "print(unique(d$week[d$arrest == 0]))",
      "stopifnot(all(d$week[d$arrest == 0] == 52))",
      "print(1 - with(d, tapply(arrest, fin, mean)))"
    ]
  },
  "03": {
    "Stata": [
      "stcox fin, efron",
      "stcox fin age race wexp mar paro prio, efron",
      "estimates store primary",
      "lincom fin, eform"
    ],
    "Python": [
      "simple = CoxPHFitter().fit(",
      "    df[['week','arrest','fin']], 'week','arrest')",
      "fit = CoxPHFitter().fit(df,'week','arrest')",
      "print(simple.hazard_ratios_['fin'])",
      "print(fit.summary.to_string())"
    ],
    "R": [
      "simple <- coxph(Surv(week,arrest) ~ fin,",
      "  data=d, ties='efron')",
      "form <- Surv(week,arrest) ~ fin + age + race +",
      "  wexp + mar + paro + prio",
      "fit <- coxph(form, data=d, ties='efron', x=TRUE)",
      "print(exp(coef(simple)))",
      "print(exp(cbind(HR=coef(fit),confint(fit))))"
    ]
  },
  "04": {
    "Stata": [
      "estat phtest, detail",
      "estat phtest, plot(age)",
      "estat phtest, plot(wexp)"
    ],
    "Python": [
      "from lifelines.statistics import (",
      "    proportional_hazard_test as ph_test)",
      "z = ph_test(fit, df, time_transform='identity')",
      "print(z.summary.loc[['age','wexp','fin']])",
      "res = fit.compute_residuals(",
      "    df, 'scaled_schoenfeld')"
    ],
    "R": [
      "z <- cox.zph(fit, transform='identity')",
      "print(z)",
      "if (interactive()) {",
      "  plot(z, var='age')",
      "  plot(z, var='wexp')",
      "}"
    ]
  },
  "05": {
    "Stata": [
      "stcox fin age race mar paro prio, ///",
      "    strata(wexp) efron",
      "estat phtest, detail"
    ],
    "Python": [
      "alt = CoxPHFitter().fit(",
      "    df,'week','arrest',strata=['wexp'])",
      "print(alt.hazard_ratios_['fin'])",
      "check = ph_test(alt, df, time_transform='identity')",
      "print(check.summary.loc['age'])"
    ],
    "R": [
      "f2 <- update(form,. ~ . - wexp + strata(wexp))",
      "alt <- coxph(f2,data=d,ties='efron',x=TRUE)",
      "print(exp(coef(alt)['fin']))",
      "print(cox.zph(alt,transform='identity'))"
    ]
  },
  "06": {
    "Stata": [
      "estimates restore primary",
      "stcurve, survival ///",
      " at1(fin=0 age=25 race=1 wexp=1 ///",
      "     mar=0 paro=1 prio=3) ///",
      " at2(fin=1 age=25 race=1 wexp=1 ///",
      "     mar=0 paro=1 prio=3)"
    ],
    "Python": [
      "profiles = pd.DataFrame(dict(",
      "    fin=[0,1], age=25, race=1, wexp=1,",
      "    mar=0, paro=1, prio=3))",
      "pred = fit.predict_survival_function(profiles)"
    ],
    "R": [
      "profile <- data.frame(fin=0:1, age=25, race=1,",
      "    wexp=1, mar=0, paro=1, prio=3)",
      "pred <- survfit(fit,newdata=profile,ctype=1)"
    ]
  },
  "06B": {
    "Stata": [
      "estimates restore primary",
      "tempvar xb risk",
      "predict double `xb', xb",
      "generate double `risk'=exp(`xb')",
      "scalar H52=0",
      "quietly levelsof week if arrest==1, local(times)",
      "foreach t of local times {",
      "    quietly count if week==`t' & arrest==1",
      "    local events=r(N)",
      "    quietly summarize `risk' if week>=`t', meanonly",
      "    scalar H52=H52+`events'/r(sum)",
      "}",
      "forvalues f=0/1 {",
      "    scalar lp52=_b[fin]*`f'+25*_b[age]+_b[race] ///",
      "        +_b[wexp]+_b[paro]+3*_b[prio]",
      "    display \"S(52) fin=\" `f' \": \" exp(-H52*exp(lp52))",
      "}"
    ],
    "Python": [
      "print('Cox S52, fin 0 / 1:', *pred.loc[52])"
    ],
    "R": [
      "cat(\"Cox S52, fin 0 / 1:\", summary(pred,times=52)$surv, \"\\n\")"
    ]
  },
  "07": {
    "Stata": [
      "streg fin age race wexp mar paro prio, ///",
      "    distribution(weibull) time",
      "estimates store aftW",
      "display \"Weibull shape: \" exp(_b[/ln_p])",
      "display \"Coefficient: \" _b[fin]",
      "display \"Time ratio: \" exp(_b[fin])"
    ],
    "Python": [
      "from lifelines import WeibullAFTFitter",
      "w = WeibullAFTFitter().fit(df,'week','arrest')",
      "k = np.exp(w.params_['rho_', 'Intercept'])",
      "g = w.params_['lambda_', 'fin']",
      "print('Shape, coefficient, TR:', k,g,np.exp(g))"
    ],
    "R": [
      "w <- survreg(form, data=d, dist='weibull')",
      "k <- 1 / w$scale",
      "g <- coef(w)['fin']",
      "print(c(shape=k, coef=g, TR=exp(g)))"
    ]
  },
  "07B": {
    "Stata": [
      "estimates restore aftW",
      "scalar shape8=exp(_b[/ln_p])",
      "foreach s in .90 .50 {",
      "    forvalues f=0/1 {",
      "        scalar lp8=_b[_cons]+_b[fin]*`f'+25*_b[age] ///",
      "            +_b[race]+_b[wexp]+_b[paro]+3*_b[prio]",
      "        display \"S=\" `s' \" fin=\" `f' \" weeks: \" ///",
      "            exp(lp8)*(-ln(`s'))^(1/shape8)",
      "    }",
      "}"
    ],
    "Python": [
      "for s in (0.9, 0.5):",
      "    weeks = w.predict_percentile(profiles, p=s)",
      "    print('S=', s, 'weeks:', *weeks)"
    ],
    "R": [
      "for (s in c(.9, .5)) {",
      "  weeks <- predict(w, newdata=profile,",
      "                   type=\"quantile\", p=1-s)",
      "  print(c(survival=s, weeks=weeks))",
      "}"
    ]
  },
  "08": {
    "Stata": [
      "tempvar le8",
      "generate double `le8'=arrest*ln(week)",
      "quietly summarize `le8', meanonly",
      "scalar j8=r(sum)",
      "foreach f in weibull lognormal loglogistic {",
      "    local opt=cond(\"`f'\"==\"weibull\",\"time\",\"\")",
      "    streg fin age race wexp mar paro prio, ///",
      "        distribution(`f') `opt' tratio",
      "    scalar d8 = -2*(e(ll)-j8)",
      "    display \"`f' \" d8 \" \" d8+18 \" \" d8+9*ln(e(N))",
      "}"
    ],
    "Python": [
      "from lifelines import (",
      "    LogNormalAFTFitter, LogLogisticAFTFitter)",
      "models = [w, LogNormalAFTFitter(),",
      "          LogLogisticAFTFitter()]",
      "for m in models:",
      "    m.fit(df,'week','arrest')",
      "    dev = -2*m.log_likelihood_",
      "    print(type(m).__name__, dev, m.AIC_,",
      "          dev + 9*np.log(len(df)))"
    ],
    "R": [
      "models <- list(Weibull=w,",
      "  LogNormal=survreg(form,data=d,dist='lognormal'),",
      "  LogLogistic=survreg(form,data=d,",
      "                     dist='loglogistic'))",
      "print(sapply(models, function(m)",
      "  c(dev=-2*as.numeric(logLik(m)),",
      "    AIC=AIC(m), BIC=BIC(m))))"
    ]
  },
  "09": {
    "Stata": [
      "foreach family in weibull lognormal loglogistic {",
      "    local opt=cond(\"`family'\"==\"weibull\",\"time\",\"\")",
      "    quietly streg fin age race wexp mar paro prio, ///",
      "        distribution(`family') `opt'",
      "    foreach t in 52 104 {",
      "        forvalues f=0/1 {",
      "            scalar lp8=_b[_cons]+_b[fin]*`f'+25*_b[age] ///",
      "                +_b[race]+_b[wexp]+_b[paro]+3*_b[prio]",
      "            scalar z8=ln(`t')-lp8",
      "            if \"`family'\"==\"weibull\" scalar S8=exp(-exp(z8*exp(_b[/ln_p])))",
      "            if \"`family'\"==\"lognormal\" scalar S8=normal(-z8/exp(_b[/lnsigma]))",
      "            if \"`family'\"==\"loglogistic\" scalar S8=invlogit(-z8/exp(_b[/lngamma]))",
      "            display \"`family' S(\" `t' \") fin=\" `f' \": \" S8",
      "        }",
      "    }",
      "}",
      "estimates restore primary"
    ],
    "Python": [
      "for m in models:",
      "    print(type(m).__name__, 'fin 0 / 1')",
      "    print(m.predict_survival_function(",
      "        profiles, times=[52,104]).to_string())"
    ],
    "R": [
      "for (name in names(models)) {",
      "  m <- models[[name]]",
      "  lp <- predict(m, newdata=profile, type=\"lp\")",
      "  for (week in c(52,104)) {",
      "    zt <- (log(week)-lp)/m$scale",
      "    s <- switch(name,",
      "      Weibull=exp(-exp(zt)),",
      "      LogNormal=pnorm(zt,lower.tail=FALSE),",
      "      LogLogistic=plogis(zt,lower.tail=FALSE))",
      "    cat(name, week, \"fin 0 / 1:\", s, \"\\n\")",
      "  }",
      "}"
    ]
  }
};
