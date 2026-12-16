# Section 7 · بررسی فرض‌های مدل‌های بقا

[Open Section 7](../index.html#ch7) · [Preview all 13 steps](section-seven-contact-sheet.jpg)

Slides 112–118 revisit the assumptions behind the exponential and Cox models. The section keeps 27 minutes, including time to work through the example and compare four answers. The [Rossi workshop](../index.html#ch8) follows on slide 119.

| Slide | What learners do | Prior material | Steps | Minutes |
|---|---|---|---:|---:|
| 112 | Return to the observation period after discussing extrapolation | End of Section 6 | 1 | 0.5 |
| 113 | Compare the fitted exponential curve with Kaplan–Meier estimates for the same people | Sections 3 and 6 | 1 | 2.5 |
| 114 | Distinguish a constant hazard from a constant hazard ratio | Sections 5 and 6 | 2 | 3 |
| 115 | Reuse the risk set to compare observed and expected age at each event | Partial likelihood in Section 5 | 3 | 6 |
| 116 | Distinguish differences across ages at entry from changes in a group comparison over follow-up | Cox coefficients and proportional hazards in Section 5 | 2 | 4 |
| 117 | Interpret the adjusted hazard ratio for financial aid alongside the model checks | Rossi analysis in Section 5 | 2 | 5 |
| 118 | Answer four questions and compare the answers before the workshop | Sections 5 and 6 and the preceding examples | 2 | 6 |

The class checks assumptions it has already used. The residual calculation illustrates a familiar conditional comparison. The practice questions cover the gap between two estimates, a hazard ratio that crosses one, the interpretation of financial aid and the limits of follow-up. Time-dependent covariates, prediction performance, validation and causal design require separate preparation and are outside this review.

## Numerical checks

- The hypothetical cohort contributes 66 events in 755 person-months. At six months, exp(−6 × 66/755) is about 59.2%. With no censoring through month six, the Kaplan–Meier estimate is 57/100. The gap is 2.2 percentage points. Check the curves over all observed months before interpreting the difference.
- The interactive example assigns scores 1, 2 and 3 to ages 20, 30 and 40. Conditional on one event, the expected age is 200/6 years. The [Schoenfeld residual](https://doi.org/10.1093/biomet/69.1.239) is the observed age minus that expectation. One residual alone cannot establish a trend.
- The comparison by education uses 1.8 − 0.1t, giving hazard ratios of 1.4, 1 and 0.6 at months 4, 8 and 12. Education stays fixed throughout follow-up.
- In the fitted Rossi model, the adjusted hazard ratio of 0.6843 corresponds to an estimated 31.6% lower hazard of rearrest among comparable participants receiving aid. The age and work experience results warrant checking the proportional hazards assumption. [verify_diagnostics.py](../tests/verify_diagnostics.py) reproduces the simulated examples and checks the 114 Rossi events separately.
