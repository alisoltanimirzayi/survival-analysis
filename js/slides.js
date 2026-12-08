import { fa, km, atRisk, riskSnapshot, exactEstimate } from "./calculations.js";
import {
  riskFigure,
  kmFigure,
  weibullFigure,
  forestFigure,
} from "./figures.js";

const eq = (s) => katex.renderToString(s, { throwOnError: true, output: "htmlAndMathml" });
const math = (s) => `<span class="math" dir="ltr">${eq(s)}</span>`;
export const top = (s) =>
  `<header class="running"><span class="edition" lang="fa" dir="rtl">${s.edition}</span><span>${s.rubric}</span></header>`;
export const foot = (i, info, total) =>
  `<footer class="folio"><span dir="ltr" class="page-num"><b>${String(i + 1).padStart(2, "0")}</b> / ${total}</span><span>${info}</span></footer>`;
export const key = () =>
  '<span class="key"><i class="event-mark"></i>یافتن شغل</span><span class="key"><i class="censor-mark"></i>پایان پیگیری</span>';
function riskDetail(time) {
  const r=riskSnapshot(time);
  return '<bdi dir="ltr">R(t) = { '+r.ids.join(", ")+' }</bdi><br>رویداد: '+fa(r.events)+'　سانسور: '+fa(r.censors)+'<br>پس از این زمان: '+fa(r.after)+' نفر';

}
function risk(s) {
  return `<h1 class="teaching-title">مجموعه در معرض خطر <small dir="ltr">(Risk Set)</small></h1><p class="risk-definition">در هر زمان، کسانی در مجموعه در معرض خطرند که هنوز تحت مشاهده‌اند و پیش از آن زمان شغلی نیافته‌اند.</p><div class="risk-body"><div class="main-risk"><div id="risk-canvas" tabindex="0" role="slider" aria-label="ماه پیگیری" aria-valuemin="0" aria-valuemax="12" aria-valuenow="${s.time}" aria-valuetext="ماه ${fa(s.time)}">${riskFigure(s.time, undefined, true, s.chartWidth)}</div><div class="figure-bottom"><div class="keys">${key()}</div><span>زمان از شروع بیکاری (ماه)</span></div></div><aside class="risk-number"><span>${s.time ? "درست پیش از ماه " + fa(s.time) : "در آغاز پیگیری"}</span><strong aria-label="شمار افراد در معرض خطر">${fa(atRisk(s.time))}</strong><h2>نفر در معرض خطر · <bdi>n(t)</bdi></h2><p>${riskDetail(s.time)}</p><small class="risk-population">نماد R(t) مجموعهٔ افراد و n(t) تعداد آن‌ها را نشان می‌دهد.</small></aside></div>`;
}
export function riskUpdate(s) {
  const box = document.querySelector("#risk-canvas");
  box.innerHTML = riskFigure(s.time, undefined, true, s.chartWidth);
  box.setAttribute("aria-valuenow", s.time);
  box.setAttribute("aria-valuetext", "ماه " + fa(s.time));
  document.querySelector(".risk-number p").innerHTML=riskDetail(s.time);
  document.querySelector(".risk-number strong").textContent = fa(atRisk(s.time));
  document.querySelector(".risk-number>span").textContent = s.time
    ? "درست پیش از ماه " + fa(s.time)
    : "در آغاز پیگیری";
}
function construction(s) {
  const r = km[s.step - 1] || { time: 0, risk: 8, events: 0, before: 1, survival: 1 };
  const description = !s.step ? "آغاز پیگیری" : r.events ? fa(r.events) + " رویداد" : "یک سانسور";
  const factor = r.events ? `\\left(1-\\frac{${r.events}}{${r.risk}}\\right)` : "1";
  const decimal = s.step ? String(Number(r.survival.toFixed(5))) : "1.0";
  const relation = Math.abs(r.survival - Number(decimal)) < 1e-12 ? "=" : "\\approx";
  const formula = !s.step
    ? `\\widehat S(0)=${decimal}`
    : `\\widehat S(${r.time})=${exactEstimate(r.before)}\\times ${factor}=${exactEstimate(r.survival)}${relation} ${decimal}`;
  return `<h1 class="teaching-title">منحنی بقا فقط با وقوع رویداد افت می‌کند</h1><div class="km-figure">${kmFigure(s.step, decimal, s.chartWidth)}</div><div class="km-math"><div class="km-status"><b>ماه ${fa(r.time)}</b><span>${description}　/　${fa(r.risk)} نفر در معرض خطر</span></div>${math(formula)}</div>`;
}
function cox(s) {
  return `<h1 class="teaching-title">مخاطرهٔ فرد در مدل کاکس چگونه تعیین می‌شود؟</h1><div class="equation stage-${s.step}" dir="ltr"><div class="lhs">${math("h(t\\mid X) =")}</div><div class="term baseline">${math("h_0(t)")}<div class="under"><b>مخاطرهٔ پایه</b><span>میزان رویداد در زمان <bdi>t</bdi> برای <bdi>X = 0</bdi></span></div></div><div class="multiply">×</div><div class="term relative">${math("\\exp(X\\beta)")}<div class="under"><b>ضریب مخاطرهٔ نسبی</b><span>اثر ضربی متغیرهای توضیحی</span></div></div></div>`;
}
function lab(s) {
  const trend = s.shape === 1 ? "ثابت" : s.shape > 1 ? "افزایشی" : "کاهشی";
  const graph = (kind) =>
    `<div class="lab-plot"><h2>${kind === "hazard" ? "مخاطره" : "بقا"} ${math(kind === "hazard" ? "h(t)" : "S(t)")}</h2><div id="plot-${kind}">${weibullFigure(kind, s.shape, s.scale)}</div><span>${kind === "hazard" ? "میزان در نفرـماه" : "احتمال بقا"}　/　زمان (ماه)</span></div>`;
  return `<h1 class="teaching-title">پارامتر شکل چگونه رفتار مخاطره را تغییر می‌دهد؟</h1><div class="lab-body"><div class="lab-plots">${graph("hazard")}${graph("survival")}<div class="lab-formulas">${math("h(t)=\\frac{k}{\\lambda}(t/\\lambda)^{k-1}")} ${math("S(t)=e^{-(t/\\lambda)^k}")}</div></div><aside class="lab-controls"><label for="shape">پارامتر شکل <bdi>k</bdi></label><div class="shape-caption"><output for="shape" id="shape-value">${fa(s.shape)}</output><span id="trend">مخاطرهٔ ${trend}</span></div><input id="shape" type="range" dir="ltr" min=".6" max="2" step=".05" value="${s.shape}"><div class="presets" dir="ltr">${[0.65, 1, 1.8].map((n, i) => `<button data-shape="${n}" aria-pressed="${s.shape === n}">${["k < 1", "k = 1", "k > 1"][i]}</button>`).join("")}</div><label for="scale" class="scale-label">مقیاس <bdi>λ</bdi><span id="scale-value">${fa(s.scale)} ماه</span></label><input id="scale" type="range" dir="ltr" min="7" max="11" step=".25" value="${s.scale}"><button data-go="reset" class="reset">بازنشانی</button></aside></div>`;
}
export function labUpdate(s) {
  for (const kind of ["hazard", "survival"])
    document.querySelector("#plot-" + kind).innerHTML = weibullFigure(kind, s.shape, s.scale);
  document.querySelector("#shape-value").textContent = fa(s.shape);
  document.querySelector("#trend").textContent =
    "مخاطرهٔ " + (s.shape === 1 ? "ثابت" : s.shape > 1 ? "افزایشی" : "کاهشی");
  document.querySelector("#scale-value").textContent = fa(s.scale) + " ماه";
  document.querySelector("#shape").value = s.shape;
  document.querySelector("#scale").value = s.scale;
  document
    .querySelectorAll("[data-shape]")
    .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.shape === s.shape));
}
const code = {
  Stata: [
    ['import delimited "data/rossi.csv", clear', "stset week, failure(arrest == 1)"],
    ["stcox fin age race wexp mar paro prio, efron"],
  ],
  Python: [
    [
      "from lifelines import CoxPHFitter",
      "from pandas import read_csv",
      'df = read_csv("data/rossi.csv")',
    ],
    ['fit = CoxPHFitter().fit(df, "week", "arrest")', "fit.print_summary()"],
  ],
  R: [
    ["library(survival)", 'd <- read.csv("data/rossi.csv")'],
    [
      "fit <- coxph(Surv(week, arrest) ~",
      "  fin + age + race + wexp + mar + paro + prio,",
      '  data = d, ties = "efron")',
      "summary(fit)",
    ],
  ],
};
function workshop(s) {
  const lines = code[s.lang];
  let num = 0;
  const printed = lines
    .slice(0, s.step + 1)
    .map(
      (group, i) =>
        `<div class="code-group ${i === s.step ? "active" : ""}">${group.map((l) => `<div class="code-line"><i>${String(++num).padStart(2, "0")}</i><code>${hljs.highlight(l, { language: s.lang.toLowerCase() }).value}</code></div>`).join("")}</div>`,
    )
    .join("");
  return `<div class="work-body"><section class="coding"><div class="tabs" role="group" aria-label="زبان نرم‌افزار" dir="ltr">${Object.keys(
    code,
  )
    .map((k) => `<button data-lang="${k}" aria-pressed="${k === s.lang}">${k}</button>`)
    .join(
      "",
    )}</div><div class="code-print" dir="ltr">${printed}</div><div class="code-step">${s.step ? "برازش مدل کاکس با هفت متغیر توضیحی" : "خواندن داده و تعریف زمان و رویداد"}</div></section><div class="work-copy"><span class="subhead">مطالعهٔ رُسی <bdi>Rossi</bdi></span><h1>چه عواملی با زمان تا بازداشت مجدد ارتباط دارند؟</h1><p>در کارگاه اول، بقای بدون بازداشت ۷۷٫۸٪ و ۶۹٫۴٪ بود. اکنون کمک مالی را با ثابت گرفتن شش ویژگی دیگر مقایسه می‌کنیم.</p><div class="study-size"><b>۴۳۲</b><span>نفر در مطالعه</span><b>۱۱۴</b><span>رویداد</span></div></div></div>`;
}
function forest(s) {
  return `<div class="forest-head"><h1>محکومیت‌های پیشین با مخاطرهٔ بیشترِ<br>بازداشت مجدد همراه‌اند</h1><div class="forest-annot"><b>۹٫۶٪</b><span>افزایش برآوردشده به ازای<br>هر محکومیت پیشین اضافی</span></div></div><div class="forest-plot">${forestFigure(s.mobile)}</div>`;
}
export const anchorDraws = [null, null, null, null, risk, construction, cox, lab, workshop, forest];
