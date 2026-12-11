import { course, ordinal as sectionName, examples } from "../engine/course-manifest.js";
import { sessionTwoOpen } from "../engine/navigation.js";
import { titlePage, lecturePage, resourcePage } from "./intro-plates.js";
import { observationPage } from "./observation.js";
import { roadmap, boundary, firstSessionActions } from "./roadmap.js";
import { studyViews, studyPage, refreshStudy } from "./hazard-lesson.js";
import { lessonPage } from "./lesson-figures.js";
import { graphics, analysis, M } from "./graphics.js";
import { chapterFigure } from "../figures.js";
import { fa } from "../calculations.js";
import { anchorDraws, top, foot } from "../slides.js";
export const slides = course.slides;
const sources = {
  km: ["Kaplan & Meier, 1958", "https://doi.org/10.1080/01621459.1958.10501452"],
  cox: ["Cox, 1972", "https://doi.org/10.1111/j.2517-6161.1972.tb00899.x"],
  rossi: [
    "Rossi data and survival regression",
    "https://lifelines.readthedocs.io/en/latest/Survival%20Regression.html",
  ],
  diagnostic: [
    "Proportional hazards diagnostics",
    "https://lifelines.readthedocs.io/en/latest/jupyter_notebooks/Proportional%20hazard%20assumption.html",
  ],
  phscore: [
    "The cox.zph score test",
    "https://stat.ethz.ch/R-manual/R-devel/RHOME/library/survival/html/cox.zph.html",
  ],
  frailty: ["Vaupel, Manton & Stallard, 1979", "https://doi.org/10.2307/2061224"],
  timedep: [
    "Time-dependent covariates in survival models",
    "https://stat.ethz.ch/R-manual/R-devel/library/survival/doc/timedep.pdf",
  ],
  np: [
    "Survival package methods",
    "https://stat.ethz.ch/CRAN/web/packages/survival/vignettes/methods.pdf",
  ],
  param: ["Parametric survival models", "https://www.stata.com/manuals/ststreg.pdf"],
};
const classFor = {
  plate: "course-plate",
  equation: "course-equation",
  pairs: "course-pairs",
  question: "course-question",
  code: "course-code",
  decision: "course-decision",
};
export const theme = (d) => classFor[d.kind] || d.kind;
const live = (id, s) => `<div data-live="${id}">${s}</div>`;
const output = (txt) => `<output>${txt}</output>`;
function slider(name, label, min, max, step, value, format) {
  return `<label class="course-slider"><span>${label}　${output(format(value))}</span><input type="range" dir="ltr" data-param="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
}
const paramFmt = {
  pattern: (v) => ["کاهشی","ثابت","افزایشی"][v+1],
  clock: (v) => fa(v) + " ماه",
  rate: (v) => fa(v),
  tr: (v) => fa(v),
  simTime: (v) => fa(v) + " ماه",
};
function controls(d, s) {
  if (d.control === "aft") return slider("tr", "نسبت زمان", 0.5, 2, 0.05, s.tr, paramFmt.tr);
  if (d.control === "frailty")
    return (
      slider("simTime", "زمان", 0, 18, 0.25, s.simTime, paramFmt.simTime) +
      `<button data-sim="play">${s.playing ? "مکث" : "پخش"}</button><button data-sim="reset">بازنشانی</button>`
    );
  return "";
}
function dynamicLead(d, s) {
  if (d.id === "partial") return ["سه فرد حاضر", "۳ از ۶", "درست‌نمایی جزئی"][s.step];
  if (d.id === "aft") return fa(s.tr) + " برابر";
  return d.lead;
}
function dynamicText(d, s) {
  if (d.id === "partial")
    return [
      "در زمان رویداد، وزن نسبی افراد A، B و C به ترتیب ۱، ۲ و ۳ است.",
      d.body,
      "برای زمان‌های رویداد متمایز، احتمال شرطی فرد رویداددیده را در هر مجموعهٔ در معرض خطر محاسبه و در هم ضرب می‌کنیم.",
    ][s.step];
  if (d.id === "aft")
    return `میانهٔ گروه مرجع ۴ ماه و میانهٔ گروه مقایسه ${fa(4 * s.tr)} ماه است. هر دو نشانگر روی سطح بقای ۰٫۵ قرار دارند.`;
  return d.body;
}
function plate(d, s) {
  const dom = live("figure", graphics[d.figure](s)),
    aside = `<aside>${live("lead", "<h2>" + dynamicLead(d, s) + "</h2>")}${live("reading", "<p>" + dynamicText(d, s) + "</p>")}</aside>`;
  const ctrl =
    controls(d, s) +
    (["link", "aft"].includes(d.control) ? '<button data-go="reset">بازنشانی</button>' : "");
  return `<div class="plate-layout ${d.wide ? "wide" : ""} ${ctrl ? "controlled" : ""}"><h1>${d.title}</h1><div class="plate-spread"><figure>${dom}</figure>${aside}</div>${ctrl ? '<div class="plate-controls">' + ctrl + "</div>" : ""}</div>`;
}
export function updateControl(s) {
  const d = slides[s.index];
  if (d.section === 2 && d.frames && studyViews[d.frames[s.step].figure]) return refreshStudy(d, s);
  if (!d.control) return;
  document.querySelector('[data-live="figure"]').innerHTML = graphics[d.figure](s);
  document.querySelector('[data-live="lead"] h2').textContent = dynamicLead(d, s);
  document.querySelector('[data-live="reading"] p').textContent = dynamicText(d, s);
  document.querySelectorAll("input[data-param]").forEach((el) => {
    el.value = s[el.dataset.param];
    el.closest("label").querySelector("output").textContent = paramFmt[el.dataset.param](
      s[el.dataset.param],
    );
  });
  const play = document.querySelector('[data-sim="play"]');
  if (play) play.textContent = s.playing ? "مکث" : "پخش";
}
function chapterArt(section) {
  if (section <= 3) return chapterFigure();
  const path = (p, i = 0) =>
    `<path d="${p}" stroke="white" fill="none" stroke-width="5" ${i ? 'stroke-dasharray="14 8"' : ""}/>`;
  let art = "";
  if (section === 4) {
    analysis.groups.forEach(
      (g, i) =>
        (art += path(
          d3
            .line()
            .x((d) => d[0] * 15)
            .y((d) => 20 + (1 - d[1]) * 680)
            .curve(d3.curveStepAfter)(g.curve),
          i,
        )),
    );
  }
  if (section === 5 || section === 6) {
    [1, 1.6, 2.1].forEach(
      (a, i) =>
        (art += path(
          d3.line()(
            d3
              .range(80)
              .map((t) => [
                t * 10,
                175 - 150 * (t / 80) ** (section === 5 ? 1.2 : a) * (section === 5 ? (i + 1) / 3 : 1),
              ]),
          ),
          i === 1,
        )),
    );
  }
  if (section === 7) {
    [0.35, 0.65, 0.85].forEach(
      (p, i) =>
        (art += path(
          d3.line()(
            d3.range(80).map((j) => {
              let t = j / 5,
                A = p * Math.exp(-0.22 * t),
                B = (1 - p) * Math.exp(-0.045 * t);
              return [j * 10, 190 - (900 * (0.22 * A + 0.045 * B)) / (A + B)];
            }),
          ),
          i === 1,
        )),
    );
  }
  if (section === 8) {
    const rows = analysis.cox.prediction;
    [1, 2].forEach(
      (k, i) =>
        (art += path(
          d3
            .line()
            .x((d) => d[0] * 15)
            .y((d) => 15 + (1 - d[k]) * 580)
            .curve(d3.curveStepAfter)(rows),
          i,
        )),
    );
  }
  return '<svg viewBox="0 0 790 205" aria-hidden="true">' + art + "</svg>";
}
function chapter(d) {
  const title =
    d.section === 2
      ? "مفاهیم و ساختار<br>داده‌های تحلیل بقا"
      : d.section === 6
        ? "مدل‌های پارامتری<br>تحلیل بقا"
        : d.section === 7
          ? "ارزیابی مدل‌ها و<br>ملاحظات تحلیلی"
          : d.title;
  const print = [1,2].includes(d.section) ? "" : `<div class="chapter-print">${chapterArt(d.section)}</div>`;
  return `<div class="chapter-number shared-num">${fa(d.section).padStart(2, "۰")}</div><div class="chapter-copy"><span>بخش ${sectionName[d.section]}</span><h1 class="shared-title">${title}</h1>${(d.introduction || []).map(text=>`<p>${text}</p>`).join("")}<p>${d.question}</p></div>${print}`;
}
function codePage(d, s) {
  const lines = d.code[s.lang],
    lang = s.lang.toLowerCase();
  return `<div class="work-body full-code"><section class="coding"><div class="tabs" dir="ltr" aria-label="زبان نرم‌افزار">${["Stata", "Python", "R"].map((k) => `<button data-lang="${k}" aria-pressed="${s.lang === k}">${k}</button>`).join("")}</div><div class="code-print" dir="ltr"><div class="code-group active">${lines.map((l, i) => `<div class="code-line"><i>${String(i + 1).padStart(2, "0")}</i><code>${hljs.highlight(l, { language: lang }).value}</code></div>`).join("")}</div></div></section><div class="work-copy"><span class="subhead">کارگاه رُسی <bdi>Rossi</bdi></span><h1>${d.title}</h1><p>${d.body}</p></div></div>`;
}
function renderBody(d, s) {
  if (d.section === 2 && d.frames && studyViews[d.frames[s.step].figure]) return studyPage(d, s);
  if (d.frames) return lessonPage(d,s) + (d.id==="session-1-summary" ? firstSessionActions() : "");
  if (d.kind === "structure") return observationPage(d, s.step);
  if (d.kind === "cover") return titlePage();
  if (d.kind === "resource") return resourcePage(d, s.mobile);
  if (d.kind === "lecture") return lecturePage(d,s);
  if (d.kind === "roadmap") return roadmap(s.courseState);
  if (["summary", "review", "break"].includes(d.kind)) return boundary(d);
  if (d.original !== undefined && d.kind !== "chapter") return anchorDraws[d.original](s);
  if (d.kind === "chapter") return chapter(d);
  if (d.kind === "plate") return plate(d, s);
  if (d.kind === "code") return codePage(d, s);
  if (d.kind === "equation")
    return `<div class="formula-page"><h1>${d.title}</h1><div dir="ltr" class="formula-center">${M(d.formula)}</div><p>${d.body}</p></div>`;
  if (d.kind === "pairs")
    return `<div class="comparison-page"><h1>${d.title}</h1><div class="comparison-rows">${d.rows.map(([l, t, b]) => `<section><span>${l}</span><h2>${t}</h2><p>${b}</p></section>`).join("")}</div></div>`;
  if (d.kind === "question")
    return `<div class="question-page"><span class="exercise-label">تمرین و گفت‌وگو</span><h1>${d.title}</h1>${s.step ? '<div class="answer"><b>پاسخ پیشنهادی</b><p>' + d.answer + "</p></div>" + (d.bridge ? '<p class="bridge">' + d.bridge + "</p>" : "") : '<button class="reveal-answer" data-go="next">نمایش پاسخ</button>'}</div>`;
  return `<div class="decision-page"><h1>${d.title}</h1><div>${[
    ["توصیف زمان", "کاپلان–مایر", "توزیع بقا و میانه"],
    ["مقایسهٔ گروه‌ها", "لگ‌رنک یا کاکس", "مقایسهٔ خام یا تعدیل‌شده"],
    ["مدل‌سازی زمان", "مدل پارامتری یا AFT", "چندک زمان و پیش‌بینی"],
  ]
    .map(([a, b, c]) => `<section><b>${a}</b><i></i><strong>${b}</strong><p>${c}</p></section>`)
    .join("")}</div></div>`;
}

export function source(d) {
  const k =
    {
      history: "km",
      km: "km",
      timedep: "timedep",
      counting: "timedep",
      schoenfeld: "diagnostic",
      "ph-results": "phscore",
      mixture: "frailty",
      "shared-frailty": "frailty",
      "aft-code": "param",
      "aic-fit": "param",
    }[d.id] || ["km", "km", "np", "np", "rossi", "cox", "param", "diagnostic", "rossi"][d.section];
  return sources[k][1];
}
const workshopTasks = {
  "rossi-cohort":"پرسش‌ها و طرح مطالعه", setup:"کنترل داده", "rossi-inspection":"کنترل داده", "survival-setup":"تعریف پیامد",
  "pooled-code":"بقای کل نمونه", "pooled-curve":"بقای کل نمونه", "km-code":"مقایسهٔ بقا", "km-real":"مقایسهٔ بقا", "at-risk-rossi":"مقایسهٔ بقا",
  "na-code":"میزان مخاطره تجمعی", "na-real":"میزان مخاطره تجمعی", "test-code":"شواهد آزمون", "test-result":"شواهد آزمون", "work1-report":"گزارش پژوهش"
};
function workshopDownload(lang) {
  const ext = { Stata: "do", Python: "py", R: "R" }[lang];
  if (sessionTwoOpen || lang === "Stata")
    return '<a download href="workshops/rossi.' + ext + '">' + (sessionTwoOpen ? "کد کامل" : "کد کارگاه اول") + '</a>';

  const script = course.sessions[0].sections.flatMap(section => section.items)
    .filter(slide => slide.kind === "code")
    .map(slide => slide.code[lang].join("\n")).join("\n\n") + "\n";
  return '<a download="rossi-session-1.' + ext + '" href="data:text/plain;charset=utf-8,' +
    encodeURIComponent(script) + '">کد کارگاه اول</a>';
}
export function markup(s) {
  const d = slides[s.index],
    ctx = s.context,
    session = course.sessions[ctx.session - 1],
    section = course.sections[ctx.section - 1];
  const rubric = [
    session?.title,
    section
      ? (s.courseState.location.map && s.courseState.location.map.reason !== "manual"
          ? "پس از بخش "
          : "بخش ") + sectionName[section.n]
      : null,
  ]
    .filter(Boolean)
    .join("　/　");
  const edition = d.frames?.[s.step]?.sourceLabel ?? (d.exampleId
    ? examples[d.exampleId]
    : d.kind === "roadmap"
      ? "برنامهٔ تدریس"
      : d.optional
        ? "مطالعهٔ تکمیلی"
        : section?.title || "تحلیل بقا");
  const info =
    d.kind === "chapter"
      ? section.title + " · " + fa(section.minutes) + " دقیقه"
      : d.maxStep
        ? "گام " + fa(s.step + 1) + " از " + fa(d.maxStep + 1)
        : d.optional
          ? "مطالعهٔ تکمیلی"
          : d.kind === "roadmap"
            ? "دو جلسه　/　هشت بخش"
            : d.kind === "break"
              ? "ادامه با فرمان مدرس"
              : section?.title || "تحلیل بقا";
  const workshop = d.kind === "code" || d.kind === "workshop";
  const resources =
    d.id === "risk"
      ? '<button class="risk-reset" data-go="reset">بازنشانی نشانگر</button>'
      : workshop
        ? '<div class="code-resources"><button data-copy>کپی کد</button>' +
          workshopDownload(s.lang) + '<a download href="data/rossi.csv">دادهٔ رُسی</a><span>نتایج از پیش محاسبه شده‌اند</span></div>'
        : "";
  const extra = d.kind === "chapter" ? section.items.find((x) => x.optional) : null;
  const reading = extra
    ? '<button class="' + (d.kind === "chapter" ? "chapter-extra" : "structure-reading") + '" data-action="JUMP_TO_SLIDE" data-id="' +
      extra.id +
      '">مطالعهٔ تکمیلی · ' +
      extra.readingTitle +
      "</button>"
    : "";
  return (
    top({ edition, rubric }) +
    renderBody(d, s) +
    resources +
    reading +
    foot(s.index, workshopTasks[d.id] ? workshopTasks[d.id] + (d.maxStep ? ' · ' + info : '') : info, slides.length)
  );
}
