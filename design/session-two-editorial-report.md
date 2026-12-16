# Session Two editorial reconstruction

## Curriculum blueprint and concept ownership

The clock begins at the onset of unemployment and the event is first employment. In the conceptual Cox model, education is coded 0/1 and experience is measured in years relative to two years. All rates are per month. Rossi uses weeks since release and first re-arrest. The opening recalls the observed Rossi comparison. The workshop returns to that question after the mechanisms and their limitations have been established.

| Phase and time | Research question and prerequisite | Primary teaching operation | Conclusion and next use |
|---|---|---|---|
| Opening, 3 min | What can the two observed KM curves tell us? Recall the week-52 comparison. | Separate the observed groups from a comparison conditional on a profile. | Pose the problem. Follow it through association, time distribution, assessment and reporting. |
| 5A–B, 8 min | How can we compare employment rates at equal experience? Participants know event and censoring times. | Match hypothetical profiles, distinguish a predictor from its coefficient and situate Cox's 1972 contribution. | Choose a conditional event rate as the target. |
| 5C, 10 min | What produces a person's rate at a specified month? | Read a reference height, multiply by a positive education factor, take logs, add experience and reassemble the equation once. | The baseline carries time and the score carries individual characteristics. |
| 5D, 7 min | What cancels in a same-time contrast? | Compute HR, then change the baseline shape and HR in one paired laboratory. Contrast one varying ratio. | A constant HR constrains the association. Its empirical assessment belongs to section 7. |
| 5E, 8 min | Which values of the unknown coefficient support the event order? | Use one risk set and its successor, multiply shares, change the candidate coefficient. | Partial likelihood uses event identities. Fit the full model with Efron ties in section 8. |
| 5F–G, 9 min | Can a relative score predict an absolute survival probability? | Classify the estimated parts, combine baseline survival with a relative score, then solve a transfer within the employment example. | Absolute predictions need the baseline. A time quantile motivates section 6. |
| 6A, 12 min | What event-time behavior would a family impose? With survival and hazard known, start from exponential waiting. | Read a constant rate, vary Weibull shape and scale independently, consider other shapes. | Choosing a family specifies a conditional distribution. |
| 6B, 8 min | How can incomplete times support that choice? | Use one job found and one censored job search to construct density and tail contributions; add PH covariates. | A full likelihood estimates the time law as well as associations. |
| 6C, 12 min | Does training stretch waiting time? | Align two horizontal quantiles, introduce the log-time equation and connect Weibull TR to HR. | PH and AFT compare different quantities; the Weibull link needs common shape. |
| 6D, 8 min | How much fit justifies extra complexity? | Penalize two candidate likelihoods, separate fit from extrapolation and choose a reporting quantity. | AIC/BIC do not check model assumptions. |
| Break, 15 min | Instructor resumes manually. | | |
| 7A, 12 min | Which discrepancies matter for a constant coefficient? Recall event-time risk scores. | Compute one raw residual, identify a time pattern, select a remedy for the suspected error. | Distinguish nonlinear predictors, changing coefficients and separate baseline hazards. Use empirical tests in section 8. |
| 7B, 7 min | Can the population rate change without any individual rate changing? | Run a fixed-seed mixture, then explain individual and center-level frailty. | A changing risk-set composition has a substantive interpretation. |
| 7C, 7 min | When was a person actually exposed? | Move from a single training timeline to two start–stop rows and identify immortal-time bias. | Distinguish a changing value from a changing coefficient. |
| 7D, 9 min | What can an apparently good model support? | Check rankings, absolute probabilities and validation; diagnose a proposed causal claim. | Specify the design assumptions and investigation needed before reporting. |
| 8A, 12 min | Is assistance associated with re-arrest at matching baseline characteristics? | Verify the supplied cohort, fit assistance alone and the adjusted Efron model, read the forest plot. | Interpret units, reference and uncertainty. |
| 8B, 8 min | Are constant associations adequate? | Run identity-time PH diagnostics and stratify by prior work experience as a sensitivity analysis. | Label the specification; the warning for age persists. |
| 8C, 12 min | What do two profiles predict within follow-up and beyond? | Calculate conditional curves; fit three common-shape AFT families, compare full likelihoods and mark week 52. | Report conditional survival and model-dependent tails separately. |
| 8D and conclusion, 13 min | Which findings belong in a research report? | Write one empirical paragraph, then transfer the design to a new study. | Reporting is the workshop outcome. The course conclusion is method selection and transfer. |

Each row designates the first teaching location. Subsequent mentions implement, compare, diagnose or apply that concept. Section 5 has one model construction, one HR laboratory and one likelihood risk set. Section 6 owns full likelihood and time-ratio interpretation. Section 7 owns the diagnostic mechanism. Section 8 owns all fitted Rossi regression outputs.

## Implementation and verification

The assembled deck has 127 pages. Session Two has 43 section pages and 68 section states. Its review, break, handoff and course conclusion bring the totals to **47 pages and 74 states**. The previous edition had 128 states on those same 47 pages. Time is 45 / 40 / 15 / 35 / 45 minutes, including the review and closing activities.

The manifest directly registers the four lists in `js/course/session-two/curriculum.js`. The section modules and `boundaries.js` define each state and its notes. The page constructor checks completeness and derives reveal counts. The previous reconstruct function, wildcard imports of old frames, native markers, recursive restoration of slide wrappers, section-five lesson renderer and old section arrays have been removed. The address map contains destinations only. The first four units still come from their existing modules.

The reused components are the likelihood and survival plotting primitives, Weibull and AFT curves, fixed-seed population simulation, forest intervals, Rossi data and fitted outputs, the three-language code display, and the navigation and presenter engine. The provisional re-arrest model formerly used to construct the Cox equation is retired. Real Rossi regression coefficients appear in the practical workshop. The 128 individual decisions are in [the frame audit](session-two-frame-audit.md). The complete new sequence, evidence specifications, presenter notes and prerequisites are exported in [presentation order](session-two-sequence.json).

| Primary concepts | Primary pages | Later use and purpose |
|---|---|---|
| Regression, explanatory variables, conditional adjustment | adjustment, cox-history | rossi-cox fits the initial and adjusted models on identical rows. |
| Baseline hazard, coefficients, exponential link, combined linear predictor | cox-baseline, cox-coefficient, cox | forest reads real fitted coefficients and uncertainty. |
| HR and proportionality | hr, ph | residual-pattern investigates the assumption; ph-code tests the actual fitted model. |
| Partial likelihood and event-time risk sets | partial | schoenfeld uses risk weights for an expected covariate; rossi-cox chooses Efron ties. |
| Semiparametric specification, absolute conditional survival | cox-family, conditional-survival | param-ph changes the baseline specification; adjusted-curves predicts for two fixed profiles. |
| Exponential, Weibull, Gompertz, log-normal and log-logistic families | families, weibull, log-families | aft-code fits three families instead of reteaching their shapes. |
| Density, censoring and full likelihood | censored-likelihood | criteria penalizes comparable likelihoods; aic-fit applies the same-scale comparison. |
| Parametric PH, AFT and time ratios | param-ph, aft | aft-code interprets the fitted financial-assistance time ratio. |
| AIC, BIC and extrapolation | criteria, param-extrapolation | aic-fit and prediction-check compare actual fits and separate observations from assumed tails. |
| Raw and scaled Schoenfeld residuals, specification and stratification | schoenfeld, residual-pattern, diagnoses | ph-code and ph-results examine two variables and a stratified sensitivity model. |
| Changing population composition, individual and shared frailty | mixture, shared-frailty | Contributes a distinct explanation for declining aggregate rates. |
| Time-dependent exposure vs coefficient, immortal-time bias | timedep, counting | causal asks participants to repair an analysis; conclusion transfers the principle to a library study. |
| Discrimination, calibration, validation and causal limits | fit-accuracy, causal | final-report states which interpretations the actual evidence supports. |
| Integrated empirical implementation | rossi-verify through final-report | The final course exercise asks participants to design a fresh study. |

All 80 Session One definitions matched their pre-edit serialization. The risk-set, Kaplan–Meier and first-workshop-report reference images matched byte for byte. The original observation and hazard controls, presenter notes and navigation were regression-tested. The compiled course rendered offline at 1600 × 900, 390 × 844 and 768 × 844 for every second-session state. Projection previews cover 127 pages at four sizes. Visual review led to separate label rows on the mobile forest plot, a wider diagnostic comparison and shorter code lines. Browser checks cover forward and reverse reveals, release locking, three-language code, resets, resume, old links, historical progress and presenter synchronization.

Independent calculations verify the seven Efron coefficients and intervals, the identity-week tests, Breslow baseline predictions and the hypothetical arithmetic. Python, R and Stata ran the workshop on the supplied 432 records. For the matched profiles the primary Cox model gives S(52) of 0.723962 and 0.801696. Weibull TR is about 1.3128. Full-likelihood AICs for Weibull, log-logistic and log-normal are approximately 1377.83, 1377.88 and 1384.47. Diagnostic tests across implementations use different approximations; the course identifies the convention. Follow-up ends at week 52. Later predictions are visibly identified as extrapolations.

Browser and calculation checks do not measure learning in a live classroom. The teaching times are allocations for the instructor, including discussion and software work.
