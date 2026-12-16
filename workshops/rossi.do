** Run from the course root, with data/rossi.csv available.
** To run a line or all the lines at once, select them
** And then click Ctrl + D


* ========================= *
*							*
*		  Session 1			*
*							*
* =========================	*

* ------------------------------------- *
*	Import CSV File
* ------------------------------------- *


// Declare Version
version 17.0
clear all

// Import CSV File
import delimited "data/rossi.csv", clear


// Check Data Attributes
count
misstable summarize, all
describe
codebook
summarize

// Sample Characteristic
tab fin arrest // The result is represented in slide 69
summ week if arrest == 0


* ------------------------------------- *
*	Declare Survival-Time Data
* ------------------------------------- *

// "week" is Time variable | "failure" is the Event variable 
stset week, failure(arrest == 1)


// Describe the Survival-Time data
stdescribe
sts list


* ------------------------------------- *
*	Non-parametric Survival Analysis
* ------------------------------------- *

// Visualize Kaplan-Meier | Nelson-Aalen estimate
sts graph
sts graph, cumhaz


//  Kaplan-Meier | By Groups
sts graph, by(fin) risktable
sts list, by(fin) at(26 52)

// Nelson-Aalen | By Groups
sts graph, by(fin) cumhaz
sts list, by(fin) at(26 52) cumhaz


// Logrank Test
sts test fin, logrank
display %9.6f chi2tail(1, r(chi2))





* ========================= *
*							*
*		  Session 2			*
*							*
* =========================	*

* Workshop II. Continue with the same participants and time origin.

* ------------------------------------- *
*	Check Data Attributes
* ------------------------------------- *

foreach v in arrest fin race wexp mar paro {
    assert inlist(`v',0,1)
}

assert !missing(age, prio)

* ------------------------------------- *
*	Cox Model - estimates
* ------------------------------------- *

local terms fin age race wexp mar paro prio
stcox fin, efron
stcox `terms', efron
estimates store primary
estat phtest, detail
estat phtest, plot(age)
estat phtest, plot(wexp)

stcurve, survival at1(fin=0 age=25 race=1 wexp=1 mar=0 paro=1 prio=3) at2(fin=1 age=25 race=1 wexp=1 mar=0 paro=1 prio=3)

* Compute Breslow baseline increments with the fitted Efron coefficients.

predict double xb, xb
gen double score=exp(xb)
scalar H52=0
levelsof week if arrest==1, local(times)
foreach t of local times {
    quietly count if week==`t' & arrest==1
    local events=r(N)
    quietly summarize score if week>=`t', meanonly
    scalar H52=H52+`events'/r(sum)
}
forvalues f=0/1 {
    display "S(52) fin=" `f' ": " exp(-H52*exp(_b[fin]*`f'+25*_b[age]+_b[race]+_b[wexp]+_b[paro]+3*_b[prio]))
}
stcox fin age race mar paro prio, strata(wexp) efron
estat phtest, detail
gen double log_event_time=arrest*ln(week)
quietly summarize log_event_time, meanonly
scalar jacobian=r(sum)
foreach family in weibull lognormal loglogistic {
    streg `terms', distribution(`family') time
    display "TR for assistance: " exp(_b[fin])
    scalar ll_time=e(ll)-jacobian
    scalar p=e(rank)
    display "Full time-scale AIC: " -2*ll_time+2*p " BIC: " -2*ll_time+p*ln(e(N))
    stcurve, survival range(0 104) at1(fin=0 age=25 race=1 wexp=1 mar=0 paro=1 prio=3) at2(fin=1 age=25 race=1 wexp=1 mar=0 paro=1 prio=3) xline(52)
    preserve
    replace age=25
    replace race=1
    replace wexp=1
    replace mar=0
    replace paro=1
    replace prio=3
    predict double predicted_median, median time
    tabstat predicted_median, by(fin)
    if "`family'" == "weibull" {
        scalar k_shape=exp(_b[/ln_p])
        display "Weibull shape: " k_shape
        generate double t90=predicted_median*(-ln(.9)/ln(2))^(1/k_shape)
        tabstat t90, by(fin)
    }
    * Match the no-aid column on the observed and extrapolated curves.
    quietly summarize predicted_median if fin==0, meanonly
    scalar med0 = r(mean)
    foreach h in 52 104 {
        scalar ratio_t = `h'/med0
        if "`family'"=="weibull" scalar prob=exp(-ln(2)*ratio_t^k_shape)
        if "`family'"=="lognormal" scalar prob=normal(-ln(ratio_t)/exp(_b[/lnsigma]))
        if "`family'"=="loglogistic" scalar prob=1/(1+ratio_t^(1/exp(_b[/lngamma])))
        display "S(`h') without aid: " prob
    }
    restore
}
estimates restore primary
