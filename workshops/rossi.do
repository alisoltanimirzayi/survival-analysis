* Both workshops. Run from the course root.
version 17.0
clear all
set more off
import delimited "data/rossi.csv", clear
assert _N == 432
assert inlist(arrest,0,1) & inrange(week,1,52)
misstable summarize, all
foreach v of varlist _all {
    assert !missing(`v')
}
assert inlist(fin,0,1)
summarize week
assert week==52 if arrest==0
stset week, failure(arrest == 1)

* Workshop I. The event is the first re-arrest after release.
tabulate fin arrest, missing
sts list, at(26 52)
sts graph, name(pooled, replace)
sts list, by(fin) at(13 26 39 52)
sts graph, by(fin) risktable name(km, replace)
sts graph, cumhaz by(fin) name(na, replace)
sts list, cumhaz by(fin) at(52)
sts generate double_na=na, by(fin)
assert abs(double_na-.3625)<.0001 if fin==0 & week==52
assert abs(double_na-.2499)<.0001 if fin==1 & week==52
sts test fin, logrank
display "LOGRANK_P " chi2tail(1,r(chi2))

* Workshop II. Use all seven covariates and Efron ties.
local predictors fin age race wexp mar paro prio
stcox `predictors', efron
estimates store cox
display "COX_FIN_HR " exp(_b[fin])
estat phtest, detail
estat concordance
local fixed age=25 race=1 wexp=1 mar=0 paro=1 prio=3
stcurve, survival at1(fin=0 `fixed') at2(fin=1 `fixed') name(adjusted, replace)

* Compare full likelihoods within the same sample.
generate double event_log_week=log(_t) if _d
quietly summarize event_log_week, meanonly
scalar ll_shift=r(sum)
foreach family in weibull lognormal loglogistic {
    streg `predictors', distribution(`family') time
    estimates store `family'
    display "TIME_RATIO_FIN " exp(_b[fin])
    estat ic
    * Stata's reported log likelihood adds sum(log(event times)).
    scalar ll_time=e(ll)-ll_shift
    matrix model_b=e(b)
    scalar parameters=colsof(model_b)
    display "AIC_TIME " -2*ll_time+2*parameters
    display "BIC_TIME " -2*ll_time+ln(e(N))*parameters
    stcurve, survival at1(fin=0 `fixed') at2(fin=1 `fixed') name(pred_`family', replace)
}
estimates stats weibull lognormal loglogistic

