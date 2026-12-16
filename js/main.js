import commands from "./course/session-two/rossi-commands.js";
import { plotPlayer } from "./course/schoenfeld-plot.js";
import { course, ordinal } from "./engine/course-manifest.js";
import {
  fresh,
  transition,
  context,
  sectionStatus,
  sessionTwoOpen,
  statuses,
  snapshot,
  values,
  experiments,
} from "./engine/navigation.js";
import { persistence, validate, cleanSnapshot, cleanLocation } from "./engine/persistence.js";
import { parseAddress, address } from "./engine/routing.js";
import { markup, theme, source, updateControl } from "./course/course.js";
import { speakerNotes } from "./course/introduction.js";
import { command } from "./course/roadmap.js";
import { riskUpdate } from "./slides.js";
import { initPresenter } from "./presenter/presenter.js";
import { fa, km } from "./calculations.js";
import { prepareMobileFigures, measureMobileFigures, toggleFigure } from "./mobile.js";

const $ = (q) => document.querySelector(q),
  params = new URLSearchParams(location.search);
if (params.has("presenter")) initPresenter();
else initialize();
function initialize() {
  const embedded = params.has("preview"),
    inspect = params.has("inspect"),
    readonly = embedded || inspect;
  const slide = $("#slide"),
    panel = $("#panel"),
    stage = $("#stage");
  const phone = matchMedia("(max-width: 760px), (max-width: 1024px) and (orientation: portrait), (max-width: 1024px) and (max-height: 600px)");
  let mobile = !embedded && phone.matches;
  const landscapePhone = matchMedia("(min-width: 640px) and (orientation: landscape) and (max-height: 600px)");
  let wideCharts = mobile && landscapePhone.matches;
  document.body.classList.toggle("mobile-reader", mobile);
  const store = readonly ? null : persistence();
  let state = fresh(),
    popup = null,
    sectionBegan = Date.now(),
    began = sectionBegan;
  const token = history.state?.channel || crypto.randomUUID?.() || String(Math.random());
  let previewPlaying=false;
  const player=readonly?null:plotPlayer(slide,()=>state,dispatch);
  function view() {
    return {
      index: course.byId[state.location.id].index,
      step: state.location.step,
      lang: state.preferences.language,
      ...values(state),
      plotPlaying:player?.running??previewPlaying,
      mobile,
      chartWidth: mobile ? (wideCharts ? 740 : 510) : undefined,
      context: context(state),
      courseState: state,
    };
  }
  function sync() {
    if (popup && !popup.closed)
      popup.postMessage({ kind: "deck-state", state, playing:player?.running, began, sectionBegan, token }, "*");
  }
  function resize() {
    stage.style.setProperty("--zoom", Math.min(innerWidth / 1600, innerHeight / 900));
    const narrow = !embedded && phone.matches;
    $("#controls [data-go=full]").hidden = narrow && !document.fullscreenEnabled;
    const wide = narrow && landscapePhone.matches;
    if (mobile !== narrow || wideCharts !== wide) {
      mobile = narrow;
      wideCharts = wide;
      document.body.classList.toggle("mobile-reader", mobile);
      toolsVisible(false);
      paint();
    } else if (mobile) measureMobileFigures(slide);
  }
  resize();
  window.addEventListener("resize", resize);
  document.fonts.ready.then(() => { if (mobile) measureMobileFigures(slide); });
  slide.addEventListener("toggle", () => { if (mobile) measureMobileFigures(slide); }, true);
  function paint() {
    const d = course.byId[state.location.id],
      ctx = context(state),
      v = view();
    slide.className = theme(d,v.step);
    Object.assign(slide.dataset, {
      id: d.id,
      count: course.slides.length,
      index: d.index,
      max: d.maxStep,
      step: v.step,
      session: ctx.session,
      section: ctx.section,
      reason: state.location.map?.reason || "",
      nextSection: state.location.map?.next ?? "",
    });
    const heading = d.frames?.[v.step]?.heading || d.frames?.[v.step]?.title || d.title;
    const newSlide = stage.dataset.page !== d.id || stage.dataset.heading !== heading;
    stage.dataset.page = d.id;
    stage.dataset.heading = heading;
    slide.innerHTML = markup(v);
    if (mobile) prepareMobileFigures(slide);
    if (newSlide) stage.scrollTop = 0;
    document.body.classList.toggle("still", state.preferences.reducedMotion);
    $("#reader-status").textContent = heading + " · اسلاید " + fa(d.index + 1);
    $("#controls [data-go=next]").disabled = !sessionTwoOpen && state.location.map?.reason === "session-end";
    $("#return-position").hidden = !state.bookmark;
  }
  function save() {
    const writable = store?.available;
    store?.write(state);
    if (writable && !store.available) openPanel("storage");
  }
  function writeURL(mode) {
    if (readonly) return;
    const data = { channel: token, point: snapshot(state), trail: state.history };
    try {
      history[mode + "State"](data, "", address(state.location));
    } catch {
      // Sandboxed file viewers can disable history writes while still allowing navigation.
      try {
        history.replaceState(null, "", address(state.location));
      } catch {}
    }
  }
  function locate(l, deliberate = true) {
    if (l.id === "contents" && l.map?.resume) {
      const r = l.map.resume,
        old = values(state, r.location.id);
      l = { ...l, map: { ...l.map, resume: { ...r, values: { ...old, ...r.values } } } };
    }
    return transition(state, { type: "JUMP_TO_SLIDE", ...l, deliberate });
  }
  function motion(previous) {
    if (
      readonly ||
      mobile ||
      state.preferences.reducedMotion ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const l = state.location;
    if (previous.id !== l.id) {
      slide.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 190 });
    } else if (l.id === "km" && l.step === previous.step + 1) {
      slide.querySelector(".km-increment")?.animate(
        [
          { strokeDasharray: "1", strokeDashoffset: 1 },
          { strokeDasharray: "1", strokeDashoffset: 0 },
        ],
        { duration: 350 },
      );
      const delta = (((km[previous.step - 1]?.time || 0) - km[l.step - 1].time) * 1241) / 12;
      slide
        .querySelector(".km-cursor")
        ?.animate([{ transform: "translateX(" + delta + "px)" }, { transform: "none" }], {
          duration: 220,
        });
    } else if (previous.step !== l.step) {
      slide
        .querySelector(".answer,.problem-result,.relative .under,.baseline .under")
        ?.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 200 });
    }
  }
  function markers(loc, other) {
    if ((course.byId[loc.id].kind === "structure" && course.byId[other.id].kind === "structure") || (["records","swimmer","risk"].includes(loc.id) && ["records","swimmer","risk"].includes(other.id)))
      return [...slide.querySelectorAll("[data-record-key]")];
    if (loc.id === "contents") {
      const sec = course.byId[other.id].section;
      return [
        ...slide.querySelectorAll(
          '.toc-row[data-section="' +
            sec +
            '"] .section-num,.toc-row[data-section="' +
            sec +
            '"] .row-title',
        ),
      ];
    }
    if (course.byId[loc.id].kind === "chapter")
      return [...slide.querySelectorAll(".shared-num,.shared-title")];
    return [];
  }
  function dispatch(a, { url = true } = {}) {
    if (readonly) return;
    const previous = state,
      next = transition(state, a);
    if (next === state) return;
    const changed = JSON.stringify(previous.location) !== JSON.stringify(next.location);
    if(changed)player.stop();
    const old = new Map(
      changed && !mobile ? markers(previous.location, next.location).map((el, i) => [el.dataset.recordKey ?? i, el.getBoundingClientRect()]) : []
    );
    state = next;
    if (
      context(previous).section !== context(next).section ||
      context(previous).session !== context(next).session
    )
      sectionBegan = Date.now();
    if (panel.open && !["SET_MOTION", "SET_LANGUAGE"].includes(a.type)) panel.close();
    if (a.type === "RESET_PROGRESS") {
      began = Date.now();
      sectionBegan = began;
    }
    if (a.type === "SET_MOTION")
      document.body.classList.toggle("still", state.preferences.reducedMotion);
    else if (["SET_VALUE", "RESET_EXPERIMENT","PLOT_EVENT"].includes(a.type)) {
      const v = view();
      if (state.location.id === "risk") riskUpdate(v);
      else updateControl(v);
      if (mobile) prepareMobileFigures(slide);
    } else {
      paint();
      if (changed) {
        motion(previous.location);
        if (
          old.size > 0 &&
          !state.preferences.reducedMotion &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          markers(state.location, previous.location).forEach((el, i) => {
            const origin = old.get(el.dataset.recordKey ?? i);
            if (!origin) return;
            const r = el.getBoundingClientRect(),
              zoom = Math.min(innerWidth / 1600, innerHeight / 900);
            if (el.dataset.recordKey && Math.abs(origin.x-r.x)+Math.abs(origin.y-r.y) < 1) return;
            el.animate(
              [
                {
                  transform:
                    "translate(" + (origin.x - r.x) / zoom + "px," + (origin.y - r.y) / zoom + "px)",
                  opacity: 0.45,
                },
                { transform: "none", opacity: 1 },
              ],
              { duration: 480, easing: "ease-out" },
            );
          });
        }
      }
    }
    save();
    if (url)
      writeURL(
        changed && previous.location.id !== state.location.id && a.type !== "RESET_PROGRESS"
          ? "push"
          : "replace",
      );
    sync();
  }
  function openPanel(kind, block) {
    if(player?.running)player.command("pause");
    const d = course.byId[state.location.id],
      ctx = context(state),
      heads = {
        supplement: "کد محاسبه · "+block+" · "+state.preferences.language,
        menu: "فهرست اسلایدها",
        notes: d.frames?.[state.location.step]?.heading || d.frames?.[state.location.step]?.title || d.title,
        help: "راهنما و تنظیمات",
        startup: "از کجا ادامه می‌دهید؟",
        storage: "ذخیرهٔ محلی در دسترس نیست",
      };
    $("#modal-heading").textContent = heads[kind];
    let html = "";
    if (kind === "supplement") {
      const after = {"06B":"06","07B":"07","09":"08"}[block];
      html = '<p>در روش گام‌به‌گام، این کد را بعد از قطعهٔ <bdi>'+after+'</bdi> در همان نشست یک‌جا اجرا کنید. در فایل کامل، نتیجهٔ همین قطعه را بخوانید.</p>'+
        '<p>ترتیب خروجی از چپ به راست یا از بالا به پایین، ابتدا بدون کمک و سپس با کمک است.'+
        (block==="09"?" این قطعه را فقط یک بار برای هر دو هفتهٔ ۵۲ و ۱۰۴ اجرا کنید.":"")+'</p>'+
        '<button data-copy>کپی کد</button><pre dir="ltr" class="rossi-snippet"></pre>';
    } else if (kind === "menu") {
      html =
        '<div class="session-links">' +
        course.sessions
          .map((s) => command("START_SESSION", "آغاز " + s.title, { session: s.n, deliberate: 1 }))
          .join("") +
        (state.bookmark ? command("RETURN_TO_INTERRUPTION", "بازگشت به جای توقف") : "") +
        "</div>";
      const groups = [{ n: 0, title: "آغاز، تنفس و جمع‌بندی" }, ...course.sections];
      html += groups
        .map(
          (g) =>
            "<details " +
            (g.n === d.section ? "open" : "") +
            "><summary>" +
            g.title +
            '</summary><div class="menu-links">' +
            course.slides
              .filter((x) => x.section === g.n)
              .map((x) =>
                command(
                  x.id === "contents" ? "OPEN_ROADMAP" : "JUMP_TO_SLIDE",
                  fa(x.index + 1) +
                    "　" +
                    x.title +
                    (x.optional ? " · تکمیلی" : "") +
                    (state.progress.skippedSlides[x.id] &&
                    (state.progress.steps[x.id]?.length || 0) < x.maxStep + 1
                      ? " · ردشده"
                      : ""),
                  { id: x.id },
                ),
              )
              .join("") +
            "</div></details>",
        )
        .join("");
      if (ctx.section)
        html +=
          "<p>" +
          command("SKIP_SECTION", "رد کردن بخش " + ordinal[ctx.section] + " و رفتن به بخش بعد", {
            section: ctx.section,
          }) +
          "</p>";
      html +=
        '<div class="session-links">' +
        command("PREVIOUS_SLIDE", "اسلاید قبل") +
        command("NEXT_SLIDE", "اسلاید بعد بدون نمایش گام‌ها") +
        "</div>";
    } else if (kind === "notes") {
      const references = d.sources || (d.section === 1 || ["cover","contents"].includes(d.id) ? [] : [["منبع علمی", source(d)]]);
      html = '<p class="script-notes">' + speakerNotes(d, state.location,state.interactions.schoenfeld) + '</p><p>زمان پیشنهادی: ' + fa(d.minutes) + ' دقیقه' + (d.frames?.[state.location.step]?.minutes ? ' · این گام ' + fa(d.frames[state.location.step].minutes) + ' دقیقه' : '') + '</p>' +
        (d.bridge && d.id !== "intro-practice" ? "<p>" + d.bridge + "</p>" : "") +
        '<p class="notes-source">' + references.map(([label, url]) => '<a target="_blank" rel="noopener" href="' + url + '">' + label + '</a>').join("") + '</p>';
    } else if (kind === "startup") {
      html =
        "<p>آخرین جای تدریس · " +
        d.title +
        (d.maxStep ? " · گام " + fa(state.location.step + 1) : "") +
        '</p><div class="resume-choices"><button data-go="continue">ادامه ارائه قبلی</button>' +
        command("RESET_PROGRESS", "شروع ارائه جدید") +
        course.sessions
          .map((s) => command("START_SESSION", "آغاز " + s.title, { session: s.n }))
          .join("") +
        "</div>";
    } else if (kind === "storage")
      html =
        '<p>ارائه در این پنجره کار می‌کند. مرورگر اجازهٔ ذخیرهٔ پیشرفت بین دو اجرا را نمی‌دهد.</p><button data-go="close">ادامه</button>';
    else
      html =
        '<p>←، فاصله یا Page Down برای گام بعد و → یا Page Up برای گام قبل. روی لغزنده، جهت‌ها مقدار را تغییر می‌دهند. Escape تمرکز را آزاد می‌کند.</p><p>M فهرست، R نقشه، P نمای مدرس، N یادداشت، F تمام‌صفحه و C ابزار ارائه. در فهرست می‌توانید به اسلاید دیگری بروید و سپس به جای توقف بازگردید.</p><label><input id="reduced" type="checkbox" ' +
        (state.preferences.reducedMotion ? "checked" : "") +
        "> کاهش حرکت</label>";
    $("#panel-content").innerHTML = html;
    if (kind === "supplement") $(".rossi-snippet").textContent = commands[block][state.preferences.language].join("\n");
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
  }
  function toolsVisible(show) {
    document.body.classList.toggle("show-tools", show);
    $("#tools-toggle").setAttribute("aria-expanded", String(show));
    $("#mobile-tools").setAttribute("aria-expanded", String(show));
  }
  function local(action) {
    const type = {
      next: "NEXT_STEP",
      back: "PREVIOUS_STEP",
      map: "OPEN_ROADMAP",
      reset: "RESET_EXPERIMENT",
    }[action];
    if (type) {
      dispatch({ type });
      return;
    }
    if (action === "close" || action === "continue") {
      if (panel.open) panel.close();
      if (action === "continue") writeURL("replace");
      return;
    }
    if (action === "full") {
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen?.()
      )?.catch(() => openPanel("help"));
      return;
    }
    if (action === "present") {
      const u = new URL(location.href);
      u.search = "?presenter&channel=" + encodeURIComponent(token);
      u.hash = "";
      if (!popup || popup.closed) popup = window.open(u.href, "_blank", "width=1260,height=820");
      popup?.focus();
      if (!popup) {
        openPanel("help");
        $("#panel-content").prepend("برای نمای مدرس، اجازهٔ باز شدن پنجرهٔ جداگانه را بدهید.");
      }
      sync();
      return;
    }
    if (["notes", "menu", "help"].includes(action)) openPanel(action);
  }
  function route() {
    const l = parseAddress(location.hash) || { id: "cover", step: 0 },
      p = cleanSnapshot(history.state?.point);
    if (p && address(p.location) === address(l)) {
      if (JSON.stringify(snapshot(state)) !== JSON.stringify(p))
        dispatch(
          {
            type: "RESTORE_POSITION",
            point: p,
            history: (history.state.trail || []).map(point => cleanSnapshot(point)).filter(Boolean),
          },
          { url: false },
        );
    } else if (address(l) !== address(state.location)) {
      const next = locate(l);
      dispatch({ type: "RESTORE_STATE", state: next }, { url: false });
    }
    writeURL("replace");
  }
  function resizeRisk(e, box) {
    const r = box.getBoundingClientRect();
    const width = box.querySelector("svg").viewBox.baseVal.width;
    return Math.round(((((e.clientX - r.left) * width) / r.width - 59) * 12) / (width - 108));
  }
  function copy(button) {
    const code = button.closest("#panel") ? $(".rossi-snippet").textContent : [...slide.querySelectorAll(".code-line code")].map((e) => e.textContent).join("\n");
    const fallback = () => {
      const t = document.createElement("textarea");
      t.value = code;
      (panel.open ? panel : document.body).append(t);
      t.select();
      const ok = document.execCommand("copy");
      t.remove();
      return ok;
    };
    (async () => {
      let ok;
      try {
        await navigator.clipboard.writeText(code);
        ok = true;
      } catch {
        ok = fallback();
      }
      button.textContent = ok ? "کپی شد" : "کد را انتخاب و کپی کنید";
    })();
  }
  if (embedded) {
    document.body.classList.add("readonly");
    document.body.inert = true;
    window.addEventListener("message", (e) => {
      if (e.source !== parent || e.data?.kind !== "preview-state") return;
      const valid = validate(e.data.state);
      if (valid) {
        state = valid;
        previewPlaying=!!e.data.playing;
        paint();
      }
    });
    paint();
    return;
  }
  const saved = store?.read();
  if (saved) state = transition(state, { type: "RESTORE_STATE", state: saved });
  const explicit = location.hash,
    l = parseAddress(explicit);
  if (explicit && (!l || address(l) !== address(state.location)))
    state = locate(l || { id: "cover", step: 0 }, !!saved);
  if (!readonly && performance.getEntriesByType("navigation")[0]?.type === "reload") {
    try {
      const t = JSON.parse(sessionStorage.getItem("survival-clock"));
      if (t && t.token === token && Number.isFinite(t.elapsed) && Number.isFinite(t.sectionElapsed)) {
        began = Date.now() - t.elapsed;
        sectionBegan = Date.now() - t.sectionElapsed;
      }
    } catch {}
  }
  paint();
  if (inspect) {
    document.body.classList.add("readonly");
    slide.inert = true;
    return;
  }
  if (!explicit && saved) openPanel("startup");
  else {
    if (explicit) save();
    writeURL("replace");
    if (!store.available) openPanel("storage");
  }
  window.addEventListener("popstate", route);
  window.addEventListener("hashchange", route);
  window.addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem(
        "survival-clock",
        JSON.stringify({
          token,
          elapsed: Date.now() - began,
          sectionElapsed: Date.now() - sectionBegan,
        }),
      );
    } catch {}
  });
  window.addEventListener("message", (e) => {
    if (!e.source || e.data?.token !== token) return;
    if (e.data.kind === "probe") {
      if (!popup || popup.closed) {
        popup = e.source;
        sync();
      }
      return;
    }
    if (e.data.kind === "ready" && (!popup || popup.closed)) popup = e.source;
    if (e.source !== popup) return;
    if (e.data.kind==="plot") {player.command(e.data.action);return;}
    if (e.data.kind === "ready") sync();
    else if (
      e.data.kind === "control" &&
      ["NEXT_STEP", "PREVIOUS_STEP", "OPEN_ROADMAP"].includes(e.data.type)
    )
      dispatch({ type: e.data.type });
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "tools-toggle" || b.id === "mobile-tools") {
      toolsVisible(!document.body.classList.contains("show-tools"));
      return;
    }
    if (mobile && document.body.classList.contains("show-tools")) {
      if (b.closest("#more-controls")) $("#mobile-tools").focus();
      toolsVisible(false);
    }
    if (b.hasAttribute("data-zoom-figure")) return toggleFigure(b);
    if (b.dataset.supplement) return openPanel("supplement", b.dataset.supplement);
    if (b.hasAttribute("data-copy")) return copy(b);
    if (b.dataset.action) {
      const { action: type, id, section, session, deliberate } = b.dataset;
      if (panel.open) panel.close();
      dispatch({
        type,
        id,
        section: +section,
        session: +session,
        deliberate: deliberate === "1" || type === "JUMP_TO_SLIDE",
      });
      return;
    }
    if (b.dataset.lang) {
      dispatch({ type: "SET_LANGUAGE", value: b.dataset.lang });
      slide.querySelector('[data-lang="' + b.dataset.lang + '"]')?.focus();
      return;
    }
    if (b.hasAttribute("data-value") && b.dataset.param) {
      dispatch({ type: "SET_VALUE", key: b.dataset.param, value: Number(b.dataset.value) });
      return;
    }
    local(b.dataset.go);
  });
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.id === "reduced") dispatch({ type: "SET_MOTION", value: el.checked });
    else if (el.matches("input[type=range]"))
      dispatch({ type: "SET_VALUE", key: el.dataset.param || el.id, value: +el.value });
  });
  slide.addEventListener("pointerdown", (e) => {
    const box = e.target.closest("#risk-canvas");
    if (box) {
      box.setPointerCapture(e.pointerId);
      box.focus();
      dispatch({ type: "SET_VALUE", key: "time", value: resizeRisk(e, box) });
    }
  });
  slide.addEventListener("pointermove", (e) => {
    const box = e.target.closest("#risk-canvas");
    if (box?.hasPointerCapture(e.pointerId))
      dispatch({ type: "SET_VALUE", key: "time", value: resizeRisk(e, box) });
  });
  document.addEventListener("keydown", (e) => {
    if (
      panel.open ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target.closest("textarea,input:not([type=range]):not([type=checkbox]),[contenteditable=true]")
    )
      return;
    const k = e.key;
    if (k === "Escape") {
      e.target.blur?.();
      toolsVisible(false);
      return;
    }
    if (["PageUp", "PageDown"].includes(k)) {
      e.preventDefault();
      dispatch({ type: k === "PageDown" ? "NEXT_STEP" : "PREVIOUS_STEP" });
      return;
    }
    if (e.target.closest("#risk-canvas") && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(k)) {
      e.preventDefault();
      dispatch({
        type: "SET_VALUE",
        key: "time",
        value: k === "Home" ? 0 : k === "End" ? 12 : values(state).time + (k === "ArrowRight" ? 1 : -1),
      });
      return;
    }
    if (
      e.target.closest("input,button,select,a,summary,.lr-scroll,[data-pan],.figure-viewport") &&
      [" ", "Enter", "Home", "End", "ArrowLeft", "ArrowRight"].includes(k)
    )
      return;
    if (k === "Home" || k === "End") {
      e.preventDefault();
      dispatch({ type: "JUMP_TO_SLIDE", id: k === "Home" ? "cover" : sessionTwoOpen ? "conclusion" : course.sessions[0].summary.id });
      return;
    }
    if (k.toLowerCase() === "c") {
      e.preventDefault();
      toolsVisible(!document.body.classList.contains("show-tools"));
      return;
    }
    const a =
      {
        ArrowLeft: "next",
        ArrowRight: "back",
        " ": "next",
        m: "menu",
        r: "map",
        n: "notes",
        p: "present",
        f: "full",
        "?": "help",
      }[k] || { m: "menu", r: "map", n: "notes", p: "present", f: "full" }[k.toLowerCase()];
    if (a) {
      e.preventDefault();
      local(a);
    }
  });
}
