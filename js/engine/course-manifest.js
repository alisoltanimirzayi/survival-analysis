import { sessionTwoSections, registerTwo, conclusion, breakTwo, closeTwo } from "../course/session-two/curriculum.js";
import { previousLocations, priorCox } from "../course/session-two/locations.js";
import { recap } from "../course/first-session.js";
import { intro, units } from "../course/content.js";
import { resourceSlides, sectionDescriptions } from "../course/introduction.js";
import { anchorSlides } from "../course/anchors.js";

export const legacyIds =
  "cover opening contents ch1 origin duration history applications ordering intro-practice ch2 swimmer risk observation censoring truncation survival hazard links records informative ch3 life-table km median nelson two-estimators uncertainty logrank logrank-formula np-exercise ch4 rossi-cohort setup km-code km-real at-risk-rossi na-code na-real test-code work1-report ch5 adjustment cox ph hr partial contrast conditional-survival nonph cox-practice ch6 families param-ph weibull censored-likelihood aft weibull-dual log-families criteria param-practice ch7 schoenfeld diagnoses mixture shared-frailty timedep counting fit-accuracy causal ch8 rossi-cox forest ph-code ph-results adjusted-curves aft-code aic-fit prediction-check final-report conclusion".split(
    " ",
  );
export const ordinal = ["", "اول", "دوم", "سوم", "چهارم", "پنجم", "ششم", "هفتم", "هشتم"];
export const examples = {
  hundred: "گروه فرضی صدنفره",
  three: "نمونهٔ سه‌نفرهٔ ساختار داده",
  eight: "مثال آموزشی هشت‌نفره",
  model: "مدل فرضی",
  rossi: "داده‌های واقعی مطالعهٔ رُسی",
  design: "طرح‌های مشاهده در مطالعهٔ بیکاری",
  simulation: "داده‌های شبیه‌سازی‌شده",
  training: "مثال دورهٔ مهارت‌آموزی",
  "cox-model": "مدل فرضی آموزشی",
  "cox-risk-set": "مجموعهٔ در معرض خطر فرضی",
  employment: "مثال فرضی · ماه از آغاز بیکاری",
};
const memberships = {
  hundred: "study-design study-questions opening duration methods description intro-practice",
  three: "survival-dataset study-clock observed-duration same-duration event-status observation",
  eight: "swimmer risk records life-table km median nelson two-estimators np-exercise",
  model:
    "survival hazard links",
  rossi:
    "rossi-introduction uncertainty logrank logrank-formula rossi-cohort setup km-code km-real at-risk-rossi na-code na-real test-code work1-report",
  training: "ordering",
};
const exampleById = Object.fromEntries(
  Object.entries(memberships).flatMap(([k, ids]) => ids.split(" ").map((id) => [id, k])),
);
const dependencies = {
  "concept-outline": ["ch2"],
  "survival-dataset": ["concept-outline"],
  "study-clock": ["survival-dataset"],
  "observed-duration": ["study-clock"],
  "same-duration": ["observed-duration"],
  "outline-observation": ["same-duration"],
  observation: ["same-duration"],
  censoring: ["observation"],
  truncation: ["censoring"],
  informative: ["observation","truncation"],
  "outline-risk": ["informative"],
  records: ["same-duration","outline-risk"],
  risk: ["records"],
  "risk-ledger": ["risk","truncation"],
  "outline-functions": ["risk-ledger"],
  "population-functions": ["outline-functions"],
  survival: ["population-functions"],
  distribution: ["survival"],
  hazard: ["risk","distribution"],
  "hazard-ratio": ["hazard"],
  "hazard-limit": ["hazard-ratio"],
  "hazard-patterns": ["hazard-limit"],
  accumulation: ["hazard-patterns"],
  links: ["accumulation","survival"],
  "function-summary": ["links","distribution"],
  "outline-organize": ["function-summary"],
  "data-software": ["outline-organize","truncation","same-duration"],
  "observed-target": ["risk-ledger","data-software"],
  estimate: ["observed-target","survival","accumulation"],
  "km-factors": ["estimate"],
  km: ["risk-ledger", "km-factors"],
  "np-exercise": ["km"],
  "life-table": ["km"],
  "group-question": ["median","life-table"],
  "rossi-introduction": ["group-question"],
  median: ["km"],
  nelson: ["risk"],
  "two-estimators": ["km", "nelson"],
  uncertainty: ["rossi-introduction","km"],
  logrank: ["uncertainty","risk-ledger"],
  "logrank-formula": ["logrank"],
  "method-selection": ["logrank-formula","life-table","nelson"],
  "rossi-cohort": ["method-selection"],
  setup: ["rossi-cohort"],
  "rossi-inspection": ["setup"],
  "survival-setup": ["rossi-inspection"],
  "pooled-code": ["survival-setup"],
  "pooled-curve": ["pooled-code"],
  "km-code": ["pooled-curve"],
  "km-real": ["km-code"],
  "at-risk-rossi": ["km-real"],
  "na-code": ["nelson","at-risk-rossi"],
  "na-real": ["na-code"],
  "test-code": ["logrank-formula","na-real"],
  "test-result": ["test-code"],
  "work1-report": ["test-result"],
};
const optionalReadings = {

};
const anchorKinds = [
  "cover",
  "problem",
  "roadmap",
  "chapter",
  "risk",
  "km",
];
const anchorTitles = {
  risk: "مجموعه در معرض خطر",
  km: "منحنی بقا فقط با وقوع رویداد افت می‌کند",
};
const transitions = [
  "داده‌های تحلیل بقا چگونه سازمان‌دهی می‌شوند و چگونه می‌توان از اطلاعات کامل و ناتمام آن‌ها استفاده کرد؟",
  "چگونه می‌توان بقا و میزان مخاطره تجمعی را برآورد کرد و منحنی‌های بقا را میان گروه‌ها مقایسه کرد؟",
  "این برآوردها و مقایسهٔ گروه‌ها را چگونه در یک مطالعهٔ واقعی بازتولید کنیم؟",
  "اگر دو گروه از نظر سن و سابقه متفاوت باشند، مقایسهٔ خام را چگونه تکمیل کنیم؟",
];
const durations = [25, 50, 45, 45, 42, 39, 24, 60];
function decorate(raw, section, session) {
  const a = raw.original === undefined ? null : anchorSlides[raw.original];
  const d = {
    ...a,
    ...raw,
    section,
    session,
    sectionId: section ? "section-" + section : null,
    sessionId: session ? "session-" + session : null,
  };
  d.kind = a ? anchorKinds[raw.original] : raw.kind;
  d.title = anchorTitles[d.id] || d.title;
  d.exampleId = Object.hasOwn(raw,"exampleId") ? raw.exampleId : exampleById[d.id] || null;
  d.prerequisites = dependencies[d.id] || [];
  if (d.stepNotes) d.notes = d.stepNotes.join("\n\n");
  d.readingTitle = optionalReadings[d.id];
  d.optional = Boolean(d.readingTitle);
  d.interactive = ["survival","hazard-ratio","hazard-patterns","accumulation","links","data-software","risk-ledger","truncation"].includes(d.id) || !!d.maxStep || !!d.control || ["risk", "weibull", "code", "workshop"].includes(d.kind);
  d.type =
    d.kind === "chapter"
      ? "introduction"
      : d.kind === "question"
        ? "exercise"
        : d.interactive
          ? "interactive"
          : d.kind;
  return d;
}
function boundary(id, title, kind, session, minutes, notes) {
  return { ...decorate({ id, title, kind, notes, maxStep: 0 }, 0, session), minutes };
}
const introduction = intro.slice(0, -1).map(d => decorate(d, 0, 1));
const roadmap = decorate(intro.at(-1), 0, 1);
const synthesis = registerTwo(conclusion,0);
const sections = units.map((rows, i) => {
  const n = i + 1,
    session = n <= 4 ? 1 : 2,
    items = rows.map((d) => decorate(d, n, session));
  const core = items.filter((d) => !d.optional);
  const end = items.at(-1);
  end.bridge = transitions[i];
  return {
    id: "section-" + n,
    n,
    session,
    title: items[0].title,
    description: sectionDescriptions[i],
    minutes: durations[i],
    items,
    first: items[0].id,
    last: end.id,
    core: core.map((d) => d.id),
    bridge: end.bridge,
  };
});
for (const [i,[pages,description,bridge]] of sessionTwoSections.entries()) {
  const n=i+5, items=pages.map(page=>registerTwo(page,n));
  const title=items[0].title;
  if (n===5) {
    // Share the opening minute with a brief reminder of the original reading list.
    const references=resourceSlides.map(book=>{
      const notes=book.books
        ? book.notes.split("\n\n")[0]+"\n\nاکنون به مثال جست‌وجوی کار برمی‌گردیم و رابطهٔ تحصیلات با زمان یافتن شغل را بررسی می‌کنیم."
        : book.notes;
      const frame={heading:book.title, lead:book.subtitle || book.description, notes};
      return decorate({...book, id:"ch5-"+book.id, minutes:0.25, notes, frames:[frame]}, n, 2);
    });
    items[0].minutes-=references.reduce((sum,d)=>sum+d.minutes,0);
    items.unshift(...references);
  }
  items.at(-1).bridge=bridge;
  sections.push({id:"section-"+n,n,session:2,title,description,minutes:durations[i+4],
    items,first:items[0].id,last:items.at(-1).id,core:items.map(d=>d.id),bridge});
}
const sessions = [1, 2].map((n) => {
  const group = sections.slice((n - 1) * 4, n * 4);
  const pause = n===1 ? boundary("break-1","تنفس جلسهٔ اول","break",1,15,"زمان استراحت را اعلام کنید. تدریس با فرمان مدرس ادامه می‌یابد.") : registerTwo(breakTwo,0);
  const summary = n===1 ? boundary("session-1-summary","از پیگیری ناقص تا مقایسهٔ دو گروه","summary",1,4,
    "با فراگیران مسیر هر مشاهده تا مقایسهٔ رُسی را مرور کنید. جلسهٔ دوم با پرسش تعدیل آغاز می‌شود.") : registerTwo(closeTwo,0);
  if(n===1) Object.assign(summary,{frames:recap,stepNotes:recap.map(f=>f.notes),notes:recap.map(f=>f.notes).join("\n\n"),maxStep:recap.length-1,interactive:true});
  return {
    id: "session-" + n,
    n,
    title: "جلسهٔ " + ordinal[n],
    sections: group,
    pause,
    summary,
    minutes: group.reduce((a, d) => a + d.minutes, pause.minutes),
  };
});
const slides = [
  ...introduction,
  roadmap,
  ...sessions.flatMap((s) => [
    ...s.sections.flatMap((sec, i) => (i === 1 ? [...sec.items, s.pause] : sec.items)),
    s.summary,
  ]),
  synthesis,
];
// Opening and synthesis share their adjacent section's time budget.
const chargedBoundaries = new Map([
  [1, [...introduction, roadmap]],
  [4, [sessions[0].summary]],
  [8, [sessions[1].summary, synthesis]],
]);
for (const section of sections) {
  if (section.n <= 2 || section.n > 4) continue; // These lectures allocate time by instructional phase.
  const items = section.items,
    minutePool =
      section.minutes - (chargedBoundaries.get(section.n) || []).reduce((a, d) => a + d.minutes, 0);
  const core = items.filter((d) => !d.optional),
    weight = (d) =>
      d.pacingWeight ?? (d.kind === "chapter" ? 1 : d.type === "exercise" || d.kind === "code" ? 4 : d.interactive ? 3 : 2);
  const sum = core.reduce((a, d) => a + weight(d), 0);
  let elapsed = 0,
    used = 0;
  for (const d of items) {
    if (d.optional) {
      d.minutes = 3;
      continue;
    }
    elapsed += weight(d);
    let end = Math.round((elapsed * minutePool) / sum);
    d.minutes = end - used;
    used = end;
  }
}
const byId = Object.fromEntries(
  slides.map((s, i) => {
    s.index = i;
    s.estimatedMinutes = s.minutes;
    return [s.id, s];
  }),
);
export const course = { introduction, roadmap, sessions, sections, synthesis, slides, byId, legacyIds };

// Old semantic links land on the reveal that now teaches the same object.
const mergedPages = {
 inclusion:["truncation",0],
 "research-records":["concept-outline",0], "event-status":["same-duration",1],
 swimmer:["records",1], "instant-rate":["hazard-ratio",1], "hazard-window":["hazard",3],
 "conditional-interval":["hazard-ratio",0],
};
export function resolveLessonLocation(id, step = 0) {
  if (!Object.hasOwn(byId,id) && Object.hasOwn(priorCox,id)) {
    const slots=priorCox[id]; return slots[Math.min(step,slots.length-1)];
  }
  if (!Object.hasOwn(byId,id) && Object.hasOwn(previousLocations,id)) {
    const slots=previousLocations[id]; return slots[Math.min(step,slots.length-1)];
  }
  // Legacy slide 100 had five steps. Its last step linked to the family overview.
  if (id === "weibull" && step === 4) return {id, step: 1};
  if (id === "conditional-curve") return {id:"hazard", step:step === 0 ? 2 : 3};
  const merged = Object.hasOwn(mergedPages,id) ? mergedPages[id] : null;
  if (merged) return {id:merged[0],step:merged[1]};
  if (!Object.hasOwn(byId,id)) return null;
  return {id,step:Math.min(step,byId[id].maxStep)};
}
