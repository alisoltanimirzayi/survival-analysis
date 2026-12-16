# Section 6 · مدل‌های پارامتری تحلیل بقا

[Open the section](../index.html#ch6) · [Section 6 previews](section-six-contact-sheet.jpg) · [Session two gallery](../previews/session-two/index.html)

## Current sequence and timing

Slides 95–110 contain 29 steps in 40 minutes. Five new steps expand the two comparisons without changing the slide numbers.

| Slides | Question | Steps | Minutes |
|---|---|---:|---:|
| 95–99 | How does follow-up inform the [exponential model](../index.html#param-exponential.2)? | 9 | 8 |
| 100 | What does [Weibull shape](../index.html#weibull.2) change when we hold the median fixed? | 4 | 6 |
| 101–102 | What does each [observation](../index.html#likelihood-parts) contribute? | 2 | 3.5 |
| 103–104 | Which rate maximizes [likelihood](../index.html#censored-likelihood.1) and what happens if the model changes? | 4 | 6.5 |
| 105–107 | What does the [time ratio](../index.html#aft.1) assume, and how do we [estimate and interpret it](../index.html#aft-output)? | 7 | 9.5 |
| 108–109 | Does better fit justify an extra parameter under [AIC and BIC](../index.html#criteria)? | 2 | 4 |
| 110 | How do [predictions](../index.html#param-extrapolation) change beyond follow-up? | 1 | 2.5 |

## Teaching the comparisons

- Start with the three hypothesized hazard patterns and the five-model overview. Revisit the three patterns using Weibull shapes 0.6, 1 and 2. With shape 1, the hazard stays constant. The [NIST Weibull definitions](https://www.itl.nist.gov/div898/handbook/eda/section3/eda3668.htm) give the hazard, survival function and median.
- For the two models in the [eight-month example](../index.html#weibull.3), the median is four months. Writing Weibull survival as S(t) = 0.5^((t/m)^k) gives 25% at month eight for k = 1 and 6.25% for k = 2. These proportions refer to the original cohort. In the separate three-person fit on slide 104, the data determine both the median and shape.
- Read the two group curves vertically at month four, then horizontally at 50% survival. In the lab, change the time ratio from 1.5 to 0.8. The table uses the unrounded times at 75%, 50% and 25% survival. Reset before the [counterexample](../index.html#aft.2).
- Both comparisons have medians of four and six months. Changing only the comparison group's shape from 2 to 1 changes the time ratio at 25% survival from 1.5 to about 2.12. This illustrates the importance of a common shape in a [Weibull AFT model](https://lifelines.readthedocs.io/en/latest/Survival%20Regression.html#the-accelerated-failure-time-aft-models).
- Use the common-shape example to connect the log difference ln(6) − ln(4) to the group coefficient. A hypothetical fit uses all 100 records, including censored observations. Exponentiating 0.4055 gives approximately 1.5. The workshop uses the same interpretation for financial aid. The [R survival manual](https://stat.ethz.ch/R-manual/R-devel/library/survival/html/survreg.html) describes its log-time model convention.

## Original reconstruction record

The file list and verification results below describe the earlier edition.

## Files changed in this reconstruction

- Curriculum, notes, models and registration in `js/course/session-two/{section-six,parametric-model,curriculum,lesson,locations}.js`.
- Drawing, lab controls and removal of retired branches in `js/course/{section-six-render,parametric-graphs,course,second-figures,graphics}.js` and `js/figures.js`.
- Presentation and state integration in `css/parametric.css`, `index.html`, `js/main.js`, `js/engine/{navigation,persistence}.js` and the rebuilt `js/deck.js`.
- Verification in `package.json`, `tests/section-six.test.js`, `tests/section-six.cjs`, `tests/{navigation,curriculum,section-five}.test.js` and `tests/integration.cjs`. The baseline test now protects the local Cox sequence in place of the retired Section 6 fingerprint.
- Review files in `design/session-two-sequence.json`, `design/section-six-contact-sheet.jpg`, this report and regenerated local galleries under `previews/`.

## Verification

The local pre-edit manifest matched all 119 protected pages and 211 states after excluding only the generated absolute slide index. Session one also matched with its indices included. This covers the 38 Cox states, Sections 7 and 8, introductions, breaks and conclusion. Later page numbers shift by four and the deck total changes in the footer. The production bundle contains all 55 quoted passages, all 39 headings and their teaching notes. The old Section 6 headings and notes had zero matches.

| Check | Result |
|---|---|
| `npm run build` and `npm test` | Production bundle rebuilt. All 29 tests passed. |
| `npm run test:parametric` | All 39 states, presenter notes and previews, five labs, keyboard controls, presets, exact maximum, reset, reload, progressive answers, map, break and return passed offline. |
| `npm run test:cox` and `npm run test:session-two` | All 38 Cox states passed. All 117 session-two states passed at three viewport sizes. |
| `node tests/review.cjs --all` and `python tests/contact_sheet.py previews` | 532 browser captures of 133 pages at four sizes. No warnings. |
| `npm run test:integration` | All 14 scenarios passed, including both clicker motion settings, presenter, saved state, session access, local hosting at two paths and gallery navigation. |

Reviewed the 39 states at 1600 × 900 and 390 × 844. Additional reader checks covered widths of 320 and 768 pixels. Revisions restored contrast on dark axes, separated tick labels, cleared the footer, split long equations on phones, isolated the AFT covariate term in blue and moved the observation label away from the survival curves. The new browser suite checks label collisions and invalid SVG coordinates.

## Numerical checks

- At λ = 0.1, H(6) = 0.6, S(6) ≈ 0.548812 and the median is 6.93147 months. At 0.15 the median is 4.62098 months. All five comparison families have S(4) = 0.5. Tests compare hazard with the derivative of negative log survival.
- Checked all 260 Weibull slider combinations for scale, median and display limits. When k < 1 the plot starts at the positive intersection with the display ceiling and marks the omitted segment.
- Two events and 12 person-months give L(λ) = λ² exp(−12λ). At 0.1 the contributions are 0.081873, 0.067032 and 0.548812. The exact maximum at 1/6 exceeds every slider-grid candidate. The [NIST likelihood guide](https://www.itl.nist.gov/div898/handbook/apr/section4/apr412.htm) supports the treatment of censored records.
- Tested the three AFT quantiles throughout the slider range. TR = 1.5 gives a six-month median and, for shared Weibull shape 2, HR ≈ 0.444444. The notes explain β = −kγ and the scale convention in [R survreg](https://stat.ethz.ch/R-manual/R-devel/library/survival/html/survreg.html) and [its distribution definitions](https://stat.ethz.ch/R-manual/R-devel/library/survival/html/survreg.distributions.html).
- AIC is 244 versus 243 and BIC is 249.21034 versus 250.81551. The comparison uses a common likelihood basis as discussed in [R's information criteria documentation](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/AIC.html). Notes retain the [Stata streg likelihood adjustment](https://www.stata.com/manuals/ststreg.pdf#page=33).
- Month-eight survival is 0.0625 versus 0.20, a hypothetical gap of 13.75 percentage points beyond month four.

## Limits

Browser checks used desktop Chromium with emulated mobile viewports. Physical phones and a live projector were not tested. The likelihood slider has 0.001 spacing, so its thumb sits at the nearest tick when the exact-maximum button selects 1/6. The calculation, graph point and accessible readout use the exact selection before display rounding. The full density tail uses a labeled compressed time axis. The integral supplies the probability. The examples are hypothetical and no empirical Rossi estimates were added.
