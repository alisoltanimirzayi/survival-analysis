export const names = ["الف", "ب", "پ"];
export const ages = [20, 30, 40],
  scores = [1, 2, 3];
const sum = (a) => a.reduce((x, y) => x + y, 0);
const weightedAge = (a,w) => sum(a.map((age,i)=>age*w[i])) / sum(w);
export const expected = weightedAge(ages,scores);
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

// Separate teaching cohort. Ages are baseline ages. Risk scores are given by
// a fixed illustrative model, not estimated by refitting to these six events.
// Each row has [last month observed, age, risk score, event indicator].
export const jobFollowUp = [
  [1,40,2,1], [1.5,43,1,0],
  [2,35,2,1], [2.5,23,2,0],
  [3,30,1,1], [3.5,28,1,0],
  [4,34,1,1], [4.5,40,1,0],
  [5,28,1,1], [5.5,36,1,0],
  [6,25,1,1], [6.5,35,1,0],
];
export const ageEvents = jobFollowUp.filter(row=>row[3]).map(([month,age])=>{
  const riskSet = jobFollowUp.filter(([exit])=>exit>=month);
  const mean = weightedAge(riskSet.map(r=>r[1]),riskSet.map(r=>r[2]));
  return {month, age, mean, difference:age-mean};
});
