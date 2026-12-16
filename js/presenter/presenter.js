import {isPlot,plotControls,updatePlotControls} from "../course/schoenfeld-plot.js";
import { speakerNotes } from "../course/introduction.js";
import { course, ordinal } from "../engine/course-manifest.js";
import { context, sectionStatus, transition, sessionTwoOpen } from "../engine/navigation.js";
import { validate } from "../engine/persistence.js";
const fa = (n) => n.toLocaleString("fa-IR");
export function initPresenter() {
  document.body.className = "presenter";
  document.head.insertAdjacentHTML("beforeend", '<link rel="stylesheet" href="css/presenter.css">');
  document.body.innerHTML =
    '<main class="presenter-layout"><header><h1>نمای مدرس</h1><time id="clock"></time></header><section><h2>نمای جاری</h2><iframe tabindex="-1" title="نمای جاری" id="now" src="?preview"></iframe></section><section><h2 id="next-label">گام بعد</h2><iframe tabindex="-1" title="گام بعد" id="later" src="?preview"></iframe></section><div class="presenter-notes"><h2 id="talk-title"></h2><p id="talk-notes"></p></div><aside><p id="talk-stage"></p><p id="talk-time"></p><p id="talk-progress"></p><div id="plot-tools" hidden></div><button data-action="PREVIOUS_STEP">گام قبل</button><button data-action="NEXT_STEP">گام بعد</button><button data-action="OPEN_ROADMAP">نقشهٔ دوره</button></aside></main>';
  const $ = (q) => document.querySelector(q),
    token = new URLSearchParams(location.search).get("channel");
  $("#plot-tools").innerHTML=plotControls(0,false);
  let playing=false;
  let s = null,
    began = Date.now(),
    sectionBegan = began;
  function send(type) {
    opener?.postMessage({ kind: "control", type, token }, "*");
  }
  function ready() {
    opener?.postMessage({ kind: "ready", token }, "*");
  }
  function render() {
    if (!s) return;
    const d = course.byId[s.location.id],
      ctx = context(s),
      next = transition(s, { type: "NEXT_STEP" });
    $("#talk-title").textContent = d.frames?.[s.location.step]?.heading || d.frames?.[s.location.step]?.title || d.title;
    const plot=s.interactions.schoenfeld;
    $("#talk-notes").textContent = speakerNotes(d,s.location,plot);
    $("#plot-tools").hidden=!isPlot(s.location);
    if(isPlot(s.location))updatePlotControls($("#plot-tools"),plot?.plotCount||0,playing);
    $("#talk-stage").textContent =
      "اسلاید " +
      fa(d.index + 1) +
      " از " +
      fa(course.slides.length) +
      " · گام " +
      fa(s.location.step + 1) +
      " از " +
      fa(d.maxStep + 1);
    $("#talk-time").textContent =
      (ctx.section
        ? "بخش " + ordinal[ctx.section] + " · " + fa(course.sections[ctx.section - 1].minutes) + " دقیقه"
        : "جلسهٔ " + ordinal[ctx.session]) +
      " · این صفحه " +
      fa(d.minutes) +
      " دقیقه" + (d.frames?.[s.location.step]?.minutes ? " · این گام " + fa(d.frames[s.location.step].minutes) + " دقیقه" : "");
    $("#talk-progress").textContent =
      fa(course.sections.filter((x) => sectionStatus(s, x.n) === "complete").length) +
      " بخش از هشت بخش تکمیل شده";
    $('[data-action="NEXT_STEP"]').disabled = next === s;
    $("#next-label").textContent =
      next === s
        ? (sessionTwoOpen ? "پایان دوره" : "پایان جلسهٔ اول")
        : next.location.id === s.location.id
          ? "پیش‌نمایش گام بعد"
          : "پیش‌نمایش اسلاید بعد";
    $("#later").style.visibility = next === s ? "hidden" : "visible";
    for (const [id, st] of [
      ["#now", s],
      ["#later", next],
    ])
      $(id).contentWindow.postMessage({ kind: "preview-state", state: st, playing:id==="#now"&&playing }, "*");
  }
  window.addEventListener("message", (e) => {
    if (e.source !== opener || e.data?.kind !== "deck-state" || e.data.token !== token) return;
    const valid = validate(e.data.state);
    if (!valid) return;
    s = valid;
    playing=!!e.data.playing;
    began = e.data.began;
    sectionBegan = e.data.sectionBegan;
    render();
  });
  document.querySelectorAll("iframe").forEach((f) =>
    f.addEventListener("load", () => {
      render();
      ready();
    }),
  );
  document.addEventListener("click", (e) => {
    const action=e.target.closest("[data-plot]")?.dataset.plot;
    if(action){opener?.postMessage({kind:"plot",action,token},"*");return;}
    const type = e.target.closest("button")?.dataset.action;
    if (type) send(type);
  });
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const type = {
      PageUp: "PREVIOUS_STEP",
      PageDown: "NEXT_STEP",
      ArrowLeft: "NEXT_STEP",
      ArrowRight: "PREVIOUS_STEP",
      " ": "NEXT_STEP",
    }[e.key];
    if (type && !(e.key === " " && e.target.closest("button"))) {
      e.preventDefault();
      send(type);
    }
  });
  function elapsed(t) {
    let n = Math.max(0, Math.floor((Date.now() - t) / 1000));
    return fa(Math.floor(n / 60)) + " دقیقه و " + fa(n % 60) + " ثانیه";
  }
  const tick = () =>
    ($("#clock").textContent = "زمان ارائه " + elapsed(began) + "　/　بخش " + elapsed(sectionBegan));
  tick();
  const timer = setInterval(() => {
    tick();
    opener?.postMessage({ kind: "probe", token }, "*");
  }, 1000);
  window.addEventListener("pagehide", () => clearInterval(timer));
  ready();
}
