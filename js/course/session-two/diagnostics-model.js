export const names = ["الف", "ب", "پ"];
export const ages = [20, 30, 40],
  scores = [1, 2, 3];
const sum = (a) => a.reduce((x, y) => x + y, 0);
export const expected = sum(ages.map((a, i) => a * scores[i])) / sum(scores);
export const residual = (i) => ages[i] - expected;
export const linear = (a) => -0.4 * ((a - 30) / 10);
export const ageHazard = (age) => (t) => (0.05 + 0.005 * t) * Math.exp(linear(age));
export const quadratic = (a) => linear(a) + 0.1 * ((a - 30) / 10) ** 2;
export const educationRatio = t => 1.8 - 0.1 * t;
export function bins(rows, width) {
  return Array.from({ length: 4 }, (_, i) => {
    const values = rows.filter(([t]) => t > i * width && t <= (i + 1) * width).map((v) => v[1]);
    return [(i + 0.5) * width, sum(values) / values.length];
  });
}
// Hypothetical complete monthly risk sets with administrative censoring after month twelve.
const remaining = [100, 91, 83, 74, 67, 61, 57, 51, 48, 44, 41, 38, 34];
export const observed = remaining.map((n, t) => [t, n / remaining[0]]);
export const fitRate = (remaining[0] - remaining.at(-1)) / sum(remaining.slice(0, -1));
export const fitted = (t) => Math.exp(-fitRate * t);
