import { outline } from "./section-two.js";
import { fa, people, km } from "../calculations.js";
import { riskFigure } from "../figures.js";
import { M, curve, model, sheet, lanes } from "./graphics.js";
import {
  baseline,
  baselineMedian,
  populationModel,
  intervals,
} from "./hazard-model.js";

const horizon = 6;
const prob = String.raw`P(t<T\le t+\Delta t\mid T>t)`;
const math = (tex) => `<bdi class="study-math" dir="ltr">${M(tex)}</bdi>`;
const equation = (tex) =>
  `<div class="study-equation">${math("\\displaystyle " + tex)}</div>`;
const pct = (x, n = 1) => fa(100 * x, n) + "٪";
const fixed = (x, n) =>
  x.toLocaleString("fa-IR", {
    minimumFractionDigits: n,
    maximumFractionDigits: n,
    useGrouping: false,
  });
const ids = (rows) =>
  `<bdi dir="ltr">${rows.map((p) => p.id).join(" · ") || "∅"}</bdi>`;
const dataTable = () =>
  sheet(
    [
      "شناسه<br><bdi>id</bdi>",
      "ماه مشاهده<br><bdi>duration</bdi>",
      "رویداد<br><bdi>event</bdi>",
    ],
    people.map((p) => [p.id, fa(p.month), fa(p.event)]),
  );
const block = (title, body) =>
  `<section class="study-block"><h2>${title}</h2>${body}</section>`;
const split = (a, b) => `<div class="study-pair">${a}${b}</div>`;
const lineList = (items) =>
  `<ul class="study-list">${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const read = (label, value) =>
  `<div class="study-read"><span>${label}</span><strong>${value}</strong></div>`;
const axisTitle = "مدت سپری‌شده از آغاز بیکاری (ماه)";
function cohortRows(step) {
  const graph = step > 0;
  return `<div class="cohort-grid ${graph ? "with-lines" : ""}"><header><b>فرد</b><b>زمان مشاهده<br>(ماه)</b><b>وقوع رویداد</b>${graph ? "<span>مدت مشاهده از آغاز بیکاری (ماه)</span>" : "<span>آخرین خبر از فرد</span>"}</header>${people.map((p) => `<div data-record-key="eight-${p.id}"><bdi>${p.id}</bdi><span>${fa(p.month)}</span><span>${fa(p.event)}</span>${graph ? `<div class="cohort-lane"><i style="width:${(100 * p.month) / 12}%"><em class="${p.event ? "event-mark" : "censor-mark"}"></em></i></div>` : `<span>${p.event ? "نخستین شغل ثبت شد" : "پیگیری در بیکاری پایان یافت"}</span>`}</div>`).join("")}${graph ? '<div class="cohort-axis"><span>۰</span><span>۶</span><span>۱۲</span></div>' : ""}</div>`;
}
const windows = (start, end, max = 12) =>
  `<div class="time-strip" dir="ltr" role="img" aria-label="از ماه ${fa(start)} تا ماه ${fa(end)}"><i style="left:${(100 * start) / max}%;width:${(100 * (end - start)) / max}%"></i>${[0, 6, 12].map((t) => `<span style="left:${(100 * t) / max}%">${fa(t)}</span>`).join("")}</div>`;
const patternNames = ["کاهشی", "ثابت", "افزایشی"];
const numericInput = (key, label, min, max, step, v) =>
  `<label class="study-slider">${label}${["rate","intervalStart","intervalLength"].includes(key) ? ` <output data-control-value="${key}">${fa(v)}</output>` : ""} <input data-param="${key}" type="range" dir="ltr" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const choices = (key, values, v, format) =>
  `<span class="study-choices">${values.map((x) => `<button data-param="${key}" data-value="${x}" aria-pressed="${v === x}">${format(x)}</button>`).join("")}</span>`;
const monthChoices = (key, values, v) =>
  choices(key, values, v, (t) => fa(t) + " ماه");
const patternChoices = (s) =>
  choices("pattern", [0, 1, -1], s.pattern, (p) => patternNames[p + 1]);
const reset = '<button class="study-reset" data-go="reset">بازنشانی</button>';
function controls(fig, s) {
  switch (fig) {
    case "survivalRead":
      return (
        numericInput("probe", "ماه بررسی", 0, 12, 1, s.probe) +
        monthChoices("probe", [0, 3, 6, 9, 12], s.probe) +
        reset
      );
    case "intervalLab":
      return (
        numericInput("delta", "طول بازه (ماه)", 0.01, 1, 0.01, s.delta) +
        monthChoices("delta", intervals, s.delta) +
        reset
      );
    case "integral":

    case "comparePatterns":
    case "linked":
      return (
        numericInput("clock", "ماه بررسی", 0, 12, 0.25, s.clock) +
        monthChoices("clock", [3, 6, 9], s.clock) +
        patternChoices(s) +
        (fig === "linked"
          ? numericInput(
              "rate",
              "میزان مخاطره تجمعی در ماه ششم",
              0.25,
              1.25,
              0.05,
              s.rate,
            )
          : "") +
        reset
      );
    case "entryClock":
      return (
        numericInput("entryTime", "ماه بررسی", 0, 12, 1, s.entryTime) +
        monthChoices("entryTime", [3, 4, 5, 7], s.entryTime) +
        reset
      );
    case "eventLedger":
      return (
        numericInput("row", "سطر جدول", 1, km.length, 1, s.row) +
        choices("row", [1, 4, 7], s.row, (r) => "ماه " + fa(km[r - 1].time)) +
        reset
      );
    default:
      return "";
  }
}
function chart(fn, t, variable, ymax = 1, opts = {}) {
  return curve({
    series: [model(fn, "")],
    xmax: 12,
    ymax,
    xticks: [0, 3, 6, 9, 12],
    unit: axisTitle,
    variable,
    guides: [{ t, v: fn(t) }],
    ...opts,
  });
}
// Reuse the preceding survival chart, keeping the axes fixed as the window changes.
function hazardCurve(delta, { endPoint = true, drop = false, symbolic = false, label = true } = {}) {
  const end = horizon + delta;
  const first = baseline.S(horizon), last = baseline.S(end);
  const guides = [{
    t: horizon, v: first, reference: drop,
    referenceLabel: drop && label && !symbolic ? "بیکارانِ پایان ماه ششم" : "",
    label: symbolic ? "S(t)" : label ? pct(first) : "", anchor: "end",
  }];
  if (endPoint) guides.push({
    t: end, v: last, label: symbolic ? "S(t + Δt)" : label ? pct(last) : "", anchor: "start",
  });
  return chart(baseline.S, horizon, "S(t)", 1, {
    width: 800, height: 360,
    xticks: endPoint && delta === 1 ? [0, 3, 6, 7, 9, 12] : [0, 3, 6, 9, 12],
    guides,
    interval: endPoint ? {
      start: horizon, end, first, last, drop,
      label: drop && label && !symbolic ? fa(100 * (first - last), 1) + " واحد درصد" : "",
    } : undefined,
  });
}
const survivalFraction = String.raw`\frac{S(t)-S(t+\Delta t)}{S(t)}`;
function hazardMonth(step) {
  const first = baseline.S(horizon), last = baseline.S(horizon + 1);
  const probability = baseline.conditional(horizon, 1);
  const details = [
    () => block("در پایان ماه ششم",
      equation(`S(6)\\approx ${first.toFixed(3)}`) +
      "<p>در پایان ماه ششم، ۵۴٫۹ درصد از افراد اولیه هنوز شغل پیدا نکرده‌اند.</p>"),
    () => block("در پایان ماه هفتم",
      equation(`S(7)\\approx ${last.toFixed(3)}`) +
      "<p>در پایان ماه هفتم، این نسبت به ۴۹٫۷ درصد می‌رسد؛ زیرا تعدادی از افراد در طول ماه هفتم شغل پیدا کرده‌اند.</p>"),
    () => block("در ماه هفتم چه سهمی از افراد اولیه شغل یافتند؟",
      equation(`S(6)-S(7)\\approx ${(first - last).toFixed(3)}`) +
      "<p>اختلاف این دو مقدار نشان می‌دهد که حدود ۵٫۲ درصد از کل افراد اولیه در ماه هفتم شغل پیدا کرده‌اند.</p>"),
    () => block("از میان بیکارانِ پایان ماه ششم",
      equation(String.raw`P(6<T\le 7\mid T>6)=\frac{S(6)-S(7)}{S(6)}`) +
      equation(`\\frac{${first.toFixed(6)}-${last.toFixed(6)}}{${first.toFixed(6)}}\\approx ${probability.toFixed(5)}`) +
      '<p class="fraction-key"><b>صورت کسر</b>سهم افرادی از جمعیت اولیه که در ماه هفتم شغل پیدا کرده‌اند.</p>' +
      '<p class="fraction-key"><b>مخرج کسر</b>سهم افرادی از جمعیت اولیه که در ابتدای ماه هفتم هنوز بیکارند.</p>'),
  ];
  return split(block("تابع بقا از آغاز بیکاری", hazardCurve(1, { endPoint:step >= 1, drop:step >= 2 })), details[step]());
}
function intervalView(delta) {
  const probability = baseline.conditional(horizon, delta);
  const data = intervals.map(d => {
    const p = baseline.conditional(horizon, d);
    return [fa(d), fixed(100 * p, 3) + "٪", fixed(p / d, 5)];
  });
  return split(
    block("از ماه ششم تا ماه " + fa(horizon + delta),
      hazardCurve(delta, {drop:true, label:false}) +
      `<div class="study-window"><span>طول بازه ${fa(delta)} ماه</span><div dir="ltr"><i style="width:${100 * delta}%"></i></div><small>بزرگ‌نمایی بازه از ماه ۶ تا ۷</small></div>`),
    block("وقتی طول بازه را کم می‌کنیم",
      sheet(["طول بازه<br>(ماه)", "احتمال شرطی<br>وقوع رویداد", "نسبت احتمال شرطی به طول بازه<br>(بر ماه)"], data, intervals.indexOf(delta)) +
      read("احتمال شرطی وقوع رویداد (از ۰ تا ۱)", fixed(probability, delta === 0.01 ? 7 : 6)) +
      read("نسبت احتمال شرطی به طول بازه", fixed(probability / delta, 6) + " بر ماه")),
  );
}
function graphFor(s, key, { area = false, small = false, bars = false, markMonthSix = false } = {}) {
  const m = populationModel(s),
    t = s.clock,
    f = m[key];
  const peak = Math.max(
    populationModel({ ...s, pattern: 1 }).h(12),
    populationModel({ ...s, pattern: -1 }).h(0),
  );
  const ymax = {
    h: Math.ceil(10 * peak) / 10,
    H: Math.ceil(2 * m.H(12)) / 2,
    S: 1,
  }[key];
  const opts = { width: small ? 430 : 800, height: small ? 245 : 300 };
  if (markMonthSix) opts.annotatedPoint = {
    t: horizon, v: f(horizon), label: "مخاطره لحظه‌ای در ماه ششم", curveLabel: "میزان مخاطره",
  };
  if (area)
    opts.area = [
      [0, f(0)],
      [t, f(t)],
    ];
  if (bars)
    opts.bars = Array.from({ length: 12 }, (_, i) => ({
      from: (t * i) / 12,
      to: (t * (i + 1)) / 12,
      v: f((t * (i + 0.5)) / 12),
    }));
  return chart(
    f,
    t,
    { h: "h(t) · بر ماه", H: "H(t)", S: "S(t)" }[key],
    ymax,
    opts,
  );
}
function profile(s) {
  const ds = [1, 0, -1];
  const panels = ds.map((pattern) => {
    const st = { ...s, pattern },
      m = populationModel(st),
      t = s.clock;
    return block(
      "مخاطرهٔ " + patternNames[pattern + 1],
      graphFor(st, "h", { small: true, markMonthSix: pattern === 0 }) +
        read("مخاطره لحظه‌ای در ماه " + fa(t), fa(m.h(t), 3) + " بر ماه") +
        `<p>${pattern === 0 ? "میزان یافتن شغل در طول بیکاری ثابت می‌ماند." : pattern > 0 ? "در زمان‌های دیرتر، میزان یافتن شغل بیشتر است." : "در زمان‌های دیرتر، میزان یافتن شغل کمتر است."}</p>`,
    );
  });
  return `<div class="study-trio pattern-comparison" data-selected="${s.pattern}">${panels.join("")}</div>`;
}
const entryRows = [
  { id: "A", start: 4, end: 7, event: 1 },
  { id: "B", start: 4, end: 11, event: 0 },
];
const titleCell = (sym, label) => `${label}<br>${math(sym)}`;
function ledger(s) {
  const i = s.row - 1,
    r = km[i];
  const rows = km.map((z) =>
    [z.time, z.risk, z.events, z.censored, z.risk - z.events - z.censored].map(
      (x) => fa(x),
    ),
  );
  return split(
    block(
      "پیش از ماه " +
        fa(r.time) +
        " · " +
        ids(people.filter((p) => p.month >= r.time)),
      riskFigure(r.time),
    ),
    block(
      "جدول زمان‌های خروج از مشاهده",
      sheet(
        [
          titleCell("t_j", "ماه"),
          titleCell("n_j", "پیش از زمان"),
          titleCell("d_j", "شغل"),
          titleCell("c_j", "سانسور"),
          "پس از زمان",
        ],
        rows,
        i,
      ),
    ),
  );
}
const formalTerms = {
  observation: "Censoring",
  truncation: "Delayed Entry",
  informative: "Independent Censoring",
  survival: "Survival Function",
  distribution: "Distribution Function",
  hazard: "Hazard Function",
  accumulation: "Cumulative Hazard",
};
const view = {
  outline: (_, d) =>
    `<ol class="concept-outline">${outline
      .map(([name, terms], i) => {
        const state =
          i < d.group ? "done" : i === d.group ? "current" : "later";
        return `<li class="${state}"><span class="outline-number">${fa(i + 1)}</span><strong>${name}</strong><span>${terms.join("　·　")}</span><small>${state === "done" ? "مرور شد" : state === "current" ? "اکنون" : ""}</small></li>`;
      })
      .join("")}</ol>`,
  censoredRecord: () =>
    split(
      block(
        "آخرین خبر از فرد B",
        `<div class="censor-history" dir="ltr"><i></i><b></b><small>۰</small><span>۱۲ ماه</span></div><p>از آغاز بیکاری تا پایان ماه دوازدهم شغلی ثبت نشد.</p>` +
          read("دوازده ماه بدون ثبت شغل", math("Y=12,\\quad\\delta=0")),
      ),
      block(
        "دربارهٔ زمان شغل چه می‌دانیم؟",
        equation("T>12") +
          "<p>فرد تا پایان ماه دوازدهم شغلی پیدا نکرد. او در مجموعه‌داده می‌ماند و دوازده ماه انتظارش در تحلیل به حساب می‌آید.</p>",
      ),
    ),
  boundsPlot: () =>
    split(
      block("دورهٔ مطالعه و زمان‌های ممکن برای نخستین شغل", boundLines()),
      block(
        "آنچه تاریخچهٔ اشتغال نشان می‌دهد",
        sheet(
          ["نوع سانسور", "اطلاعی که داریم"],
          [
            [
              "راست <small>Right Censoring</small>",
              "در پایان مطالعه (ماه ۱۲)، فرد هنوز شغلی نیافته است. " + math("T>12"),
            ],
            [
              "چپ <small>Left Censoring</small>",
              "در مصاحبهٔ آغاز مطالعه (ماه ۳)، فرد قبلاً شغل یافته است. " + math("0<T\\le3"),
            ],
            [
              "فاصله‌ای <small>Interval Censoring</small>",
              "در ماه ۳ هنوز بیکار بود و تا بررسی ماه ۶ شغل یافت. " + math("3<T\\le6"),
            ],
          ],
        ) +
          "<p>برای زمان دقیق و سانسور راست، زمان مشاهده و شاخص کافی است. در دو حالت دیگر، حدهای زمانی را ثبت می‌کنیم.</p>",
      ),
    ),
  cohort: () =>
    split(
      block("هشت فرد از آغاز بیکاری", cohortRows(0)),
      block(
        "چگونه یک ردیف را بخوانیم؟",
        read("A · شغل مشاهده شد", "۲ ماه") +
          read("B · پیگیری پایان یافت", "۳ ماه") +
          "<p>یک یعنی نخستین شغل در زمان پیگیری ثبت شد. صفر یعنی فرد تا پایان مشاهده شغل پیدا نکرد.</p>",
      ),
    ),
  cohortLines: () =>
    split(
      block("همان افراد و همان ستون‌ها", cohortRows(1)),
      block(
        "از ردیف جدول تا خط زمان",
        read("طول خط", "زمان مشاهده") +
          read("علامت پایان", "شاخص وقوع رویداد") +
          "<p>خط‌های D و E هر دو با ثبت نخستین شغل در ماه ششم پایان می‌یابند.</p>",
      ),
    ),
  functionIntro: () =>
    sheet(
      ["تابع", "در مطالعهٔ بیکاری چه می‌پرسیم؟"],
      [
        [
          "تابع بقا",
          "احتمال اینکه فرد تا این زمان هنوز شغلی نیافته باشد چقدر است؟",
        ],
        [
          "تابع توزیع",
          "احتمال اینکه فرد تا این زمان نخستین شغلش را یافته باشد چقدر است؟",
        ],
        [
          "میزان مخاطره",
          "در میان کسانی که هنوز بیکارند، شغل‌یابی در این زمان با چه میزانی رخ می‌دهد؟",
        ],
        [
          "میزان مخاطره تجمعی",
          "سهم این میزان از آغاز بیکاری تا این زمان در مجموع چقدر است؟",
        ],
      ],
    ),
  survivalRead: (s) =>
    split(
      block(
        "مدت بیکاری و احتمال ادامهٔ آن",
        chart(baseline.S, s.probe, "S(t)") +
          read("نشانگر در ماه " + fa(s.probe), pct(baseline.S(s.probe))),
      ),
      block(
        "شغل پس از زمان انتخابی",
        equation("S(t)=P(T>t)") +
          sheet(
            ["ماه", "۰", "۳", "۶", "۹", "۱۲"],
            [["بقا", ...[0, 3, 6, 9, 12].map((t) => pct(baseline.S(t)))]],
          ) +
          `<div class="survival-tail">${windows(s.probe, 12)}</div>` +
          "<p>زمان شغل باید از ماه انتخابی بیشتر باشد. پیکان به سوی زمان‌های دیرتر ادامه دارد. میانهٔ این جمعیت حدود " +
          fa(baselineMedian, 2) +
          " ماه است.</p>",
      ),
    ),
  distribution: () =>
    split(
      block("همان منحنی بقا در ماه ششم", chart(baseline.S, 6, "S(t)")),
      block(
        "دو قسمت از یک جمعیت",
        equation("F(t)=P(T\\le t)=1-S(t)") +
          `<div class="probability-partition" aria-hidden="true"><i style="width:${100 * baseline.S(6)}%"></i></div>` +
          read("هنوز بدون نخستین شغل", pct(baseline.S(6))) +
          read("نخستین شغل تا پایان ماه ششم", pct(baseline.F(6))),
      ),
    ),
  hazardMonth: s => hazardMonth(s.step),
  hazardInterval: () => split(
    block("آغاز و پایان بازه روی همان منحنی", hazardCurve(1, {drop:true, symbolic:true})),
    block("همان کسر برای هر بازه",
      "<p>نقطهٔ اول، بیکارانِ آغاز بازه را نشان می‌دهد. اختلاف ارتفاع دو نقطه، سهم کسانی است که در این بازه شغل پیدا می‌کنند.</p>" +
      equation(prob + "=" + survivalFraction) +
      `<p>در مثال ماه هفتم، ${math("t=6")} ماه و ${math("\\Delta t=1")} ماه است.</p>`)),
  limitDefinition: () => split(
    block("بازهٔ کوتاه روی منحنی بقا", hazardCurve(0.1, {drop:true, label:false}) +
      read("مخاطره لحظه‌ای در ماه ششم " + math("h(6)"), fa(baseline.h(6)) + " بر ماه") +
      "<p>در بازه‌ای کوتاه، احتمال شرطی وقوع رویداد تقریباً برابر است با مخاطره لحظه‌ای ضرب در طول بازه.</p>" +
      `<p>در یک‌دهم ماه بعد، ${math("0.1\\times0.1=0.01")}، یعنی حدود یک درصد.</p>`),
    block("حد نسبت احتمال شرطی به طول بازه",
      equation("h(t)=\\lim_{\\Delta t\\to0^+}\\frac{" + prob + "}{\\Delta t}") +
      "<p>با جای‌گذاری همان اختلاف دو ارتفاع منحنی بقا، این حد را چنین می‌نویسیم.</p>" +
      equation(String.raw`h(t)=\lim_{\Delta t\to0^+}\frac{S(t)-S(t+\Delta t)}{S(t)\,\Delta t}`))),
  functionSummary: () =>
    sheet(
      ["تابع", "نماد", "تفسیر در جمعیت فرضی", "در ماه ششم"],
      [
        [
          "تابع بقا",
          math("S(t)"),
          "احتمال ادامهٔ بیکاری پس از این ماه",
          pct(baseline.S(6)),
        ],
        [
          "تابع توزیع",
          math("F(t)"),
          "احتمال یافتن نخستین شغل تا پایان این ماه",
          pct(baseline.F(6)),
        ],
        [
          "میزان مخاطره",
          math("h(t)"),
          "مخاطره لحظه‌ای شغل‌یابی در زمان‌های مختلف",
          fa(baseline.h(6)) + " بر ماه",
        ],
        [
          "میزان مخاطره تجمعی",
          math("H(t)"),
          "مساحت زیر منحنی میزان مخاطره از آغاز بیکاری تا این ماه",
          fa(baseline.H(6)),
        ],
      ],
    ),
  handoff: () =>
    split(
      block("آنچه از نمونه می‌دانیم", dataTable()),
      block(
        "آنچه دربارهٔ جامعه می‌خواهیم بدانیم",
        read("احتمال ادامهٔ بیکاری", math("S(t)=\\;?")) +
          read("میزان مخاطره تجمعی یافتن شغل", math("H(t)=\\;?")) +
          "<p>در هر زمان، تعداد افراد در معرض خطر، رویدادها و سانسورها را از پرونده‌ها می‌شماریم. در بخش سوم از این شمارش‌ها برای برآورد استفاده می‌کنیم.</p>",
      ),
    ),
  intervalLab: (s) => intervalView(s.delta),
  comparePatterns: profile,
  integral: (s) => {
    const m = populationModel(s);
    return split(
      block(
        "میزان مخاطره از آغاز بیکاری",
        graphFor(s, "h", { area: true, bars: true }) +
          read("ارتفاع نقطه در ماه " + fa(s.clock) + " · مخاطره لحظه‌ای", fa(m.h(s.clock), 3) + " بر ماه"),
      ),
      block(
        "مساحت زیر منحنی تا ماه " + fa(s.clock) + " · میزان مخاطره تجمعی",
        equation("H(t)=\\int_0^t h(u)\\,du") +
          (s.pattern === 0
            ? equation(`H(${s.clock})${s.rate === 0.6 ? "=" : "\\approx " }${+m.h(0).toFixed(4)}\\times ${s.clock}${s.rate === 0.6 ? "=" : "\\approx "}${+m.H(s.clock).toFixed(4)}`)
            : read("میزان مخاطره تجمعی تا ماه " + fa(s.clock), fa(m.H(s.clock), 4))) +
          (s.rate === 0.6 && s.clock === 6
            ? "<p>میزان مخاطره تجمعی نه یک احتمال است و نه یک میزان لحظه‌ای. بنابراین مقدار ۰٫۶ به معنای وقوع رویداد برای ۶۰ درصد افراد نیست.</p>"
            : "<p>مساحت نوارها را از آغاز بیکاری تا ماه انتخابی جمع می‌کنیم. این مساحت، انباشت مخاطره لحظه‌ای را نشان می‌دهد.</p>"),
      ),
    );
  },
  linked: (s) => {
    const t = s.clock,
      m = populationModel(s);
    return `<div class="study-trio">${[
      ["h", "میزان مخاطره", fa(m.h(t), 3) + " بر ماه"],
      ["H", "میزان مخاطره تجمعی", fa(m.H(t), 3)],
      ["S", "احتمال ادامهٔ بیکاری", pct(m.S(t))],
    ]
      .map(([k, title, val]) =>
        block(
          title,
          graphFor(s, k, { small: true, area: k === "h" }) +
            read((k === "h" ? "مخاطره لحظه‌ای در ماه " : "ماه ") + fa(t), val) +
            equation(
              {
                h: "h(t)\\;\\longrightarrow\\;H(t)\\;\\longrightarrow\\;S(t)",
                H: "H(t)=\\int_0^t h(u)\\,du",
                S: `S(t)=e^{-H(t)},\\quad e^{-${+m.H(t).toFixed(3)}}\\approx ${+m.S(t).toFixed(3)}`,
              }[k],
            ),
        ),
      )
      .join("")}</div>`;
  },
  entryClock: (s) => {
    const u = s.entryTime,
      active = entryRows.filter((p) => p.start < u && p.end >= u);
    return split(
      block(
        "مشاهده پس از ورود در ماه چهارم",
        lanes(
          entryRows.map((p) => ({
            ...p,
            name: p.id,
            fade: !active.includes(p),
          })),
          { mark: u },
        ),
      ),
      block(
        "هر دو زمان از آغاز بیکاری",
        sheet(
          ["فرد", "ورود", "خروج", "رویداد"],
          entryRows.map((p) => [p.id, fa(p.start), fa(p.end), fa(p.event)]),
        ) +
          read(
            "زیر مشاهده درست پیش از ماه " + fa(u),
            active.length ? ids(active) : "هیچ‌کس",
          ),
      ),
    );
  },
  lossReason: () =>
    split(
      block(
        "آنچه در ردیف B ثبت شده است",
        read("B · مدت مشاهده", fa(12) + " ماه") + read("رویداد ثبت‌شده", "۰"),
      ),
      block(
        "چرا مشاهده پایان یافته است؟",
        lineList([
          "پایان پیگیری طبق برنامهٔ از پیش تعیین‌شده",
          "خروج بیشترِ کسانی که به استخدام نزدیک‌ترند",
        ]) +
          `<p>در حالت دوم، خروج فرد از مطالعه دربارهٔ شانس یافتن شغل او اطلاعات می‌دهد. در این صورت فرض سانسور مستقل زیر سؤال می‌رود.</p>`,
      ),
    ),
  software: (s) => {
    const snippets = {
      Stata: "stset duration, failure(event == 1)",
      R: "library(survival)\nwith(df, Surv(duration, event))",
      Python: 'durations = df["duration"]\nevent_observed = df["event"]',
    };
    return split(
      block("پروندهٔ نمونهٔ آموزشی", dataTable()),
      block(
        "دو ستون پیامد",
        `<div class="tabs study-tabs" dir="ltr">${Object.keys(snippets)
          .map(
            (k) =>
              `<button data-lang="${k}" aria-pressed="${s.lang === k}">${k}</button>`,
          )
          .join("")}</div><pre dir="ltr">${snippets[s.lang]}</pre>` +
          equation(
            "\\mathrm{duration}\\mapsto Y\\qquad\\mathrm{event}\\mapsto\\delta",
          ) +
          '<div class="field-forms"><p>برای ورود تأخیری</p><code dir="ltr">id, entry, exit, event</code><p>برای ویژگی‌های متغیر در طول پیگیری</p><code dir="ltr">id, start, stop, event, covariate</code></div>',
      ),
    );
  },
  eventLedger: ledger,
};
function boundLines() {
  const x = month => 44 + 42 * month;
  const start = 3, end = 12, limit = 14;
  const rows = [
    { label: "راست", from: end, to: limit, continues: true },
    { label: "چپ", from: 0, to: start },
    { label: "فاصله‌ای", from: start, to: 6 },
  ];
  const bands = rows.map(({ label, from, to, continues }, i) => {
    const y = 82 + 61 * i;
    const endpoint = continues
      ? `<path d="M${x(to) - 10} ${y - 8}l12 8 -12 8" stroke="var(--blue)" fill="none" stroke-width="3"/>`
      : `<circle cx="${x(to)}" cy="${y}" r="6" fill="var(--blue)"/>`;
    return `<text x="745" y="${y + 6}" text-anchor="end" class="bound-label">${label}</text>
      <path d="M${x(0)} ${y}H${x(limit)}" stroke="var(--grid)"/>
      <path d="M${x(from)} ${y}H${x(to)}" stroke="var(--blue)" stroke-width="7"/>
      <circle cx="${x(from)}" cy="${y}" r="6" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/>${endpoint}`;
  }).join("");
  const ticks = [0, start, 6, end].map(t => `<path d="M${x(t)} 229v6" stroke="var(--muted)"/>
    <text x="${x(t)}" y="258" text-anchor="middle">${fa(t)}</text>`).join("");
  return `<svg viewBox="0 0 775 295" role="img" aria-label="ماه صفر آغاز بیکاری است. مطالعه از ماه ۳ تا ماه ۱۲ طول می‌کشد. زمان نخستین شغل برای سانسور راست پس از ماه ۱۲، برای سانسور چپ تا ماه ۳، و برای سانسور فاصله‌ای پس از ماه ۳ تا ماه ۶ است.">
    <rect x="${x(start)}" y="43" width="${x(end) - x(start)}" height="186" fill="var(--blue-tint)"/>
    <path d="M${x(start)} 229V43H${x(end)}V229" fill="none" stroke="var(--muted)" stroke-dasharray="4 5"/>
    <path d="M${x(start)} 52V43H${x(end)}V52" fill="none" stroke="var(--ink)" stroke-width="2"/>
    <g direction="rtl" text-anchor="middle"><text x="${x(start)}" y="29">آغاز مطالعه</text>
      <text x="${x((start + end) / 2)}" y="29" class="bound-label">${fa(end - start)} ماه پیگیری</text>
      <text x="${x(end)}" y="29">پایان مطالعه</text></g>
    ${bands}<path d="M${x(0)} 229H${x(limit)}" stroke="var(--muted)"/>${ticks}
    <text x="${x(limit / 2)}" y="289" text-anchor="middle">ماه از آغاز بیکاری</text></svg>`;
}
function studyPage(d, s) {
  const f = d.frames[s.step];
  const tools = controls(f.figure, s);
  const gloss =
    formalTerms[d.id] && s.step === 0
      ? `<small class="concept-gloss" lang="en" dir="ltr">${formalTerms[d.id]}</small>`
      : "";
  const lead = d.id === "hazard"
    ? '<p class="concept-lead">اگر فردی تا پایان ماه ششم هنوز بیکار باشد، با چه احتمالی در ماه هفتم شغل پیدا می‌کند؟</p>'
    : f.opening ? `<p class="study-opening">${f.opening}</p>` : "";
  const subtitle = d.subtitle ? `<span class="hazard-subtitle">${d.subtitle}</span>` : "";
  return `<div class="study-page" data-figure="${f.figure}"><header><h1>${f.title || d.heading || d.title}</h1>${subtitle}${gloss}${lead}</header><div class="study-content" data-study-live>${view[f.figure](s, d)}</div>${tools ? `<div class="study-controls">${tools}</div>` : ""}${f.reading ? `<p class="study-caption">${f.reading}</p>` : ""}</div>`;
}
function refreshStudy(d, s) {
  const f = d.frames[s.step].figure,
    live = document.querySelector("[data-study-live]");
  if (!live) return;
  live.innerHTML = view[f](s, d);
  document.querySelectorAll("[data-control-value]").forEach(el => {
    el.textContent = fa(s[el.dataset.controlValue]);
  });
  document
    .querySelectorAll(".study-controls input")
    .forEach((i) => (i.value = s[i.dataset.param]));
  document
    .querySelectorAll(".study-controls button[data-value]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", s[b.dataset.param] === +b.dataset.value),
    );
}

export { view as studyViews, studyPage, refreshStudy };
