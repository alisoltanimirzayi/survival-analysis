import { fa, km } from "../calculations.js";
import { riskFigure } from "../figures.js";
import analysis from "../../data/rossi-analysis.json";
export { analysis, curve, model, step, sheet, observed, note, calc, twin, short, lanes };
export const M = (s) => katex.renderToString(s, { throwOnError: true, output: "htmlAndMathml" });
const blue = "var(--blue)",
  ink = "var(--ink)",
  grid = "var(--grid)",
  red = "var(--vermilion)",
  muted = "var(--muted)";
const line = (x, y, X, Y, c = ink, w = 2, extra = "") =>
  `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const tx = (x, y, t, a = "middle", c = "tick") =>
  `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${t}</text>`;
const svg = (w, h, body, title) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>`;
const points = (f, max = 12, start = 0) =>
  d3.range(201).map((i) => {
    let t = start + ((max - start) * i) / 200;
    return [t, f(t)];
  });
const model = (f, label, opts = {}) => ({ points: points(f, opts.max || 12), label, ...opts });
const step = (p, label, opts = {}) => ({ points: p, label, step: true, ...opts });
function curve({
  series = [],
  xmax = 12,
  ymax = 1,
  yticks,
  xticks,
  unit = "زمان (ماه)",
  variable = "S(t)",
  width = 912,
  height = 396,
  guides = [],
  annotatedPoint,
  censorTicks = [],
  area,
  band,
  interval,
  direct = false,
  measure,
  bars = [],
}) {
  const small = width < 650,
    L = small ? 55 : 76,
    R = width - (direct ? 160 : 35),
    T = 42,
    B = height - 67;
  const x = d3.scaleLinear([0, xmax], [L, R]),
    y = d3.scaleLinear([0, ymax], [B, T]);
  const X = xticks || [0, xmax / 4, xmax / 2, (3 * xmax) / 4, xmax],
    Y = yticks || [0, ymax / 2, ymax];
  const id = "chart-" + ++curve.serial;
  let marks = `<defs><clipPath id="${id}"><rect x="${L - 1}" y="${T - 2}" width="${R - L + 3}" height="${B - T + 4}"/></clipPath></defs>`;
  Y.forEach((v) => {
    marks += line(L, y(v), R, y(v), grid, 1.1) + tx(L - 12, y(v) + 6, Number(v.toFixed(3)), "end");
  });
  X.forEach((v) => {
    marks += line(x(v), B, x(v), B + 6, ink, 1) + tx(x(v), B + 29, Number(v.toFixed(2)));
  });
  marks +=
    line(L, B, R, B, ink, 1.3) +
    tx(L, T - 15, variable, "start", "model-unit") +
    tx((L + R) / 2, height - 3, unit, "middle", "fa-label");
  const paint = (p, stepped) =>
    d3
      .line()
      .x((d) => x(d[0]))
      .y((d) => y(d[1]))
      .curve(stepped ? d3.curveStepAfter : d3.curveLinear)(p);
  let plot = "";
  if (interval) {
    const from = x(interval.start), to = x(interval.end);
    plot += `<rect class="selected-window" x="${from}" y="${T}" width="${to-from}" height="${B-T}" fill="${blue}" opacity=".085"/>`;
  }
  if (band) {
    const areaGen = d3
      .area()
      .x((d) => x(d[0]))
      .y0((d) => y(d[1]))
      .y1((d) => y(d[2]))
      .curve(d3.curveStepAfter);
    plot += `<path d="${areaGen(band)}" fill="${blue}" opacity=".13"/>`;
  }
  if (area?.length)
    plot += `<path d="${paint(area, false)}L${x(area.at(-1)[0])} ${B}H${x(area[0][0])}Z" fill="${blue}" opacity=".18"/>`;
  for (const bar of bars) {
    plot += `<rect x="${x(bar.from)}" y="${y(bar.v)}" width="${x(bar.to)-x(bar.from)}" height="${B-y(bar.v)}" fill="var(--blue)" fill-opacity=".09" stroke="var(--blue)" stroke-width=".8"/>`;
  }
  series.forEach((s, i) => {
    const dashed = s.dashed ?? (i > 0);
    const c = s.color || (i ? ink : blue);
    plot += `<path d="${paint(s.points, s.step)}" fill="none" stroke="${c}" stroke-width="${small ? 4 : 4.7}" ${dashed ? 'stroke-dasharray="11 6"' : ""}/>`;
  });

  guides.forEach((g) => {
    const color = g.color || blue;
    plot +=
      line(x(g.t), B, x(g.t), y(g.v), color, 1.6, 'stroke-dasharray="4 5"') +
      line(L, y(g.v), x(g.t), y(g.v), color, 1.6, 'stroke-dasharray="4 5"') +
      dot(x(g.t), y(g.v), 5.5, color);
    if (g.range) {
      const px = x(g.t), [lo, hi] = g.range.map(y);
      plot += line(px, lo, px, hi, color, 3) + line(px-7, lo, px+7, lo, color, 3) + line(px-7, hi, px+7, hi, color, 3);
    }
    if (g.reference)
      plot += `<circle class="reference-point" cx="${x(g.t)}" cy="${y(g.v)}" r="10" fill="none" stroke="${blue}" stroke-width="2.5"/>`;
    if (g.referenceLabel) {
      const px = x(g.t), py = y(g.v);
      plot += line(px - 8, py + 7, px - 33, py + 39, blue, 1.4) +
        tx(px - 40, py + 45, g.referenceLabel, "end", "reference-label");
    }
    if (g.label)
      plot += tx(x(g.t) + (g.anchor === "end" ? -9 : 9), y(g.v) - 24, g.label, g.anchor, "guide-value");
  });
  if (annotatedPoint) {
    const {t, v, label, curveLabel} = annotatedPoint;
    const px = x(t), py = y(v);
    const [lastTime, lastValue] = series[0].points.at(-1);
    plot += `<circle class="fixed-hazard-point" cx="${px}" cy="${py}" r="8" fill="none" stroke="${ink}" stroke-width="2.5"/>` +
      line(px + 5, py + 7, px + 18, py + 22, ink, 1.5) +
      tx(px + 18, py + 42, label, "middle", "hazard-point-label") +
      tx(x(lastTime) - 6, y(lastValue) - 11, curveLabel, "end", "hazard-curve-label");
  }
  if (interval?.drop) {
    const bx = Math.min(R - 5, x(interval.end) + 10);
    const a = y(interval.first), b = y(interval.last);
    plot += `<path class="survival-drop" d="M${bx-4} ${a}h8 M${bx} ${a}V${b} M${bx-4} ${b}h8" fill="none" stroke="${red}" stroke-width="3"/>`;
    if (interval.label) {
      plot += line(bx + 4, (a + b) / 2, bx + 34, b + 40, red, 1.4) +
        tx(bx + 40, b + 47, interval.label, "start", "drop-label");
    }
  }
  for (const g of censorTicks) plot += line(x(g.t), y(g.v)-9, x(g.t), y(g.v)+9, ink, 3.5);
  marks += `<g clip-path="url(#${id})">${plot}</g>`;
  if (direct) {
    const labels = series
      .map((v, i) => ({ name: v.label, at: y(v.points.at(-1)[1]), color: i ? ink : blue }))
      .sort((a, b) => a.at - b.at);
    let above = T - 25;
    for (const l of labels) {
      const at = Math.max(l.at, above + 31);
      marks +=
        line(R, l.at, R + 17, at, l.color, 1.3) + tx(width - 4, at + 7, l.name, "end", "fa-label");
      above = at;
    }
  }
  if (measure) {
    const a = x(measure[0]),
      b = x(measure[1]),
      Y = y(0.5) + 35;
    marks +=
      line(a, Y, b, Y, blue, 2) + line(a, Y - 6, a, Y + 6, blue, 2) + line(b, Y - 6, b, Y + 6, blue, 2);
  }
  const legend =
    !direct && series.some((s) => s.label)
      ? `<div class="plot-labels">${series.map((s, i) => (s.label ? `<span><i class="swatch ${i ? "other" : ""}"></i>${s.label}</span>` : "")).join("")}</div>`
      : "";
  return svg(width, height, marks, variable + "، " + unit) + legend;
}
curve.serial = 0;
function lanes(rows, { xmax = 12, mark, unit = "ماه از آغاز بیکاری", axis = true } = {}) {
  const W = 920,
    L = 70,
    R = 735,
    Y = (i) => 185 + (i - (rows.length - 1) / 2) * Math.min(80, 295 / Math.max(1, rows.length - 1));
  const x = d3.scaleLinear([0, xmax], [L, R]);
  let body = "";
  if (mark !== undefined) body += line(x(mark), 15, x(mark), 373, blue, 2, 'stroke-dasharray="5 6"');
  rows.forEach((r, i) => {
    const y = Y(i),
      color = r.color || ink;
    body += `<g opacity="${r.fade ? 0.36 : 1}">` + line(x(r.start || 0), y, x(r.end), y, color, 4);
    if (r.range)
      body += `<rect x="${x(r.range[0])}" y="${y - 11}" width="${x(r.range[1]) - x(r.range[0])}" height="22" fill="${blue}" opacity=".2"/>`;
    if (r.event === 1) body += dot(x(r.end), y, 8, red);
    if (r.event === 0) body += line(x(r.end), y - 13, x(r.end), y + 13, muted, 4);
    if (r.start) body += line(x(r.start), y - 10, x(r.start), y + 10, color, 3);
    body += tx(907, y + 7, r.name, "end", "fa-label") + "</g>";
  });
  if (axis) {
    [0, xmax / 4, xmax / 2, (3 * xmax) / 4, xmax].forEach(
      (t) => (body += tx(x(t), 399, Number(t.toFixed(2)))),
    );
    body += line(L, 365, R, 365, grid, 1.5) + tx(400, 435, unit, "middle", "fa-label");
  }
  return svg(W, 450, body, unit);
}
const emp = [[0, 1], ...km.map((r) => [r.time, r.survival])];

const nelson = [[0, 0], ...km.map((r) => [r.time, r.cumulative])];
const kmgroup = (i, col) => analysis.groups[i].curve.map((v) => [v[0], v[col]]);
const groupname = ["بدون کمک مالی", "با کمک مالی"];
function observed(col = 1, subset = 2) {
  const sel = subset === 2 ? [1, 0] : [subset];
  return curve({
    direct: true,
    xmax: 52,
    xticks: [0, 13, 26, 39, 52],
    ymax: col === 1 ? 1 : 0.4,
    unit: "هفته پس از آزادی",
    variable: col === 1 ? "Ŝ(t)" : "Ĥ(t)",
    series: sel.map((i) => step(kmgroup(i, col), groupname[i])),
  });
}
const twin = (...items) =>
  `<div class="twin-plots">${items.map(([name, plot]) => `<section><h2>${name}</h2>${plot}</section>`).join("")}</div>`;
const short = { width: 575, height: 330 };
const calc = (s) => `<div class="prominent-math" dir="ltr">${M(s)}</div>`;
const note = (t) => `<p class="figure-note">${t}</p>`;
const sheet = (head, rows, selectedRow = -1) =>
  `<table class="evidence-table"><thead><tr>${head.map((h) => "<th>" + h + "</th>").join("")}</tr></thead><tbody>${rows.map((row, i) => (i === selectedRow ? '<tr class="ledger-current">' : "<tr>") + row.map((v) => "<td>" + v + "</td>").join("") + "</tr>").join("")}</tbody></table>`;
const seed = () => {
  let a = 2081;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
};
const rand = seed();
const cohort = d3
  .range(100)
  .map((i) => ({ high: i < 50, exit: -Math.log(1 - rand()) / (i < 50 ? 0.22 : 0.045) }));
export function mixture(t) {
  const live = cohort.filter((p) => p.exit > t),
    h = live.filter((p) => p.high).length;
  return { h, n: live.length, rate: (h * 0.22 + (live.length - h) * 0.045) / live.length };
}
function frailty(s) {
  const t = s.simTime,
    stat = mixture(t);
  let marks = "";
  cohort.forEach((p, i) => {
    const x = 28 + (i % 10) * 32,
      y = 30 + Math.floor(i / 10) * 31,
      c = p.exit > t ? (p.high ? blue : ink) : grid;
    marks += p.high
      ? `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" fill="${c}"/>`
      : dot(x, y, 8, c);
  });
  const H = (u) =>
    (0.22 * Math.exp(-0.22 * u) + 0.045 * Math.exp(-0.045 * u)) /
    (Math.exp(-0.22 * u) + Math.exp(-0.045 * u));
  return (
    twin(
      [
        "افرادِ باقی‌مانده",
        svg(345, 345, marks, "ترکیب افراد") + note("مربع آبی، مخاطرهٔ بالاتر　/　دایره، مخاطرهٔ کمتر"),
      ],
      [
        "مخاطرهٔ جمعیت",
        curve({
          ...short,
          xmax: 18,
          ymax: 0.15,
          variable: "h(t)",
          series: [model(H, "مخلوط نظری", { max: 18 })],
          guides: [{ t, v: H(t) }],
        }),
      ],
    ) +
    note(`ماه ${fa(t)}　/　${fa(stat.n)} نفر باقی مانده‌اند؛ ${fa(stat.h)} نفر از گروه پرمخاطره‌اند.`)
  );
}
function residualPlot() {
  const p = analysis.cox.ageResiduals,
    W = 875,
    H = 382,
    x = d3.scaleLinear([0, 52], [70, 840]),
    ext = d3.extent(p, (d) => d[1]),
    y = d3.scaleLinear(ext, [H - 62, 36]).nice();
  let marks = "";
  y.ticks(4).forEach(
    (n) => (marks += line(70, y(n), 840, y(n), n === 0 ? ink : grid, 1.2) + tx(56, y(n) + 6, n, "end")),
  );
  [0, 13, 26, 39, 52].forEach((n) => (marks += tx(x(n), H - 31, n)));
  p.forEach(([a, b]) => (marks += dot(x(a), y(b), 4, "#a4a39c")));
  const bins = [0, 13, 26, 39].map((a) => {
    let b = p.filter((d) => d[0] > a && d[0] <= a + 13);
    return [d3.mean(b, (d) => d[0]), d3.mean(b, (d) => d[1])];
  });
  marks += `<path d="${d3
    .line()
    .x((d) => x(d[0]))
    .y((d) => y(d[1]))(bins)}" fill="none" stroke="${blue}" stroke-width="4"/>`;
  bins.forEach(([a, b]) => (marks += dot(x(a), y(b), 6, blue)));
  return (
    svg(
      W,
      H,
      marks + tx(440, H - 1, "هفتهٔ رویداد", "middle", "fa-label"),
      "باقیماندهٔ شونفلد مقیاس‌شده برای سن",
    ) + note("هر نقطه یک رویداد است. خط آبی میانگین چهار بازهٔ سیزده‌هفته‌ای را وصل می‌کند.")
  );
}
const phPair = (s) => {
  const h = (t) => 0.045 + 0.006 * t,
    H = (t) => 0.045 * t + 0.003 * t * t;
  return twin(
    [
      "مخاطرهٔ لحظه‌ای",
      curve({
        ...short,
        ymax: 0.2,
        variable: "h(t)",
        series: [model(h, "گروه مرجع"), model((t) => 1.5 * h(t), "گروه مقایسه")],
      }),
    ],
    [
      "احتمال بقا",
      s.step
        ? curve({
            ...short,
            series: [
              model((t) => Math.exp(-H(t)), "گروه مرجع"),
              model((t) => Math.exp(-1.5 * H(t)), "گروه مقایسه"),
            ],
          })
        : '<div class="hr-example"><strong>۱٫۵</strong><span>۵۰ درصد مخاطرهٔ بیشتر</span></div>',
    ],
  );
};
function truncated(step) {
  const x = d3.scaleLinear([0, 12], [80, 700]);
  let p = "";
  const row = (t, end, y, event, opacity = 1) =>
    '<g opacity="' +
    opacity +
    '">' +
    line(x(t), y, x(end), y, ink, 3) +
    (event ? dot(x(end), y, 7, red) : line(x(end), y - 9, x(end), y + 9, muted, 4)) +
    (t ? line(x(t), y - 8, x(t), y + 8, ink, 2) : "") +
    "</g>";
  const boundary = x(4);
  p += line(boundary,55,boundary,316,blue,2,'stroke-dasharray="5 6"') + tx(boundary,40,"ماه ورود · ۴","middle","fa-label");
  [[2,true],[7,true],[11,false]].forEach(([end,event],i)=>{
    const y=108+i*84;
    p+=tx(45,y+6,["X","A","B"][i]);
    if(step && end>=4){
      p+=line(x(0),y,boundary,y,muted,2,'stroke-dasharray="4 5"')+row(4,end,y,event);
    }else p+=row(0,end,y,event,step ? 0.23 : 1);
    p+=tx(894,y+8,step?(end<4?"خارج از نمونه":"وارد نمونه شد"):"عضو جمعیت","end","fa-label");
  });
  [0, 2, 4, 6, 8, 10, 12].forEach((t) => (p += tx(x(t), 366, t)));
  return svg(
    920,
    407,
    p + tx(395, 400, "زمان از شروع بیکاری (ماه)", "middle", "fa-label"),
    "مقایسهٔ سانسور راست و ورود تأخیری",
  );
}
function weights(step) {
  let p = "";
  [1, 2, 3].forEach((w, i) => {
    const y = 55 + i * 77;
    p +=
      tx(65, y + 7, "ABC"[i], "middle", "tick") +
      line(108, y, 108 + w * 186, y, step && i === 2 ? blue : ink, 13) +
      tx(156 + w * 186, y + 7, String(w));
    if (step && i === 2) p += dot(108 + w * 186, y, 10, red);
  });
  return (
    svg(906, 251, p, "وزن نسبی سه فرد حاضر در مجموعه") +
    (step ? calc("P(C\\mid R)=3/(1+2+3)=1/2") : note("طول هر خط با وزن نسبی فرد متناسب است."))
  );
}
const familyName = { Weibull: "وایبل", LogNormal: "لگ‌نرمال", LogLogistic: "لگ‌لجستیک" };
export const graphics = {
  swarm: (s) => riskFigure(0, s.step ? 8 : 1, false),
  censor: () =>
    lanes([
      { end: 3, range: [0, 3], name: "سانسور چپ" },
      { start: 3, end: 6, range: [3, 6], name: "بازه‌ای" },
      { end: 12, event: 0, name: "سانسور راست" },
    ]),
  trunc: (s) => truncated(s.step),
  split: () =>
    lanes(
      [
        { end: 3, event: 0, name: "پیش از مهارت‌آموزی" },
        { start: 3, end: 6, event: 1, name: "پس از شروع دوره" },
      ],
      { mark: 3 },
    ),
  exposure: () =>
    lanes(
      [
        { end: 6, event: 1, name: "کدگذاری نادرست", color: muted },
        { end: 3, name: "شرکت در دوره = ۰" },
        { start: 3, end: 6, event: 1, name: "شرکت در دوره = ۱" },
      ],
      { mark: 3 },
    ),

  median: () => curve({ series: [step(emp, "هشت فرد بیکار")], guides: [{ t: 6, v: 0.5 }] }),
  na: () => curve({ ymax: 1.5, variable: "Ĥ(t)", series: [step(nelson, "نلسون–آلن")] }),
  dual: (s) => {
    const j = Math.min(s.step + 1, km.length),
      r = km[j - 1];
    const survival = curve({
      ...short,
      series: [step(emp.slice(0, j + 1), "")],
      guides: [{ t: r.time, v: r.survival }],
    });
    const hazard = curve({
      ...short,
      ymax: 1.5,
      variable: "Ĥ(t)",
      series: [step(nelson.slice(0, j + 1), "")],
      guides: [{ t: r.time, v: nelson[j][1] }],
    });
    return twin(
      ["میزان مخاطره تجمعی", hazard + calc("\\widehat H(t)=\\sum d_j/n_j")],
      ["تابع بقا", survival + calc("\\widehat S(t)=\\prod(1-d_j/n_j)")],
    );
  },
  ci: (opts = {}) =>
    curve({
      xmax: 52,
      xticks: [0, 13, 26, 39, 52],
      unit: "هفته پس از آزادی",
      series: [step(kmgroup(1, 1), "گروه دریافت کمک مالی")],
      band: analysis.groups[1].curve.map((d) => [d[0], d[3], d[4]]),
      ...opts,
    }),
  groups: () => observed(),
  groupNa: () => observed(2),
  logrank: (s) =>
    s.step === 0
      ? observed()
      : s.step === 1
        ? sheet(
            ["هفتهٔ ۲۰", "در معرض خطر", "رویداد", "مورد انتظار"],
            [
              ["بدون کمک", "۱۹۶", "۱", "۲٫۴۷"],
              ["با کمک", "۲۰۱", "۴", "۲٫۵۳"],
            ],
          )
        : calc("\\chi^2_1=3.838,\\quad p=0.05012"),
  profile: () =>
    curve({
      direct: true,
      xmax: 52,
      xticks: [0, 13, 26, 39, 52],
      unit: "هفته پس از آزادی",
      series: [
        step(
          analysis.cox.prediction.map((d) => [d[0], d[2]]),
          "با کمک مالی",
        ),
        step(
          analysis.cox.prediction.map((d) => [d[0], d[1]]),
          "بدون کمک مالی",
        ),
      ],
    }),
  counts: () =>
    sheet(
      ["وضعیت", "بدون کمک مالی", "با کمک مالی"],
      [
        ["ورود به مطالعه", "۲۱۶", "۲۱۶"],
        ["بازداشت مجدد", "۶۶", "۴۸"],
        ["سانسور راست", "۱۵۰", "۱۶۸"],
      ],
    ),
  phPair,
  crossing: () =>
    curve({
      variable: "h(t)",
      ymax: 0.22,
      series: [model((t) => 0.055 + 0.009 * t, "گروه اول"), model((t) => 0.17 - 0.009 * t, "گروه دوم")],
    }),
  base: () =>
    curve({
      variable: "h(t)",
      ymax: 0.22,
      series: [
        model((t) => 0.06 + 0.007 * t, "نمایهٔ مرجع"),
        model((t) => 1.4 * (0.06 + 0.007 * t), "نمایهٔ دوم"),
      ],
    }),
  partial: (s) =>
    s.step === 2
      ? calc("L(\\beta)=\\prod_{j}\\frac{e^{X_{(j)}\\beta}}{\\sum_{i\\in R_j}e^{X_i\\beta}}")
      : weights(s.step),
  expGomp: () =>
    curve({
      variable: "h(t)",
      ymax: 0.25,
      series: [model(() => 0.07, "نمایی"), model((t) => 0.07 * Math.exp(0.1 * t), "گومپرتز")],
    }),
  aft: (s) => {
    const med = 4,
      r = s.tr,
      F = (t) => Math.exp(-Math.log(2) * (t / med) ** 1.5);
    return curve({
      measure: [med, med * r],
      series: [model(F, "مرجع"), model((t) => F(t / r), "گروه مقایسه")],
      guides: [
        { t: med, v: 0.5 },
        { t: med * r, v: 0.5 },
      ],
    });
  },
  tails: () => {
    const phi = (z) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
    const normalTail = (z) => {
      let a = Math.abs(z),
        p = 1 / (1 + 0.2316419 * a),
        q =
          phi(a) *
          p *
          (0.31938153 + p * (-0.356563782 + p * (1.781477937 + p * (-1.821255978 + p * 1.330274429))));
      return z >= 0 ? q : 1 - q;
    };
    return curve({
      variable: "h(t)",
      ymax: 0.4,
      series: [
        model(
          (t) => (t ? phi(Math.log(t / 4) / 0.8) / (0.8 * t * normalTail(Math.log(t / 4) / 0.8)) : 0),
          "لگ‌نرمال",
        ),
        model((t) => ((2 / 4) * (t / 4)) / (1 + (t / 4) ** 2), "لگ‌لجستیک"),
      ],
    });
  },
  fitTable: () =>
    sheet(
      ["خانواده", "AIC", "BIC"],
      Object.entries(analysis.aft).map(([m, v]) => [familyName[m], fa(v.aic, 2), fa(v.bic, 2)]),
    ),
  residual: residualPlot,
  frailty,
  riskTable: () =>
    sheet(
      ["هفته", ...["۰", "۱۳", "۲۶", "۳۹", "۵۲"]],
      groupname.map((n, i) => [n, ...analysis.groups[i].atRisk.map((x) => fa(x))]),
    ),
  phTest: () =>
    sheet(
      ["متغیر", "Stata", "Python", "R"],
      ["age", "wexp", "fin", "prio"].map((k, i) => [
        k,
        fa([0.0005, 0.0085, 0.8127, 0.9169][i], 4),
        fa(analysis.cox.ph[k], 4),
        fa([0.01010698, 0.04895909, 0.92462668, 0.5145524][i], 4),
      ]),
    ),
  modelPred: () =>
    sheet(
      ["مدل", "بدون کمک مالی", "با کمک مالی"],
      [
        [
          "کاکس",
          ...analysis.cox.prediction
            .at(-1)
            .slice(1)
            .map((v) => fa(v, 3)),
        ],
        ...Object.entries(analysis.aft).map(([n, m]) => [familyName[n], ...m.s52.map((v) => fa(v, 3))]),
      ],
    ),
};
