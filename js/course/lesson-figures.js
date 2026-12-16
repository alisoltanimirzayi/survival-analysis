import { fa, people, km, kaplanMeier, exactEstimate, actuarial, curveAt, rossiLogrank } from "../calculations.js";
import {
  analysis,
  graphics,
  model,
  M,
  curve,
  step,
  sheet,
  note,
  calc,
  short,
  twin,
} from "./graphics.js";
import { populationModel } from "./hazard-model.js";
import { riskFigure } from "../figures.js";
import { structureRecords } from "./structure-content.js";
import csv from "../../data/rossi.csv";

const raw = d3.csvParse(csv, d3.autoType),
  strata = ["بدون کمک", "با کمک"];
export { raw as rossiRecords };
const fmt = (x, n = 4) => fa(x, n);
const inline = (t) => '<bdi class="lesson-math">' + M(t) + "</bdi>";
const band = (v, label, other) =>
  '<div class="lesson-partition" dir="ltr"><i style="width:' +
  v * 100 +
  '%"></i></div><div class="partition-key"><span>' +
  label +
  "</span><span>" +
  other +
  "</span></div>";
const questions = (rows) =>
  '<div class="lesson-list">' +
  rows.map(([name, meaning]) => "<div><b>" + name + "</b><span>" + meaning + "</span></div>").join("") +
  "</div>";
const durationTable = (rows) =>
  sheet(
    ["فرد", "ماه مشاهده", "وقوع رویداد"],
    rows.map((p) => [
      '<bdi data-record-key="eight-' + p.id + '">' + p.id + "</bdi>",
      fa(p.month ?? p.duration),
      fa(p.event),
    ]),
  );
const ledger = (rows, head, fields) =>
  sheet(
    head,
    rows.map((r) => fields.map((k) => fmt(r[k]))),
  );
const at = (t) => km.find((r) => r.time === t);
const eventRows = km.filter((r) => r.events);
const emp = (rows, col) => [[0, col === "survival" ? 1 : 0], ...rows.map((r) => [r.time, r[col]])];
const riskName = "افراد در معرض خطر";
const seriesChart = (col, opts = {}) =>
  curve({
    ymax: col === "survival" ? 1 : 1.5,
    variable: col === "survival" ? "Ŝ(t)" : "Ĥ(t)",
    series: [step(emp(km, col), "")],
    ...opts,
  });
const rosChart = (col, opts = {}) =>
  curve({
    xmax: 52,
    xticks: [0, 13, 26, 39, 52],
    ymax: col === 1 ? 1 : 0.4,
    variable: col === 1 ? "Ŝ(t)" : "Ĥ(t)",
    unit: "هفته پس از آزادی",
    series: analysis.groups.map((g, i) =>
      step(
        g.curve.map((r) => [r[0], r[col]]),
        strata[i],
      ),
    ),
    ...opts,
  });
const rossAt26 = analysis.groups.map(g => curveAt(g.curve, 26));
function exponentialFamily(compact = false) {
  const rates = [0.10, 0.05, 0.20];
  return curve({
    ...(compact ? { width:660, height:280 } : {}),
    direct:true, unit:"مدت بیکاری (ماه)", variable:"S(t)",
    series:rates.map(rate => model(populationModel({rate:6 * rate}).S, "λ = " + rate.toFixed(2))),
  });
}
const groupTable = () =>
  sheet(
    ["گروه", "هفتهٔ ۰", "۱۳", "۲۶", "۳۹", "۵۲"],
    analysis.groups.map((g, i) => [strata[i], ...g.atRisk.map((v) => fa(v))]),
  );
const readWeeks = (groups) =>
  sheet(
    ["گروه", "بقا تا هفتهٔ ۲۶", "بقا تا هفتهٔ ۵۲"],
    groups.map(([name, data]) => [name, ...[26, 52].map((t) => fa(100 * curveAt(data, t)[1], 1) + "٪")]),
  );
const logrank = rossiLogrank(raw);
const week20 = logrank.rows.find(row => row.week === 20);
const total = logrank.totals;
const signed = (value, digits) =>
  '<bdi dir="ltr">' + (value > 0 ? "+" : "") + fa(value, digits) + "</bdi>";
const lrTable = (expected = false, difference = false) => {
  const { riskAid, risk, events, observed } = week20;
  const groups = [
    ["با کمک مالی", riskAid, observed, week20.expected],
    ["بدون کمک مالی", risk - riskAid, events - observed, events - week20.expected],
  ];
  return sheet(
    ["گروه", "در معرض خطر", "بازداشت مشاهده‌شده", ...(expected ? ["مورد انتظار"] : []), ...(difference ? ["اختلاف"] : [])],
    [...groups.map(([group, n, o, e]) =>
      [group, fa(n), fa(o), ...(expected ? [fa(e, 4)] : []), ...(difference ? [signed(o - e, 4)] : [])]),
      ["مجموع", fa(risk), fa(events), ...(expected ? [fa(events)] : []), ...(difference ? ["۰"] : [])]],
    difference ? 0 : -1,
  );
};

function eventTimeTable({ showTotal = false, variance = false } = {}) {
  const headers = ["هفته", "در خطر<br>با کمک", "در خطر<br>کل", "بازداشت<br>کل", "مشاهده", "انتظار", "اختلاف"];
  if (variance) headers.push("واریانس");
  const heading = '<thead><tr>' + headers.map(label => '<th scope="col">' + label + '</th>').join("") + '</tr></thead>';
  const renderRow = row => {
    const cells = [fa(row.riskAid), fa(row.risk), fa(row.events), fa(row.observed), fa(row.expected, 4), signed(row.difference, 4)];
    if (variance) cells.push(fa(row.variance, 4));
    return '<tr' + (row.week === 20 ? ' class="ledger-current"' : '') + '><th scope="row">' + fa(row.week) +
      '</th>' + cells.map(cell => '<td>' + cell + '</td>').join("") + '</tr>';
  };
  const footer = showTotal ? '<tfoot><tr><th scope="row" colspan="3">مجموع ' + fa(logrank.rows.length) + ' هفته</th><td>' +
    fa(total.events) + '</td><td>' + fa(total.observed) + '</td><td>' + fa(total.expected, 4) + '</td><td>' +
    signed(total.difference, 4) + '</td>' + (variance ? '<td>' + fa(total.variance, 4) + '</td>' : '') + '</tr></tfoot>' : '';
  const table = rows => '<table class="evidence-table lr-ledger">' + heading + '<tbody>' +
    rows.map(renderRow).join("") + '</tbody>' + footer + '</table>';
  const weeks = showTotal ? [1, 19, 20, 21, 52] : [19, 20, 21];
  const selected = logrank.rows.filter(row => weeks.includes(row.week));
  return '<div class="lr-register"><h3>بازداشت‌های گروه کمک مالی در هفته‌های وقوع رویداد</h3>' +
    '<div class="lr-excerpt">' + table(selected) + '</div>' +
    (showTotal ? '<details class="lr-details"><summary>جدول کامل ' + fa(logrank.rows.length) +
      ' هفته</summary><div class="lr-scroll" role="region" aria-label="جدول کامل هفته‌های وقوع بازداشت" tabindex="0">' +
      table(logrank.rows) + '</div></details>' : note("سه هفتهٔ پیاپی از میان ۴۹ هفتهٔ وقوع بازداشت")) + '</div>';
}

function chiSquareTailChart(stat) {
  // The density is unbounded at zero. Clip the curve at the top of the plotting region.
  const left = 44, right = 744, top = 27, bottom = 236, maximum = 10, ymax = 0.62;
  const density = x => Math.exp(-x / 2) / Math.sqrt(2 * Math.PI * x);
  const x = value => left + (right - left) * value / maximum;
  const y = value => bottom - (bottom - top) * density(value) / ymax;
  const pathFrom = start => d3.line()(d3.range(start, maximum, 0.02).concat(maximum).map(t => [x(t), y(t)]));
  const tail = pathFrom(stat) + 'L' + right + ',' + bottom + 'H' + x(stat) + 'Z';
  const ticks = [0, 2, 4, 6, 8, 10].map(t => '<path d="M' + x(t) + ' ' + bottom +
    'v6" stroke="var(--ink)"/><text x="' + x(t) + '" y="263" text-anchor="middle">' + fa(t) + '</text>').join('');
  return '<svg class="lr-tail" dir="ltr" viewBox="0 0 780 300" role="img" aria-label="توزیع کای‌دو با یک درجهٔ آزادی و احتمال مشاهدهٔ آماره‌ای به بزرگی آمارهٔ رُسی یا بزرگ‌تر">' +
    '<defs><clipPath id="lr-density-area"><rect x="' + left + '" y="' + top + '" width="' + (right-left) + '" height="' + (bottom-top) + '"/></clipPath></defs><g clip-path="url(#lr-density-area)">' +
    '<path d="' + tail + '" fill="var(--blue)"/><path d="' + pathFrom(0.005) + '" fill="none" stroke="var(--ink)" stroke-width="2.8"/></g>' +
    '<path d="M' + left + ' ' + bottom + 'H' + (right + 8) + '" stroke="var(--ink)"/>' + ticks +
    '<path d="M' + x(stat) + ' 166V' + bottom + '" stroke="var(--blue)" stroke-width="2" stroke-dasharray="4 4"/>' +
    '<text x="' + x(stat) + '" y="153" text-anchor="middle" fill="var(--blue)">χ² = ' + fa(stat, 4) + '</text>' +
    '<text x="400" y="294" text-anchor="middle" direction="rtl">آمارهٔ کای‌دو</text>' +
    '<text x="542" y="185" text-anchor="middle" fill="var(--blue)" direction="rtl">احتمالِ دُم راست</text>' +
    '<path d="M518 193 L' + x(5.1) + ' ' + (bottom - 2) + '" stroke="var(--blue)" fill="none"/></svg>';
}
const alternative = kaplanMeier(people.map((p) => (p.id === "E" ? { ...p, event: 0 } : p)));
const grouped = actuarial(people);
const sumTime = people.reduce((s, p) => s + Math.min(4, p.month), 0);
const inFour = people.filter((p) => p.month <= 4 && p.event).length;
const mathSum = (arr) => arr.join("+");
const factorsAt = eventRows.filter((r) => r.time <= 6);
const compareExercise = (changed) =>
  curve({
    series: [
      step(emp(km, "survival"), "ثبت اصلی"),
      ...(changed ? [step(emp(alternative, "survival"), "سانسور E")] : []),
    ],
    guides: [{ t: 6, v: (changed ? alternative : km).find((r) => r.time === 6).survival }],
  });
const reportTable = () => readWeeks(analysis.groups.map((g, i) => [strata[i], g.curve]));
const headers = ["ردیف", ...Object.keys(raw[0])];
const rawTable = () =>
  sheet(
    headers,
    raw.slice(0, 5).map((r, i) => [fa(i + 1), ...headers.slice(1).map((k) => fa(r[k]))]),
  );
const firstPair = () =>
  sheet(
    ["شناسه", "زمان (ماه)", "رویداد"],
    structureRecords.map((r) => [r.id, fa(r.duration), fa(r.event)]),
  );
const evtLegend = () =>
  '<div class="lesson-legend"><span><i class="event-mark"></i>یافتن شغل</span><span><i class="censor-mark"></i>پایان پیگیری</span></div>';
// Timelines on the risk slide use the same coordinates and source row keys.
const timePlot = (t, cursor) => riskFigure(t, 8, cursor) + evtLegend();
function segments() {
  const X = (t) => 65 + 65 * t;
  const lines = people
    .map((p, i) => {
      const y = 25 + 36 * i,
        end = X(Math.min(4, p.month));
      return (
        '<text x="20" y="' +
        (y + 6) +
        '">' +
        p.id +
        '</text><line x1="65" y1="' +
        y +
        '" x2="' +
        X(p.month) +
        '" y2="' +
        y +
        '" stroke="var(--grid)" stroke-width="2"/><line x1="65" y1="' +
        y +
        '" x2="' +
        end +
        '" y2="' +
        y +
        '" stroke="var(--blue)" stroke-width="5"/>' +
        (p.month <= 4
          ? p.event
            ? '<circle cx="' + end + '" cy="' + y + '" r="6" fill="var(--vermilion)"/>'
            : '<path d="M' + end + " " + (y - 8) + 'v16" stroke="var(--muted)" stroke-width="4"/>'
          : "")
      );
    })
    .join("");
  return (
    '<svg viewBox="0 0 900 334" role="img" aria-label="سهم هشت نفر در چهار ماه نخست">' +
    lines +
    '<path d="M325 9 V290" stroke="var(--blue)" stroke-dasharray="4 5"/>' +
    [0, 2, 4, 6, 8, 10, 12]
      .map((i) => '<text text-anchor="middle" x="' + X(i) + '" y="316">' + fa(i) + "</text>")
      .join("") +
    "</svg>" +
    note("ماه پس از شروع بیکاری · خط آبی، زمان سهم‌داده‌شده در مخرج")
  );
}
function bootstrap() {
  let seed = 501;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const g = raw.filter((r) => r.fin === 1);
  const series = Array.from({ length: 6 }, () => {
    const rows = kaplanMeier(
      g.map(() => {
        const r = g[Math.floor(rand() * g.length)];
        return { month: r.week, event: r.arrest };
      }),
    );
    return step(emp(rows, "survival"), "", { color: "#a6acd5", dashed:false });
  });
  series.push(
    step(
      analysis.groups[1].curve.map((r) => [r[0], r[1]]),
      "",
      { color: "var(--ink)", dashed:true },
    ),
  );
  return curve({ xmax: 52, xticks: [0, 13, 26, 39, 52], unit: "هفته پس از آزادی", variable: "Ŝ(t)", series });
}
const visual = {
  histories: () => graphics.trunc({ step: 0 }),
  eligible: () => graphics.trunc({ step: 1 }),
  personTime: segments,
  incidence: () => segments() + calc("2+3+6\\times4="+sumTime+"\\qquad "+inFour + "/" + sumTime + "\\approx " + (inFour / sumTime).toFixed(3)),
  hats: () =>
    sheet(
      ["کمیت", "در جامعه", "برآورد از نمونه"],
      [
        ["تابع بقا", inline("S(t)"), inline("\\widehat S(t)")],
        ["میزان مخاطره تجمعی", inline("H(t)"), inline("\\widehat H(t)")],
      ],
    ) + note("برای برآورد این توابع، آیا باید از ابتدا توزیع مشخصی برای زمان وقوع رویداد انتخاب کنیم؟"),
  exponentialFamily: () => exponentialFamily() +
    calc(String.raw`S(t)=e^{-\lambda t},\qquad \lambda>0`) +
    note("λ میزان یافتن شغل را تعیین می‌کند. در مثال بخش قبل مقدار آن ۰٫۱ بر ماه بود."),
  distributionChoice: () => twin(
    ["پارامتری · خانوادهٔ نمایی را انتخاب می‌کنیم", exponentialFamily(true) +
      note("منحنی‌های فرضی با سه میزان متفاوت. در مطالعه، میزان را از داده‌ها برآورد می‌کنیم.")],
    ["ناپارامتری · خانوادهٔ توزیع را از پیش تعیین نمی‌کنیم", seriesChart("survival", {width:660,height:280,unit:"مدت بیکاری (ماه)"}) +
      note("پیش‌نمایش کاپلان–مایر با پنج رویداد و سه سانسور. در اسلایدهای بعد این منحنی را می‌سازیم.")],
  ),
  complete: () => band(0.75, "شش نفر بدون رویداد", "دو نفر با رویداد") + calc("6/8=0.75"),
  earlyCensor: () => timePlot(4, true),
  chain: () =>
    questions([
      ["۱۰۰ نفر", "در آغاز دورهٔ فرضی"],
      ["۸۰ نفر", "در پایان بازهٔ اول بیکار مانده‌اند"],
      ["۶۰ نفر", "سه‌چهارمِ همان ۸۰ نفر در پایان بازهٔ دوم بیکارند"],
    ]) + calc("0.80\\times0.75=0.60"),
  factors: () =>
    sheet(
      ["ماه", riskName, "رویداد", "عامل بقای شرطی"],
      factorsAt.map((r) => [fa(r.time), fa(r.risk), fa(r.events), inline(exactEstimate(r.factor))]),
    ) + calc("1-d_j/n_j"),
  product: () =>
    calc(
      "\\widehat S(4)=" +
        factorsAt
          .slice(0, 2)
          .map((r) => exactEstimate(r.factor))
          .join("\\times") +
        "=" +
        exactEstimate(at(4).survival),
    ) +
    calc(
      "\\widehat S(6)=" +
        exactEstimate(at(4).survival) +
        "\\times" +
        exactEstimate(at(6).factor) +
        "=" +
        exactEstimate(at(6).survival),
    ) +
    calc("\\widehat S(t)=\\prod_{t_j\\le t}\\left(1-\\frac{d_j}{n_j}\\right)"),
  experimentBefore: () => compareExercise(false),
  experimentAfter: () =>
    compareExercise(true) +
    calc(
      "\\widehat S_{\\rm new}(6)=" +
        exactEstimate(at(4).survival) +
        "\\times" +
        exactEstimate(alternative.find((r) => r.time === 6).factor) +
        "=" +
        exactEstimate(alternative.find((r) => r.time === 6).survival),
    ) +
    '<button data-action="JUMP_TO_SLIDE" data-id="np-exercise" class="lesson-reset">بازنشانی مثال</button>',
  sixEstimate: () =>
    seriesChart("survival", { guides: [{ t: 6, v: at(6).survival }] }) +
    calc("1-\\widehat S(6)=1-" + exactEstimate(at(6).survival) + "=" + (1 - at(6).survival).toFixed(4)),
  medianCurve: () => graphics.median(),
  increments: () =>
    sheet(
      ["ماه", riskName, "رویداد", "افزایش مخاطره"],
      eventRows.map((r) => [fa(r.time), fa(r.risk), fa(r.events), inline(exactEstimate(r.events / r.risk))]),
    ),
  sum: () =>
    seriesChart("cumulative") +
    calc(
      "\\widehat H(t)=\\sum_{t_j\\le t}\\frac{d_j}{n_j}\\quad\\widehat H(6)=" +
        mathSum(factorsAt.map((r) => exactEstimate(r.events / r.risk))) +
        "\\approx" +
        at(6).cumulative.toFixed(3),
    ),
  pairedStep: (s) => {
    const rows = km.slice(0, s.step + 1),
      r = rows.at(-1);
    const current = (col, title) => [
      title,
      seriesChart(col, { ...short, series: [step(emp(rows, col), "")], guides: [{ t: r.time, v: r[col] }] }),
    ];
    return (
      twin(current("survival", "برآورد بقا"), current("cumulative", "برآورد میزان مخاطره تجمعی")) +
      ledger(
        [r],
        ["ماه", "حاضر", "رویداد", "سانسور", "عامل بقا", "بقا", "افزایش مخاطره", "میزان مخاطره تجمعی"],
        ["time", "risk", "events", "censored", "factor", "survival", "increment", "cumulative"],
      )
    );
  },
  parallel: () =>
    twin(
      ["احتمال ادامهٔ بیکاری", seriesChart("survival", { ...short, guides: [{ t: 6, v: at(6).survival }] })],
      ["میزان مخاطره تجمعی", seriesChart("cumulative", { ...short, guides: [{ t: 6, v: at(6).cumulative }] })],
    ),
  grouped: () =>
    sheet(
      ["بازهٔ ماه", "حاضر در آغاز", "رویداد", "سانسور"],
      grouped.map((r) => [
        "<bdi>(" + fa(r.start) + "، " + fa(r.end) + "]</bdi>",
        fa(r.risk),
        fa(r.events),
        fa(r.censored),
      ]),
    ),
  actuarial: () =>
    sheet(
      ["پایان بازه", "مخرج مؤثر", "بقای شرطی", "بقای تجمعی", "کاپلان–مایر"],
      grouped.map((r) => [
        fa(r.end),
        fa(r.effective),
        fmt(r.factor),
        fmt(r.survival),
        fmt(at(r.end).survival),
      ]),
    ) + calc("n^*=n-c/2\\qquad p=1-d/n^*"),
  groupNeed: () => durationTable(people) + note("برای مقایسهٔ دو منحنی، به مطالعهٔ رُسی می‌رویم که در آن گروه هر فرد مشخص است."),
  rossiHistory: () => `
    <div class="rossi-history">
      <section>
        <h2>بالتیمور، مریلند · اوایل دههٔ ۱۹۷۰ میلادی</h2>
        <p>در ماه‌های نخست پس از آزادی از زندان، بسیاری از افراد باید پیش از آنکه شغلی پیدا کنند، راهی برای تأمین هزینه‌های زندگی می‌یافتند.</p>
        <p>پژوهشگران با حمایت وزارت کار آمریکا بررسی کردند که آیا کمک مالی موقت می‌تواند بازگشت این افراد به جامعه را آسان‌تر کند و احتمال بازداشت مجدد را کاهش دهد.</p>
      </section>
      <section class="rossi-source" lang="en" dir="ltr">
        <h2>LIFE</h2><p>Living Insurance for Ex-Prisoners</p>
        <div class="rossi-citation"><cite>Money, Work, and Crime: Experimental Evidence</cite>
        <p>Peter H. Rossi, Richard A. Berk &amp; Kenneth J. Lenihan</p>
        <p>Academic Press · 1980</p></div>
      </section>
    </div>`,
  rossiDesign: () => {
    const branch = (fin, label) => `<div><strong>${fa(analysis.groups[fin].atRisk[0])}</strong>
      <span>${label}</span><bdi dir="ltr">fin = ${fin}</bdi></div>`;
    return `<div class="rossi-design"><section class="rossi-assignment">
      <h2>تخصیص کمک مالی</h2>
      <div class="rossi-tree"><b>${fa(raw.length)} نفر</b><div class="rossi-branches">
        ${branch(1,"با کمک مالی")}${branch(0,"بدون کمک مالی")}</div></div>
      <p>کمک مالی طبق شرایط برنامه هفته‌ای ۶۰ دلار برای ۱۳ هفته بود. در هر شاخه، به ۱۰۸ نفر خدمات کاریابی هم پیشنهاد شد.</p>
      </section><section class="rossi-variables">${sheet(["مفهوم", "تعریف در مطالعهٔ رُسی"], [
        ["افراد مورد مطالعه", "۴۳۲ مرد آزادشده از زندان"],
        ["مبدأ زمان", "روز آزادی از زندان"],
        ["رویداد", "نخستین بازداشت مجدد ثبت‌شده"],
        ["واحد زمان", "هفته"],
        ["دورهٔ پیگیری", "حداکثر ۵۲ هفته"],
        ["سانسور راست", "پایان پیگیری بدون ثبت بازداشت مجدد"],
        ["متغیر گروه‌بندی", "تخصیص یا عدم تخصیص کمک مالی"],
      ])}
      <p>«بقا» یعنی گذر زمان پس از آزادی بدون ثبت بازداشت مجدد. بازداشت به‌تنهایی ارتکاب جرم تازه یا محکومیت را ثابت نمی‌کند.</p>
      </section></div>`;
  },
  resample: bootstrap,
  readCI: () => {
    const r = rossAt26[1];
    return (
      graphics.ci({
        variable:"Ŝ(t)", series:[step(analysis.groups[1].curve.map(row=>[row[0],row[1]]), "", {color:"var(--ink)", dashed:true})],
        guides:[{t:26, v:r[1], range:[r[3],r[4]], color:"var(--ink)"}],
      }) +
      note(
        "هفتهٔ ۲۶ · برآورد " +
          fa(r[1] * 100, 1) +
          "٪، فاصلهٔ ۹۵٪ از " +
          fa(r[3] * 100, 1) +
          "٪ تا " +
          fa(r[4] * 100, 1) +
          "٪",
      ) +
      sheet(
        ["هفته", "۰", "۱۳", "۲۶", "۳۹", "۵۲"],
        [["در معرض خطر · گروه کمک مالی", ...analysis.groups[1].atRisk.map((x) => fa(x))]],
      )
    );
  },
  groups: () => rosChart(1, {
    height:325,
    guides:rossAt26.map((r,i) => ({t:26,v:r[1],color:i ? "var(--ink)" : "var(--blue)"})),
  }) + sheet(["بقا تا هفتهٔ ۲۶", "بدون تخصیص کمک مالی", "با تخصیص کمک مالی"], [
    ["بدون بازداشت مجدد", ...rossAt26.map(r => fa(100 * r[1],1) + "٪")],
  ]),
  lrOverview: () => visual.groups() + calc("H_0:\\ S_1(t)=S_0(t)\\quad (\\forall\\,t)"),
  lrCounts: () => lrTable(),
  lrExpected: () => {
    const { riskAid, risk, events, expected } = week20;
    return lrTable(true) + calc("E_{1j}=d_j\\times n_{1j}/n_j") +
      calc(String.raw`\displaystyle E_{1,20}=${events}\times\frac{${riskAid}}{${risk}}\approx ${expected.toFixed(4)}`) + calc(String.raw`\displaystyle E_{0,20}=${events}\times\frac{${risk-riskAid}}{${risk}}\approx ${(events-expected).toFixed(4)}`) +
      note("در زمان j، شمار کل رویدادها dⱼ، شمار حاضران گروه کمک n₁ⱼ و شمار کل حاضران nⱼ است. E₁ⱼ تعداد مورد انتظار در گروه کمک است.");
  },
  lrDifference: () => lrTable(true, true) +
    calc(String.raw`O_{20}-E_{20}\approx ${week20.observed}-${week20.expected.toFixed(4)}=+${week20.difference.toFixed(4)}`) +
    note("تعداد مشاهده‌شده یک شمارش است. تعداد مورد انتظار یک میانگین است و می‌تواند کسری باشد."),
  lrEventRows: () => eventTimeTable(),
  lrTotals: () => eventTimeTable({ showTotal: true }) +
    calc(String.raw`U=\sum_j(O_j-E_j) \approx ${total.observed}-${total.expected.toFixed(6)}=${total.difference.toFixed(6)}`),
  lrVariance: () => {
    const { riskAid, risk, events, variance } = week20;
    return lrTable() + calc(String.raw`\displaystyle V_j=\frac{n_{1j}\,n_{0j}\,d_j\,(n_j-d_j)}{n_j^2(n_j-1)}`) +
      calc(String.raw`\displaystyle V_{20}=\frac{${riskAid}\times ${risk-riskAid}\times ${events}\times ${risk-events}}{${risk}^2\times ${risk-1}}\approx ${variance.toFixed(6)}`) +
      '<details class="lr-details lr-derivation"><summary>مطالعهٔ تکمیلی · این فرمول از کجا می‌آید؟</summary>' +
      '<p>از میان افراد در معرض خطر، به تعداد بازداشت‌ها افراد را بدون جایگذاری انتخاب کنید. اگر سهم گروه کمک را q بنامیم، واریانس شمار اعضای این گروه در انتخاب‌ها برابر است با</p>' +
      calc(String.raw`q=\frac{n_{1j}}{n_j},\qquad V_j=d_jq(1-q)\frac{n_j-d_j}{n_j-1}`) +
      '<p>عامل آخر اثر انتخاب بدون جایگذاری را وارد می‌کند. با یک نفر در معرض خطر، واریانس صفر است.</p></details>';
  },
  lrVarianceTotals: () => eventTimeTable({ showTotal: true, variance: true }) +
    calc(String.raw`U\approx ${total.difference.toFixed(6)} \qquad V=\sum_j V_j\approx ${total.variance.toFixed(6)}`),
  lrStatistic: () => sheet(["مشاهده", "انتظار", "مجموع اختلاف‌ها (U)", "مجموع واریانس‌ها (V)"],
    [[fa(total.observed), fa(total.expected, 6), signed(total.difference, 6), fa(total.variance, 6)]]) +
    calc(String.raw`\displaystyle \chi^2=\frac{U^2}{V}=\frac{\big[\sum_j(O_j-E_j)\big]^2}{\sum_j V_j}`) +
    calc(String.raw`\displaystyle \chi^2\approx\frac{(${total.difference.toFixed(6)})^2}{${total.variance.toFixed(6)}}\approx ${logrank.stat.toFixed(6)}`),
  lrPValue: () => '<h3 class="lr-chart-title">توزیع آماره تحت فرض صفر · یک درجهٔ آزادی</h3>' +
    chiSquareTailChart(logrank.stat) +
    calc(String.raw`p=P\!\left(\chi^2_{1}\geq ${logrank.stat.toFixed(6)}\right)\approx ${logrank.p.toFixed(6)}`) +
    note("ناحیهٔ آبی احتمال مشاهدهٔ آماره‌ای به این بزرگی یا بزرگ‌تر را تحت فرض صفر نشان می‌دهد."),
  methods: () => `<div class="methods-summary">
    <h2>برآورد در مثال بیکاری</h2>${sheet(["پرسش دربارهٔ هشت فرد", "روش یا کمیت"],[
      ["تا ماه ششم چه سهمی هنوز بیکارند؟", "تابع بقای کاپلان–مایر"],
      ["مدت معمول بیکاری چقدر است؟", "میانهٔ بقای برآوردی"],
      ["مخاطره تا هر ماه چقدر انباشته شده است؟", "نلسون–آلن"],
      ["اگر فقط بازهٔ زمانی ثبت شده باشد؟", "جدول عمر"],
    ])}<h2>مقایسه در مطالعهٔ رُسی</h2>${sheet(["پرسش دربارهٔ دو گروه", "روش یا کمیت"],[
      ["تجربهٔ بقا در هر گروه چگونه است؟", "کاپلان–مایر برای هر گروه"],
      ["برآورد در یک هفته چقدر دقیق است؟", "فاصلهٔ اطمینان نقطه‌ای"],
      ["آیا توابع بقای جامعه در دو گروه برابرند؟", "آزمون لگ‌رنک"],
    ])}</div>`,
  workBrief: () =>
    questions([
      ["کل نمونه", "بقا در هفته‌های ۲۶ و ۵۲ چقدر است؟"],
      ["دو گروه مالی", "منحنی‌های بقا چه تفاوتی دارند؟"],
      ["میزان مخاطره تجمعی", "مخاطره در هر گروه چگونه انباشته می‌شود؟"],
      ["شواهد آماری", "اختلاف منحنی‌ها با فرض برابری چقدر سازگار است؟"],
    ]),
  rawRossi: () => rawTable() + calc("\\mathrm{week}\\mapsto Y_i\\qquad\\mathrm{arrest}\\mapsto\\delta_i"),
  audit: () =>
    sheet(
      ["گروه", "افراد", "بازداشت مجدد", "سانسور"],
      [
        ...analysis.groups.map((g, i) => [strata[i], fa(g.n), fa(g.events), fa(g.n - g.events)]),
        ["مجموع", fa(analysis.n), fa(analysis.events), fa(analysis.n - analysis.events)],
      ],
    ) + note("دامنهٔ زمانی مشاهده ۱ تا ۵۲ هفته است. در این فایل مقدار مفقود ثبت نشده است."),
  pooled: () =>
    curve({
      xmax: 52,
      xticks: [0, 13, 26, 39, 52],
      unit: "هفته پس از آزادی",
      variable: "Ŝ(t)",
      censorTicks: [{ t: 52, v: curveAt(analysis.pooled, 52)[1] }],
      series: [
        step(
          analysis.pooled.map((r) => [r[0], r[1]]),
          "",
        ),
      ],
      guides: [26, 52].map((t) => ({ t, v: curveAt(analysis.pooled, t)[1] })),
    }) +
    note("محور عمودی · احتمال برآوردی تجربه‌نکردن بازداشت مجدد") +
    readWeeks([["کل نمونه", analysis.pooled]]),
  groupRead: () => rosChart(1) + reportTable(),
  groupRisk: () => rosChart(1) + groupTable(),
  groupDual: () =>
    twin(["احتمال بدون بازداشت ماندن", rosChart(1, short)], ["میزان مخاطره تجمعی بازداشت", rosChart(2, short)]),
  testOutput: () =>
    calc("\\chi^2=" + analysis.logrank.stat.toFixed(5) + "\\qquad df=1") +
    calc("p=" + analysis.logrank.p.toFixed(6)),
  assignment: () =>
    questions([
      ["داده", "چه کسی، از چه زمانی، تا کدام رویداد؟"],
      ["تحلیل", "منحنی، مقدار بقا در دو افق و آزمون بین گروه‌ها"],
      ["گزارش", "اندازهٔ اختلاف، عدم‌قطعیت و محدودیت تفسیر"],
    ]),
  report: () => reportTable() + note("۴۳۲ شرکت‌کننده · ۱۱۴ بازداشت مجدد · آزمون لگ‌رنک با یک درجهٔ آزادی"),
  covariates: () =>
    rawTable() + note("age سن · prio محکومیت پیشین · wexp سابقهٔ کار · mar تأهل · paro آزادی مشروط"),
  recapData: firstPair,
  recapMath: () =>
    visual.parallel() +
    sheet(
      ["ماه", "حاضران", "رویداد", "سانسور"],
      [[fa(6), fa(at(6).risk), fa(at(6).events), fa(at(6).censored)]],
    ) +
    note("ماه ششم در نمونهٔ آموزشی · پنج نفر حاضر، دو رویداد، بقای برآوردی ۷/۱۶"),
  recapRossi: () => visual.groupRead(),
};
export function lessonPage(d, s) {
  const f = d.frames[s.step];
  if (d.id === "rossi-introduction") {
    return `<div class="lesson-page rossi-plate"><header><h1>${f.title || d.title}</h1>
      <p>${f.heading}</p></header>${visual[f.figure](s)}
      <p class="rossi-question">${f.reading}</p></div>`;
  }
  const trail =
    d.id === "session-1-summary"
      ? '<div class="recap-trail">' +
        ["مسئلهٔ پژوهش", "اطلاعات مشاهده‌شده", "کمیت‌های جامعه", "برآورد آماری", "کاربرد پژوهشی"]
          .map(
            (x, i) =>
              '<span class="' + ([0, 0, 1, 1, 2][i] === s.step ? "current" : "") + '">' + x + "</span>",
          )
          .join("") +
        "</div>"
      : "";
  return (
    '<div class="lesson-page"><h1>' +
    d.title +
    "</h1>" +
    trail +
    '<div class="lesson-spread"><figure class="lesson-evidence" data-evidence="' +
    f.figure +
    '">' +
    visual[f.figure](s) +
    "</figure><aside><h2>" +
    f.heading +
    "</h2><p>" +
    f.reading +
    "</p>" +
    (f.figure === "lrOverview" ? '<ol class="lr-procedure"><li>محاسبهٔ انتظار در هر هفتهٔ وقوع رویداد</li><li>کم‌کردن انتظار از تعداد مشاهده‌شده</li><li>جمع اختلاف‌ها و جمع واریانس‌ها در کل دوره</li><li>محاسبهٔ آمارهٔ آزمون و مقدار p</li></ol>' : '') +
    "</aside></div></div>"
  );
}
