// Time is measured in months. The rate parameter is cumulative hazard at month six.
export const intervals = [1, 0.5, 0.1, 0.01];
export function populationModel({ pattern = 0, rate = 0.6 } = {}) {
  const relativeSlope = pattern * 0.06;
  const intercept = rate / (6 + 18 * relativeSlope);
  const slope = intercept * relativeSlope;
  const h = (t) => intercept + slope * t;
  const H = (t) => t * (intercept + (slope * t) / 2);
  const S = (t) => Math.exp(-H(t));
  const F = (t) => -Math.expm1(-H(t));
  const conditional = (t, delta) => {
    if (!(delta > 0)) throw new RangeError("The interval must have positive length.");
    // Integral over [t,t+delta], avoiding subtraction of nearly equal cumulative hazards.
    return -Math.expm1(-delta * (h(t) + (slope * delta) / 2));
  };
  return { h, H, S, F, conditional };
}
export const baseline = populationModel();
export const baselineMedian = Math.log(2) / baseline.h(0);
