// Hypothetical time is measured in months since unemployment began.
export const employmentRate = t => .05 + .005*t;
export const cumulativeRate = t => .05*t + .0025*t*t;
export const employmentSurvival = (t,r=1) => Math.exp(-r*cumulativeRate(t));

// Name, last observed month and event indicator. Only the first event moves.
export const sample = [["الف", 2, 1], ["ب", 4, 1], ["پ", 6, 0]];
export const earlier = sample.map(([name, t, event], i) => [name, i ? t : 1, event]);

// A separate cohort on one clock, with risk intervals (entry, exit].
export const staggered = [
  ["الف", 0, 3, 1],
  ["ب", 3, 5, 1],
  ["پ", 5, 9, 0],
];

// In both risk sets only participant ب has university education.
export function eventShares(r) {
  return {first:1/(2+r), next:r/(1+r)};
}
export function partialLikelihood(r) {
  const {first,next}=eventShares(r);
  return first*next;
}
