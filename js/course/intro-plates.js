import { dots } from "../figures.js";
import { fa } from "../calculations.js";

export function titlePage() {
  return `<div class="title-imprint" aria-hidden="true"><i></i><i></i></div>
    <div class="title-block"><p>دوره آموزشی دو جلسه‌ای</p><h1>تحلیل بقا</h1>
    <h2>مطالعه آماری زمان وقوع رویدادها</h2><span>از مبانی تا مدل‌سازی آماری</span></div>`;
}

function bookCover({ image, bookTitle, title }, mobile) {
  const workshop = Boolean(bookTitle);
  const widths = workshop ? [180, 336, 504] : [72, 144, 216, 448];
  const stem = image.file.slice(0, image.file.lastIndexOf("."));
  const original = "assets/images/" + image.file;
  const sources = widths.map(w => `assets/images/covers/${stem}-${w}.webp ${w}w`);
  sources.push(`${original} ${image.width}w`);

  // Projection scales the 1600 × 900 stage uniformly. The phone layout uses a fixed thumbnail slot.
  const stageWidth = (workshop ? 630 : 225) * image.width / image.height;
  const projected = `min(${(stageWidth / 16).toFixed(3)}vw, ${(stageWidth / 9).toFixed(3)}vh)`;
  const phone = workshop ? "min(45vw, 165px)" : "66px";
  return `<img src="${original}" srcset="${sources.join(", ")}" sizes="${mobile ? phone : projected}"
    width="${image.width}" height="${image.height}" decoding="async" alt="جلد کتاب ${bookTitle || title}">`;
}

export function resourcePage(d, mobile) {
  if (d.id === "workshop-resource")
    return `<article class="workshop-book">
      ${bookCover(d, mobile)}
      <div class="workshop-book-copy"><h1>${d.title}</h1>
      <h2>${d.bookTitle}</h2><p class="workshop-authors">${d.authors}</p>
      <p class="workshop-imprint">علوم اجتماعی · همراه با لوح فشرده</p>
      <p class="workshop-description">${d.description}</p></div></article>`;
  return `<article class="reading-list"><header><h1>${d.title}</h1><p>${d.subtitle}</p></header>
    <div class="reading-columns">${d.books.map(book => `<section class="reading-book">
      <a class="reading-cover" href="${book.url}" target="_blank" rel="noopener noreferrer">${bookCover(book, mobile)}</a>
      <h2>${book.category}</h2><div class="reading-citation" lang="en" dir="ltr">
      <h3>${book.title}</h3><p>${book.authors}</p><p>${book.edition}</p></div>
      <p class="reading-description">${book.description}</p></section>`).join("")}</div></article>`;
}

function table(columns, rows, hiddenColumn = -1) {
  return `<table class="lecture-table"><thead><tr>${columns.map((c, i) => '<th scope="col">' + (i === hiddenColumn ? "" : c) + "</th>").join("")}</tr></thead>
    <tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((v, i) => "<td>" + (i + 1 === hiddenColumn ? "" : v) + "</td>").join("")}</tr>`).join("")}</tbody></table>`;
}
const note = (t) => `<p class="lecture-note">${t}</p>`;
const pairs = (rows, cls = "") =>
  `<div class="lecture-pairs ${cls}">${rows.map(([a, b]) => `<div><h2>${a}</h2><p>${b}</p></div>`).join("")}</div>`;
const prompt = (question, action) =>
  `<div class="lecture-prompt"><p>${question}</p><button data-go="next">${action} ←</button></div>`;

function history(step) {
  if (!step)
    return `<div class="history-spread"><div class="historical-year"><b>۱۶۹۳</b><span>جدول عمر هالی</span></div><div class="history-narrative">
    <h2>از جمعیت یک شهر تا پیگیری یک بیمار</h2><p>ثبت مرگ‌ومیر در سنین مختلف امکان برآورد طول عمر جمعیت را فراهم کرد.</p>
    <p>در پزشکی، پرسش دربارهٔ مدت زنده ماندن یا زمان عود بیماری پس از درمان بود. گاهی پیگیری بیمار پیش از روشن شدن پاسخ پایان می‌یافت.</p></div></div>`;
  return pairs([
    [
      "کاپلان و مایر · ۱۹۵۸",
      "چگونه با وجود پیگیری‌های ناتمام، سهم افرادی را که تا زمانی معین زنده می‌مانند برآورد کنیم؟",
    ],
    ["کاکس · ۱۹۷۲", "چگونه ارتباط ویژگی‌های افراد را با میزان وقوع رویداد در طول زمان بررسی کنیم؟"],
    [
      "تحلیل پیشینهٔ واقعه",
      "در علوم اجتماعی، همین پرسش‌های زمانی برای ازدواج، فرزندآوری، اشتغال و مهاجرت مطرح شدند.",
    ],
  ]);
}
function durationLine() {
  return `<div class="origin-line" dir="ltr"><div dir="rtl"><b>مبدأ زمان</b><p>آغاز جست‌وجوی کار</p></div>
    <div dir="rtl"><b>مدت‌زمان انتظار</b><p>چهار ماه</p></div><div dir="rtl"><b>وقوع رویداد</b><p>یافتن شغل</p></div></div>`;
}
function timing(d) {
  // A dot is one first job. Both strips use the same months and vertical unit.
  const x = (m) => 55 + 73 * m;
  const row = (counts, i) => {
    const marks = counts
      .flatMap((n, m) =>
        Array.from(
          { length: n },
          (_, j) => `<circle cx="${x(m)}" cy="${120 - j * 9}" r="3.7" fill="var(--blue)"/>`,
        ),
      )
      .join("");
    const ticks = counts
      .map((_, m) => `<text x="${x(m)}" y="156" text-anchor="middle">${fa(m + 1)}</text>`)
      .join("");
    return `<div class="timing-row"><div><h2>گروه ${i ? "ب" : "الف"}</h2><p>${i ? "۴۰ شغل در چهار ماه آخر" : "۳۶ شغل در سه ماه اول"}</p></div>
      <svg viewBox="0 0 912 170" role="img" aria-label="شمار افراد در ماه‌های یک تا دوازده، به‌ترتیب: ${counts.map((n) => fa(n)).join("، ")}"><path d="M25 129H890" stroke="var(--grid)"/>${marks}${ticks}</svg></div>`;
  };
  return `<div class="timing-key">در هر گروه از ۱۰۰ نفر، ۶۰ نفر شغل یافته‌اند و ۴۰ نفر همچنان بیکارند. هر نقطه یک نفر را در ماه یافتن نخستین شغلش نشان می‌دهد.</div>
    <div class="timing-chart">${d.groups.map(row).join("")}<span class="timing-axis-label">ماه پس از آغاز بیکاری</span></div>${note(d.body)}`;
}
function followUp(step) {
  const overview = `<div class="outcome-key"><span><i></i>۶۰ نفر شغل یافته‌اند.</span><span><i></i>۴۰ نفر همچنان بیکارند.</span></div>`;
  if (!step)
    return `<div class="hundred-spread"><div><h2>نتیجهٔ پیگیری دوازده‌ماهه</h2>${overview}<p>برای چهل نفر فقط می‌دانیم که تا پایان مطالعه شغلی پیدا نکرده‌اند.</p></div>
    <figure>${dots(1)}<figcaption>هر نقطه یک نفر از گروه اصلی است.</figcaption></figure></div>`;
  return `<div class="person-lines">${[
    [4, "فرد اول", "یافتن شغل در ماه چهارم"],
    [12, "فرد دوم", "همچنان بیکار در پایان ماه دوازدهم"],
  ]
    .map(
      ([m, who, end]) =>
        `<div><div class="person-id"><b>${who}</b><span>${end}</span></div><div class="track" dir="ltr"><span style="width:${(m / 12) * 100}%"><i class="${m === 4 ? "job" : "last-seen"}"></i></span></div></div>`,
    )
    .join("")}
    <div class="person-axis"><span></span><div dir="ltr"><span>آغاز بیکاری</span><span>ماه دوازدهم</span></div></div></div>${
      step === 1
        ? prompt("آیا مدت بیکاری فرد دوم دقیقاً دوازده ماه بوده است؟", "نمایش پاسخ")
        : note("مدت بیکاری فرد دوم دست‌کم دوازده ماه است. هنوز زمان پایان بیکاری او را نمی‌دانیم.")
    }`;
}
function choices(d, step) {
  const body = step
    ? pairs(d.rows)
    : `<ol class="approaches">${d.rows.map(([a]) => `<li>${a}</li>`).join("")}</ol>`;
  if (step < 2)
    return (
      body +
      prompt(
        step
          ? "اطلاع فرد دوم دربارهٔ زمان رویداد چه محدودیتی دارد؟"
          : "کدام راه از آنچه دربارهٔ فرد می‌دانیم استفاده می‌کند؟",
        step ? "نام این وضعیت" : "بررسی سه راه",
      )
    );
  return (
    body +
    `<div class="term-reveal"><h2>سانسور <bdi>(Censoring)</bdi></h2><p>زمان دقیق رویداد را ندیده‌ایم، اما می‌دانیم که تا پایان پیگیری رخ نداده است.</p></div>`
  );
}
function training(step) {
  return (
    `<div class="training-line" dir="ltr">${[
      ["۰", "آغاز بیکاری"],
      ["۳", "شرکت در دورهٔ مهارت‌آموزی"],
      ["۶", "یافتن شغل"],
    ]
      .map(([m, t]) => `<div dir="rtl"><b>ماه ${m}</b><span>${t}</span></div>`)
      .join("")}</div>` +
    (step
      ? note(
          "وضعیت فرد از ماه سوم تغییر می‌کند. آموزش پیش از یافتن شغل رخ داده است، اما این تقدم زمانی به‌تنهایی اثر علّی آموزش را ثابت نمی‌کند.",
        )
      : prompt("آیا می‌توان این فرد را از آغاز بیکاری در گروه شرکت‌کنندگان دوره قرار داد؟", "نمایش تفسیر"))
  );
}
const draw = {
  "time-questions": (d) => table(d.columns, d.rows),
  history: (d, s) => history(s),
  origin: (d) => `<p class="definition-text">${d.body}</p>` + durationLine(),
  applications: (d) =>
    table(d.columns, d.rows) +
    note(
      "رویداد می‌تواند مطلوب، نامطلوب یا خنثی باشد. در هر ردیف، بقا یعنی رویداد مورد مطالعه هنوز رخ نداده است.",
    ),
  "study-design": (d) =>
    `<div class="design-spread"><div class="sample-size"><b>۱۰۰</b><p>نفر در آغاز بیکاری</p></div>${pairs(d.rows)}</div>${note(d.body)}`,
  "study-questions": (d) => pairs(d.rows, "question-list"),
  "employment-timing": timing,
  opening: (d, s) => followUp(s),
  duration: choices,
  methods: (d) => table(d.columns, d.rows) + note(d.body),
  description: (d) => pairs(d.rows, "levels") + note("ویژگی‌های قابل بررسی: " + d.body),
  ordering: (d, s) => training(s),
  "intro-synthesis": (d) => pairs(d.rows, "synthesis-lines"),
  "intro-practice": (d, s) =>
    table(d.columns, d.rows, s ? -1 : 2) +
    (s
      ? `<p class="bridge-explanation">مدت مشاهده و وضعیت پایان آن را با هم ثبت می‌کنیم.</p>` + note(d.body)
      : prompt(
          "با دیدن تنها این دو عدد، از کجا می‌دانیم بیکاری کدام فرد پایان یافته است؟",
          "نمایش وضعیت پایان",
        )),
};
export function lecturePage(d, s) {
  return `<div class="lecture-page"><h1>${d.title}</h1><div class="lecture-body">${draw[d.id](d, s.step)}</div></div>`;
}
