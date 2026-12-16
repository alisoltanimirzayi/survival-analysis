import { previousLocations, priorCox, priorParametric, priorDiagnostics } from "../course/session-two/locations.js";
import { course, resolveLessonLocation } from "./course-manifest.js";
import { fresh, experiments, experimentOwner, VERSION, locationAvailable, initialMap } from "./navigation.js";
const { byId } = course;
export const storageKey = "survival-analysis:course:v" + VERSION;
const own = (o, k) => o && Object.hasOwn(o, k);
const plain = (o) => o && typeof o === "object" && !Array.isArray(o);
function cleanValues(id, o) {
  const r = {};
  for (const [k, [, lo, hi]] of Object.entries(experiments[id] || {}))
    if (Number.isFinite(o?.[k])) r[k] = Math.max(lo, Math.min(hi, o[k]));
  if("diagPerson" in r) r.diagPerson=Math.round(r.diagPerson);
  if(id==="schoenfeld"){
    r.plotCount=Math.round(r.plotCount||0);
    r.plotRow=r.plotCount?Math.min(r.plotCount,Math.round(r.plotRow)||r.plotCount):0;
  }
  if("horizon" in r) r.horizon=Math.round(r.horizon);
  return r;
}
// Restore the nearest teaching point when an older edition split or combined hazard slides.
const locationAt = (id, step) => ({id, step});
const month = step => locationAt("hazard", step);
const rate = step => locationAt("hazard-ratio", step);
const olderHazard = {
  2: {hazard:[month(0),month(3)], "hazard-ratio":[rate(1)]},
  3: {
    hazard:[month(0),month(0),month(2),month(3),month(3)],
    "conditional-curve":[month(2),month(3)], "conditional-interval":[rate(0),rate(0)],
    "hazard-ratio":[rate(1),rate(0),rate(1)],
  },
};
const previousEstimationFrames = {
  estimate: [0,3,4].map(step => locationAt("estimate",step)),
  uncertainty: [1,2].map(step => locationAt("uncertainty",step)),
};
export function cleanLocation(l, depth = 0, migration) {
  if (plain(l) && Number.isInteger(l.step) && l.step >= 0) {
    if (own(migration, l.id)) l = migration[l.id][l.step] ?? l;
    const resolved = resolveLessonLocation(l.id,l.step);
    if (resolved && (byId[resolved.id].section === 2 || byId[resolved.id].session===2)) l = {...l,...resolved};
  }
  if (
    !plain(l) ||
    !own(byId, l.id) ||
    !Number.isInteger(l.step) ||
    l.step < 0 ||
    l.step > byId[l.id].maxStep ||
    depth > 3
  )
    return null;
  if (l.id !== "contents") return { id: l.id, step: l.step };
  const m = l.map;
  if (!plain(m)) return null;
  let section = m.section,
    next = m.next;
  const reason = m.reason;
  if (!Number.isInteger(section) || section < 0 || section > 8) return null;
  if (reason === "manual") {
    const resumeLocation = cleanLocation(m.resume?.location, depth + 1, migration);
    if (!resumeLocation || resumeLocation.id === "contents") return null;
    const resume = { location: resumeLocation, values: cleanValues(resumeLocation.id, m.resume.values) };
    return {
      id: "contents",
      step: 0,
      map: {
        reason,
        section: byId[resume.location.id].section,
        next: byId[resume.location.id].section,
        resume,
      },
    };
  }
  const pair = { initial: [0, 1], "session-start": [0, 5], "session-end": [4, 5], "course-end": [8, 0] }[
    reason
  ];
  if (Array.isArray(pair)) {
    [section, next] = pair;
  } else if (reason === "section-end" && [1, 2, 3, 5, 6, 7].includes(section)) next = section + 1;
  else return null;
  return { id: "contents", step: 0, map: { reason, section, next } };
}
export function cleanPoint(p, depth = 0, migration) {
  const location = cleanLocation(p?.location, depth, migration);
  return location && locationAvailable(location) ? { location, values: cleanValues(location.id, p.values) } : null;
}
export function cleanSnapshot(p, migration) {
  const point = cleanPoint(p, 0, migration);
  return point ? { ...point, bookmark: cleanPoint(p.bookmark, 0, migration) } : null;
}
// Copy completed explanations only when the older edition covered the same material.
const equivalentSteps = {
  "survival-dataset":[0], "study-clock":[0], "observed-duration":[0,0,1],
  "same-duration":[0,0,1], "event-status":[1], records:[0,1], swimmer:[1],
  risk:[0], "risk-ledger":[0], informative:[0], inclusion:[0], truncation:[0],
  survival:[null,0], "hazard-ratio":[1], "hazard-limit":[null,null,0],
  "hazard-patterns":[null,0], accumulation:[null,0], links:[0], "data-software":[0],
};
function migrateTeachingProgress(raw,state) {
  for (const [id,steps] of Object.entries(raw.progress?.steps || {})) {
    const target = resolveLessonLocation(id), mapping = equivalentSteps[id];
    if (!target || !mapping || !Array.isArray(steps)) continue;
    const valid = steps.filter(Number.isInteger).map(k=>mapping[k]).filter(Number.isInteger);
    if (valid.length) state.progress.steps[target.id]=[...new Set([...(state.progress.steps[target.id] || []),...valid])].sort((a,b)=>a-b);
  }
}
export function validate(raw) {
  if (raw?.version !== VERSION) return null;
  const revision = raw.sectionTwoRevision ?? 0;
  const previousSessionTwo = {adjustment:[1,2], "cox-practice":[2,3,4,5], weibull:[2], aft:[1],
    mixture:[1], "ph-code":[1], "aft-code":[1], "adjusted-curves":[1], "rossi-cox":[1,2],
    forest:[1], schoenfeld:[2], diagnoses:[1], "shared-frailty":[1], "fit-accuracy":[1],
    criteria:[1], "final-report":[0,1]};
  const migration = {
    ...(!raw.sessionTwoRevision ? Object.fromEntries(Object.entries(previousSessionTwo).map(
      ([id,steps])=>[id,steps.map(step=>locationAt(id,step))])) : {}),
    ...(own(olderHazard, revision) ? olderHazard[revision] : {}),
    ...(!raw.estimationRevision ? previousEstimationFrames : {}),
    ...(raw.coxRevision === 1 ? {
      cox:[0,2,3,7,11].map(step=>locationAt("cox",step)), "cox-family":[locationAt("cox-family",1)]
    } : {}),
    ...(!raw.coxRevision ? {
      cox:[2,7,11].map(step=>locationAt("cox",step)),
      partial:[1,1,4].map(step=>locationAt("partial",step)),
      contrast:[locationAt("contrast",1)], "conditional-survival":[locationAt("conditional-survival",1)],
    } : {}),
  };
  if ((raw.sessionTwoRevision ?? 0)<2) {
    for (const [id,destinations] of Object.entries(previousLocations)) {
      const earlier=migration[id];
      migration[id]=earlier ? earlier.map(point=>previousLocations[point.id]?.[point.step] ?? point) : destinations;
    }
  }
  if (raw.sessionTwoRevision===2 && (raw.coxRevision??0)<3) Object.assign(migration,priorCox);
  if (raw.sessionTwoRevision === 2 && raw.coxRevision === 3)
    migration.cox = [0, 1, 3, 4, 6, 7, 8, 9].map(step => ({id: "cox", step}));
  if (raw.sessionTwoRevision === 2 && raw.coxRevision === 4)
    migration.cox = [0, 1, 2, 3, 4, 6, 7, 8, 9].map(step => ({id: "cox", step}));
  if (raw.sessionTwoRevision === 2 && raw.coxRevision >= 3 && raw.coxRevision < 6)
    migration.partial = [locationAt("partial-intro", 0), ...[1, 2, 3, 4].map(step => locationAt("partial", step))];
  if(raw.sessionTwoRevision===2 && !raw.parametricRevision) Object.assign(migration,priorParametric);
  if (raw.sessionTwoRevision === 2 && (raw.parametricRevision ?? 0) < 8) {
    for (const id of ["aft-equation","weibull-dual","param-ph","log-families","param-practice"]) migration[id] = previousLocations[id];
    if (raw.parametricRevision) {
      migration.weibull = [0,1,1,1,1].map(step => locationAt("weibull",step));
      migration.aft = [0,0,1,1].map(step => locationAt("aft",step));
      migration.criteria = [0,0,0,0].map(step => locationAt("criteria",step));
      migration["param-extrapolation"] = [0,0].map(step => locationAt("param-extrapolation",step));
    }
  }
  // Keep the sample and the interactive maximum accessible after the shorter likelihood lesson.
  if (raw.sessionTwoRevision === 2 && raw.parametricRevision >= 1 && raw.parametricRevision < 5)
    migration["censored-likelihood"] = [0, 0, 0, 1, 1, 1, 0, 0].map(step => locationAt("censored-likelihood", step));
  // The timeline and two-model comparison now have their own pages.
  if ((raw.parametricRevision ?? 0) < 9) {
    const id = "censored-likelihood";
    const old = migration[id] ?? [0,1,2].map(step => locationAt(id,step));
    migration[id] = old.map(point => point.id !== id || point.step === 1 ? point :
      locationAt(point.step === 0 ? "param-sample" : "param-refit", 0));
  }
  if(raw.sessionTwoRevision===2 && !raw.diagnosticRevision) Object.assign(migration,priorDiagnostics);
  // The four-slide edition put the residual example and its trend on separate pages.
  if(raw.sessionTwoRevision===2 && raw.diagnosticRevision===2) {
    migration.schoenfeld = [locationAt("schoenfeld",1)];
    migration["residual-pattern"] = [locationAt("schoenfeld",3)];
  }
  if(raw.sessionTwoRevision===2 && [1,3].includes(raw.diagnosticRevision))
    migration.schoenfeld=[0,1,3].map(step=>locationAt("schoenfeld",step));
  // Setup was inserted before verification. Keep prior progress on the same material.
  if (!raw.workshopRevision) {
    const id = "rossi-verify";
    const shift = point => point.id === id ? locationAt(id, point.step + 1) : point;
    for (const key of Object.keys(migration))
      migration[key] = migration[key].map(shift);
    migration[id] ??= [locationAt(id, 1), locationAt(id, 2)];
  }
  const l = cleanLocation(raw.location, 0, migration);
  if (!l) return null;
  const s = fresh();
  s.location = locationAvailable(l) ? l : { id: "contents", step: 0, map: initialMap() };
  s.bookmark = cleanPoint(raw.bookmark, 0, migration);
  s.history = Array.isArray(raw.history)
    ? raw.history.slice(-256).map(p=>cleanSnapshot(p,migration)).filter(Boolean)
    : [];
  for (const [id, d] of Object.entries(byId)) {
    if (raw.progress?.skippedSlides?.[id] === true) s.progress.skippedSlides[id] = true;
    if (own(migration,id)) continue;
    if (d.section === 2 && revision < 2) continue;
    const steps = raw.progress?.steps?.[id];
    if (Array.isArray(steps))
      s.progress.steps[id] = [
        ...new Set(steps.filter((k) => Number.isInteger(k) && k >= 0 && k <= d.maxStep)),
      ];
  }
  if (revision < 2) migrateTeachingProgress(raw,s);
  if (migration) {
    for (const [id, frames] of Object.entries(migration)) {
      frames.forEach((frame,k) => {
        if (Array.isArray(raw.progress?.steps?.[id]) && raw.progress.steps[id].includes(k)) {
          const seen = s.progress.steps[frame.id] ??= [];
          if (!seen.includes(frame.step)) seen.push(frame.step);
        }
      });
    }
  }
  for (const { n } of course.sections)
    for (const k of ["opened", "skipped"]) if (raw.progress?.[k]?.[n] === true) s.progress[k][n] = true;
  for (const id of Object.keys(experiments))
    if (id === experimentOwner(id) && plain(raw.interactions?.[id])) s.interactions[id] = cleanValues(id, raw.interactions[id]);
  if (revision < 2 && plain(raw.interactions?.inclusion))
    s.interactions.truncation = cleanValues("truncation",raw.interactions.inclusion);
  if (!raw.sectionTwoRevision && l.id === "hazard-patterns" && plain(raw.interactions?.[l.id]))
    s.interactions.links = {...s.interactions.links,...cleanValues(l.id,raw.interactions[l.id])};
  if (["Stata", "Python", "R"].includes(raw.preferences?.language))
    s.preferences.language = raw.preferences.language;
  s.preferences.reducedMotion = raw.preferences?.reducedMotion === true;
  return s;
}
export function persistence() {
  let available = true;
  try {
    localStorage.setItem(storageKey + ":probe", "1");
    localStorage.removeItem(storageKey + ":probe");
  } catch {
    available = false;
  }
  return {
    get available() {
      return available;
    },
    read() {
      if (!available) return null;
      try {
        return validate(JSON.parse(localStorage.getItem(storageKey)));
      } catch {
        return null;
      }
    },
    write(s) {
      if (available)
        try {
          localStorage.setItem(storageKey, JSON.stringify(s));
        } catch {
          available = false;
        }
    },
  };
}
