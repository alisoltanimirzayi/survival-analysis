** Put .csv file and the .do file in the same directory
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
import delimited "E:\01_ Projects\19_ Survival Analysis Workshop\Presentation\survival-analysis-course\data\rossi.csv", clear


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

* ------------------------------------- *
*	Check Data Attributes
* ------------------------------------- *

foreach v in arrest fin race wexp mar paro {
    assert inlist(`v',0,1)
}

assert !missing(age, prio)

count
tabulate fin arrest, missing
summarize week if arrest == 0
assert week == 52 if arrest == 0
generate free52 = 1-arrest
tabstat free52, by(fin) format(%9.6f)


* ------------------------------------- *
*	Cox models: simple and adjusted
* ------------------------------------- *
stcox fin, efron
stcox fin age race wexp mar paro prio, efron
estimates store primary
lincom fin, eform

* ------------------------------------- *
*	PH checks: untransformed event weeks
* ------------------------------------- *
estat phtest, detail
estat phtest, plot(age)
estat phtest, plot(wexp)


* ------------------------------------- *
*	Separate baselines by work experience
* ------------------------------------- *

stcox fin age race mar paro prio, ///
    strata(wexp) efron
estat phtest, detail


* ------------------------------------- *
*	Primary Cox predictions: fin=0, then fin=1
* ------------------------------------- *

estimates restore primary
stcurve, survival ///
 at1(fin = 0 age = 25 race = 1 wexp = 1 ///
     mar = 0 paro = 1 prio = 3) ///
 at2(fin = 1 age = 25 race = 1 wexp = 1 ///
     mar = 0 paro = 1 prio = 3)

* ------------------------------------- *
*	Breslow increments with Efron coefficients
* ------------------------------------- *
	 
estimates restore primary
tempvar xb risk
predict double `xb', xb
generate double `risk' = exp(`xb')
scalar H52 = 0
quietly levelsof week if arrest == 1, local(times)
foreach t of local times {
    quietly count if week == `t' & arrest == 1
    local events=r(N)
    quietly summarize `risk' if week>=`t', meanonly
    scalar H52 = H52 + `events' / r(sum)
}
forvalues f = 0 / 1 {
    scalar lp52 = _b[fin] * `f' + 25 * _b[age] + _b[race] ///
        +_b[wexp] + _b[paro] + 3 * _b[prio]
    display "S(52) fin=" `f' ": " exp(-H52*exp(lp52))
}


* ------------------------------------- *
*	Weibull AFT: shape, coefficient and time ratio
* ------------------------------------- *

streg fin age race wexp mar paro prio, ///
    distribution(weibull) time // replace tr instead of time to see the time ratio
estimates store aftW
display "Weibull shape: " exp(_b[/ln_p])
display "Coefficient: " _b[fin]
display "Time ratio: " exp(_b[fin])



* ------------------------------------- *
*	Weeks at survival 90% and 50%, fin=0 then fin=1
* ------------------------------------- *

estimates restore aftW
scalar shape8=exp(_b[/ln_p])
foreach s in .90 .50 {
    forvalues f=0/1 {
        scalar lp8=_b[_cons]+_b[fin]*`f'+25*_b[age] ///
            +_b[race]+_b[wexp]+_b[paro]+3*_b[prio]
        display "S=" `s' " fin=" `f' " weeks: " ///
            exp(lp8)*(-ln(`s'))^(1/shape8)
    }
}



* ------------------------------------- *
*	Compare full likelihoods on the time scale: -2 log L, AIC, BIC
* ------------------------------------- *
tempvar le8
generate double `le8'=arrest*ln(week)
quietly summarize `le8', meanonly
scalar j8=r(sum)
foreach f in weibull lognormal loglogistic {
    local opt=cond("`f'"=="weibull","time","")
    streg fin age race wexp mar paro prio, ///
        distribution(`f') `opt' 
    scalar d8 = -2*(e(ll)-j8)
    display "`f' " d8 " " d8+18 " " d8+9*ln(e(N))
}



* ------------------------------------- *
*	Model survival at weeks 52 and 104 (extrapolated), fin=0 then fin=1
* ------------------------------------- *
foreach family in weibull lognormal loglogistic {
    local opt=cond("`family'"=="weibull","time","")
    quietly streg fin age race wexp mar paro prio, ///
        distribution(`family') `opt'
    foreach t in 52 104 {
        forvalues f=0/1 {
            scalar lp8=_b[_cons]+_b[fin]*`f'+25*_b[age] ///
                +_b[race]+_b[wexp]+_b[paro]+3*_b[prio]
            scalar z8=ln(`t')-lp8
            if "`family'"=="weibull" scalar S8=exp(-exp(z8*exp(_b[/ln_p])))
            if "`family'"=="lognormal" scalar S8=normal(-z8/exp(_b[/lnsigma]))
            if "`family'"=="loglogistic" scalar S8=invlogit(-z8/exp(_b[/lngamma]))
            display "`family' S(" `t' ") fin=" `f' ": " S8
        }
    }
}
estimates restore primary

