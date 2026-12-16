import { renderDiagnostics, refreshDiagnostics } from "./section-seven-render.js";
import { renderParametric, refreshParametric } from "./section-six-render.js";
import { renderCox, refreshCox } from "./section-five-render.js";
import { course, ordinal as sectionName, examples } from "../engine/course-manifest.js";
import { secondPage, refreshSecond } from "./second-figures.js";
import { sessionTwoOpen } from "../engine/navigation.js";
import { titlePage, lecturePage, resourcePage } from "./intro-plates.js";
import { observationPage } from "./observation.js";
import { roadmap, boundary, firstSessionActions } from "./roadmap.js";
import { studyViews, studyPage, refreshStudy } from "./hazard-lesson.js";
import { lessonPage } from "./lesson-figures.js";
import { analysis, M } from "./graphics.js";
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
    "https://stat.ethz.ch/R-manual/R-devel/library/survival/html/cox.zph.html",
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
export const theme = (d, step = 0) => {
  if (d.kind==="chapter" || d.kind==="break" || d.kind==="resource") return d.kind;
  if (d.section===7) return "s7-lesson";
  if (d.section===6) return "s6-lesson";
  if (d.section===5) return "cox-rebuilt";
  const evidence = d.frames?.[step]?.evidence;
  return evidence ? (evidence.code ? "course-code" : "cox-lesson") : classFor[d.kind] || d.kind;
};
export function updateControl(s) {
  const d = slides[s.index];
  if (d.section===7) return refreshDiagnostics(d,s);
  if (d.section===6) return refreshParametric(d,s);
  if (d.section===5) return refreshCox(d,s);
  if (d.frames?.[s.step]?.evidence) return refreshSecond(d,s);
  if (d.section === 2 && d.frames && studyViews[d.frames[s.step].figure]) return refreshStudy(d, s);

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
    // Two proportional hazards, then two survival curves with a common median.
    for (const i of [0, 1]) {
      art += path(d3.line()
        .x(t => 790 * t)
        .y(t => section === 5
          ? 194 - (1 + 0.5 * i) * (22 + 96 * t)
          : 12 + 177 * (1 - Math.pow(0.5, Math.pow(2.5 * t, i + 1))))
        (d3.range(101).map(j => j / 100)), i);
    }
  }
  if (section === 7) {
    const points = analysis.cox.ageResiduals;
    const y = d3.scaleLinear().domain(d3.extent(points, d => d[1])).range([188, 12]);
    art += path(`M0,${y(0)}H790`, 1);
    for (const [week, value] of points)
      art += `<circle cx="${week * 15}" cy="${y(value)}" r="4" fill="white" opacity=".8"/>`;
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
      : d.title;
  const print = [1,2].includes(d.section) ? "" : `<div class="chapter-print">${chapterArt(d.section)}</div>`;
  return `<div class="chapter-number shared-num">${fa(d.section).padStart(2, "۰")}</div><div class="chapter-copy"><span>بخش ${sectionName[d.section]}</span><h1 class="shared-title">${title}</h1>${(d.introduction || []).map(text=>`<p>${text}</p>`).join("")}<p>${d.question}</p></div>${print}`;
}
function workshopStart(lang) {
  const [setup, run, editor] = {
    Stata:["در Stata 17 یا جدیدتر از <bdi>File → Change Working Directory</bdi> استفاده کنید.", "do rossi.do 2", "Do-file Editor"],
    Python:["پایانه را در پوشهٔ دو فایل باز کنید. برای Python 3 بسته‌های pandas، numpy و lifelines لازم‌اند.", "python rossi.py --session-two", "Jupyter"],
    R:["با بستهٔ survival در RStudio از <bdi>Session → Set Working Directory</bdi> استفاده کنید.", "Rscript rossi.R --session-two", "RStudio"]
  }[lang];
  return '<div class="rossi-start">'+setup+
    '<div><strong>اجرای یک‌جا</strong> در '+(lang==="Stata"?"پنجرهٔ فرمان":"پایانهٔ همین پوشه")+'<code dir="ltr">'+run+'</code></div>'+
    '<div><strong>گام‌به‌گام</strong> در <bdi>'+editor+'</bdi> قطعه‌ها را از همین‌جا به‌ترتیب اجرا کنید.</div></div>';
}
function codePage(d, s) {
  const lines = d.code[s.lang],
    lang = s.lang.toLowerCase();
  return `<div class="work-body full-code"><section class="coding"><div class="tabs" dir="ltr" aria-label="زبان نرم‌افزار">${["Stata", "Python", "R"].map((k) => `<button data-lang="${k}" aria-pressed="${s.lang === k}">${k}</button>`).join("")}</div><div class="code-print" dir="ltr"><div class="code-group active">${lines.map((l, i) => `<div class="code-line"><i>${String(i + 1).padStart(2, "0")}</i><code>${hljs.highlight(l, { language: lang }).value}</code></div>`).join("")}</div></div></section><div class="work-copy"><span class="subhead">کارگاه رُسی <bdi>Rossi</bdi>${d.block ? " · قطعهٔ <bdi>"+d.block+"</bdi>" : ""}</span><h1>${d.title}</h1><p>${d.body}</p>${d.block==="01" ? workshopStart(s.lang) : ""}</div></div>`;
}
function renderBody(d, s) {
  if (d.kind === "resource") return resourcePage(d, s.mobile);
  if (d.kind === "chapter") return chapter(d);
  if (d.section===7) return renderDiagnostics(d,s);
  if (d.section===6) return renderParametric(d,s);
  if (d.section===5) return renderCox(d,s);
  if (d.session===2) {
    if (d.kind==="break") return boundary(d);
    return secondPage(d,s,codePage);
  }
  if (d.section === 2 && d.frames && studyViews[d.frames[s.step].figure]) return studyPage(d, s);
  if (d.frames) return lessonPage(d,s) + (d.id==="session-1-summary" ? firstSessionActions() : "");
  if (d.kind === "structure") return observationPage(d, s.step);
  if (d.kind === "cover") return titlePage();
  if (d.kind === "lecture") return lecturePage(d,s);
  if (d.kind === "roadmap") return roadmap(s.courseState);
  if (["summary", "break"].includes(d.kind)) return boundary(d);
  if (d.original !== undefined && d.kind !== "chapter") return anchorDraws[d.original](s);
  if (d.kind === "code") return codePage(d, s);
  if (d.kind === "equation")
    return `<div class="formula-page"><h1>${d.title}</h1><div dir="ltr" class="formula-center">${M(d.formula)}</div><p>${d.body}</p></div>`;
  if (d.kind === "pairs")
    return `<div class="comparison-page"><h1>${d.title}</h1><div class="comparison-rows">${d.rows.map(([l, t, b]) => `<section><span>${l}</span><h2>${t}</h2><p>${b}</p></section>`).join("")}</div></div>`;
  if (d.kind === "question")
    return `<div class="question-page"><span class="exercise-label">تمرین و گفت‌وگو</span><h1>${d.title}</h1>${s.step ? '<div class="answer"><b>پاسخ پیشنهادی</b><p>' + d.answer + "</p></div>" + (d.bridge ? '<p class="bridge">' + d.bridge + "</p>" : "") : '<button class="reveal-answer" data-go="next">نمایش پاسخ</button>'}</div>`;
  throw new Error("Missing renderer for "+d.id);
}

export function source(d) {
  if(d.section===7) return d.sources[0][1];
  const k =
    {
      history: "km",
      km: "km",
      "ph-results": "phscore",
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
  if (!sessionTwoOpen && lang === "Stata")
    return '<a download href="workshops/rossi-session-1.do">کد کارگاه اول</a>';
  if (sessionTwoOpen)
    return '<a download href="workshops/rossi.' + ext + '">کد کامل</a>';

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
  const evidence = d.frames?.[s.step]?.evidence;
  const workshop = evidence ? Boolean(evidence.code) : d.kind === "code" || d.kind === "workshop";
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
