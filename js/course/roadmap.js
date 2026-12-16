import { course, ordinal } from "../engine/course-manifest.js";
import { continuation, sectionStatus, statuses, sessionTwoOpen } from "../engine/navigation.js";
import { fa } from "../calculations.js";
export function command(type, label, params = {}, cls = "") {
  const locked = !sessionTwoOpen && (params.session === 2 ||
    course.sections[params.section - 1]?.session === 2 || course.byId[params.id]?.session === 2);
  return (
    '<button ' + (locked ? 'disabled ' : '') + 'class="' +
    cls +
    '" data-action="' +
    type +
    '" ' +
    Object.entries(params)
      .map(([k, v]) => "data-" + k + '="' + v + '"')
      .join(" ") +
    ">" +
    label +
    "</button>"
  );
}
export function roadmap(s) {
  const m = s.location.map,
    action = continuation(s),
    active = m.reason === "manual" ? m.section : m.next;
  const column = (session) =>
    '<section class="session"><div class="session-header"><h2>' +
    session.title +
    "</h2><span>" +
    fa(session.minutes) +
    " دقیقه · تنفس " +
    fa(session.pause.minutes) +
    " دقیقه پس از بخش " +
    ordinal[session.sections[1].n] +
    "</span></div>" +
    session.sections
      .map((sec) => {
        const status = sectionStatus(s, sec.n),
          locked = !sessionTwoOpen && sec.session === 2,
          selected = !locked && active === sec.n;
        return (
          '<button ' + (locked ? 'disabled ' : '') + 'class="toc-row ' +
          (selected ? "current " : "") +
          (status === "complete" ? "completed" : "") +
          '" data-action="OPEN_SECTION" data-section="' +
          sec.n +
          '" data-deliberate="1" data-status="' +
          status +
          '"><b class="section-num">' +
          fa(sec.n).padStart(2, "۰") +
          '</b><span class="row-title">' +
          '<span class="map-name">' + sec.title + '</span><span class="map-description">' + sec.description + '</span>' +
          "</span><small>" +
          fa(sec.minutes) +
          " دقیقه<em>" +
          (locked ? "جلسهٔ آینده" : statuses[status]) +
          "</em></small></button>"
        );
      })
      .join("") +
    "</section>";
  let context = "";
  if (m.reason === "manual") {
    const p = m.resume.location,
      d = course.byId[p.id];
    context =
      "جای توقف · " +
      d.title +
      (d.maxStep ? " · گام " + fa(p.step + 1) + " از " + fa(d.maxStep + 1) : "");
  }
  if (m.reason === "section-end")
    context = "پایان مرور بخش " + ordinal[m.section] + " · " + statuses[sectionStatus(s, m.section)];
  if (m.reason === "session-start") context = "آغاز جلسهٔ دوم · ورود به مدل‌سازی";
  if (m.reason === "session-end") context = "جلسهٔ اول پایان یافت · پیشرفت این جلسه ثبت شده است";
  if (m.reason === "course-end")
    context = "پایان جلسهٔ دوم · جمع‌بندی برای همهٔ مسیرهای تدریس در دسترس است";
  if (m.reason === "initial") context = "از زمان مشاهده تا تحلیل و پیش‌بینی";
  const secondary =
    m.reason === "manual" && m.section
      ? command("RESTART_SECTION", "شروع دوبارهٔ بخش " + ordinal[m.section], { section: m.section })
      : m.reason === "session-end"
        ? command("JUMP_TO_SLIDE", "مرور مطالب جلسه اول", { id: "session-1-summary" })
        : "";
  return (
    '<div class="toc-title"><h1>ساختار دوره</h1><p>' +
    context +
    '</p></div><div class="sessions">' +
    course.sessions.map(column).join("") +
    '</div><div class="map-actions">' +
    (action.type === "SESSION_CLOSED" ? '<span class="session-release-note">' + action.label + '</span>' : command(
      action.type,
      action.label,
      action.section ? { section: action.section } : action.session ? { session: action.session } : {},
      "principal",
    )) +
    secondary +
    "</div>"
  );
}
export function boundary(d) {
  const session = course.sessions[d.session - 1];
  if (d.kind === "break")
    return (
      '<div class="pause-plate"><strong>' +
      fa(d.minutes) +
      "</strong><div><p>دقیقه تنفس</p><h1>" +
      d.title +
      "</h1><span>پس از تنفس · " +
      session.sections[2].title +
      "</span>" +
      command("NEXT_STEP", "ادامهٔ تدریس") +
      "</div></div>"
    );
  throw new Error("Unexpected boundary "+d.id);
}

export function firstSessionActions() {
  return '<div class="boundary-bottom"><div>' +
    command("END_SESSION", "پایان جلسه اول", { session: 1 }, "principal") +
    command("OPEN_SECTION", "مرور مطالب جلسه اول", { section: 1, deliberate: 1 }) +
    command("START_SESSION", "آغاز جلسه دوم", { session: 2 }) + "</div></div>";
}
