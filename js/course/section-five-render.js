import { sample, earlier, staggered } from "./session-two/employment.js";
import { M } from "./graphics.js";
import fit from "../../data/rossi-fit.json";
import { fa } from "../calculations.js";
import { coxSection, coxOutline } from "./session-two/section-five.js";
import {
  employmentRate as s5h,
  employmentSurvival,
  partialLikelihood as s5L,
} from "./session-two/employment.js";
const fin = fit.find((row) => row.term === "fin");
// Presentation-specific visual primitives for the independent Section 5 curriculum.
const baselineKey = () => {
  const terms = [
    ["t", "تعداد ماه‌هایی که از آغاز بیکاری گذشته است."],
    ["h_0(t)", "میزان لحظه‌ای یافتن شغل در زمان t برای افراد هنوز بیکار. زیرنویس صفر یعنی گروه مرجع."],
    ["0.05", "میزان فرضی مخاطره در آغاز بیکاری (بر ماه)."],
    ["0.005", "هر ماه، میزان مخاطره ۰٫۰۰۵ بر ماه بیشتر می‌شود."],
  ];
  return `<dl class="s5-baseline-key">${terms.map(([term, meaning]) =>
    `<dt dir="ltr">${M(term)}</dt><dd>${meaning}</dd>`).join("")}</dl>`;
};
const s5math = (t) => `<div class="s5-math" dir="ltr">${M("\\displaystyle " + t)}</div>`;
const s5label = (l, v, sub = "") =>
  `<div class="s5-stat${["مقایسه", "دانشگاهی"].includes(l) ? " comparison" : ""}"><small>${l}</small><strong dir="auto">${v}</strong>${sub ? `<span dir="auto">${sub}</span>` : ""}</div>`;
const s5grid = (...x) => `<div class="s5-grid" style="--cols:${x.length}">${x.join("")}</div>`;
const s5table = (headers, rows, active = -1) =>
  `<table class="s5-table"><thead><tr>${headers.map((v) => `<th>${v}</th>`).join("")}</tr></thead><tbody>${rows.map((r, i) => `<tr ${i === active ? 'class="chosen"' : ""}>${r.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const s5call = (t) => `<p class="s5-call">${t}</p>`;
const s5svg = (
  series,
  {
    max = 0.24,
    xmax = 12,
    yticks = [0, 0.06, 0.12, 0.18, 0.24],
    xticks = [0, 2, 4, 6, 8, 10, 12],
    cursor = null,
    ylabel = "میزان مخاطره / ماه",
    xlabel = "ماه از آغاز بیکاری",
    legend = [],
    xformat = (t) => fa(t, 1),
  } = {},
) => {
  const W = 760,
    H = 330,
    L = 72,
    R = 735,
    T = 28,
    B = 270,
    x = (t) => L + (t / xmax) * (R - L),
    y = (v) => B - (v / max) * (B - T);
  return `<svg class="s5-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ylabel}" direction="ltr"><title>${ylabel}</title>${yticks.map((v) => `<path d="M${L} ${y(v)}H${R}" stroke="var(--grid)" fill="none"/><text x="${L - 10}" y="${y(v) + 5}" text-anchor="end">${fa(v, 2)}</text>`).join("")}<path d="M${L} ${T}V${B}H${R}" fill="none" stroke="var(--muted)"/>${xticks.map((t) => `<text x="${x(t)}" y="${B + 25}" text-anchor="middle">${xformat(t)}</text>`).join("")}<text class="s5-axis" x="${(L + R) / 2}" y="${H - 5}" text-anchor="middle">${xlabel}</text><text class="s5-axis" x="${L}" y="19" text-anchor="start">${ylabel}</text>${series
    .map((o, i) => {
      let p = Array.from({ length: 121 }, (_, j) => {
        const t = (xmax * j) / 120;
        return `${j ? "L" : "M"}${x(t)} ${y(o.fn(t))}`;
      }).join(" ");
      return `<path d="${p}" fill="none" stroke="${o.color || "var(--blue)"}" stroke-width="3.5" ${i ? 'stroke-dasharray="10 6"' : ""}/>`;
    })
    .join(
      "",
    )}${cursor === null ? "" : `<path d="M${x(cursor)} ${T}V${B}" stroke="var(--muted)" stroke-dasharray="4 5"/>${series.map((o) => `<circle cx="${x(cursor)}" cy="${y(o.fn(cursor))}" r="6" fill="${o.color || "var(--blue)"}" stroke="var(--paper)" stroke-width="2"/>`).join("")}`}</svg>${legend.length ? `<div class="s5-legend">${legend.map((v, i) => `<span><i class="${i ? "dash" : ""}"></i>${v}</span>`).join("")}</div>` : ""}`;
};
const s5control = (key, label, min, max, step, v) =>
  `<label class="s5-control"><span>${label}<output dir="ltr">${fa(v, 4)}</output></span><input aria-label="${label}" aria-valuetext="${fa(v, 4)}" type="range" dir="ltr" data-param="${key}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const s5reset = '<button class="s5-reset" data-go="reset">بازنشانی آزمایش</button>';
const comparisonRate = t => 0.075 + 0.0075 * t;
const s5ref = { fn: s5h };
const s5cmp = (r) => ({ fn: (t) => r * s5h(t), color: "var(--vermilion)" });
const s5legend = ["نمونهٔ مرجع", "نمونهٔ مقایسه"];

function s5visual(k, s) {
  switch (k) {
    case "cover":
      return `<div class="s5-cover-art"><svg viewBox="0 0 640 360" aria-hidden="true"><path d="M25 295H615M25 25V295" fill="none" stroke="currentColor" opacity=".3"/><path d="M25 245Q300 190 615 70" fill="none" stroke="#a9baff" stroke-width="7"/><path d="M25 206Q300 124 615 15" fill="none" stroke="#ff917b" stroke-width="7" stroke-dasharray="17 12"/><path d="M320 45V295" stroke="currentColor" stroke-dasharray="5 8" opacity=".5"/><circle cx="320" cy="171" r="9" fill="#a9baff"/><circle cx="320" cy="113" r="9" fill="#ff917b"/></svg><span dir="ltr">TIME × CHARACTERISTICS</span></div>`;
    case "profiles":
      return (
        s5table(
          ["نمونهٔ فرضی", "تحصیلات", "سن", "سابقه"],
          [
            ["۱", "دانشگاهی", "۲۸", "۴ سال"],
            ["۲", "غیردانشگاهی", "۲۳", "۱ سال"],
            ["۳", "غیردانشگاهی", "۲۸", "۴ سال"],
          ],
        ) + s5call("نمونه‌های ۱ و ۲ در بیش از یک ویژگی متفاوت‌اند.")
      );
    case "matched":
      return (
        s5grid(
          s5label("نمونهٔ ۱", "دانشگاهی", "۲۸ ساله · ۴ سال سابقه"),
          s5label("نمونهٔ ۳", "غیردانشگاهی", "۲۸ ساله · ۴ سال سابقه"),
        ) + s5call("تنها ویژگی متفاوت: تحصیلات")
      );
    case "history":
      return `<div class="s5-history">
        <div class="s5-km-milestone">
          <div class="s5-km-portraits">
            <figure><img src="assets/images/Kaplan.jpg" width="350" height="387" alt="ادوارد کاپلان"><figcaption>کاپلان</figcaption></figure>
            <figure><img src="assets/images/meier.jpg" width="434" height="460" alt="پل مایر"><figcaption>مایر</figcaption></figure>
          </div>
          <bdi>1958</bdi><h2>کاپلان و مایر</h2><p>چه سهمی تا یک زمان مشخص بدون رویداد می‌ماند؟</p>
        </div>
        <div class="s5-cox-milestone"><img src="assets/images/david_cox.jpg" width="960" height="1228" alt="دیوید کاکس در کنار تختهٔ فرمول‌ها"><bdi>1972</bdi><h2>دیوید کاکس</h2><p>میزان وقوع رویداد برای افراد با ویژگی‌های مختلف چه نسبتی دارد؟</p></div></div><div class="s5-source"><bdi>Regression Models and Life-Tables</bdi> · <a href="https://doi.org/10.1111/j.2517-6161.1972.tb00899.x" target="_blank" rel="noopener">Cox, 1972</a></div>`;
    case "hazard":
      return `<div class="s5-riskdots">${Array.from({ length: 24 }, (_, i) => `<i class="${i < 7 ? "out" : i === 7 ? "event" : ""}"></i>`).join("")}</div>${s5grid(s5label("قبلاً شغل یافته‌اند", "۷", "خارج از مجموعهٔ خطر"), s5label("هنوز بیکارند", "۱۷", "در معرض رویداد، درست قبل از آن"))}${s5call("برای مقایسهٔ دو گروه تحصیلی، کدام گروه را مبنا بگیریم؟")}`;
    case "baseline":
      return (
        s5math("h_0(t)=0.05+0.005t") +
        s5svg([s5ref], {
          max: 0.18,
          yticks: [0, 0.03, 0.06, 0.09, 0.12, 0.15, 0.18],
          cursor: 2,
          legend: ["نمونهٔ ۳ · ۲۸ ساله، بدون تحصیلات دانشگاهی، با ۴ سال سابقه"],
        }) +
        s5grid(...[2, 6].map(t => s5label(
          "پس از " + fa(t) + " ماه · بر ماه", fa(s5h(t)),
          `<bdi dir="ltr">0.05 + 0.005 × ${t} = ${s5h(t).toFixed(2)}</bdi>`
        )))
      );
    case "comparison-profile":
      return (
        s5table(
          ["گروه", "سن", "سابقه", "تحصیلات دانشگاهی"],
          [
            ["مرجع · نمونهٔ ۳", "۲۸ سال", "۴ سال", "ندارد"],
            ["مقایسه · نمونهٔ ۱", "۲۸ سال", "۴ سال", "دارد"],
          ], 1,
        ) +
        s5call("برای گروه دانشگاهی، این رابطه را به‌عنوان مثال فرض می‌کنیم.") +
        s5math("h_1(t)=0.075+0.0075t") +
        s5grid(...[2, 6].map(t => s5label(
          "پس از " + fa(t) + " ماه · بر ماه", fa(comparisonRate(t)),
          `<bdi dir="ltr">0.075 + 0.0075 × ${t} = ${comparisonRate(t).toFixed(2)}</bdi>`
        )))
      );
    case "compare-hazards": {
      const comparison = { fn: comparisonRate, color: "var(--vermilion)" };
      const ref = s5h(2), other = comparison.fn(2);
      return (
        s5svg([s5ref, comparison], {
          cursor: 2, max: 0.18, yticks: [0, 0.03, 0.06, 0.09, 0.12, 0.15, 0.18],
          legend: ["بدون تحصیلات دانشگاهی (مرجع)", "دارای تحصیلات دانشگاهی"],
        }) +
        s5grid(
          s5label("گروه مرجع · پس از ۲ ماه", fa(ref) + " بر ماه", '<bdi dir="ltr">0.05 + 0.005 × 2 = 0.06</bdi>'),
          s5label("گروه دانشگاهی · پس از ۲ ماه", fa(other) + " بر ماه", '<bdi dir="ltr">0.075 + 0.0075 × 2 = 0.09</bdi>'),
        ) +
        s5math("r=\\frac{h_1(2)}{h_0(2)}=\\frac{0.09}{0.06}=1.5")
      );
    }
    case "coding": {
      const symbol = tex => `<bdi dir="ltr">${M(tex)}</bdi>`;
      return (
        s5table(
          ["گروه", "کد تحصیلات", "نسبت به مرجع"],
          [
            ["بدون تحصیلات دانشگاهی (مرجع)", symbol("x=0"), symbol("r^0=1")],
            ["دارای تحصیلات دانشگاهی", symbol("x=1"), symbol("r^1=r=1.5")],
          ], 1,
        ) +
        `<div class="s5-coding-rule">نسبت مخاطرهٔ هر گروه به گروه مرجع
          ${s5math("\\frac{h(t\\mid x)}{h_0(t)}=r^x,\\qquad r>0")}
        </div>`
      );
    }
    case "log-intro":
      return (
        s5call("عبارت <bdi dir='ltr'>exp(β)</bdi> یعنی عدد e (حدود ۲٫۷۱۸) به توان β. برای چه مقداری از β حاصل ۱٫۵ می‌شود؟") +
        s5math("\\exp(\\beta)=1.5") +
        s5call("لگاریتم طبیعیِ ۱٫۵ همان توانی است که به دنبالش بودیم.") +
        s5math("\\beta=\\ln(\\mathrm{HR})=\\ln(r)=\\ln(1.5)\\approx0.4055") +
        s5call("تابع نمایی عکس لگاریتم طبیعی است. با آن به نسبت اولیه برمی‌گردیم.") +
        s5math("\\exp(0.4055)\\approx1.5")
      );
    // ln(1.5) is exact in the model. The range thumb snaps to .405 until the first input.
    case "beta": {
      const b = s.coxBeta ?? Math.log(1.5),
        r = Math.exp(b);
      return `<div data-s5-live>${s5svg([{ fn: (t) => Math.exp(t - 1.5) }], { max: 4.5, xmax: 3, yticks: [0, 1, 2, 3, 4], xticks: [0, 1.5, 3], cursor: b + 1.5, ylabel: "نسبت مخاطره exp(β)", xlabel: "ضریب β", xformat: (t) => fa(t - 1.5, 1) })}${s5grid(s5label("ضریب β", fa(b, 4)), s5label("نسبت مخاطره", fa(r, 3)), s5label("میزان پس از دو ماه", fa(s5h(2) * r, 4), "بر ماه"))}</div>${s5math("\\beta=\\ln(r)\\quad\\Longleftrightarrow\\quad r=\\exp(\\beta)")}${s5control("coxBeta", "ضریب رگرسیون β", -1.5, 1.5, 0.005, b)}${s5reset}`;
    }
    case "single":
      return (
        s5math("\\ln(r^x)=x\\ln(r)=x\\beta") +
        s5math("r^x=\\exp(x\\beta)") +
        s5math("h(t\\mid x)=h_0(t)\\exp(x\\beta)") +
        s5table(
          ["گروه", "x", "نسبت به مرجع", "پس از دو ماه (بر ماه)"],
          [
            ["مرجع", "۰", '<bdi dir="ltr">exp(0) = 1</bdi>', '<bdi dir="ltr">0.06 × 1 = 0.06</bdi>'],
            ["دانشگاهی", "۱", '<bdi dir="ltr">exp(β) = 1.5</bdi>', '<bdi dir="ltr">0.06 × 1.5 = 0.09</bdi>'],
          ], 1,
        )
      );
    case "multi": {
      const coefficient = (index, variable, ratio) =>
        `<bdi dir="ltr">${M(`\\beta_{${index}}=\\ln(r_{${variable}})`)}<wbr>${M(`=\\ln(${ratio})`)}</bdi>`;
      return (
        s5table(
          ["ویژگی", "کد فرد دانشگاهی", "ضریب در مدل"],
          [
            ["تحصیلات", '<bdi dir="ltr">x = 1</bdi>', coefficient(1, "x", 1.5)],
            ["سابقهٔ کار", '<bdi dir="ltr">z = 5 − 4 = 1</bdi>', coefficient(2, "z", 1.2)],
          ],
        ) +
        '<div class="s5-multi-result">در مدل بدون تعامل، سهم دو ویژگی را روی مقیاس لگاریتمی جمع می‌کنیم.' +
        s5math("h(t\\mid x,z)=h_0(t)\\exp(x\\beta_1+z\\beta_2)") +
        s5math("HR=\\exp(\\beta_1+\\beta_2)=r_x\\times r_z") +
        s5math("HR=\\exp(\\ln(1.5)+\\ln(1.2))=1.5\\times1.2=1.8") +
        '</div><div class="s5-multi-result">میزان لحظه‌ای یافتن شغل پس از دو ماه (بر ماه)' +
        s5math("h(2\\mid 1,1)=0.06\\times1.8=0.108") + '</div>'
      );
    }
    case "formula":
      return (
        s5math("x_j\\beta_x=x_{j1}\\beta_1+\\cdots+x_{jp}\\beta_p") +
        `<div class="s5-formula-hero">${s5math("h(t\\mid x_j)=h_0(t)\\exp(x_j\\beta_x)")}</div>` +
        s5grid(
          s5label("ویژگی‌های فرد", "xⱼ", "مقادیر کدگذاری‌شدهٔ ویژگی‌های فرد j"),
          s5label("ضرایب", "βₓ", "یک ضریب برای هر یک از p ویژگی"),
          s5label("میزان پایه", "h₀(t)", "میزان مخاطره وقتی همهٔ مقادیر کدگذاری‌شده صفرند"),
          s5label("نسبت به مرجع", "exp(xⱼβₓ)", "برای فرد مرجع، این نسبت برابر ۱ است"),
        )
      );
    case "ratio":
      return (
        s5math("HR=\\frac{h_0(t)\\exp(\\beta)}{h_0(t)}=\\exp(\\beta)") +
        s5grid(s5label("مرجع", "۰٫۰۶", "بر ماه"), s5label("دانشگاهی", "۰٫۰۹", "بر ماه")) +
        s5math("HR=0.09/0.06=1.5")
      );
    case "unit":
      return (
        s5math("HR(\\Delta z)=\\exp(\\Delta z\\,\\beta_2)") +
        s5math("HR(3)=1.2^3=1.728") +
        s5grid(
          s5label("۱ سال بیشتر", "۱٫۲", "۲۰٪ میزان بیشتر"),
          s5label("۳ سال بیشتر", "۱٫۷۲۸", "۷۲٫۸٪ میزان بیشتر"),
        )
      );
    case "phlab": {
      const t = s.coxMonth ?? 2,
        r = s.coxRatio ?? 1.5;
      return `<div data-s5-live>${s5svg([s5ref, s5cmp(r)], { cursor: t, xticks: [...new Set([0, 2, 4, 6, 8, 10, 12, t])], legend: s5legend })}${s5grid(s5label("مرجع", fa(s5h(t), 3)), s5label("مقایسه", fa(r * s5h(t), 4)), s5label("نسبت", fa(r, 2)))}</div>${s5control("coxMonth", "ماه", 0, 12, 1, t)}${s5control("coxRatio", "نسبت مخاطره", 0.5, 2, 0.1, r)}${s5reset}`;
    }
    case "nonph":
      return `<div class="s5-twin"><div><h2>نسبت ثابت <bdi>HR = 1.5</bdi></h2>${s5svg([s5ref, s5cmp(1.5)], { legend: s5legend })}</div><div><h2>نسبت متغیر <bdi>HR = 1.8 − 0.1t</bdi></h2>${s5svg([s5ref, { fn: (t) => s5h(t) * (1.8 - 0.1 * t), color: "var(--vermilion)" }], { legend: s5legend })}</div></div>${s5call("تعریف تناسب: نسبت در همهٔ زمان‌ها ثابت باشد؛ نه فاصلهٔ خطوط.")}`;
    case "estimate":
      return (
        s5table(
          ["فرد", "x تحصیلات", "پایان مشاهده"],
          [
            ["الف", "۰", "شغل · ماه ۲"],
            ["ب", "۱", "شغل · ماه ۴"],
            ["پ", "۰", "سانسور · ماه ۶"],
          ],
        ) + s5call('برای هر ضریب پیشنهادی، دو احتمال شرطی را در هم ضرب می‌کنیم. حاصل این ضرب، «درست‌نمایی جزئی» (<bdi lang="en" dir="ltr">Partial Likelihood</bdi>) است. ضریبی را انتخاب می‌کنیم که این مقدار را بیشینه کند.')
      );
    case "why-partial":
      return (
        '<div class="s5-time-comparison"><h2>اگر فقط زمان یافتن شغل را تغییر دهیم چه می‌شود؟</h2>' +
        s5table(
          ["پایان پیگیری", "زمان‌های اصلی", "زمان‌های فرضی"],
          sample.map(([name, t, event], i) => [
            name + (event ? " شغل یافت" : " سانسور شد"), "ماه " + fa(t), "ماه " + fa(earlier[i][1]),
          ]),
        ) + "</div>" +
        s5call("زمان‌ها مشخص می‌کنند چه کسانی هنوز در معرض رویدادند. در هر دو حالت، ابتدا الف از میان سه نفر و سپس ب از میان دو نفر شغل می‌یابد. فاصلهٔ دو رویداد از دو ماه به سه ماه رسیده است. هر دو احتمال شرطی و حاصل‌ضربشان ثابت مانده‌اند.")
      );
    case "risk1":
      return (
        s5math("\\beta=\\ln(1.5)\\approx0.4055,\\qquad w_i=\\exp(x_i\\beta)") +
        s5table(
          ["فرد", "امتیاز نسبی", "وضعیت ماه ۲"],
          [
            ["الف", "۱", "رویداد"],
            ["ب", "۱٫۵", "در معرض خطر"],
            ["پ", "۱", "در معرض خطر"],
          ],
          0,
        ) + s5math("P_1=\\frac{1}{1+1.5+1}\\approx 0.2857")
      );
    case "risk2":
      return (
        s5table(
          ["فرد", "امتیاز نسبی", "وضعیت ماه ۴"],
          [
            ["الف", "—", "خارج از مجموعه"],
            ["ب", "۱٫۵", "رویداد"],
            ["پ", "۱", "در معرض خطر"],
          ],
          1,
        ) +
        s5math("P_2=\\frac{1.5}{1.5+1}=0.6") +
        s5math("L_p=P_1P_2=\\frac{1}{3.5}\\times0.6\\approx0.1714")
      );
    case "likelihood": {
      const b = s.trialBeta ?? 0,
        r = Math.exp(b);
      const l = s5L(r);
      let pts = Array.from({ length: 121 }, (_, i) => {
        const q = -1.5 + (3 * i) / 120;
        return `${i ? "L" : "M"}${60 + (i / 120) * 640} ${235 - ((s5L(Math.exp(q)) - 0.07) / 0.11) * 200}`;
      }).join(" ");
      return `<div data-s5-live><svg class="s5-chart" viewBox="0 0 760 295" role="img" aria-label="درست نمایی جزئی در برابر بتا"><text x="75" y="20">Lₚ(β)</text><path d="M60 25V235H700" fill="none" stroke="var(--muted)"/>${[0.08, 0.1, 0.12, 0.14, 0.16, 0.18].map((v) => `<path d="M60 ${235 - ((v - 0.07) / 0.11) * 200}H700" stroke="var(--grid)"/><text x="52" y="${239 - ((v - 0.07) / 0.11) * 200}" text-anchor="end">${fa(v, 2)}</text>`).join("")}<path d="${pts}" fill="none" stroke="var(--blue)" stroke-width="4"/><circle cx="${60 + ((b + 1.5) / 3) * 640}" cy="${235 - ((l - 0.07) / 0.11) * 200}" r="7" fill="var(--vermilion)"/>${[-1.5, -1, 0, 1, 1.5].map((v) => `<text x="${60 + ((v + 1.5) / 3) * 640}" y="260" text-anchor="middle">${fa(v, 1)}</text>`).join("")}<text x="380" y="287" text-anchor="middle">β</text></svg>${s5grid(s5label("نسبت مخاطره", fa(r, 3)), s5label("درست‌نمایی جزئی", fa(l, 5)), s5label("ضریب برآوردشده", "β̂ ≈ ۰٫۳۴۶۶"))}</div>${s5math("L_p(r)=\\frac{r}{(2+r)(1+r)},\\quad \\hat r=\\sqrt{2}")}${s5control("trialBeta", "ضریب پیشنهادی β", -1.5, 1.5, 0.025, b)}${s5reset}`;
    }
    case "partialformula":
      return `<div class="s5-formula-hero">${s5math("L_p(\\beta_x)=\\prod_{i:\\delta_i=1}\\frac{\\exp(x_i\\beta_x)}{\\sum_{j\\in R(t_i)}\\exp(x_j\\beta_x)}")}</div>${s5grid(s5label("صورت", "i", "فرد رویداددیده"), s5label("مخرج", "R(tᵢ)", "همهٔ افراد در معرض خطر"), s5label("حاصل‌ضرب", "∏", "تکرار برای هر رویداد"))}`;
    case "parametric":
      return (
        s5math("h(t)=\\lambda") +
        s5svg([{ fn: () => 0.08 }, { fn: () => 0.13, color: "var(--vermilion)" }], {
          max: 0.16,
          yticks: [0, 0.04, 0.08, 0.12, 0.16],
          legend: ["λ = ۰٫۰۸", "λ = ۰٫۱۳"],
        }) +
        s5call("یک پارامتر، تمام ارتفاع منحنی ثابت را تعیین می‌کند.")
      );
    case "nonparametric":
      return `<svg class="s5-chart" viewBox="0 0 760 330" role="img" aria-label="منحنی بقای پله‌ای فرضی"><path d="M70 30V280H730" stroke="var(--muted)" fill="none"/>${[0, 0.25, 0.5, 0.75, 1].map((v) => `<path d="M70 ${280 - 250 * v}H730" stroke="var(--grid)"/><text x="58" y="${285 - 250 * v}" text-anchor="end">${fa(v, 2)}</text>`).join("")}<path d="M70 30H175V72H280V103H390V152H540V180H730" stroke="var(--blue)" fill="none" stroke-width="5"/><path d="M470 143V161M650 171V189" stroke="var(--ink)" stroke-width="3"/><text x="400" y="319" text-anchor="middle">ماه از آغاز بیکاری</text><text x="85" y="23">S(t)</text></svg>${s5call("پله‌های نمونه از داده می‌آیند؛ خانوادهٔ ریاضیِ ثابتی از پیش انتخاب نشده است.")}`;
    case "semi":
      return `<div class="s5-semi">${s5math("h(t\\mid x_j)=h_0(t)\\;\\exp(x_j\\beta_x)")}<div><section><b>بخش ناپارامتری <bdi dir="ltr">h₀(t)</bdi></b><h2>شکل زمانی پایه</h2><p>تابع نامعلوم؛ خانواده‌ای مانند نمایی از پیش تعیین نشده است.</p></section><section><b>بخش پارامتری <bdi dir="ltr">exp(x<sub>j</sub>β<sub>x</sub>)</bdi></b><h2>رابطهٔ ویژگی‌ها</h2><p>برای هر ویژگی یک ضریب برآورد می‌کنیم. نسبت مخاطره از مجموع حاصل‌ضرب‌ها به دست می‌آید.</p></section></div></div>${s5call("در مدل کاکس، ضرایب را بدون تعیین شکل زمانی میزان پایه برآورد می‌کنیم.")}`;
    case "rossi":
      return `<div class="s5-rossi"><div class="s5-stat"><small>تخصیص کمک مالی · HR</small><strong>${fa(fin.hr, 4)}</strong><span>فاصلهٔ اطمینان ۹۵٪: ${fa(fin.low, 4)} تا ${fa(fin.high, 4)}</span></div><svg viewBox="0 0 700 150" class="s5-chart" role="img" aria-label="فاصله اطمینان نسبت مخاطره"><path d="M60 100H650" stroke="var(--muted)"/><path d="M${60 + ((1 - 0.4) / 0.9) * 590} 20V100" stroke="var(--muted)" stroke-dasharray="5 5"/><path d="M${60 + ((fin.low - 0.4) / 0.9) * 590} 55H${60 + ((fin.high - 0.4) / 0.9) * 590}" stroke="var(--blue)" stroke-width="5"/><circle cx="${60 + ((fin.hr - 0.4) / 0.9) * 590}" cy="55" r="9" fill="var(--blue)"/>${[0.4, 0.6, 0.8, 1, 1.2].map((v) => `<text x="${60 + ((v - 0.4) / 0.9) * 590}" y="128" text-anchor="middle">${fa(v, 1)}</text>`).join("")}</svg></div>`;
    case "breslow":
      return (
        s5math("\\hat r=\\sqrt{2}\\approx1.414,\\qquad \\hat w_i=\\hat r^{x_i}") +
        s5call("در روش برسلو، تعداد رویدادها را بر مجموع امتیازهای کسانی تقسیم می‌کنیم که درست پیش از رویداد هنوز بیکار و تحت پیگیری بودند.") +
        s5table(
          ["ماه", "افراد در معرض خطر", "مجموع امتیازها", "افزایش H₀"],
          [
            ["۲", "الف، ب، پ", '<bdi dir="ltr">۱ + √۲ + ۱<wbr><span style="white-space:nowrap"> = ۲ + √۲</span></bdi>', "۰٫۲۹۳"],
            ["۴", "ب، پ", '<bdi dir="ltr">√۲ + ۱ = ۱ + √۲</bdi>', "۰٫۴۱۴"],
            ["۶", "پ (سانسور)", "۱", "۰"],
          ],
        ) + s5math("\\widehat H_0(6)=\\frac{1}{2+\\sqrt{2}}+\\frac{1}{1+\\sqrt{2}}\\approx0.707")
      );
    case "cumulative":
      return (
        s5call("مثال فرضی تحصیلات با نسبت مخاطرهٔ ۱٫۵") +
        s5svg([s5ref, s5cmp(1.5)], { cursor: 6, legend: s5legend }) +
        '<div class="s5-equations" dir="ltr">' +
        '<div class="s5-math s5-integral" dir="ltr">' +
        M("\\displaystyle H_0(t)=\\int_0^t h_0(u)\\,du") +
        M("{}=0.05t+0.0025t^2") +
        "</div>" +
        '<div class="s5-month-six">' +
        s5math("H_0(6)=0.39") +
        s5math("H_1(6)=1.5(0.39)=0.585") +
        "</div>" +
        "</div>"
      );
    case "survival":
      return (
        s5svg(
          [
            { fn: (t) => employmentSurvival(t) },
            { fn: (t) => employmentSurvival(t, 1.5), color: "var(--vermilion)" },
          ],
          {
            max: 1,
            yticks: [0, 0.25, 0.5, 0.75, 1],
            cursor: 6,
            ylabel: "احتمال هنوز بیکار بودن",
            legend: s5legend,
          },
        ) +
        s5grid(
          s5label("مرجع", "۶۷٫۷٪", "exp(−0.39) ≈ 0.6771"),
          s5label("دانشگاهی", "۵۵٫۷٪", "exp(−0.585) ≈ 0.5571"),
        )
      );
    case "singleton": {
      const x = t => 55 + 69 * t;
      const tracks = staggered.map(([name, start, end, event], i) => {
        const y = 52 + 63 * i;
        return `<text x="728" y="${y+6}" text-anchor="middle">${name}</text>
          <path d="M${x(start)} ${y}H${x(end)}" stroke="var(--blue)" stroke-width="5"/>
          <circle cx="${x(start)}" cy="${y}" r="6" fill="var(--paper)" stroke="var(--blue)" stroke-width="3"/>` +
          (event ? `<circle cx="${x(end)}" cy="${y}" r="8" fill="var(--vermilion)"/>`
                 : `<path d="M${x(end)} ${y-13}v26" stroke="var(--ink)" stroke-width="4"/>`);
      }).join("");
      const axis = [0,3,5,9].map(t => `<path d="M${x(t)} 23V215" stroke="var(--grid)" stroke-dasharray="5 4"/>
        <text x="${x(t)}" y="241" text-anchor="middle">${fa(t)}</text>`).join("");
      return `<svg class="s5-chart" viewBox="0 0 760 258" direction="ltr" role="img" aria-label="ماه‌های پیگیری از آغاز بیکاری، الف از صفر تا ۳، ب از ۳ تا ۵، پ از ۵ تا ۹"><path d="M55 215H676" stroke="var(--muted)"/>${axis}${tracks}</svg>` +
        '<div class="s5-entry-key">دایرهٔ توخالی · ورود &emsp; نقطهٔ قرمز · یافتن شغل &emsp; نیم‌خط · سانسور</div>' +
        s5math("L_p(\\beta)=\\frac{w_1}{w_1}\\times\\frac{w_2}{w_2}=1") +
        s5call("امتیاز هر فرد بر خودش تقسیم می‌شود. از این مقایسه‌ها نمی‌توان ضریب تحصیلات را برآورد کرد.");
    }
    case "transition":
      return `<div class="s5-transition"><b>h₀(t)</b><span>شکل آزاد در کاکس</span><i>↓</i><b>h₀(t; θ)</b><span>شکل انتخاب‌شده در مدل پارامتری</span></div>`;
    default:
      throw Error("Undefined section five visual: " + k);
  }
}
function ratiosByMonth() {
  return `<div class="s5-ratio-times">${[2, 6].map(t =>
    `<div><span>پس از ${fa(t)} ماه</span>${s5math(
      `\\frac{h_1(${t})}{h_0(${t})}=\\frac{${comparisonRate(t).toFixed(2)}}{${s5h(t).toFixed(2)}}=1.5`
    )}</div>`
  ).join("")}</div>`;
}
function experienceInputs() {
  return `<div class="s5-multi-inputs">
    <div>میزان پایه پس از دو ماه (بر ماه)</div>
    ${s5math("h_0(2)=0.05+0.005\\times2=0.06")}
    <div>با چهار سال سابقه، میزان گروه دانشگاهی ۰٫۰۹ بود. همان نسبت مخاطره را فرض می‌کنیم.</div>
    ${s5math("r_x=0.09\\div0.06=1+0.50=1.5")}
    <div>فرض می‌کنیم در هر سطح تحصیلات، میزان یافتن شغل به ازای هر سال سابقهٔ بیشتر ۲۰٪ بالاتر است.</div>
    ${s5math("r_z=1+0.20=1.2")}
  </div>`;
}
const logTerms = `<dl class="s5-log-terms">
  <dt>نسبت مخاطره</dt><dd lang="en" dir="ltr">Hazard Ratio (HR)</dd>
  <dt>ضریب رگرسیون</dt><dd lang="en" dir="ltr">Regression Coefficient (β)</dd>
</dl>`;

function logExample() {
  return '<div class="s5-log-example">' +
    s5table(["ضریب", "نسبت مخاطره", "مقایسه با مرجع"], [
      ["β < 0", "r < 1", "کمتر"], ["β = 0", "r = 1", "یکسان"], ["β > 0", "r > 1", "بیشتر"]
    ].map(row => row.map((v, i) => i < 2 ? '<bdi dir="ltr">' + v + '</bdi>' : v))) +
    '<div>با لگاریتم می‌توانیم سهم تحصیلات و سابقهٔ کار را در مدل جمع کنیم.</div>' +
    s5math("\\ln(ab)=\\ln(a)+\\ln(b)") + '</div>';
}
export function renderCox(d, s) {
  const f = d.frames[s.step];
  const idx = coxSection.findIndex((a) => a.id === d.id);
  const phase = d.group || 1;
  return `<section class="s5-page s5-${f.layout}" data-s5-visual="${f.visual}"><header class="s5-header"><div class="s5-kicker"><span>بخش پنجم / ${coxOutline[phase - 1]}</span><bdi>COX / ${String(idx + 1).padStart(2, "0")}</bdi></div><div class="s5-progress" aria-hidden="true">${coxOutline.map((_, i) => `<i class="${i < phase ? "seen" : ""}"></i>`).join("")}</div><h1>${f.heading}</h1></header><div class="s5-body"><div class="s5-evidence">${s5visual(f.visual, s)}</div><aside class="s5-copy">${f.visual === "survival" ? s5math("S(t\\mid x_j)=\\exp[-H_0(t)\\exp(x_j\\beta_x)]") + s5math("S(6\\mid x_j)=\\exp(-0.585)\\approx0.5571") : ""}<p>${f.lead}</p>${f.visual === "log-intro" ? logTerms : ""}${f.visual === "multi" ? experienceInputs() : ""}${f.visual === "coding" ? ratiosByMonth() : ""}${f.visual === "beta" ? logExample() : ""}${f.visual === "compare-hazards" ? '<p class="s5-interpretation">پس از دو ماه، میزان لحظه‌ای یافتن شغل در گروه دانشگاهی ۵۰ درصد بیشتر است.</p>' : ""}${f.visual === "baseline" ? baselineKey() : ""}<small>${f.sourceLabel}</small></aside></div></section>`;
}
// Keep the actual inputs, keyboard focus and the reader's zoom/pan wrapper in place.
export function refreshCox(d, s) {
  const visual = d.frames[s.step].visual;
  const root = document.querySelector("#slide .s5-evidence");
  const live = root?.querySelector("[data-s5-live]");
  if (!live) return;
  const temp = document.createElement("template");
  temp.innerHTML = s5visual(visual, s);
  const updated = temp.content.querySelector("[data-s5-live]");
  for (const selector of [".s5-chart", ".s5-grid"])
    live.querySelector(selector).replaceWith(updated.querySelector(selector));
  for (const input of root.querySelectorAll("input[data-param]")) {
    const value = s[input.dataset.param];
    input.value = value;
    input.setAttribute("aria-valuetext", fa(value, 4));
    input.closest("label").querySelector("output").textContent = fa(value, 4);
  }
}
