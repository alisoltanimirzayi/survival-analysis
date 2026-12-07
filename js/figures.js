import { people, km, fa, weibull } from "./calculations.js";
import fit from "../data/rossi-fit.json";
const blue = "var(--blue)",
  ink = "var(--ink)",
  grid = "var(--grid)",
  muted = "var(--muted)",
  red = "var(--vermilion)";
const scale = (domain, range) => d3.scaleLinear().domain(domain).range(range);
const path = (d, color, width = 2, extra = "") =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" ${extra}/>`;
const line = (x1, y1, x2, y2, c, w = 1, extra = "") => path(`M${x1} ${y1}L${x2} ${y2}`, c, w, extra);
const circle = (x, y, r, fill, extra = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const label = (x, y, value, anchor = "middle", className = "tick", extra = "") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${className}" ${extra}>${value}</text>`;
const svg = (width, height, contents, title, attrs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}" ${attrs}><title>${title}</title>${contents}</svg>`;
const endpoint = (p, x, y, size, color) =>
  p.event
    ? circle(x, y, size, color || red)
    : line(x, y - size - 2, x, y + size + 2, color || muted, 3.8);
function trajectory(x, y, rows) {
  let d = `M${x(0)} ${y(1)}`;
  for (const row of rows) d += `H${x(row.time)}V${y(row.survival)}`;
  return d;
}
function engraving(width, height, rows, id, tone) {
  const x = scale([0, 12], [0, width]),
    y = scale([0, 1], [height, 0]);
  const d = trajectory(x, y, rows);
  const shape = d + `V${height}H0Z`;
  // The cut lines thin out toward the upper contour so it holds at a distance.
  const cuts = d3
    .range(11, height, 10)
    .map((y0) =>
      line(
        0,
        y0,
        width,
        y0,
        id === "cover-engraving" ? "var(--paper)" : "var(--blue)",
        0.6 + 4 * (y0 / height) ** 1.7,
      ),
    )
    .join("");
  return (
    `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs><path d="${shape}" fill="${tone}"/><g clip-path="url(#${id})">${cuts}</g>` +
    path(d, tone, 4)
  );
}
export function coverFigure() {
  const x = scale([0, 12], [24, 690]);
  const rows = people
    .map((p, i) => {
      const y = 30 + 22 * i;
      return line(24, y, x(p.month), y, ink, 2.4) + endpoint(p, x(p.month), y, 6);
    })
    .join("");
  const links = km
    .filter((r) => r.events)
    .map((r) => {
      const last = people.findLastIndex((p) => p.month === r.time);
      return line(
        x(r.time),
        41 + 22 * last,
        x(r.time),
        228 + 207 * (1 - r.before),
        grid,
        1.3,
        'stroke-dasharray="3 5"',
      );
    })
    .join("");
  return svg(
    730,
    480,
    links +
      rows +
      `<g transform="translate(24 228)" class="cover-curve">${engraving(666, 207, km, "cover-engraving", blue)}</g>` +
      label(24, 473, "0", "start", "tick") +
      label(690, 473, "12", "end", "tick") +
      label(355, 473, "ماه پس از شروع بیکاری", "middle", "fa-label"),
    "هشت زمان مشاهده و منحنی بقای حاصل از آن‌ها",
  );
}
export function chapterFigure() {
  return svg(780, 180, engraving(778, 178, km, "chapter-engraving", "#fff"), "نقش پلکانی بخش");
}
export function dots(stage) {
  const points = d3.range(100).map((i) => {
    const open = stage > 0 && i >= 60;
    return circle(
      25 + (i % 10) * 44,
      25 + Math.floor(i / 10) * 44,
      12,
      stage === 0 ? "#aaa9a1" : open ? "none" : red,
      open ? `stroke="${muted}" stroke-width="2.6"` : "",
    );
  });
  return svg(446, 450, points.join(""), "صد نفر در ده ردیف ده‌تایی");
}
const months = [0, 2, 4, 6, 8, 10, 12];
export function riskFigure(t, count = people.length, cursor = true, width = 999) {
  const x = scale([0, 12], [59, width - 49]);
  let marks = "";
  for (const month of months)
    marks += line(x(month), 57, x(month), 429, grid, 1) + label(x(month), 466, month);
  if (cursor) marks += line(x(t), 52, x(t), 429, blue, 3);
  for (const [i, p] of people.slice(0, count).entries()) {
    const y = 83 + 44 * i,
      alive = p.month >= t;
    marks +=
      '<g data-record-key="eight-'+p.id+'">'+label(19, y + 6, p.id, "middle", "tick")+'</g>' +
      `<g opacity="${alive ? 1 : 0.48}">` +
      line(x(0), y, x(p.month), y, alive ? ink : muted, alive ? 3.8 : 2.5) +
      endpoint(p, x(p.month), y, 7.1) +
      "</g>";
  }
  marks +=
    line(x(0), 429, x(12), 429, ink, 1.3) +
    (cursor
      ? `<g transform="translate(${x(t)},38)"><path d="M-31 -20H31V10H8L0 19L-8 10H-31Z" fill="${blue}"/>${label(0, 2, "t=" + t, "middle", "cursor-label")}</g>`
      : "");
  return svg(width, 493, marks, "خط زمان افراد و نشانگر قابل جابه‌جایی زمان", 'id="risk-figure"');
}
export function kmFigure(step, decimal, width = 1376) {
  const rows = km.slice(0, step),
    row = rows.at(-1),
    time = row?.time || 0;
  const x = scale([0, 12], [79, width - 56]),
    sy = scale([0, 1], [401, 213]);
  let marks = "";
  for (const t of months) marks += line(x(t), 12, x(t), 405, grid, 1) + label(x(t), 434, t);
  people.forEach((p, i) => {
    const y = 20 + 17.5 * i,
      current = p.month === time;
    marks +=
      label(36, y + 5, p.id, "middle", "small-tick") +
      line(x(0), y, x(p.month), y, current ? ink : "#a7a69f", current ? 3.6 : 1.9) +
      endpoint(p, x(p.month), y, current ? 5.8 : 3.9);
  });
  for (const p of [0, 0.5, 1])
    marks +=
      line(x(0), sy(p), x(12), sy(p), grid, 1) + label(52, sy(p) + 6, p.toFixed(1), "end", "tick");
  marks +=
    line(x(time), 9, x(time), 402, blue, 1.7, 'stroke-dasharray="4 5" class="km-cursor"') +
    label(79, 192, "Ŝ(t)", "start", "curve-label");
  const d = trajectory(x, sy, rows);
  if (step) {
    const previous = rows.at(-2);
    const increment = `M${x(previous?.time || 0)} ${sy(row.before)}H${x(time)}V${sy(row.survival)}`;
    marks +=
      `<path d="${d}V401H79Z" fill="${blue}" opacity=".07"/>` +
      path(trajectory(x, sy, rows.slice(0, -1)), blue, 5) +
      path(increment, blue, 5, 'class="km-increment" pathLength="1"');
  }
  for (const r of rows)
    if (r.censored)
      marks += line(x(r.time), sy(r.survival) - 8, x(r.time), sy(r.survival) + 8, muted, 3.5);
  if (row?.events) marks += circle(x(time), sy(row.survival), 7.2, red);
  if (!step) marks += circle(x(0), sy(1), 5.5, blue);
  const lastMonth = time === months.at(-1) || (width < 600 && time >= 9);
  marks += label(x(time) + (lastMonth ? -14 : 14), sy(row?.survival ?? 1) + (lastMonth ? -12 : 7),
    decimal, lastMonth ? "end" : "start", "km-estimate");
  return svg(width, 446, marks, `پیگیری هشت فرد و منحنی کاپلان–مایر؛ بقای برآوردی در ماه ${fa(time)} برابر با ${decimal} است.`);
}
export function weibullFigure(kind, k, lambda) {
  const hazard = kind === "hazard",
    top = hazard ? 0.5 : 1;
  const x = scale([0, 12], [59, 440]),
    y = scale([0, top], [265, 24]);
  let marks = "";
  for (const value of [0, top / 2, top])
    marks +=
      line(x(0), y(value), x(12), y(value), grid, 1.2) + label(48, y(value) + 6, String(value), "end");
  for (const time of [0, 4, 8, 12])
    marks += line(x(time), 265, x(time), 273, ink, 1.2) + label(x(time), 300, time);
  marks += line(x(0), 265, x(12), 265, ink, 1.5);
  const start = hazard && k < 1 ? lambda * ((top * lambda) / k) ** (1 / (k - 1)) : 0;
  const samples = d3.range(401).map((i) => {
    const t = start + ((12 - start) * i) / 400;
    return [x(t), y(weibull(t, k, lambda)[kind])];
  });
  const d = d3.line()(samples);
  if (!hazard) marks += `<path d="${d}V265H59Z" fill="${blue}" opacity=".07"/>`;
  marks += path(d, hazard ? ink : blue, 4.7);
  if (!hazard) {
    const sx = x(lambda),
      sy = y(Math.exp(-1));
    marks +=
      line(sx, sy, sx, 265, blue, 1.4, 'stroke-dasharray="4 5"') +
      circle(sx, sy, 5.5, blue, 'stroke="var(--paper)" stroke-width="2"') +
      label(sx - 11, sy + 28, "S(λ) ≈ 0.37", "end", "scale-reading");
  }
  if (start > 0) marks += path(`M${x(start) - 5} 32L${x(start)} 24L${x(start) + 4} 33`, ink, 2.4);
  return svg(467, 316, marks, hazard ? "مخاطره بر حسب ماه" : "احتمال بقا بر حسب ماه");
}
const variables = {
  fin: "دریافت کمک مالی",
  age: "سن (هر سال)",
  race: "سیاه‌پوست در برابر سایرین",
  wexp: "دارای سابقهٔ کار",
  mar: "متأهل",
  paro: "آزادی مشروط",
  prio: "تعداد محکومیت‌های پیشین",
};
export function forestFigure(compact = false) {
  const x = d3.scaleLog().domain([0.25, 4]).range(compact ? [32, 478] : [275, 972]);
  const width = compact ? 510 : 1400;
  const first = compact ? 84 : 94, spacing = compact ? 66 : 58;
  const bottom = compact ? 508 : 507;
  let marks = "";
  for (const t of [0.25, 0.5, 1, 2, 4]) {
    marks +=
      line(
        x(t),
        compact ? 55 : 60,
        x(t),
        bottom,
        t === 1 ? ink : grid,
        t === 1 ? 1.8 : 1,
        t === 1 ? 'stroke-dasharray="5 6"' : "",
      ) + label(x(t), 540, t);
  }
  marks += compact ? label(8, 24, "HR  [95% CI]", "start", "table-head") :
    label(144, 33, "HR  [95% CI]", "middle", "table-head") +
    label(x(1), 33, "HR = 1", "middle", "table-head") +
    label(1368, 33, "متغیر مدل", "end", "fa-label");
  fit.forEach((r, i) => {
    const y = first + spacing * i,
      focus = r.term === "prio",
      c = focus ? blue : ink;
    if (focus)
      marks += `<rect x="3" y="${y - (compact ? 43 : 25)}" width="${compact ? 504 : 1370}" height="${compact ? 62 : 50}" fill="${blue}" opacity=".065"/>`;
    marks +=
      line(x(r.low), y, x(r.high), y, c, 3) +
      line(x(r.low), y - 7, x(r.low), y + 7, c, 2) +
      line(x(r.high), y - 7, x(r.high), y + 7, c, 2) +
      `<rect x="${x(r.hr) - 6.5}" y="${y - 6.5}" width="13" height="13" fill="${c}"/>` +
      label(compact ? 502 : 1368, y + (compact ? -17 : 7), variables[r.term], "end", "var-name", `style="fill:${c}"`) +
      label(
        compact ? 8 : 147,
        y + (compact ? -17 : 6),
        `${r.hr.toFixed(2)}  [${r.low.toFixed(2)}, ${r.high.toFixed(2)}]`,
        compact ? "start" : "middle",
        "table-value",
        `style="fill:${c}"`,
      );
  });
  return svg(width, 551, marks, "هفت نسبت مخاطرهٔ تعدیل‌شده با فاصلهٔ اطمینان ۹۵ درصد");
}
