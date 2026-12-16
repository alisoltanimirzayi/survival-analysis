// Time in months. No empirical series enter these examples.
const { exp, log, LN2, expm1 } = Math;
export const exponential = (rate) => ({
  h: () => rate,
  H: (t) => rate * t,
  S: (t) => exp(-rate * t),
  f: (t) => rate * exp(-rate * t),
  median: LN2 / rate,
});
export function weibull(k, eta) {
  const H = (t) => (t / eta) ** k,
    S = (t) => exp(-H(t)),
    quantile = (s) => eta * (-log(s)) ** (1 / k);
  return { k, H, S, quantile, median: quantile(0.5), h: (t) => (k / eta) * (t / eta) ** (k - 1) };
}
export const gompertz = (a, b) => ({ h: (t) => a * exp(b * t), S: (t) => b === 0 ? exp(-a * t) : exp((-a * expm1(b * t)) / b) });
// S(m) = 1/2 for any positive shape k.
export const withMedian = (k, m) => weibull(k, m / LN2 ** (1 / k));
export const base = withMedian(2, 4);
export const scaled = (tr) => ({
  S: (t) => base.S(t / tr),
  h: (t) => base.h(t / tr) / tr,
  quantile: (s) => tr * base.quantile(s),
});
// Compare times at the same survival level, before rounding either time.
export function timeComparison(other, s) {
  const ref = base.quantile(s), comparison = other.quantile(s);
  return { ref, comparison, ratio: comparison / ref };
}
export const logLogistic = { S: (t) => 1 / (1 + (t / 4) ** 2), h: (t) => (2 * t) / (16 + t * t) };
const phi = (z) => exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
// Integrate the normal density using its convergent series around zero.
// Use the continued fraction for the Mills ratio in the far tail.
function tail(z) {
  const a = Math.abs(z);
  if (a > 4) {
    let r = 0;
    for (let j = 40; j > 0; --j) r = j / (a + r);
    const upper = phi(a) / (a + r);
    return z > 0 ? upper : 1 - upper;
  }
  let term = z,
    sum = z;
  for (let j = 3; j <= 151; j += 2) {
    term *= (z * z) / j;
    sum += term;
    if (Math.abs(term) < 1e-16) break;
  }
  return 0.5 - phi(z) * sum;
}
export const normalLogDensity = (u) => phi((u - log(4)) / 0.8) / 0.8;
export const logisticLogDensity = (u) => {
  const a = exp(2 * (u - log(4)));
  return (2 * a) / (1 + a) ** 2;
};
export const logNormal = {
  S: (t) => (t ? tail(log(t / 4) / 0.8) : 1),
  h: (t) => (t ? normalLogDensity(log(t)) / (t * logNormal.S(t)) : 0),
};
export const families = [
  exponential(LN2 / 4),
  base,
  gompertz((0.12 * LN2) / expm1(0.48), 0.12),
  logNormal,
  logLogistic,
];
import { sample } from "./employment.js";
export { sample };
export function intervalEstimate(rows) {
  const months = rows.reduce((s, [, start, stop]) => s + stop - start, 0);
  const count = rows.reduce((s, [, , , event]) => s + event, 0);
  return { months, count, rate: count / months };
}
export const exposure = sample.reduce((s, [, t]) => s + t, 0),
  events = sample.reduce((s, [, , d]) => s + d, 0);
export const maximum = events / exposure;
// Profile the Weibull likelihood for the three observed follow-up times.
// With shape fixed, the fitted scale to that power is sum(time^shape) / events.
function fitSampleWeibull() {
  const logTimes = sample.map(([, t]) => log(t));
  const meanEventLog = sample.reduce((s, [, , d], i) => s + d * logTimes[i], 0) / events;
  const sum = xs => xs.reduce((s, v) => s + v, 0);
  let lo = 0, hi = 8;
  for (let i = 0; i < 60; i++) {
    const k = (lo + hi) / 2;
    const weights = logTimes.map(v => exp(k * v));
    const weightedMean = sum(weights.map((w, j) => w * logTimes[j])) / sum(weights);
    if (1 / k + meanEventLog > weightedMean) lo = k;
    else hi = k;
  }
  const k = (lo + hi) / 2;
  return weibull(k, (sum(logTimes.map(v => exp(k * v))) / events) ** (1 / k));
}
export const sampleWeibull = fitSampleWeibull();
export function likelihood(rate) {
  const model = exponential(rate);
  const parts = sample.map(([, t, d]) => (d ? model.f(t) : model.S(t)));
  return { parts, value: parts.reduce((a, b) => a * b, 1) };
}
export const criteria = (l, p, n = 100) => ({ fit: -2 * l, aic: -2 * l + 2 * p, bic: -2 * l + p * log(n) });
export function predict(t) {
  const w = base.S(t),
    l = logLogistic.S(t);
  return { w, l, gap: Math.abs(w - l) };
}
