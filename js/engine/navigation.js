import { timelineDefaults, timelineKey } from "../course/session-two/aft-introduction.js";
import { course } from "./course-manifest.js";

const { byId, sections, sessions } = course;
export const VERSION = 2;
export const sessionTwoOpen = globalThis.courseSettings?.sessionTwoOpen ?? (typeof document === "undefined");

export function locationAvailable({ id, map }) {
  if (sessionTwoOpen) return true;
  if (byId[id]?.session === 2) return false;
  if (id !== "contents" || !map) return true;
  return sections[map.section - 1]?.session !== 2 &&
    map.reason !== "session-start" && map.reason !== "course-end" &&
    byId[map.resume?.location?.id]?.session !== 2;
}
const modelControls = { clock: [6,0,12], rate: [0.6,0.25,1.25], pattern: [0,-1,1] };
const entryControls = {entryTime:[5,0,12]};
export const experimentOwner = id => (["hazard-patterns","accumulation"].includes(id) ? "links" : id);
export const experiments = {
  risk: { time: [6, 0, 12] },
  cox: {coxBeta:[Math.log(1.5),-1.5,1.5]},
  ph: {coxMonth:[2,0,12],coxRatio:[1.5,.5,2]},
  partial: {trialBeta:[0,-1.5,1.5]},
  "hazard-ratio": { delta: [1, 0.01, 1] },
  "hazard-patterns": modelControls, accumulation: modelControls, survival: {probe:[6,0,12]},
  truncation:entryControls, "risk-ledger": {row:[4,1,7]},
  "param-exponential": { expRate:[.1,.05,.25] },
  "censored-likelihood": { likelihoodRate:[.1,.02,.4] },
  "param-extrapolation": { horizon:[8,4,12] },
  links: modelControls,
  "aft-output": { compareHR: [2,0.75,2.5] },
  "aft-median": Object.fromEntries(timelineDefaults.map((value,i) => [timelineKey(i),[value,0.5,2]])),
  aft: { tr: [1.5, 0.5, 2] },
  schoenfeld: { diagPerson: [2,0,2], plotCount:[0,0,6], plotRow:[0,0,6] },
};
export const initialMap = () => ({ reason: "initial", section: 0, next: 1 });
const page = (id, step = 0) => ({ id, step });
const map = (reason, section, next, resume = null) => ({
  id: "contents",
  step: 0,
  map: { reason, section, next, ...(resume ? { resume } : {}) },
});
export const fresh = () => ({
  version: VERSION,
  sectionTwoRevision: 4,
  estimationRevision: 1,
  diagnosticRevision: 4,
  parametricRevision: 9,
  coxRevision: 6,
  sessionTwoRevision: 2,
  workshopRevision: 1,
  location: page("cover"),
  progress: { steps: {}, opened: {}, skipped: {}, skippedSlides: {} },
  interactions: {},
  preferences: { language: "Stata", reducedMotion: false },
  history: [],
  bookmark: null,
});
const bounded = (n, l, h) => Math.max(l, Math.min(h, n));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function values(s, id = s.location.id) {
  return Object.fromEntries(
    Object.entries(experiments[id] || {}).map(([k, [v]]) => [k, s.interactions[experimentOwner(id)]?.[k] ?? v]),
  );
}
function position(s) {
  return { location: s.location, values: values(s) };
}
export function snapshot(s) {
  return { ...position(s), bookmark: s.bookmark };
}
export function context(s) {
  const l = s.location,
    d = byId[l.id],
    m = l.map;
  if (!m) return { section: d.section, session: d.session };
  if (m.reason === "manual") {
    const r = byId[m.resume.location.id];
    return { section: r.section, session: r.session };
  }
  if (m.reason === "initial" || m.reason === "session-start")
    return { section: 0, session: m.reason === "initial" ? 1 : 2 };
  return { section: m.section, session: sections[m.section - 1].session };
}
export function sectionStatus(s, n) {
  const sec = sections[n - 1];
  if (!sec) return "new";
  if (sec.core.every((id) => (s.progress.steps[id]?.length || 0) === byId[id].maxStep + 1))
    return "complete";
  if (s.progress.skipped[n]) return "skipped";
  if (!s.progress.opened[n]) return "new";
  if (
    byId[s.location.id].section === n ||
    (s.location.map?.reason === "manual" && s.location.map.section === n)
  )
    return "teaching";
  return "partial";
}
export const statuses = {
  new: "شروع‌نشده",
  teaching: "در حال تدریس",
  partial: "ناتمام",
  complete: "تکمیل‌شده",
  skipped: "ردشده",
};
function restorePosition(s, p) {
  const id = p.location.id;
  return {
    ...s,
    location: p.location,
    interactions: experiments[id] ? { ...s.interactions, [experimentOwner(id)]: { ...p.values } } : s.interactions,
  };
}
function resume(s, point) {
  if (!point) return s;
  const index = s.history.findLastIndex(
    (prior) => same(prior.location, point.location) && same(prior.values, point.values),
  );
  const prior = s.history[index];
  return {
    ...restorePosition(s, point),
    history: prior ? s.history.slice(0, index) : s.history,
    bookmark: prior?.bookmark || null,
  };
}
function move(s, l, { remember = false, history = true } = {}) {
  if (!locationAvailable(l)) l = { id: "contents", step: 0, map: initialMap() };
  if (same(s.location, l)) return s;
  const result = { ...s, location: l };
  const sec = byId[l.id].section;
  if (sec && !s.progress.opened[sec])
    result.progress = { ...s.progress, opened: { ...s.progress.opened, [sec]: true } };
  if (history) result.history = [...s.history.slice(-255), snapshot(s)];
  if (remember) result.bookmark = s.location.map?.resume || position(s);
  return result;
}
function record(s) {
  const { id, step } = s.location,
    old = s.progress.steps[id] || [];
  if (old.includes(step)) return s;
  return {
    ...s,
    progress: {
      ...s.progress,
      steps: { ...s.progress.steps, [id]: [...old, step].sort((a, b) => a - b) },
    },
  };
}
function endSection(s, n) {
  if (n === 4 || n === 8) return move(s, page(sessions[n === 4 ? 0 : 1].summary.id));
  return move(s, map("section-end", n, n + 1));
}
function after(s) {
  const d = byId[s.location.id];
  if (d.section) {
    const sec = sections[d.section - 1],
      next = sec.items.find((x) => x.index > d.index && !x.optional);
    return next ? move(s, page(next.id)) : endSection(s, d.section);
  }
  if (d.index < course.introduction.length) {
    const next = course.introduction[d.index + 1];
    return move(s, next ? page(next.id) : map("initial", 0, 1));
  }
  if (d.kind === "break") return move(s, page(sections[d.session === 1 ? 2 : 6].first));
  if (d.kind === "summary")
    return move(s, d.session === 1 ? map("session-end", 4, 5) : map("course-end", 8, 0));
  return s;
}
export function continuation(s) {
  const m = s.location.map;
  if (!m) return null;
  if (m.reason === "manual") return { type: "RESUME_PRESENTATION", label: "ادامه ارائه" };
  if (m.reason === "course-end") return { type: "OPEN_CONCLUSION", label: "جمع‌بندی دوره" };
  if (m.reason === "session-end" && !sessionTwoOpen)
    return { type: "SESSION_CLOSED", label: "مطالب جلسهٔ دوم در جلسهٔ آینده باز می‌شود" };
  if (m.reason === "session-end") return { type: "OPEN_SECTION", section: 5, label: "آغاز جلسه دوم" };
  if (m.reason === "section-end" && [2, 6].includes(m.section))
    return {
      type: "TAKE_BREAK",
      session: m.section === 2 ? 1 : 2,
      label: "تنفس و سپس " + sections[m.next - 1].title,
    };
  return {
    type: "OPEN_SECTION",
    section: m.next,
    label: m.reason === "initial" ? "آغاز جلسه اول" : "ادامه · " + sections[m.next - 1].title,
  };
}
function previous(s, whole) {
  const l = s.location;
  if (!whole && l.step > 0) {
    const p = s.history.at(-1);
    if (p?.location.id !== l.id || p.location.step !== l.step - 1)
      return { ...s, location: page(l.id, l.step - 1) };
  }
  let i = s.history.length - 1;
  if (whole) while (i >= 0 && s.history[i].location.id === l.id) i--;
  if (i >= 0) {
    const p = s.history[i];
    return { ...restorePosition(s, p), bookmark: p.bookmark, history: s.history.slice(0, i) };
  }
  if (l.id === "cover" || l.map) return s;
  const d = byId[l.id],
    prev = course.slides
      .slice(0, d.index)
      .filter((x) => !x.optional)
      .at(-1);
  return prev
    ? move(s, prev.id === "contents" ? map("initial", 0, 1) : page(prev.id, prev.maxStep), {
        history: false,
      })
    : s;
}
export function transition(s, a) {
  const l = s.location,
    d = byId[l.id],
    sec = sections[a.section - 1];
  switch (a.type) {
    case "NEXT_STEP":
    case "NEXT_SLIDE":
      if (l.map) return transition(s, continuation(s));
      if (d.id === "conclusion" && (a.type==="NEXT_SLIDE" || l.step===d.maxStep)) return s;
      if (a.type === "NEXT_STEP" && l.step < d.maxStep) {
        const result=move(record(s), page(d.id,l.step+1));
        if(d.id==="schoenfeld" && l.step===1)
          result.interactions={...s.interactions,schoenfeld:{...values(s),plotCount:0,plotRow:0}};
        return result;
      }
      if (a.type === "NEXT_SLIDE" && l.step < d.maxStep) {
        const progress = { ...s.progress, skippedSlides: { ...s.progress.skippedSlides, [d.id]: true } };
        return after({ ...s, progress });
      }
      return after(record(s));
    case "PREVIOUS_STEP":
    case "PREVIOUS_SLIDE":
      return previous(s, a.type === "PREVIOUS_SLIDE");
    case "OPEN_ROADMAP":
      return l.map ? s : move(s, map("manual", d.section, d.section || 0, position(s)));
    case "RESUME_PRESENTATION":
      return resume(s, l.map?.resume || s.bookmark);
    case "RETURN_TO_INTERRUPTION":
      return resume(s, s.bookmark);
    case "OPEN_SECTION":
    case "RESTART_SECTION":
      return sec ? move(s, page(sec.first), { remember: a.deliberate === true }) : s;
    case "COMPLETE_SECTION":
      return d.section && d.id === sections[d.section - 1].last && l.step === d.maxStep
        ? endSection(record(s), d.section)
        : s;
    case "SKIP_SECTION": {
      if (!sec || (!sessionTwoOpen && sec.session === 2)) return s;
      let r = { ...s, progress: { ...s.progress, skipped: { ...s.progress.skipped, [sec.n]: true } } };
      return endSection(r, sec.n);
    }
    case "TAKE_BREAK":
      return sessions[a.session - 1] ? move(s, page(sessions[a.session - 1].pause.id)) : s;
    case "START_SESSION":
      return a.session === 2
        ? move(s, map("session-start", 0, 5), { remember: !!a.deliberate })
        : a.session === 1
          ? move(s, page(sections[0].first), { remember: !!a.deliberate })
          : s;
    case "END_SESSION":
      return a.session === 1
        ? move(s, map("session-end", 4, 5))
        : a.session === 2
          ? move(s, map("course-end", 8, 0))
          : s;
    case "OPEN_CONCLUSION":
      return move(s, page("conclusion"), { remember: !!a.deliberate });
    case "JUMP_TO_SLIDE": {
      if (!Object.hasOwn(byId, a.id)) return s;
      if (a.id === "contents")
        return a.map
          ? move(s, { id: "contents", step: 0, map: a.map }, { remember: !!a.deliberate })
          : transition(s, { type: "OPEN_ROADMAP" });
      const step = bounded(Math.trunc(Number(a.step) || 0), 0, byId[a.id].maxStep);
      return move(s, page(a.id, step), { remember: a.deliberate !== false });
    }
    case "PLOT_EVENT": {
      if(d.id!=="schoenfeld" || l.step!==2) return s;
      const plotCount=bounded(a.count,0,6),plotRow=plotCount?bounded(a.row,1,plotCount):0;
      if(!Number.isInteger(plotCount)||!Number.isInteger(plotRow))return s;
      return {...s,interactions:{...s.interactions,schoenfeld:{...values(s),plotCount,plotRow}}};
    }
    case "SET_VALUE": {
      const bounds = experiments[d.id]?.[a.key];
      if (!bounds || !Number.isFinite(a.value)) return s;
      const value = bounded(a.value, bounds[1], bounds[2]);
      if (value === values(s)[a.key]) return s;
      return { ...s, interactions: { ...s.interactions, [experimentOwner(d.id)]: { ...values(s), [a.key]: value } } };
    }
    case "RESET_EXPERIMENT":
      return experiments[d.id] ? { ...s, interactions: { ...s.interactions, [experimentOwner(d.id)]: {} } } : s;
    case "SET_LANGUAGE":
      return ["Stata", "Python", "R"].includes(a.value)
        ? { ...s, preferences: { ...s.preferences, language: a.value } }
        : s;
    case "SET_MOTION":
      return { ...s, preferences: { ...s.preferences, reducedMotion: !!a.value } };
    case "RESTORE_POSITION":
      return {
        ...restorePosition(s, a.point),
        bookmark: a.point.bookmark || null,
        history: a.history || [],
      };
    case "RESTORE_STATE":
      return a.state;
    case "RESET_PROGRESS":
      return { ...fresh(), preferences: s.preferences };
    default:
      return s;
  }
}
