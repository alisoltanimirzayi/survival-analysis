import { fa } from "../calculations.js";
import {
  expected,
  ages,
  names,
  bins,
  observed,
  fitted,
} from "./session-two/diagnostics-model.js";
export const blue = "var(--blue)",
  red = "var(--vermilion)",
  ink = "var(--ink)",
  grid = "var(--grid)",
  muted = "var(--muted)";
const paper = "var(--paper)";
const fmt = (x) => Number(x.toFixed(3));
const svg = (w, h, label, body) =>
  '<svg class="s7-chart" role="img" aria-label="' +
  label +
  '" viewBox="0 0 ' +
  w +
  " " +
  h +
  '"><title>' +
  label +
  "</title>" +
  body +
  "</svg>";
const tag = (x, y, t, c = ink, a = "middle") =>
  '<text x="' + x + '" y="' + y + '" text-anchor="' + a + '" style="fill:' + c + '">' + t + "</text>";
const line = (x, y, X, Y, c = grid, w = 1, dash = "") =>
  '<path d="M' +
  [x, y] +
  "L" +
  [X, Y] +
  '" stroke="' +
  c +
  '" stroke-width="' +
  w +
  '" stroke-dasharray="' +
  dash +
  '"/>';
const dot = (x, y, c = blue, r = 6, opacity = 1) =>
  '<circle cx="' +
  fmt(x) +
  '" cy="' +
  fmt(y) +
  '" r="' +
  r +
  '" fill="' +
  c +
  '" opacity="' +
  opacity +
  '" stroke="' +
  paper +
  '" stroke-width="1"/>';
const path = (points, c = blue, dash = "", width = 3.5) =>
  '<path d="M' +
  points.map((p) => p.map(fmt).join(",")).join("L") +
  '" stroke="' +
  c +
  '" stroke-width="' +
  width +
  '" stroke-dasharray="' +
  dash +
  '" fill="none"/>';
const styles = [
  [blue, ""],
  [red, "10 5"],
  [ink, "3 5"],
];
const triangle = (x, y, c, reverse = false) =>
  '<path d="M' + x + "," + y + "l" + (reverse ? 12 : -12) + ',-7v14Z" fill="' + c + '"/>';
export function chart(label, series = [], opt = {}) {
  const {
    w = 780,
    h = 300,
    xs = [0, 3, 6, 9, 12],
    ys = [0, 0.25, 0.5, 0.75, 1],
    unit = "ماه",
    marks = [],
    cursor,
    extra,
  } = opt;
  const l = 70,
    r = w - 32,
    t = 48,
    b = h - 49,
    x = (v) => l + ((r - l) * (v - xs[0])) / (xs.at(-1) - xs[0]),
    y = (v) => b - ((b - t) * (v - ys[0])) / (ys.at(-1) - ys[0]);
  let body = tag(l, 23, label, ink, "start") + tag(r, 23, unit, muted, "end");
  for (const v of ys)
    body +=
      line(l, y(v), r, y(v), v === 0 ? muted : grid, v === 0 ? 1.6 : 1) +
      tag(l - 10, y(v) + 6, fa(v, 3), muted, "end");
  for (const v of xs)
    body +=
      line(x(v), b, x(v), b + 6, muted) +
      tag(x(v), b + 35, fa(v), muted, v === xs[0] && v > 0 ? "start" : "middle");
  body += line(l, t, l, b, muted);
  if (cursor != null) body += line(x(cursor), t, x(cursor), b, muted, 2, "5 5");
  series.forEach((f, i) => {
    const pts = Array.from({ length: 241 }, (_, j) => {
      const a = xs[0] + (j / 240) * (xs.at(-1) - xs[0]);
      return [x(a), y(f(a))];
    });
    body += path(pts, ...styles[i]);
  });
  if (extra) body += extra(x, y);
  for (const [a, v, c] of marks) body += dot(x(a), y(v), c);
  return svg(w, h, label + " · " + unit, body);
}
export const survival = () =>
  chart("احتمال بقا", [fitted], {
    w: 800,
    h: 305,
    cursor: 6,
    extra: (x, y) => {
      const pts = observed.flatMap(([t, p], i) =>
        i
          ? [
              [x(t), y(observed[i - 1][1])],
              [x(t), y(p)],
            ]
          : [[x(0), y(1)]],
      );
      return (
        path(pts, red, "5 3", 2.3) +
        observed
          .slice(1)
          .map(([a, b]) => dot(x(a), y(b), red, 4))
          .join("")
      );
    },
  });
export function numberLine(i) {
  const x = (a) => 65 + (a - 15) * 22,
    A = x(ages[i]),
    B = x(expected);
  let g = line(x(15), 98, x(45), 98, muted, 2);
  for (let a = 15; a <= 45; a += 5) g += line(x(a), 98, x(a), 107, muted) + tag(x(a), 132, fa(a));
  return svg(
    790,
    180,
    "سن مورد انتظار و سن مشاهده‌شده بر حسب سال",
    g +
      line(B, 53, B, 108, blue, 2, "4 3") +
      tag(B, 26, "انتظار مدل  ·  ۳۳٫۳۳۳", blue) +
      dot(B, 98) +
      line(A, 65, A, 98, red, 2) +
      dot(A, 98, red, 8) +
      line(A, 65, B, 65, red, 3) +
      triangle(A, 65, red, A < B) +
      tag(A, 168, "سن مشاهده‌شده  ·  " + fa(ages[i]) + " سال", red),
  );
}
export function scatter(data, real = false) {
  const avg = bins(data, real ? 13 : 3);
  return chart(real ? "باقیماندهٔ مقیاس‌شدهٔ سن" : "باقیماندهٔ مقیاس‌شده", [], {
    w: real ? 810 : 590,
    h: real ? 358 : 262,
    unit: real ? "هفتهٔ رویداد" : "ماه رویداد",
    xs: real ? [0, 13, 26, 39, 52] : [0, 3, 6, 9, 12],
    ys: real ? [-0.4, 0, 0.4, 0.8, 1.2] : [-2.5, -1.25, 0, 1.25, 2.5],
    extra: (x, y) =>
      line(x(0), y(0), x(real ? 52 : 12), y(0), ink, 1.6, "6 5") +
      data.map(([a, v]) => dot(x(a), y(v), muted, real ? 4.7 : 4, 0.71)).join("") +
      path(avg.map(([a, v]) => [x(a), y(v)])) +
      avg.map(([a, v]) => dot(x(a), y(v), blue, 6)).join(""),
  });
}
