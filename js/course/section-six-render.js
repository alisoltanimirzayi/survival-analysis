import { staggered } from "./session-two/employment.js";
import { M } from "./graphics.js";
import { fa } from "../calculations.js";
import pages, { phases } from "./session-two/section-six.js";
import {
  plot,
  legend,
  domain,
  timelines,
  hLabel as H,
  sLabel as S,
  fLabel as F,
} from "./parametric-graphs.js";
import {
  exponential,
  weibull,
  gompertz,
  base,
  scaled,
  logLogistic,
  families,
  sampleWeibull,
  withMedian,
  timeComparison,
  sample,
  events,
  exposure,
  intervalEstimate,
  maximum,
  likelihood,
  criteria,
  predict,
} from "./session-two/parametric-model.js";
const math = (tex) => `<div class="s6-math" dir="ltr">${M("\\displaystyle " + tex)}</div>`;
const eq = (parts, ...args) => math(String.raw(parts, ...args));
const title = (t) => `<h2>${t}</h2>`;
const note = (t) => `<div class="s6-note">${t}</div>`;
const panel = (t, body, sub = "") => `<section>${title(t)}${body}${sub ? note(sub) : ""}</section>`;
const row = (...parts) => `<div class="s6-row" style="--n:${parts.length}">${parts.join("")}</div>`;
const stat = (key, value, sub = "") =>
  `<div class="s6-stat"><small>${key}</small><strong dir="auto">${value}</strong>${sub ? note(sub) : ""}</div>`;
const table = (heads, rows) =>
  `<table class="s6-table"><thead><tr>${heads.map((h) => "<th>" + h + "</th>").join("")}</tr></thead><tbody>${rows.map((r) => "<tr>" + r.map((v) => "<td><bdi>" + v + "</bdi></td>").join("") + "</tr>").join("")}</tbody></table>`;
const call = (t) => `<div class="s6-call">${t}</div>`;
const inline = (t) => `<bdi dir="ltr">${t}</bdi>`;
const long = { w: 800, h: 315 },
  pair = { w: 560, h: 243 },
  e = exponential(0.1);
const followUp = intervalEstimate(staggered);
const fitted = exponential(followUp.rate);
const rateAxes = { ...pair, h: 217, top: 0.3, ys: [0, e.h(6), followUp.rate, 0.3] };
const survivalAxes = { ...pair, h: 217, ys: [0, fitted.S(6), 0.5, 1] };
const profiles = () => legend("دارای سابقه (مرجع)", "بدون سابقه");
const timeGraph = (tr, levels = [0.5]) => {
  const other = scaled(tr);
  const links = levels.map((v) => [base.quantile(v), other.quantile(v), v]);
  return (
    plot(S, [base.S, other.S], {
      ...long,
      h: 285,
      ys: [0, 0.25, 0.5, 0.75, 1],
      xs: [0, 2, 4, 6, 8, 10, 12],
      links,
      marks: links.flatMap(([a, b, v]) => [
        [a, v, 0, v === 0.5],
        [b, v, 1, v === 0.5],
      ]),
    }) + profiles()
  );
};
const timeTable = (other, levels) =>
  table(["بقا", "دارای سابقه (ماه)", "بدون سابقه (ماه)", "نسبت زمان"], levels.map(s => {
    const {ref, comparison, ratio} = timeComparison(other, s);
    return [fa(s * 100) + "٪", fa(ref,2), fa(comparison,2), "<b>" + fa(ratio,2) + "</b>"];
  }));
const extrapolation = (t) =>
  plot(S, [base.S, logLogistic.S], {
    ...long,
    h: 350,
    shaded: true,
    xs: [0, 2, 4, 6, 8, 10, 12],
    ys: [0, 0.25, 0.5, 0.75, 1],
    cursor: t,
    marks: [
      [t, base.S(t)],
      [t, logLogistic.S(t), 1],
    ],
  }) + legend("وایبل", "لگ‌لجستیک");
// Illustrative hazards share the axes used in the model overview.
const hazardExamples = [
  ["میزان کاهشی", 0.6, "شاید فرد ابتدا برای مناسب‌ترین شغل‌ها درخواست داده باشد و حالا گزینه‌های کمتری داشته باشد."],
  ["میزان ثابت", 1, "شاید هر ماه به همان تعداد فرصت شغلی پیدا کند و شانس پذیرشش هم تغییر نکند."],
  ["میزان افزایشی", 2, "شاید با هر مصاحبه تجربه کسب کند و در مصاحبه‌های بعدی بهتر بتواند مهارت‌هایش را نشان دهد."],
].map(([trend, k, scenario]) => {
  const { h } = weibull(k, 8);
  return {
    trend, scenario, k, h,
    graph: (marks = []) => plot(H, [h], {
      w: 440, h: 211, marks, top: 0.4, xs: [0, 4, 8, 12], limits: [domain(k, 8, 0.4)],
    }),
  };
});
const fits = [["نمایی", -120, 2], ["وایبل", -118.5, 3]].map(([label, logL, p]) =>
  ({ label, logL, p, ...criteria(logL, p) }));
function criterionScore(model, key) {
  const value = fa(model[key], 2);
  return model[key] === Math.min(...fits.map(m => m[key])) ? "<b>" + value + "</b>" : value;
}
const staticVisuals = {
  opening: () =>
    row(
      panel(
        "کاکس با میزان پایهٔ نامشخص",
        eq`h_0(t)` + plot(H, [(t) => 0.07 + 0.024 * Math.sin(t * 0.8) + t * 0.004], { top: 0.2, h: 225 }),
        "یکی از شکل‌های ممکن",
      ),
      panel(
        "مدل پارامتری با پایهٔ گومپرتز",
        eq`h_0(t;\theta)` + plot(H, [gompertz(0.05, 0.1).h], { top: 0.2, h: 225 }),
        "نمونهٔ فرضی گومپرتز",
      ),
    ),
  times: () =>
    table(["فرد", "مدت پیگیری", "تعداد رویدادها"],
      staggered.map(([name, a, t, d]) => [name, fa(t - a) + " ماه", fa(d)])) +
    note("میزان مشترک را با " + M("\\lambda") + " و برآورد آن را با " + M("\\widehat\\lambda") + " نشان می‌دهیم.") +
    eq`\widehat\lambda=\frac{${staggered.map(r => r[3]).join("+")}}{${staggered.map(([,a,t]) => t-a).join("+")}}=\frac{${followUp.count}}{${followUp.months}}\approx ${followUp.rate.toFixed(3)}` +
    call("میزان یافتن شغل حدود ۰٫۲۲۲ بر ماه است. از این میزان چگونه به احتمال بقا می‌رسیم؟"),
  views: () =>
    row(
      panel("۱ · مساحت زیر خط میزان مخاطره",
        plot(H, [fitted.h], { ...rateAxes, area: [0, 6, "var(--blue)"], cursor: 6 }) +
        eq`\widehat H(6)=\frac{${followUp.count}}{${followUp.months}}\times 6=\frac{4}{3}`),
      panel("۲ · احتمال بقا در پایان ماه ششم",
        plot(S, [fitted.S], { ...survivalAxes, marks: [[6, fitted.S(6), 0, true]] }) +
        eq`\widehat S(6)=\exp[-\widehat H(6)]\approx ${fitted.S(6).toFixed(4)}`),
    ),
  family: () =>
    row(
      panel("در مدل نمایی، فقط ارتفاع خط تغییر می‌کند",
        plot(H, [fitted.h, e.h], { ...rateAxes, cursor: 6 })),
      panel("دو پیش‌بینی برای ماه ششم",
        plot(S, [fitted.S, e.S], { ...survivalAxes, ys: [0, fitted.S(6), e.S(6), 1], marks: [[6, fitted.S(6)], [6, e.S(6), 1]], cursor: 6 })),
    ) +
    legend("برآورد از نمونه · " + fa(followUp.rate, 3) + " بر ماه", "مقدار فرضی · " + fa(e.h(6)) + " بر ماه") +
    row(stat("احتمال بقا با میزان برآوردشده", fa(100 * fitted.S(6), 1) + "٪"),
        stat("احتمال بقا با میزان فرضی", fa(100 * e.S(6), 1) + "٪")),
  constant: () =>
    plot(H, [e.h], { ...long, top: 0.2, marks: [[6, 0.1]], cursor: 6 }) +
    eq`h(t)=\lambda=0.1` +
    call("با گذشت زمان، افراد کمتری هنوز بیکارند. حتی با میزان ثابت، تعداد مورد انتظار رویدادها در ماه‌های پیاپی کاهش می‌یابد."),
  exponential: () =>
    row(
      panel(
        "۱  ·  مساحت زیر خط ثابت",
        plot(H, [e.h], { w: 440, h: 215, top: 0.2, area: [0, 6, "var(--blue)"], cursor: 6 }) +
          eq`H(t)=\int_0^t h(u)\,du=\lambda t`,
      ),
      panel(
        "۲  ·  تبدیل میزان تجمعی به بقا",
        plot(S, [e.S], { w: 440, h: 215, marks: [[6, e.S(6), 0, true]] }) + eq`S(t)=e^{-H(t)}=e^{-\lambda t}`,
      ),
      panel(
        "۳  ·  از بقا تا چگالی",
        plot(F, [e.f], { w: 440, h: 215, top: 0.12, marks: [[6, e.f(6), 0, true]] }) +
          eq`f(t)=h(t)S(t)=\lambda e^{-\lambda t}`,
      ),
    ) +
    '<div class="s6-derivation" dir="ltr">' +
    eq`H(6)=0.1\times6=0.6` +
    eq`\Longrightarrow\quad S(6)=e^{-0.6}\approx0.5488` +
    "</div>",
  shapes: () => row(...hazardExamples.map(({trend, graph, scenario}) => panel(trend, graph(), scenario))),
  alternatives: () => {
    const names = ["نمایی", "وایبل", "گومپرتز", "لگ‌نرمال", "لگ‌لجستیک"];
    const axes = { w: 268, h: 154, xs: [0, 4, 8, 12], cursor: 4 };
    return note("در هر ستون، نمودار بالا میزان مخاطره و نمودار پایین احتمال بقا را نشان می‌دهد. عدد آبی، درصد افرادی است که در پایان ماه دوازدهم هنوز بیکارند.") +
      row(...families.map((model, i) => {
        const end = model.S(12);
        return panel(names[i],
          plot("مخاطره (بر ماه)", [model.h], { ...axes, top: 1.1 }) +
          plot(S, [model.S], { ...axes, marks: [[4, model.S(4)], [12, end]] }) +
          '<strong class="s6-tail" dir="ltr">' + fa(100 * end, 2) + "٪</strong>");
      }));
  },
  weibullShape: () =>
    row(...hazardExamples.map(({trend, k, graph, h}, i) =>
      panel(trend + " · " + inline(["0 < k < 1", "k = 1", "k > 1"][i]),
        graph([4,8].map(t => [t,h(t),0,true])) +
        note("در این نمودار " + inline("k = " + fa(k)) + " است.") +
        math("h(4)=" + h(4).toFixed(3) + "\\quad h(8)=" + h(8).toFixed(3))))) +
    call("نقطه‌های ماه چهارم و هشتم را مقایسه کنید. وایبل ساده نمی‌تواند الگویی را نشان دهد که ابتدا افزایش و سپس کاهش می‌یابد."),
  weibullSurvival: () =>
    note("در مدل وایبل با میانهٔ " + inline("m") + " و شکل " + inline("k") + "، احتمال بقا را از رابطهٔ " +
      inline(M("S(t)=(0.5)^{(t/m)^k}")) + " به دست می‌آوریم. اینجا " + inline("t/m = 8/4 = 2") + " است.") +
    row(...families.slice(0,2).map((model, i) => {
      const k = i + 1;
      return panel((i ? "وایبل با میزان افزایشی" : "نمایی") + " · " + inline("k = " + k),
        plot(S, [model.S], { w: 660, h: 203, xs: [0,4,8,12], marks:[[4,0.5,0,true],[8,model.S(8),0,true]],
          links:[[0,4,0.5],[0,8,model.S(8)]] }) +
        math("S(8)=(0.5)^{(8/4)^" + k + "}=(0.5)^{" + 2 ** k + "}=" + Number((100 * model.S(8)).toFixed(2)) + "\\%"));
    })),
  sample: () =>
    timelines(sample) +
    row(panel("دو رویداد", note("الف پس از ۲ ماه و ب پس از ۴ ماه شغل یافتند.")),
        panel("یک مشاهدهٔ سانسورشده", note("پ تا پایان ماه ششم هنوز بیکار بود."))) +
    call("هر سه نفر را از آغاز بیکاری پیگیری کردیم. پ شش نفرماه به مجموع زمان پیگیری اضافه می‌کند و شمار رویدادها همان دو می‌ماند."),
  parts: () =>
    table(["فرد", "آنچه می‌دانیم", "سهم در درست‌نمایی"], [
      ["الف", "یافتن شغل در ماه دوم", inline(M("f(2)"))],
      ["ب", "یافتن شغل در ماه چهارم", inline(M("f(4)"))],
      ["پ", "بیش از ۶ ماه انتظار", inline(M("S(6)"))],
    ]) +
    note("با فرض استقلال افراد و سانسور مستقل، سهم این سه نفر را در هم ضرب می‌کنیم.") +
    eq`L(\lambda)=f(2)\times f(4)\times S(6)` +
    call("درست‌نمایی نشان می‌دهد هر مقدار پیشنهادی λ تا چه اندازه با این سه مشاهده سازگار است."),
  candidates: () => {
    const rates = [0.1, 0.2];
    const trials = rates.map(likelihood);
    return eq`f(t)=\lambda S(t)\qquad S(t)=e^{-\lambda t}` +
      table(["سهم هر فرد", ...rates.map(r => inline("λ = " + fa(r)))], [
        ...sample.map(([name,t,event],i) => [
          name + " · " + inline(M((event ? "f" : "S") + "(" + t + ")")),
          ...trials.map(d => fa(d.parts[i], 5)),
        ]),
        ["درست‌نمایی", ...trials.map(d => "<b>" + fa(d.value, 5) + "</b>")],
      ]) +
      eq`f(2)=0.1\times e^{-0.1\times 2}\approx0.08187` +
      call("درست‌نمایی در ۰٫۲ بیشتر است. آیا مقدار بهتری هم پیدا می‌شود؟");
  },
  fitted: () => {
    const model = exponential(maximum);
    return plot(S, [model.S], { ...long, h: 270, xs: [0, 3, 6, 9, 12],
      marks: [[6, model.S(6), 0, true]], ys: [0, model.S(6), 1],
      cursor: 6 }) +
      eq`\widehat S(6)=e^{-(1/6)\times 6}=e^{-1}\approx 0.368` +
      call("مدل نمایی پیش‌بینی می‌کند که حدود ۳۶٫۸ درصد از افراد این جمعیت تا پایان ماه ششم همچنان بیکار بمانند.");
  },
  refit: () =>
    row(...[exponential(maximum), sampleWeibull].map((model, i) =>
      panel(i ? "مدل وایبل" : "مدل نمایی",
        plot(S, [model.S], { w: 680, h: 195, max: 6, xs: [0,2,4,6], marks: [[6, model.S(6), 0, true]],
          links: [[0, 6, model.S(6)]] }) +
        note(inline("k = " + (i ? fa(sampleWeibull.k, 2) : "۱")) + "　 میانه " + fa(model.median, 2) + " ماه") +
        stat("احتمال بیکاری در پایان ماه ششم", fa(100 * model.S(6), 1) + "٪")))) +
    note("برآورد وایبل ۸ واحد درصد کمتر است. سه مشاهده برای نتیجه‌گیری دربارهٔ برتری یکی از دو مدل کافی نیست."),
  exposure: () =>
    table(["فرد", "ورود", "خروج", "مدت پیگیری", "پایان پیگیری"],
      staggered.map(([name, a, t, d]) => [
        name, fa(a), fa(t), inline(fa(t) + " − " + fa(a) + " = " + fa(t-a)), d ? "یافتن شغل" : "سانسور",
      ])) +
    row(stat("مجموع زمان پیگیری", "۹ نفرماه"), stat("تعداد رویدادها", "۲ نفر شغل یافتند")) +
    call("از این داده‌ها چگونه میزان مشترک یافتن شغل را به دست آوریم؟"),
  groups: () => {
    const other = scaled(1.5);
    return plot(S, [base.S, other.S], { ...long, h: 285, xs: [0,2,4,6,8,10,12],
      ys: [0,0.25,0.5,0.75,1], cursor: 4, marks: [[4,base.S(4)], [4,other.S(4),1]],
      links: [[0,4,base.S(4)], [0,4,other.S(4)]] }) + profiles() +
      row(stat("دارای سابقه · ماه چهارم", fa(100 * base.S(4),1) + "٪"),
          stat("بدون سابقه · ماه چهارم", fa(100 * other.S(4),1) + "٪")) +
      call("در ماه چهارم، احتمال بیکار ماندن در گروه بدون سابقه ۲۳٫۵ واحد درصد بیشتر است. برای مقایسهٔ زمان انتظار، میانه‌ها را از همین نمودار می‌خوانیم.");
  },
  stretch: () =>
    timeGraph(1.5) +
    row(stat("میانهٔ گروه دارای سابقه", "۴ ماه"), stat("میانهٔ گروه بدون سابقه", "۶ ماه")) +
    eq`TR=\frac{6}{4}=1.5` +
    call("نسبت زمان (Time Ratio) را با TR نشان می‌دهیم. میانهٔ انتظار گروه بدون سابقه ۵۰٪ طولانی‌تر است. در مدل کاکس، در یک زمان معین دو میزان مخاطره را مقایسه می‌کردیم."),
  aftCheck: () =>
    row(...[scaled(1.5), withMedian(1,6)].map((other, i) => {
      const levels = [0.5,0.25];
      const links = levels.map(s => [base.quantile(s), other.quantile(s), s]);
      return panel(i ? "مثال دوم · شکل ۲ برای مرجع و ۱ برای گروه بدون سابقه" : "مثال اول · شکل ۲ برای هر دو گروه",
        plot(S, [base.S,other.S], { w: 645, h: 234, xs: [0,2,4,6,8,10,12], ys: [0,0.25,0.5,1],
          links, marks: links.flatMap(([a,b,s]) => [[a,s,0,true],[b,s,1,true]]) }) +
        profiles() + timeTable(other, levels));
    })),
  aftModel: () =>
    note("برای میانه‌های ۶ و ۴ ماه، اختلاف لگاریتم‌ها را حساب می‌کنیم.") +
    eq`\ln 6-\ln 4=\ln(6/4)\approx 0.4055` +
    eq`\ln T=\alpha+\gamma x+\varepsilon` +
    table(["نماد","معنا در مثال یافتن شغل"], [
      ["T","مدت بیکاری بر حسب ماه"],
      ["x","دارای سابقه (مرجع) = ۰، بدون سابقه = ۱"],
      ["α","عرض از مبدأ مدل"],
      ["γ","اختلاف لگاریتم میانه‌ها (گروه ۱ منهای گروه ۰)"],
      ["ε","جزء تصادفی با توزیع یکسان در دو گروه"],
    ]),
  aftFit: () =>
    title("دو نمونه از ۱۰۰ مشاهده") +
    table(["گروه","مشاهده","سهم در درست‌نمایی"], [
      ["دارای سابقه","یافتن شغل در ماه چهارم",inline(M("f_0(4)"))],
      ["بدون سابقه","سانسور در ماه چهارم",inline(M("S_1(4)"))],
    ]) +
    note("زیرنویس، کد گروه است. برای نفر اول چگالی زمان یافتن شغل را به کار می‌بریم. برای نفر دوم، احتمال بیش از چهار ماه بیکار ماندن را از منحنی گروه بدون سابقه می‌خوانیم.") +
    call("در مدل وایبل با شکل مشترک، نرم‌افزار عرض از مبدأ، ضریب گروه و پارامتر شکل را طوری برآورد می‌کند که حاصل‌ضرب سهم‌های هر ۱۰۰ نفر بیشترین مقدار را داشته باشد."),
  coefficient: () =>
    title("ضریب گروه بدون سابقه نسبت به گروه مرجع") +
    eq`\widehat{TR}=\exp(\hat\gamma)` +
    eq`\exp(0.4055)\approx 1.5` +
    note("همین نسبت را از میانه‌های برآوردشده هم به دست می‌آوریم.") +
    row(stat("دارای سابقه · مرجع", "۴ ماه"), stat("بدون سابقه", "۶ ماه")) +
    eq`6/4=1.5\qquad (1.5-1)\times100=50` +
    call("زمان رسیدن به هر سطح بقا در گروه بدون سابقه ۵۰٪ طولانی‌تر است. از این نسبت نمی‌توان نتیجه گرفت که احتمال یافتن شغل ۵۰٪ کمتر است."),
  tradeoff: () =>
    table(["مدل", "تعداد پارامترها", "لگاریتم درست‌نمایی"], fits.map(m =>
      [m.label, fa(m.p), inline(fa(m.logL))])) +
    note("در هر دو مدل، عرض از مبدأ و ضریب گروه را برآورد می‌کنیم. در مدل نمایی، شکل را برابر یک می‌گیریم. در مدل وایبل، پارامتر شکل مشترک را هم از داده‌ها برآورد می‌کنیم.") +
    call("وایبل با داده‌های فعلی بهتر سازگار است. آیا این بهبود ارزش افزودن یک پارامتر را دارد؟"),
  scores: () =>
    table(["مدل", inline(M("-2\\ln L_{\\max}")), "AIC", "BIC"], fits.map(m =>
      [m.label, fa(m.fit), criterionScore(m, "aic"), criterionScore(m, "bic")])) +
    note("لگاریتم درست‌نمایی را در منفی دو ضرب می‌کنیم. نتیجه برای نمایی ۲۴۰ و برای وایبل ۲۳۷ است. حالا جریمهٔ وایبل را اضافه می‌کنیم.") +
    row(panel("AIC", eq`237+2\times 3=243`, "جریمهٔ هر پارامتر ۲ واحد است."),
        panel("BIC", eq`237+3\ln(100)\approx 250.82`, "برای ۱۰۰ نفر، جریمهٔ هر پارامتر حدود ۴٫۶۱ واحد است.")) +
    call("AIC اندکی به نفع وایبل و BIC اندکی به نفع مدل نمایی است. چون اختلاف‌ها کم‌اند، پیش‌بینی هر دو مدل را در زمان مورد نظر مقایسه می‌کنیم."),
};
const labVisuals = {
  expLab: ({ expRate: r }) => {
    const model = exponential(r),
      t = model.median,
      opts = { w: 450, h: 238, max: 15, xs: [0, 3, 6, 9, 12, 15] };
    return (
      row(
        plot(H, [model.h], { ...opts, top: 0.3, cursor: 6, marks: [[6, r]] }),
        plot(S, [model.S], {
          ...opts,
          marks: [
            [6, model.S(6), 0, true],
            [t, 0.5, 1, true],
          ],
          links: [[0, t, 0.5]],
        }),
      ) +
      row(stat("بقای ماه ششم", fa(model.S(6), 4)), stat("میانهٔ انتظار (ماه)", fa(t))) +
      eq`\exp(-\lambda t_{0.5})=0.5\quad\Rightarrow\quad t_{0.5}=\frac{\ln 2}{\lambda}` +
      note("چون صورت کسر (" + inline(M("\\ln 2 \\approx 0.693")) +
          ") ثابت است، با دو برابر شدن λ در مخرج، میانه نصف می‌شود.") +
      call("این فرمول فقط وقتی به کار می‌رود که میزان یافتن شغل ثابت باشد.")
    );
  },
  likelihoodLab: ({ likelihoodRate: r }) => {
    const fn = (x) => likelihood(x).value;
    return (
      plot("درست‌نمایی", [fn], {
        w: 840,
        h: 275,
        min: 0.02,
        max: 0.4,
        unit: "λ (بر ماه)",
        top: 0.009,
        ys: [0, 0.003, 0.006, 0.009],
        xs: [0.02, 0.1, 0.2, 0.3, 0.4],
        cursor: r,
        marks: [
          [maximum, fn(maximum), 0, true],
          [r, fn(r), 1],
        ],
      }) +
      row(
        stat("برآورد بیشینهٔ درست‌نمایی (بر ماه)", fa(maximum, 4)),
        stat("میزان پیشنهادی (بر ماه)", fa(r, 4)),
        stat("درست‌نمایی این مقدار", fa(fn(r), 5)),
      ) +
      eq`\widehat\lambda=\frac{${events}}{${sample.map(([, t]) => t).join("+")}}=\frac{${events}}{${exposure}}\approx ${maximum.toFixed(4)}` +
      note("در هر دو مثال ۲ رویداد داریم. مجموع پیگیری در مثال ورود با تأخیر ۹ نفرماه بود و اینجا ۱۲ نفرماه است.")
    );
  },
  aftLab: ({ tr }) => {
    const levels = [0.75, 0.5, 0.25];
    const change = tr === 1 ? "زمان‌های دو گروه برابرند." : "در هر سه ردیف، زمان انتظار " + fa(100 * Math.abs(tr - 1),0) + "٪ " + (tr > 1 ? "طولانی‌تر" : "کوتاه‌تر") + " است.";
    return timeGraph(tr,levels) + timeTable(scaled(tr),levels) +
      call("میانهٔ گروه بدون سابقه " + inline("۴ × " + fa(tr,2) + " = " + fa(4*tr,2)) +
        " ماه است. " + change);
  },
  horizonLab: ({ horizon: t }) => {
    const { w, l, gap } = predict(t);
    const pct = v => fa(100 * v, 2) + "٪";
    return extrapolation(t) +
      row(stat("وایبل", pct(w)), stat("لگ‌لجستیک", pct(l)), stat("اختلاف (واحد درصد)", fa(100 * gap, 2))) +
      call(t === 4 ? "در پایان پیگیری، هر دو مدل برای نیمی از افراد ادامهٔ بیکاری را پیش‌بینی می‌کنند."
        : "پیش‌بینی ماه " + fa(t) + " برون‌یابی است. برای سنجش آن به پیگیری طولانی‌تری نیاز داریم.");
  },
};

const controls = {
  expLab: [["expRate", "میزان λ بر ماه", 0.05, 0.25, 0.01]],
  likelihoodLab: [["likelihoodRate", "میزان پیشنهادی λ", 0.02, 0.4, 0.001]],
  aftLab: [["tr", "نسبت زمان TR", 0.5, 2, 0.05]],
  horizonLab: [["horizon", "افق پیش‌بینی به ماه", 4, 12, 1]],
};
function labControls(key, s) {
  const preset = (param, v, label) =>
    `<button data-param="${param}" data-value="${v}" aria-pressed="${s[param] === v}">${label}</button>`;
  return (
    '<div class="s6-controls">' +
    controls[key]
      .map(
        ([param, name, min, max, step]) =>
          `<label><span>${name}<output dir="ltr">${fa(s[param], 5)}</output></span><input aria-label="${name}" aria-valuetext="${fa(s[param], 5)}" type="range" dir="ltr" id="${param}" data-param="${param}" min="${min}" max="${max}" step="${step}" value="${s[param]}"></label>` +
          (param === "expRate"
            ? '<div class="s6-presets" aria-label="مقایسهٔ میانهٔ زمان انتظار">' +
              [0.1, 0.2].map(rate => preset(param, rate,
                inline("λ = " + fa(rate)) + "<br>میانه " + fa(exponential(rate).median, 2) + " ماه"
              )).join("") + "</div>"
            : "") +
          (param === "likelihoodRate"
            ? '<div class="s6-presets">' + preset(param, maximum, "نمایش بیشینه") + "</div>"
            : ""),
      )
      .join("") +
    '<button class="s6-action" data-go="reset">بازنشانی آزمایش</button></div>'
  );
}
export function renderParametric(d, s) {
  const f = d.frames[s.step],
    key = f.visual,
    lab = labVisuals[key];
  const evidence = lab ? lab(s) : staticVisuals[key]();
  const copy = `<aside class="s6-copy">${key === "aftLab" ? '<bdi class="s6-aft-name" lang="en">Accelerated Failure Time</bdi>' : ""}<p>${f.lead}</p>${lab ? labControls(key, s) : ""}</aside>`;
  return `<section class="s6-page s6-${f.layout}" data-s6="${key}">
 <header class="s6-head"><div class="s6-kicker"><span>بخش ششم / ${phases[d.group - 1][0]}</span><bdi>PARAM / ${String(pages.findIndex((p) => p.id === d.id) + 1).padStart(2, "0")}</bdi></div>
 <div class="s6-progress" aria-hidden="true">${phases.map((_, i) => `<i class="${i < d.group ? "seen" : ""}"></i>`).join("")}</div><h1>${f.heading}</h1></header>
 <div class="s6-body"><div class="s6-evidence" ${lab ? 'aria-live="polite"' : ""}>${evidence}</div>${copy}</div></section>`;
}
export function refreshParametric(d, s) {
  const key = d.frames[s.step].visual,
    root = document.querySelector("#slide .s6-page");
  if (!root) return;
  if (!labVisuals[key]) return;
  const evidence = root.querySelector(".s6-evidence");
  const fragment = document.createElement("template");
  fragment.innerHTML = labVisuals[key](s);
  // Retain reader zoom wrappers and the focused slider while redrawing.
  const old = [...evidence.querySelectorAll(".mobile-figure")];
  fragment.content.querySelectorAll("svg.s6-chart").forEach((svg, i) => {
    const wrapper = old[i];
    if (!wrapper) return;
    const marker = document.createComment("");
    svg.replaceWith(marker);
    wrapper.querySelector("svg.s6-chart").replaceWith(svg);
    marker.replaceWith(wrapper);
  });
  evidence.replaceChildren(fragment.content);
  for (const input of root.querySelectorAll("input")) {
    const v = s[input.dataset.param];
    input.value = v;
    input.setAttribute("aria-valuetext", fa(v, 5));
    input.closest("label").querySelector("output").textContent = fa(v, 5);
  }
  for (const b of root.querySelectorAll("[data-value]"))
    b.setAttribute("aria-pressed", String(s[b.dataset.param] === Number(b.dataset.value)));
}
