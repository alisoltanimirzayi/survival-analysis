import { fa } from "../calculations.js";
const ink = "var(--ink)",
  grid = "var(--grid)",
  blue = "var(--blue)",
  red = "var(--vermilion)",
  muted = "var(--muted)";
const colors = [blue, red, ink],
  dash = ["", "10 6", "3 5"];
const tag = (x, y, text, anchor = "middle", color = muted) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}">${text}</text>`;
const line = (x, y, X, Y, color = grid, w = 1, d = "") =>
  `<path d="M${x},${y}L${X},${Y}" stroke="${color}" stroke-width="${w}" stroke-dasharray="${d}" fill="none"/>`;
const dot = (x, y, c = blue, r = 5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="var(--paper)" stroke-width="1.6"/>`;
const svg = (w, h, body, label) =>
  `<svg role="img" aria-label="${label}" class="s6-chart" direction="ltr" viewBox="0 0 ${w} ${h}"><title>${label}</title>${body}</svg>`;
const path = (points) =>
  points.map(([x, y], i) => (i ? "L" : "M") + x.toFixed(3) + "," + y.toFixed(3)).join("");
export const legend = (...names) =>
  '<div class="s6-legend">' +
  names.map((n) => "<span><i></i><bdi>" + n + "</bdi></span>").join("") +
  "</div>";
export const hLabel = "میزان مخاطره (بر ماه)",
  sLabel = "احتمال بقا",
  fLabel = "چگالی (بر ماه)";
let serial = 0;
export function plot(label, series, options = {}) {
  const {
    w = 520,
    h = 270,
    min = 0,
    max = 12,
    top = 1,
    xs = [0, 3, 6, 9, 12],
    ys = [0, top / 2, top],
    cursor,
    marks = [],
    links = [],
    area,
    shaded = false,
    unit = "ماه",
    format = fa,
    limits = [],
    precision = 3,
  } = options;
  const L = w < 350 ? 48 : min > 0 ? 78 : 62,
    R = w - 24,
    T = 37,
    B = h - 49,
    x = (t) => L + ((t - min) / (max - min)) * (R - L),
    y = (v) => B - (v / top) * (B - T);
  const id = "s6-plot-" + ++serial;
  let art = `<defs><clipPath id="${id}"><rect x="${L}" y="${T}" width="${R - L}" height="${B - T}"/></clipPath></defs>`;
  art += tag(L, 20, label, "start") + tag(R, 20, unit, "end");
  if (shaded)
    art += `<rect x="${x(4)}" y="${T}" width="${R - x(4)}" height="${B - T}" fill="var(--grid)" opacity=".42"/>`;
  for (const v of ys) art += line(L, y(v), R, y(v)) + tag(L - 8, y(v) + 6, fa(v, precision), "end");
  art += line(L, T, L, B, muted) + line(L, B, R, B, muted);
  for (const t of xs)
    art +=
      line(x(t), B, x(t), B + 6, muted) +
      tag(x(t), B + (w >= 780 ? 35 : 26), format(t), t === min && min > 0 ? "start" : "middle");
  const points = (fn, a, b, n = 240) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = a + ((b - a) * i) / n;
      return [x(t), y(fn(t))];
    });
  if (area) {
    const [a, b, color] = area;
    art += `<path d="${path([[x(a), B], ...points(series[0], a, b), [x(b), B]])}Z" fill="${color}" opacity=".28"/>`;
  }
  if (shaded) {
    art +=
      line(x(4), T, x(4), B, ink, 1.8, "6 4") +
      tag(x(2), y(0.15), "محدودهٔ مشاهده", "middle", ink) +
      tag(x(8), y(0.84), "محدودهٔ برون‌یابی", "middle", ink);
  }
  if (cursor != null) art += line(x(cursor), shaded ? y(0.7) : T, x(cursor), B, muted, 1.7, "5 5");
  for (const [a, b, v, u = v] of links) art += line(x(a), y(v), x(b), y(u), ink, 2.4, "5 4");
  for (const [i, fn] of series.entries()) {
    // A singular Weibull hazard starts at the analytic intersection with the ceiling.
    const [a, b] = limits[i] || [min, max];
    const pts =
      a > 0
        ? Array.from({ length: 321 }, (_, j) => {
            const t = a + (b - a) * (j / 320) ** 5;
            return [x(t), y(fn(t))];
          })
        : points(fn, a, b);
    art += `<path clip-path="url(#${id})" d="${path(pts)}" fill="none" stroke="${colors[i]}" stroke-width="3.6" stroke-dasharray="${dash[i]}"/>`;
    if (a > min || b < max) {
      const z = x(a > min ? a : b);
      art += `<path d="M${z - 6},${T + 7}l6,-10 6,10" fill="none" stroke="${colors[i]}" stroke-width="3"/>`;
    }
  }
  for (const [t, v, i = 0, guide = false] of marks) {
    if (guide) art += line(x(t), y(v), x(t), B, colors[i], 1.4, "3 5");
    art += dot(x(t), y(v), colors[i], w > 550 ? 6.5 : 5);
  }
  return svg(w, h, art, label + " · " + unit);
}
export function domain(k, eta, top = 0.6) {
  if (k === 1) return [0, 12];
  const t = eta * ((top * eta) / k) ** (1 / (k - 1));
  return k < 1 ? [t, 12] : [0, Math.min(12, t)];
}
export function timelines(rows) {
  const w = 780,
    h = 294,
    L = 55,
    R = 690,
    max = 6,
    x = (t) => L + ((R - L) * t) / max,
    B = h - 53;
  let art = tag(R, 22, "ماه از آغاز بیکاری", "end") + line(L, B, R, B, muted);
  for (let t = 0; t <= max; t += 2) art += line(x(t), 42, x(t), B) + tag(x(t), B + 29, fa(t));
  for (const [i, [name, t, event]] of rows.entries()) {
    const y = 55 + i * 64;
    art +=
      tag(739, y + 6, name) +
      line(L, y, x(t), y, blue, 4) +
      (event ? dot(x(t), y, red, 7) : line(x(t), y - 13, x(t), y + 13, "currentColor", 5));
  }
  return svg(w, h, art, "زمان یافتن شغل و پایان پیگیری بر حسب ماه");
}
