import { ratios, timelineKey } from "./session-two/aft-introduction.js";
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
// Compare specifications separately from what a one-unit contrast means.
const choices=(label,items)=>'<section class="aft-choices">'+title(label)+items.map(([name,detail])=>
  '<div><strong>'+name+'</strong><span>'+detail+'</span></div>').join("")+'</section>';
const distributionAxis=()=>choices("۱　برای توزیع زمان چه فرضی داریم؟",[
  ["نیمه‌پارامتری","در کاکس، شکل مخاطرهٔ پایه را از پیش تعیین نمی‌کنیم."],
  ["پارامتری","توزیع زمان را از یک خانواده مثل وایبل انتخاب می‌کنیم."],
]);
const questionLine=(text,quiet=false)=>'<div class="aft-question'+(quiet?' aft-muted':'')+'">'+text+'</div>';
const termLine=(faName,enName)=>'<div class="aft-term">'+faName+'<bdi dir="ltr" lang="en">'+enName+'</bdi></div>';
const ratePrompt=()=>questionLine('یک متغیر مستقل، <em>میزان لحظه‌ای</em> وقوع رویداد را چند برابر می‌کند؟');
const previousQuestion="میزان پیدا کردن شغل چقدر بیشتر است؟";
const timeFormula=()=>eq`\ln(T)=\beta_0+\beta_1 X+\sigma\varepsilon`;
const symbols=[
  ["T","زمان انتظار تا وقوع رویداد"],
  ["X","متغیر مستقل، مثلاً داشتن سابقهٔ کار"],
  ["\\beta_0","عرض از مبدأ مدل"],
  ["\\beta_1","ضریب متغیر مستقل"],
  ["\\sigma","پارامتر مقیاس"],
  ["\\varepsilon","جزء تصادفی مدل"],
];
function formulaParts(n){
  return timeFormula()+'<dl class="aft-symbols">'+symbols.slice(0,n).map(([v,txt],i)=>
     '<div'+(i>=n-2?' class="aft-active"':'')+'><dt dir="ltr">'+M(v)+'</dt><dd>'+txt+'</dd></div>').join("")+'</dl>';
}
const tick='<span class="aft-tick" role="img" aria-label="کاربرد رایج">✓</span>';
const dash='<span class="aft-dash" role="img" aria-label="در این جدول مطرح نیست">—</span>';
const aftVisuals = {
  distributionAxis:()=>distributionAxis()+questionLine("برای مقایسهٔ افراد با سابقه و بدون سابقه، <em>چه چیزی</em> را مقایسه می‌کنیم؟"),
  interpretationAxis:()=>distributionAxis()+choices("۲　رابطهٔ سابقهٔ کار با پیدا کردن شغل را چطور بیان می‌کنیم؟",[
    ["مدل مخاطرات متناسب "+inline("(PH)"),"میزان لحظه‌ای را مقایسه می‌کنیم."],
    ["مدل زمان شتابیده "+inline("(AFT)"),"مدت انتظار را مقایسه می‌کنیم."],
  ]),
  rateQuestion:()=>ratePrompt()+row(stat("بدون سابقه · میزان مرجع","۱ برابر"),stat("دارای سابقه","۱٫۵ برابر"))+
    note("میزان‌ها را در یک لحظه، بین کسانی مقایسه می‌کنیم که هنوز شغلی پیدا نکرده‌اند و سایر ویژگی‌هایشان در مدل یکسان است."),
  rateRatio:()=>ratePrompt()+termLine("نسبت مخاطره","Hazard Ratio — HR")+
    eq`\mathrm{HR}=\exp(\beta)`+call("اگر کد گروه بدون سابقه ۰ و کد گروه دارای سابقه ۱ باشد، نسبت ۱٫۵ یعنی میزان گروه دارای سابقه ۵۰ درصد بیشتر است."),
  switchRate:()=>termLine("میزان وقوع رویداد","PH")+questionLine(previousQuestion)+
    call("در مثال ما میزان پیدا کردن شغل ۵۰ درصد بیشتر بود. هنوز نمی‌دانیم مدت بیکاری چقدر کوتاه‌تر است."),
  switchTime:()=>questionLine(previousQuestion,true)+questionLine("<em>مدت انتظار</em> برای پیدا کردن شغل چقدر کوتاه‌تر است؟")+
    call("برای پاسخ، زمان‌های انتظار را مقایسه می‌کنیم. از ۵۰ درصد بیشتر بودن میزان نمی‌توان نتیجه گرفت که مدت انتظار نصف شده است."),
  timeQuestion:()=>questionLine("در این رویکرد، مستقیماً <em>لگاریتم زمان وقوع رویداد</em> را مدل‌سازی می‌کنیم.")+
    note("در مثال ما، زمان از آغاز بیکاری تا پیدا کردن اولین شغل اندازه‌گیری می‌شود."),
  timePredictor:()=>formulaParts(4)+note("بدون سابقه "+inline("X = ۰")+"　 ·　 دارای سابقه "+inline("X = ۱")),
  timeNoise:()=>formulaParts(6)+note("برای افراد سانسورشده، می‌دانیم انتظارشان از مدت مشاهده بیشتر بوده است. این اطلاعات هم وارد درست‌نمایی می‌شود."),
  timeRatio:()=>termLine("نسبت زمان","Time Ratio — TR")+eq`\mathrm{TR}=\exp(\beta)`+
    call("در معادلهٔ قبل، ضریب سابقهٔ کار "+inline(M("\\beta_1"))+" بود. وقتی این ضریب به لگاریتم زمان اضافه می‌شود، خودِ زمان در "+inline(M("\\exp(\\beta_1)"))+" ضرب می‌شود."),
  compareCoefficients:()=>row(panel("مخاطرات متناسب",eq`\mathrm{HR}=\exp(\beta_{\mathrm{PH}})`,"نسبت دو میزان لحظه‌ای"),
    panel("زمان شتابیده",eq`\mathrm{TR}=\exp(\beta_{\mathrm{AFT}})`,"نسبت دو زمان متناظر، مثلاً دو میانه"))+
    call("در هر مدل، عدد e را به توان ضریب همان مدل می‌رسانیم. این دو ضریب لزوماً برابر نیستند."),
  frameworkTable:()=>table(["ویژگی","PH","AFT"],[
    ["آنچه مدل می‌کنیم","میزان لحظه‌ای وقوع رویداد","زمان انتظار تا وقوع رویداد"],
    ["پرسش اصلی","میزان وقوع رویداد چند برابر می‌شود؟","زمان انتظار چند برابر می‌شود؟"],
    ["خروجی قابل تفسیر",inline("HR"),inline("TR")],
    ["برابر با ۱","میزان‌های برابر","زمان‌های متناظر برابر"],
    ["بیشتر از ۱","میزان بیشتر","انتظار طولانی‌تر"],
    ["کمتر از ۱","میزان کمتر","انتظار کوتاه‌تر"],
  ])+call("برای تبدیل نسبت مخاطره به نسبت زمان، باید دربارهٔ توزیع زمان هم فرضی داشته باشیم."),
  distributionTable:()=>table(["مدل","نوع مدل","PH","AFT"],[
    ["کاکس استاندارد","نیمه‌پارامتری",tick,dash],
    ["نمایی","پارامتری",tick,tick],
    ["وایبل","پارامتری",tick,tick],
    ["گومپرتز استاندارد","پارامتری",tick,dash],
    ["لگ‌نرمال","پارامتری",dash,tick],
    ["لگ‌لجستیک","پارامتری",dash,tick],
  ])+note("فقط صورت‌های رایج این کارگاه را می‌بینیم. اینجا AFT را با توزیع مشخص بررسی می‌کنیم. روش‌های نیمه‌پارامتری AFT و چارچوب‌های رگرسیونی دیگری هم وجود دارند."),
};
function medianLab(s){
  const tr=s[timelineKey(s.step)], months=10*tr;
  const interpretation=tr===1?"مدت انتظار تفاوتی ندارد.":tr===0.5?"مدت انتظار نصف شده است.":tr===2?"مدت انتظار دو برابر شده است.":
    "مدت انتظار "+fa(Math.abs(tr-1)*100,0)+" درصد "+(tr<1?"کوتاه‌تر":"طولانی‌تر")+" است.";
  const line=(name,value)=>'<div class="aft-duration"><div>'+name+'<strong>'+fa(value,1)+' ماه</strong></div>'+
    '<div class="aft-track" dir="ltr"><i style="width:'+value*5+'%"></i></div></div>';
  return title("میانهٔ مدت بیکاری در دو گروه")+
    '<div class="aft-timelines">'+line("بدون سابقه · مرجع",10)+line("دارای سابقه",months)+
    '<div class="aft-ticks" dir="ltr">'+[0,5,10,15,20].map(v=>'<span>'+fa(v)+'</span>').join("")+'</div></div>'+
    '<div class="aft-arithmetic"><span>میانهٔ گروه دوم = میانهٔ مرجع × نسبت زمان</span>'+
    inline("۱۰ × "+fa(tr,2)+" = "+fa(months,1))+'</div>'+
    call(interpretation)+
    (s.step===ratios.length?note("با ثابت بودن سایر ویژگی‌ها، مقیاس زمان در کل توزیع تغییر می‌کند. زمان دقیق شاغل شدن هر فرد را نمی‌دانیم."):"");
}

const staticVisuals = {
  ...aftVisuals,
  peak: () => {
    const m = families[3], ticks = [0, 2, 4, 6, 8, 10, 12];
    const opts = {w:630,h:264,xs:ticks,cursor:4};
    return row(
      panel("میزان لحظه‌ای یافتن شغل", plot(H,[m.h],{...opts,top:0.36, marks:[[4,m.h(4)],[10,m.h(10)]]}),
        "حدود ماه چهارم میزان به قله نزدیک است. سپس کاهش می‌یابد."),
      panel("احتمال ادامهٔ بیکاری", plot(S,[m.S],{...opts,marks:[[4,.5],[10,m.S(10)]],links:[[0,4,.5]]}),
        "ماه چهارم ۵۰٪ و ماه دهم حدود " + fa(100*m.S(10),1) + "٪ هنوز بیکارند.")
    );
  },
  partialFull: () => table(["زمان شغل الف","ماه دوم","ماه اول"],[
      ["اولین مقایسه","الف از ۳ نفر","الف از ۳ نفر"],
      ["دومین مقایسه","ب از ۲ نفر","ب از ۲ نفر"],
      ["مجموع نفرماه","۱۲","۱۱"],
      ["میزان نمایی بر ماه",inline("2/12 ≈ 0.167"),inline("2/11 ≈ 0.182")],
    ]) + row(stat("کاکس · ضریب تحصیلات","بدون تغییر"),stat("نمایی · میزان مشترک","افزایش")) +
    call("در کاکس، هر بار چه کسی از بین چه کسانی شاغل شد؟ در مدل نمایی، روی‌هم‌رفته چند ماه منتظر ماندند؟"),

  opening: () =>
    row(
      panel(
        "کاکس با شکل آزاد میزان پایه",
        eq`h_0(t)` + plot(H, [(t) => 0.07 + 0.024 * Math.sin(t * 0.8) + t * 0.004], { top: 0.2, h: 225 }),
        "یکی از شکل‌های ممکن",
      ),
      panel(
        "مدل نمایی با میزان ثابت",
        eq`h_0(t)=\lambda` + plot(H, [e.h], { top: 0.2, h: 225 }),
        "میزان فرضی ۰٫۱ بر ماه",
      ),
    ),
  times: () =>
    table(["فرد", "مدت پیگیری", "تعداد رویدادها"],
      staggered.map(([name, a, t, d]) => [name, fa(t - a) + " ماه", fa(d)])) +
    note("میزان مشترک را با " + M("\\lambda") + " و برآورد آن را با " + M("\\widehat\\lambda") + " نشان می‌دهیم.") +
    eq`\widehat\lambda=\frac{${staggered.map(r => r[3]).join("+")}}{${staggered.map(([,a,t]) => t-a).join("+")}}=\frac{${followUp.count}}{${followUp.months}}\approx ${followUp.rate.toFixed(3)}` +
    call("میزان پیدا کردن کار حدود ۰٫۲۲۲ بر ماه است. از این میزان چگونه به احتمال بقا می‌رسیم؟"),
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
    call("هر کسی که شاغل می‌شود از جمع کسانی که دنبال کارند بیرون می‌رود."),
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
    call("هر عددی که برای میزان پیشنهاد کنیم، جواب این ضرب هم عوض می‌شود."),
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
      call("از هر صد نفر با شرایط مشابه، انتظار داریم حدود ۳۷ نفر بعد از شش ماه هنوز شغلی پیدا نکرده باشند.");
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
    call("حالا دو عدد داریم. دو شغل و نه نفرماه پیگیری."),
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
    call("چون گروه دارای سابقه مرجع است، ۶ را بر ۴ تقسیم می‌کنیم. میانهٔ انتظار گروه بدون سابقه ۵۰ درصد طولانی‌تر است."),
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
    title("کد گروه در مثال چهار و شش ماه") +
    row(stat("دارای سابقه · مرجع",inline("X = ۰")),stat("بدون سابقه",inline("X = ۱"))) +
    eq`\beta_1=\ln(\mathrm{TR})=\ln(6)-\ln(4)` +
    eq`\ln(6/4)=\ln(1.5)\approx 0.4055` +
    call("این محاسبه معنای ضریب را نشان می‌دهد. برای برآورد ضریب از داده‌ها، همهٔ مشاهده‌ها را وارد درست‌نمایی می‌کنیم."),
  aftFit: () =>
    title("دو نمونه از ۱۰۰ مشاهده") +
    table(["گروه","مشاهده","سهم در درست‌نمایی"], [
      ["دارای سابقه","یافتن شغل در ماه چهارم",inline(M("f_0(4)"))],
      ["بدون سابقه","سانسور در ماه چهارم",inline(M("S_1(4)"))],
    ]) +
    note("زیرنویس، کد گروه است. برای نفر اول چگالی زمان یافتن شغل را به کار می‌بریم. برای نفر دوم، احتمال بیش از چهار ماه بیکار ماندن را از منحنی گروه بدون سابقه می‌خوانیم.") +
    call("نرم‌افزار دنبال سه عدد می‌گردد که با داده‌های این صد نفر بیشتر جور دربیایند. این سه عدد عرض از مبدأ، ضریب گروه و شکل مشترک وایبل‌اند."),
  coefficient: () =>
    title("ضریب گروه بدون سابقه نسبت به گروه مرجع") +
    eq`\widehat{\mathrm{TR}}=\exp(\hat\beta_1)` +
    eq`\exp(0.4055)\approx 1.5` +
    note("اگر خروجی نرم‌افزار از قبل نسبت زمان را نشان می‌دهد، همان عدد را به کار می‌بریم.") +
    row(stat("دارای سابقه · مرجع", "۴ ماه"), stat("بدون سابقه", "۶ ماه")) +
    eq`4\times1.5=6` +
    call("این ۵۰ درصد دربارهٔ مدت انتظار است. برای مقایسهٔ احتمال شاغل شدن باید یک زمان مشخص انتخاب کنیم."),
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
  medianLab,
  dualLab: ({compareHR=2}) => {
    const comparison = (k) => {
      const t = 8 * Math.pow(compareHR, -1/k);
      const ref = withMedian(k,8), other = withMedian(k,t);
      return panel(k===1?"نمایی · شکل ۱":"وایبل · شکل ۲",
        plot(S,[ref.S, other.S],{w:440,h:235, max:12, xs:[0,4,8,12],
          links:[[0,8,.5],[0,t,.5]], marks:[[8,.5,0,true],[t,.5,1,true]]}) +
          stat("میانهٔ گروه دانشگاهی",fa(t,2)+" ماه",inline("TR = "+fa(t/8,3))));
    };
    return row(comparison(1),comparison(2)) +
      legend("غیردانشگاهی · میانهٔ ۸ ماه","دانشگاهی") +
      note("در هر نمودار، شکل "+inline(M("k"))+" برای دو گروه یکسان است. در وایبل با شکل مشترک " +
        inline(M("TR=HR^{-1/k}"))+" است. در کاکس، بدون فرضی دربارهٔ شکل توزیع، چنین تبدیلی نداریم.");
  },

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
      call("این فرمول فقط وقتی به کار می‌رود که میزان پیدا کردن کار ثابت باشد.")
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
  dualLab: [["compareHR", "نسبت مخاطرهٔ دانشگاهی به مرجع", 0.75, 2.5, 0.05]],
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
    (key==="medianLab" ? [[timelineKey(s.step),"نسبت زمان TR",0.5,2,0.05]] : controls[key])
      .map(
        ([param, name, min, max, step]) =>
          `<label><span>${name}<output dir="ltr">${fa(s[param], 5)}</output></span><input aria-label="${name}" aria-valuetext="${fa(s[param], 5)}" type="range" dir="ltr" id="${param}" data-param="${param}" min="${min}" max="${max}" step="${step}" value="${s[param]}"></label>` +
          (key==="medianLab" ? '<div class="s6-presets" aria-label="نسبت‌های پیشنهادی">'+ratios.map(r=>preset(param,r,inline(fa(r,2)))).join("")+"</div>" : "") +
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
  const copy = `<aside class="s6-copy">${f.subtitle ? '<bdi class="s6-aft-name" lang="en" dir="ltr">'+f.subtitle+"</bdi>" : ""}<p>${f.lead}</p>${lab ? labControls(key, s) : ""}</aside>`;
  return `<section class="s6-page s6-${f.layout}" data-s6="${key}" ${aftVisuals[key]||key==="medianLab" ? 'data-aft=""' : ""}>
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
