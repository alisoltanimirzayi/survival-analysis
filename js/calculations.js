import people from "../data/teaching.json" with { type: "json" };
export { people };
export const fa = (n, digits = 2) =>
  new Intl.NumberFormat("fa-IR", { maximumFractionDigits: digits, useGrouping: false }).format(n);
export const atRisk = (t) => people.filter((p) => p.month >= t).length;
export function kaplanMeier(sample) {
  let survival = 1, cumulative = 0;
  return [...new Set(sample.map((p) => p.month))]
    .sort((a, b) => a - b)
    .map((time) => {
      const risk = sample.filter((p) => p.month >= time).length;
      const ending = sample.filter((p) => p.month === time);
      const events = ending.reduce((sum, p) => sum + p.event, 0);
      const before = survival;
      const increment = events / risk;
      const factor = 1 - increment;
      cumulative += increment;
      survival *= factor;
      return { time, risk, events, censored: ending.length - events, before, survival, factor, increment, cumulative };
    });
}
export const km = kaplanMeier(people);
// The eight-person teaching example has small rational product-limit estimates.
export function exactEstimate(value) {
  for (let denominator = 1; denominator <= 40320; denominator++) {
    const numerator = Math.round(value * denominator);
    if (Math.abs(numerator / denominator - value) < 1e-12)
      return denominator === 1 ? String(numerator) : "\\frac{" + numerator + "}{" + denominator + "}";
  }
  throw new Error("Expected a rational estimate from the teaching cohort");
}
export const weibull = (t, k, scale) => ({
  survival: Math.exp(-((t / scale) ** k)),
  hazard: (k / scale) * (t / scale) ** (k - 1),
});
export function actuarial(sample, limits=[4,8,12]) {
  let survival=1;
  return limits.map((end,i)=>{
    const start=limits[i-1] || 0, risk=sample.filter(p=>p.month>start).length;
    const inside=sample.filter(p=>p.month>start && p.month<=end);
    const events=inside.reduce((n,p)=>n+p.event,0), censored=inside.length-events;
    const effective=risk-censored/2, factor=1-events/effective;
    survival*=factor;
    return {start,end,risk,events,censored,effective,factor,survival};
  });
}
export function riskSnapshot(time,sample=people) {
  const present=sample.filter(p=>p.month>=time), ends=present.filter(p=>p.month===time);
  const events=ends.filter(p=>p.event).length;
  return {ids:present.map(p=>p.id),events,censors:ends.length-events,after:present.length-ends.length};
}
// Read a right-continuous step function, including weeks without a new event.
export const curveAt=(curve,t)=>curve.findLast(row=>row[0]<=t);


// For one degree of freedom, the chi-square right tail equals twice the normal tail above sqrt(x).
function chiSquareOneTail(statistic) {
  const lower = Math.sqrt(statistic);
  const intervals = 8192;
  const width = 10 / intervals;
  const density = z => Math.exp(-z * z / 2);
  let sum = density(lower) + density(lower + 10);
  for (let i = 1; i < intervals; i++) {
    sum += (i % 2 ? 4 : 2) * density(lower + i * width);
  }
  return Math.min(1, (2 * width * sum) / (3 * Math.sqrt(2 * Math.PI)));
}

export function rossiLogrank(records) {
  const events = records.filter(r => r.arrest === 1);
  const weeks = [...new Set(events.map(r => r.week))].sort((a, b) => a - b);
  const totals = { events: 0, observed: 0, expected: 0, difference: 0, variance: 0 };
  const rows = weeks.map(week => {
    const present = records.filter(r => r.week >= week);
    const failures = events.filter(r => r.week === week);
    const risk = present.length, riskAid = present.filter(r => r.fin === 1).length;
    const d = failures.length, observed = failures.filter(r => r.fin === 1).length;
    const expected = d * riskAid / risk;
    const variance = risk > 1
      ? riskAid * (risk - riskAid) * d * (risk - d) / (risk ** 2 * (risk - 1))
      : 0;
    const row = { week, riskAid, risk, events: d, observed, expected, difference: observed - expected, variance };
    for (const key of Object.keys(totals)) totals[key] += row[key];
    return row;
  });
  const stat = totals.variance > 0 ? totals.difference ** 2 / totals.variance : null;
  return { rows, totals, stat, p: stat === null ? null : chiSquareOneTail(stat) };
}
