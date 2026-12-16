# Section 5 · Cox regression

Slides 82–95 of 129 contain 14 pages and 38 reveals. The 42 minutes for these lessons and three minutes for the existing review keep the 45-minute budget. Open [the section](../index.html#ch5) or [the local screenshot gallery](../previews/section-five/index.html).

## Implementation

- `js/course/session-two/section-five.js` is byte-identical to the supplied curriculum. The old 12 pages and 20 states were replaced. The final bundle contains all 38 new headings and no retired headings or notes.
- `js/course/section-five-render.js`, `css/section-five.css` and `index.html` integrate the reference visuals. `js/course/course.js`, `js/course/second-figures.js` and `js/course/session-two/lesson.js` remove the old Cox artwork, figures and control paths. `js/course/session-two/employment.js` computes the new monthly example. The assistance interval uses the existing seven-variable Rossi fit.
- `js/course/session-two/curriculum.js`, `js/course/session-two/locations.js`, `js/engine/course-manifest.js`, `js/engine/navigation.js`, `js/engine/persistence.js` and `js/main.js` handle timing, prerequisites, old positions, per-reveal reader headings and lab state. Retired addresses redirect to the closest current lesson. For reused addresses, unversioned links use the current reveal numbering. The obsolete experiment controls start fresh.
- `npm run build` regenerated `js/deck.js` with local esbuild. Only Section 5 changed in `design/session-two-sequence.json`. The two earlier session-wide audit reports describe the previous edition.
- Verification lives in `tests/section-five.test.js`, `tests/section-five.cjs`, `tests/curriculum.test.js`, `tests/session-two.cjs` and `package.json`.

## Results

- All 23 unit tests and 14 browser integration scenarios passed. The pre-edit local manifest matched all 115 protected pages and 187 states after omitting the derived absolute index. Session one also matched with indexes included. Adding two pages changes the total in footers and shifts subsequent page numbers by two.
- The worked examples reproduced 0.06 and 0.08 per month, the adjusted 0.09 and 0.108, ln(1.5) ≈ 0.4055, 1.2³ = 1.728, and contributions 0.2857 and 0.6. The likelihood peaks at √2 with β̂ ≈ 0.3466. The Breslow estimate is 0.7071. For the separate smooth example, cumulative hazards 0.39 and 0.585 yield 0.6771 and 0.5571 survival. The stored Rossi result rounds to 0.6843 with a 95% interval of 0.4702 to 0.9957.
- `npm run test:cox` checked every heading, lead, source label, presenter note and current/next preview, navigation both ways, the exercise, roadmap, deep links, four sliders, resets, reload and mobile reading. The model uses exact ln(1.5) on load and reset. The native slider positions its thumb at the nearest 0.005 increment, 0.405.
- All 38 states were captured and reviewed at 1600 × 900 and 390 × 844. After correcting the baseline chart’s footer clearance, label alignment, fractional notation and mobile spacing, the geometry checks passed at desktop and 320, 390 and 768 pixel reader widths. `npm run test:session-two` passed for 92 states on three viewports. `node tests/review.cjs --all` recorded 516 projections without layout warnings. The local review gallery was refreshed with `python tests/contact_sheet.py previews`.
- The extracted reference directory was available. The ZIP and standalone preview PNG were absent. The package was staged separately without running the installer. An independent browser render of the reference JavaScript and scoped CSS matched all 38 layout classes, headings, leads, phase markers and counts of charts, tables, buttons and inputs. A pixel comparison with the missing PNG was unavailable. Tests used local Chromium, including emulated mobile viewports.
