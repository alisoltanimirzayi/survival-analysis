import { fa, km, atRisk, riskSnapshot, exactEstimate } from "./calculations.js";
import {
  riskFigure,
  kmFigure,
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
export const anchorDraws = [null,null,null,null,risk,construction];
