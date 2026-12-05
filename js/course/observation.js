import { M } from "./graphics.js";
import { fa } from "../calculations.js";
import { structureRecords, followupLimit } from "./structure-content.js";

const math = (tex) => `<span class="struct-math" dir="ltr">${M(tex)}</span>`;
const linked = (key, value) =>
  `<span class="struct-value" data-record-key="${key}">${value}</span>`;
const guide = (heading, text) =>
  `<div class="struct-guide"><h2>${heading}</h2><p>${text}</p></div>`;

function dataset({ focus = "", emphasis = "", notation = false }) {
  const cell = (r, field, value) => linked(field + "-" + r.id, value);
  return `<table class="struct-table focus-${focus} emphasis-${emphasis}">
    <caption class="sr">داده‌های سه فرد از آغاز بیکاری، بر حسب ماه</caption>
    <colgroup><col class="id-col"><col class="time-col"><col class="event-col"></colgroup>
    <thead><tr><th scope="col">شناسه فرد</th><th scope="col">زمان مشاهده${notation ? " " + math("(Y)") : ""} <small>(ماه)</small></th>
    <th scope="col">وقوع رویداد${notation ? " " + math("(\\delta)") : ""}</th></tr></thead>
    <tbody>${structureRecords
      .map(
        (
          r,
        ) => `<tr data-person="${r.id}"><th scope="row"><bdi>${r.id}</bdi></th>
       <td>${cell(r, "duration", fa(r.duration))}</td><td>${cell(r, "event", fa(r.event))}</td></tr>`,
      )
      .join("")}</tbody></table>`;
}

function aligned(heading, rows, axis = "") {
  return `<div class="struct-aligned"><div class="struct-align-head">${heading}</div>${rows.join("")}${axis}</div>`;
}
const timelineLabels = {
  A: "یافتن نخستین شغل",
  B: "پایان پیگیری در بیکاری",
  C: "یافتن شغل در حد پیگیری",
};
function timelines(ids) {
  const rows = structureRecords.map((r) => {
    if (!ids.includes(r.id))
      return '<div class="struct-empty" aria-hidden="true"></div>';
    const tag = fa(r.duration) + " ماه";
    return `<div class="struct-lane" data-person="${r.id}" aria-label="فرد ${r.id}، ${timelineLabels[r.id]} در ماه ${fa(r.duration)}">
      <div class="struct-track"><div class="struct-segment" style="width:${(100 * r.duration) / followupLimit}%"><span class="struct-end-label" dir="rtl">${tag}</span><i class="${r.event ? "event-mark" : "censor-mark"}"></i></div></div>
      <span class="struct-lane-text">${timelineLabels[r.id]}</span></div>`;
  });
  return aligned(
    "ماه پس از آغاز بیکاری",
    ids === "A" ? rows.slice(0, 1) : rows,
    `<div class="struct-scale" dir="ltr"><span>۰</span><span>۴</span><span>۱۲</span></div>`,
  );
}
function calculations(field) {
  if (field === "duration") {
    const rows = structureRecords
      .map(
        (r) => `<tr><th>${r.id}</th>
      <td>${r.event ? fa(r.duration) : "نامعلوم، بیش از " + fa(followupLimit)}</td>
      <td>${fa(followupLimit)}</td><td>${fa(r.duration)}</td></tr>`,
      )
      .join("");
    return `<section class="clock-values"><h2>${math("Y=\\min(T,C)")}</h2><table><thead><tr>
      <th>فرد</th><th>زمان بقا ${math("T")}</th><th>حد پیگیری ${math("C")}</th><th>زمان مشاهده ${math("Y")}</th></tr></thead><tbody>${rows}</tbody></table></section>`;
  }
  return aligned(
    "مقدار شاخص در هر ردیف",
    structureRecords.map((r) => {
      const rule = r.event
        ? `\\delta=I(${r.duration}\\le ${followupLimit})=`
        : "T>12\\;\\Longrightarrow\\;\\delta=";
      return `<div class="struct-calc" dir="ltr" data-person="${r.id}">${math(rule)}${linked("event-" + r.id, math(String(r.event)))}</div>`;
    }),
  );
}

function frame(d, { lead, options = {}, side, closing = "" }) {
  return `<div class="structure-page"><h1>${d.title}</h1><p class="struct-lead">${lead}</p>
   <div class="struct-board">${dataset(options)}<div class="struct-side">${side}</div></div>
   <p class="struct-closing">${closing}</p></div>`;
}
const views = {
  "survival-dataset": (d) =>
    frame(d, {
      lead: "فرض کنید پژوهشگری سه فرد را از زمان آغاز بیکاری پیگیری کرده است. هدف او این است که بداند هر فرد پس از چه مدتی شغل پیدا می‌کند.",
      side: guide(
        "یک فرد در هر ردیف",
        "در کنار شناسهٔ هر فرد، مدت مشاهده و وقوع یا عدم وقوع رویداد را ثبت می‌کنیم. برای B و C مدت یکسانی ثبت شده است.",
      ),
      closing:
        "برای درک این جدول، باید ابتدا معنای رویداد، مبدأ زمان، زمان بقا و زمان مشاهده را مشخص کنیم.",
    }),
  "study-clock": (d) =>
    frame(d, {
      lead: "رویداد (Event) اتفاقی است که زمان وقوع آن را بررسی می‌کنیم. مبدأ زمان (Time Origin) نقطه‌ای است که اندازه‌گیری زمان را از آن آغاز می‌کنیم.",
      options: { emphasis: "a" },
      side: timelines("A"),
      closing:
        "مبدأ زمان برای A آغاز بیکاری اوست. او در ماه چهارم نخستین شغل خود را پیدا کرد. پژوهشگر این مبدأ، رویداد و واحد زمان را با توجه به پرسش مطالعه انتخاب می‌کند.",
    }),
  "observed-duration": (d, step) =>
    frame(d, {
      lead: step
        ? "قاعدهٔ ثبت مدت مشاهده را می‌توان از روی تاریخچهٔ هر فرد خواند."
        : "زمان بقا (Survival Time) مدت واقعی از مبدأ تا رویداد است. زمان مشاهده (Observed Time) مدتی است که فرد را تا رویداد یا پایان پیگیری دنبال می‌کنیم.",
      options: { focus: "duration" },
      side: step ? calculations("duration") : timelines("ABC"),
      closing: step
        ? "زمان مشاهده برابر است با کوچک‌ترِ زمان واقعی وقوع رویداد و زمان سانسور. مقدار حاصل در ستون زمان مشاهده ثبت می‌شود."
        : `زمان بقا را ${math("T")} و زمان مشاهده را ${math("Y")} می‌نامیم. زمان سانسور (Censoring Time)، ${math("C")}، زمانی است که اگر رویداد رخ ندهد پیگیری پایان می‌یابد. اینجا برای هر سه نفر دوازده ماه است.`,
    }),
  "same-duration": (d, step) =>
    frame(d, {
      options: { emphasis: "bc", focus: "event", notation: !!step },
      lead: step
        ? `تابع شاخص ${math("\\delta=I(T\\le C)")} وقتی شرط برقرار باشد یک و در غیر این صورت صفر می‌دهد. شغلی که درست در پایان فرصت پیگیری ثبت شود، رویداد به حساب می‌آید.`
        : "شاخص وقوع رویداد (Event Indicator) نشان می‌دهد آیا فرد در دورهٔ پیگیری شغل پیدا کرده است. زمان مشاهدهٔ B و C یکسان است، اما پایان پیگیری آن‌ها فرق دارد.",
      side: step ? calculations("event") : timelines("BC"),
      closing: step
        ? `برای فرد ${math("i")} زوج ${math("(Y_i,\\delta_i)")} را ثبت می‌کنیم. برای B این زوج «دوازده ماه، صفر» و برای C «دوازده ماه، یک» است.`
        : `شاخص را با ${math("\\delta")} نشان می‌دهیم. یک یعنی رویداد را مشاهده کردیم. صفر یعنی پیگیری پیش از وقوع رویداد پایان یافت.`,
    }),
};
export function observationPage(d, step) {
  return views[d.id](d, step);
}
