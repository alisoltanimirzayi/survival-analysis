import { construction, refreshConstruction } from "./schoenfeld-plot.js";
import pages, { phases } from "./session-two/section-seven.js";
import { analysis, M } from "./graphics.js";
import { fa } from "../calculations.js";
import * as g from "./diagnostic-graphs.js";
import * as m from "./session-two/diagnostics-model.js";
import fit from "../../data/rossi-fit.json";
import demos from "../../data/diagnostic-examples.json";
const { blue, red, ink, chart } = g;
const inline = (t) => '<bdi dir="ltr">' + t + "</bdi>";
const eq = (parts) => '<div class="s7-math" dir="ltr">' + M("\\displaystyle " + String.raw(parts)) + "</div>";
const title = (t) => "<h2>" + t + "</h2>";
const note = (t) => '<div class="s7-note">' + t + "</div>";
const call = (t) => '<div class="s7-call">' + t + "</div>";
const row = (...parts) => '<div class="s7-row" style="--n:' + parts.length + '">' + parts.join("") + "</div>";
const panel = (t, body) => "<section>" + title(t) + body + "</section>";
const stat = (key, value, sub = "") =>
  '<div class="s7-stat"><small>' +
  key +
  '</small><strong dir="auto">' +
  value +
  "</strong>" +
  (sub ? note(sub) : "") +
  "</div>";
const ledger = (items) =>
  '<div class="s7-ledger">' +
  items.map(([t, v]) => "<div><b>" + t + "</b><span>" + v + "</span></div>").join("") +
  "</div>";
const key = (...names) =>
  '<div class="s7-legend">' + names.map((n) => "<span><i></i>" + n + "</span>").join("") + "</div>";
const risk = (i) =>
  row(
    ...m.names
      .slice(0, 3)
      .map(
        (name, k) =>
          '<section class="s7-risk ' +
          (k === i ? "event" : "") +
          '">' +
          title(name + " · " + fa(m.ages[k]) + " سال") +
          '<div class="s7-weight">' +
          "<i></i>".repeat(m.scores[k]) +
          "</div>" +
          note("امتیاز " + fa(k + 1) + (i === k ? " · شغل یافت" : "")) +
          "</section>",
      ),
  );
const co = analysis.cox;
const evidence = {
  opening: () =>
    g.survival() +
    key("نمایی", "کاپلان–مایر") +
    row(
      stat("ماه ششم · مدل نمایی", fa(100 * m.fitted(6), 1) + "٪", inline("exp(−6 × 66/755)")),
      stat("ماه ششم · کاپلان–مایر", fa(100 * m.observed[6][1], 1) + "٪", inline("57 / 100"))
    ),
  questions: () => {
    const base = m.ageHazard(30), options = { w:600, h:214, xs:[0,2,4,6,8,10,12], ys:[0,0.05,0.1,0.15,0.2] };
    return row(
      panel("مدل نمایی · یک گروه",
        chart("میزان پیدا کردن کار بر ماه", [() => 0.1], { ...options, marks:[[2,0.1,blue],[10,0.1,blue]] }) + key("همهٔ افراد") +
        note("در ماه دوم و ماه دهم، میزان پیدا کردن کار ۰٫۱ در ماه است.")),
      panel("مدل کاکس · دو گروه تحصیلی",
        chart("میزان پیدا کردن کار بر ماه", [base, t => 1.5 * base(t)], { ...options, marks:[2,10].flatMap(t => [[t,base(t),blue],[t,1.5*base(t),red]]) }) +
        key("مرجع", "دانشگاهی") +
        note("ماه دوم " + inline("0.09 / 0.06 = 1.5") + "　 ماه دهم " + inline("0.15 / 0.10 = 1.5"))),
    );
  },
  assumptions: () =>
    row(
      panel(
        "در مدل کاکس چه فرض کرده‌ایم؟",
        eq`h(t\mid a)=h_0(t)\exp[(a-30)\beta_a]` +
          ledger([
            ["ویژگی‌ها", "سن را با a نشان می‌دهیم. مرجع، فرد ۳۰ ساله است."],
            ["ضرایب", "فرض کرده‌ایم ضریب سن با زمان تغییر نمی‌کند."],
            ["داده‌ها", "در این مثال، سن را در آغاز پیگیری ثبت کرده‌ایم."],
          ]),
      ),
      panel(
        "مقایسهٔ دو سن با یک ضریب ثابت",
        chart("میزان پیدا کردن کار بر ماه", [m.ageHazard(30), m.ageHazard(40)], {
          w: 600, h: 220, ys: [0, 0.05, 0.1, 0.15], cursor: 6,
          marks: [[6, m.ageHazard(30)(6), blue], [6, m.ageHazard(40)(6), red]]
        }) + key("۳۰ ساله", "۴۰ ساله"),
      ),
    ) + note("با ضریب فرضی " + inline("−0.04") + " به ازای هر سال، نسبت مخاطرهٔ فرد ۴۰ ساله به فرد ۳۰ ساله در هر زمان برابر است با " + inline("exp(−0.04 × 10) ≈ 0.67")),
  risk: () =>
    risk(2) +
    note("امتیازهای ۱، ۲ و ۳ را برای نمایش روش فرض کرده‌ایم. هر امتیاز از همهٔ ویژگی‌های مدل به دست می‌آید.") +
    eq`\hat w_j=\exp(x_j\hat\beta_x),\qquad 1+2+3=6` +
    call("وزن الف ۱ از ۶، وزن ب ۲ از ۶ و وزن پ ۳ از ۶ است. با این وزن‌ها، سن مورد انتظار حدود ۳۳٫۳ سال است."),
  residual: ({ diagPerson: i }) =>
    risk(i) +
    note("وزن هر فرد از تقسیم امتیاز او بر مجموع امتیازها به دست می‌آید.") +
    eq`\bar a=\frac{20(1)+30(2)+40(3)}{6}\approx33.333` +
    g.numberLine(i) +
    stat(
      "باقیماندهٔ شونفلد برای سن (سال)",
      inline(m.ages[i] + " − 33.333 ≈ " + (i === 2 ? "+" : "−") + Math.abs(m.residual(i)).toFixed(3)),
      i === 2 ? "سن فرد بیشتر از انتظار مدل است." : "سن فرد کمتر از انتظار مدل است.",
    ),
  trend: () =>
    row(...demos.map((d, i) => panel(i ? "ب · روند نزولی" : "الف · بدون روند مشخص", g.scatter(d)))) +
    note(
      "نقطه‌های خاکستری، باقیمانده‌های مقیاس‌شده‌اند. مقدارشان را به سال نمی‌خوانیم. خط آبی میانگین‌های سه‌ماهه را به هم وصل می‌کند.",
    ) +
    call(
      "در نمودار الف روند روشنی نمی‌بینیم. در نمودار ب روند نزولی، دلیلی برای بررسی بیشتر است. هیچ‌یک به‌تنهایی تناسب مخاطرات را اثبات یا رد نمی‌کند.",
    ),
  nonlinear: () =>
    chart("لگاریتم نسبت مخاطره به سن ۳۰", [m.quadratic, m.linear], {
      unit: "سن (سال)",
      xs: [20, 30, 40, 50, 60],
      ys: [-1.2, -0.6, 0, 0.6],
      h: 244,
      marks: [20, 30, 50, 60].map((a) => [a, m.quadratic(a)]),
    }) +
    key("درجهٔ دو", "خطی") +
    note("روی منحنی آبی، اختلاف ارتفاع دو نقطه از ۲۰ تا ۳۰ سال برابر با منفی ۰٫۵ و از ۵۰ تا ۶۰ سال برابر با مثبت ۰٫۱ است.") +
    row(
      stat("از ۲۰ تا ۳۰ سال", inline("exp(−0.5) ≈ 0.607"), "میزان پیدا کردن کار حدود ۳۹٪ کمتر است."),
      stat("از ۵۰ تا ۶۰ سال", inline("exp(0.1) ≈ 1.105"), "میزان پیدا کردن کار حدود ۱۱٪ بیشتر است."),
    ) +
    note(
      "برای هر دو مقایسه، بقیهٔ ویژگی‌ها را یکسان گرفتیم. اگر e را به توان اختلاف ارتفاع دو نقطه برسانیم، نسبت مخاطره به دست می‌آید.",
    ),
  varying: () =>
    chart("نسبت مخاطرهٔ گروه دانشگاهی به گروه مرجع", [m.educationRatio], {
      w: 895, h: 225, xs: [0, 4, 8, 12], ys: [0, 1, 2],
      marks: [4,8,12].map(t => [t,m.educationRatio(t),blue]), cursor:8,
    }) +
    row(stat("ماه چهارم", fa(m.educationRatio(4),1), "۴۰٪ بیشتر از گروه مرجع"),
        stat("ماه هشتم", fa(m.educationRatio(8),1), "برابر با گروه مرجع"),
        stat("ماه دوازدهم", fa(m.educationRatio(12),1), "۴۰٪ کمتر از گروه مرجع")) +
    note("همان مثال بخش پنجم را می‌خوانیم. نسبت مخاطره در ماه " + inline("t") + " برابر است با " + inline("1.8 − 0.1t") + "."),
  rossi: () =>
    g.scatter(co.ageResiduals, true) +
    note("از ۴۳۲ نفر، ۱۱۴ نفر دوباره بازداشت شدند. هر نقطه به اولین بازداشت مجدد یک نفر مربوط است. خط آبی میانگین هر ۱۳ هفته را نشان می‌دهد.") +
    row(
      ...["age", "wexp", "fin"].map((k, i) =>
        stat(["سن", "سابقهٔ کار", "کمک مالی"][i], inline("p = " + co.ph[k].toFixed(6))),
      ),
    ) +
    note(
      "آزمون تناسب در lifelines بر حسب هفتهٔ رویداد · " +
        inline("fin, age, race, wexp, mar, paro, prio"),
    ),
  decision: () =>
    row(
      stat("نسبت مخاطرهٔ تعدیل‌شدهٔ کمک مالی", inline(fit[0].hr.toFixed(4)),
        "مرجع، گروه بدون کمک مالی است."),
      stat("کاهش نسبی میزان بازداشت مجدد", fa(100 * (1 - fit[0].hr), 1) + "٪",
        inline("(1 − 0.6843) × 100 ≈ 31.6")),
    ) + call("در کارگاه برای دو گروه سابقهٔ کار، دو مسیر پایه و یک ضریب مشترک برای کمک مالی در نظر می‌گیریم."),
  repair: () => ledger([
    ["سن", "شاید یک خط راست نتواند رابطهٔ سن و کار پیدا کردن را نشان دهد. یک منحنی را هم امتحان کنیم."],
    ["زمان", "اگر نسبت در طول سال عوض می‌شود، مثلاً آن را برای ماه چهارم و ماه دوازدهم جدا گزارش کنیم."],
    ["سابقه", "می‌توانیم برای کسانی که قبلاً کار کرده‌اند و کسانی که سابقه ندارند دو میزان پایهٔ جدا در نظر بگیریم."],
    ["بعدش؟", "دوباره نمودارها و آزمون‌ها را ببینیم. آیا همان مشکل هنوز وجود دارد؟"],
  ]),
  exercise: () => ledger([
    ["HR","در مثال کاکس، میزان لحظه‌ای پیدا کردن کار برای دانشگاهی‌ها ۱٫۵ برابر بود."],
    ["TR","در مثال سابقهٔ کار، میانهٔ انتظار افراد بدون سابقه ۱٫۵ برابر بود."],
    ["S(t)","بعد از شش ماه، حدود ۵۶٪ از دانشگاهی‌ها هنوز دنبال کار بودند."],
    ["۱−S","پس تا همان زمان حدود ۴۴٪ از دانشگاهی‌ها کار پیدا کرده بودند."],
  ]) + '<button class="s7-action" data-go="next">همین مقایسه‌ها در رُسی</button>',
  closing: () => ledger([
    ["KM","تا هفتهٔ ۵۲، حدود ۷۸٪ از گروه کمک و ۶۹٪ از گروه بدون کمک دوباره بازداشت نشده بودند."],
    ["HR","در مدل کاکس، با یکسان گرفتن شش ویژگی دیگر، میزان بازداشت در گروه کمک حدود ۳۲٪ کمتر بود."],
    ["TR","مدل وایبل برای گروه کمک میانهٔ انتظار تا بازداشت را حدود ۳۱٪ طولانی‌تر برآورد کرد."],
  ]),
};

function controls(s) {
  const buttons = m.ages.map((a, i) =>
    '<button data-param="diagPerson" data-value="' + i + '" aria-pressed="' + (s.diagPerson === i) + '">' +
    m.names[i] + ' · ' + fa(a) + '</button>');
  return '<div class="s7-controls"><div class="s7-presets">' + buttons.join("") +
    '</div><button class="s7-action" data-go="reset">بازنشانی آزمایش</button></div>';
}
export function renderDiagnostics(d, s) {
  const f = d.frames[s.step],
    k = f.visual,
    lab = f.layout === "lab";
  const extra = k === "rossi"
    ? call("برای سن و سابقهٔ کار شواهدی علیه ثبات ضریب داریم. مقدار بزرگ p برای کمک مالی، تناسب را ثابت نمی‌کند.")
    : k === "opening" ? call("دو منحنی در این دوره به هم نزدیک‌اند. برای بررسی فرض تناسب در کاکس باید میزان‌ها را بین دو گروه مقایسه کنیم.") : "";
  return (
    '<section class="s7-page s7-' +
    f.layout +
    '" data-s7="' +
    k +
    '"><header class="s7-head"><div class="s7-kicker"><span>بخش هفتم / ' +
    phases[d.group - 1][0] +
    "</span><bdi>CHECK / " +
    String(pages.findIndex((p) => p.id === d.id) + 1).padStart(2, "0") +
    '</bdi></div><div class="s7-progress" aria-hidden="true">' +
    phases.map((_, i) => '<i class="' + (i < d.group ? "seen" : "") + '"></i>').join("") +
    "</div><h1>" +
    f.heading +
    "</h1></header>" +
    (k === "construction" ? construction(f,s) : '<div class="s7-body"><div class="s7-evidence" ' +
    (lab ? 'aria-live="polite"' : "") +
    ">" +
    evidence[k](s) +
    '</div><aside class="s7-copy">' +
    "<p>" +
    f.lead +
    "</p>" +
    (lab ? controls(s) : extra) +
    "</aside></div>") + "</section>"
  );
}
export function refreshDiagnostics(d, s) {
  const k = d.frames[s.step].visual,
    root = document.querySelector("#slide .s7-page");
  if (!root) return;
  if(k==="construction")return refreshConstruction(d.frames[s.step],s,root);
  const body = root.querySelector(".s7-evidence");
  const fragment = document.createElement("template");
  fragment.innerHTML = evidence[k](s);
  const wrappers = body.querySelectorAll(".mobile-figure");
  fragment.content.querySelectorAll("svg.s7-chart").forEach((svg, i) => {
    const wrapper = wrappers[i];
    if (!wrapper) return;
    const marker = document.createComment("");
    svg.replaceWith(marker);
    wrapper.querySelector("svg.s7-chart").replaceWith(svg);
    marker.replaceWith(wrapper);
  });
  body.replaceChildren(fragment.content);
  for (const b of root.querySelectorAll(".s7-presets button"))
    b.setAttribute("aria-pressed", String(s[b.dataset.param] === Number(b.dataset.value)));
}
