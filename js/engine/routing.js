import { course, resolveLessonLocation } from "./course-manifest.js";
import { cleanLocation } from "./persistence.js";
export function address(l) {
  if (l.id !== "contents") return "#" + l.id + (l.step ? "." + l.step : "");
  const m = l.map;
  if (m.reason === "initial") return "#contents";
  if (m.reason === "manual") {
    const r = m.resume.location;
    return "#contents/manual/" + r.id + (r.step ? "." + r.step : "");
  }
  return "#contents/" + m.reason + (m.reason === "section-end" ? "/" + m.section : "");
}
export function parseAddress(hash) {
  if (!hash || hash === "#") return null;
  const parts = hash.slice(1).split("/"),
    match = /^([a-z0-9-]+)(?:\.(\d+))?$/.exec(parts[0]);
  if (!match) return null;
  const id = /^\d+$/.test(match[1]) ? course.legacyIds[Number(match[1]) - 1] : match[1];
  const resolved = resolveLessonLocation(id, Number(match[2]) || 0);
  if (!resolved) return null;
  if (id !== "contents")
    return parts.length === 1
      ? resolved
      : null;
  let reason = parts[1] || "initial",
    section = Number(parts[2]) || 0;
  if (reason === "manual") {
    if (parts.length !== 3 || !parts[2] || parts[2].startsWith("contents")) return null;
    const resume = parseAddress("#" + parts[2]);
    return resume && resume.id !== "contents"
      ? cleanLocation({
          id,
          step: 0,
          map: { reason, section: 0, resume: { location: resume, values: {} } },
        })
      : null;
  }
  return cleanLocation({ id, step: 0, map: { reason, section, next: 0 } });
}
