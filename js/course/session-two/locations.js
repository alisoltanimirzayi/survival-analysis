// Edition 1 reveal addresses, in their original order. These data contain no lessons.
const destinations={
  "session-2-review": "ch5 ch5",
  "ch5": "ch5",
  "cox-outline": "adjustment",
  "adjustment": "adjustment adjustment adjustment.1 cox-data",
  "cox-data": "cox-data cox-data cox-data",
  "cox": "cox cox.1 cox.1 cox.3 adjustment cox.6 cox.6 cox.4 cox.7 cox.8 cox.9 cox.9",
  "hr": "hr ph hr.1",
  "ph": "ph ph ph.1",
  "partial": "partial-intro partial.1 partial.1 partial.2 partial.2 partial.3 partial.4",
  "cox-family": "cox-family cox-family.2",
  "contrast": "contrast contrast contrast contrast",
  "conditional-survival": "conditional-survival conditional-survival.1 ph adjusted-curves.1 conditional-survival.2",
  "nonph": "ph.1",
  "cox-diagnostics": "diagnostic-foundations schoenfeld.1 ph-code.1 ph-code.1",
  "cox-practice": "cox-practice cox-practice final-report cox-practice cox-family.2 cox-practice",
  "ch6": "ch6",
  "param-outline": "families",
  "families": "families.2 weibull.1",
  "log-families": "weibull.1 weibull.1 weibull.1",
  "weibull": "weibull.1 weibull.1 weibull.1",
  "censored-likelihood": "censored-likelihood censored-likelihood censored-likelihood.1",
  "param-ph": "aft aft aft",
  "aft": "aft aft.1 aft.1",
  "aft-equation": "aft.1 aft.1 aft.1 aft.1",
  "weibull-dual": "aft.1 aft.1",
  "criteria": "criteria criteria criteria",
  "param-practice": "param-extrapolation param-extrapolation param-extrapolation",
  "break-2": "break-2",
  "ch7": "ch7",
  "diagnostics-outline": "diagnostic-foundations",
  "schoenfeld": "schoenfeld schoenfeld.1 schoenfeld.2",
  "residual-pattern":"schoenfeld.2",
  "diagnoses":"diagnoses diagnoses.1",
  "mixture": "ch7 ch7",
  "shared-frailty": "rossi-diagnostics.1",
  "timedep": "diagnostic-foundations",
  "counting": "diagnostic-foundations",
  "fit-accuracy": "diagnostic-opening",
  "prediction-validation": "diagnostic-opening",
  "causal": "rossi-diagnostics.1",
  "ch8": "ch8",
  "rossi-cox": "rossi-verify.1 rossi-cox rossi-cox rossi-cox.1",
  "forest": "forest forest.1",
  "ph-code": "ph-code.1 ph-code ph-code.1",
  "ph-results": "ph-code.1 ph-results ph-results.1",
  "adjusted-curves": "adjusted-curves adjusted-curves.1 adjusted-curves.1",
  "aft-code": "aft-code aft-code aft-code.1",
  "aic-fit": "aic-fit aic-fit",
  "prediction-check": "prediction-check prediction-check.1 prediction-check.1",
  "final-report": "final-report final-report.1 final-report.1",
  "session-2-summary": "session-2-summary",
  "conclusion": "conclusion conclusion.1"
};
const decode=routes=>Object.fromEntries(Object.entries(routes).map(([id,line])=>[id,
  line.split(" ").map(address=>{const [target,k]=address.split(".");return {id:target,step:Number(k||0)};})]));

export const previousLocations=decode(destinations);
// Only translate the prior edition's positions, never the current reveal numbers.
export const priorCox=decode({
  ch5:"ch5", adjustment:"adjustment adjustment.1", "cox-history":"cox-data",
  "cox-baseline":"cox.1", "cox-coefficient":"cox.3 cox.6", cox:"cox.8 cox.9",
  hr:"hr", ph:"ph ph.1", partial:"partial.1 partial.2 partial.3",
  "cox-family":"cox-family.2", "conditional-survival":"conditional-survival.1 conditional-survival.2",
  "cox-practice":"cox-practice cox-practice"
});

// Section 6 before the 39-state sequence, used for versioned saves only.
export const priorParametric=decode({
 ch6:"ch6", families:"families.2", weibull:"weibull.1", "log-families":"weibull.1",
 "censored-likelihood":"censored-likelihood censored-likelihood.1",
 "param-ph":"aft", aft:"aft.1 aft.1", "weibull-dual":"aft.1",
 criteria:"criteria criteria", "param-practice":"param-extrapolation param-extrapolation"
});

// The prior ten-page diagnostic sequence, for saved locations only.
export const priorDiagnostics=decode({
 ch7:"ch7",schoenfeld:"schoenfeld schoenfeld.1","residual-pattern":"schoenfeld.2",
 diagnoses:"diagnoses",mixture:"ch7","shared-frailty":"rossi-diagnostics.1",
 timedep:"diagnostic-foundations",counting:"diagnostic-foundations",
 "fit-accuracy":"diagnostic-opening",causal:"rossi-diagnostics.1"
});
