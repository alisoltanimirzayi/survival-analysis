import { coxSection as five } from "./section-five.js";
import six from "./section-six.js";
import seven from "./section-seven.js";
import eight from "./section-eight.js";
import boundaries from "./boundaries.js";

export const sessionTwoSections=[
  [five,"وقتی سایر ویژگی‌ها یکسان‌اند، مخاطره و احتمال بقا را چگونه مقایسه کنیم؟","برای برآورد زمان انتظار چه شکلی برای توزیع زمان انتخاب کنیم؟"],
  [six,"چگونه توزیع زمان وقوع رویداد را مدل‌سازی کنیم؟","پس از تنفس، اعتبار فرض‌های انتخاب‌شده را با الگوی داده می‌سنجیم."],
  [seven,"چگونه اعتبار و محدودیت مدل‌ها را بررسی کنیم؟","اکنون همان تصمیم‌ها را روی داده‌های رُسی اجرا می‌کنیم."],
  [eight,"کمک مالی را از نظر میزان بازداشت، احتمال بازداشت نشدن و زمان انتظار چگونه مقایسه کنیم؟","گزارش گروه را با افق، مرجع و فرض مدل بازبینی کنید."]
];
export const [breakTwo, closeTwo, conclusion]=boundaries;
const cox=["Cox (1972) · Regression Models and Life-Tables","https://doi.org/10.1111/j.2517-6161.1972.tb00899.x"];
const regression=["مستندات برازش مدل‌های بقا","https://lifelines.readthedocs.io/en/latest/Survival%20Regression.html"];
const diagnostics=["آزمون و نمودار باقیمانده‌ها در R","https://stat.ethz.ch/R-manual/R-devel/library/survival/html/cox.zph.html"];
const references={
  "cox-data":[cox,["زندگی و آثار دیوید کاکس","https://doi.org/10.1111/rssa.12964"]],
  "aic-fit":[["راهنمای مدل‌های پارامتری Stata","https://www.stata.com/manuals/ststreg.pdf"]],
  "ph-code":[diagnostics,regression], "ph-results":[diagnostics,regression]
};
export function registerTwo(page,section) {
  if(section===5 && page.kind!=="chapter") {
    const index=five.indexOf(page);
    const prerequisites=[index ? five[index-1].id : "work1-report",
      ...({adjustment:["km-real"],"cox-data":["records"],cox:["hazard-limit"],
        "partial-intro":["risk-ledger"],contrast:["work1-report"],"conditional-survival":["links"]}[page.id] || [])];
    page={...page,prerequisites,optional:false,interactive:page.maxStep>0,
      type:"lesson"};
  }
  const sources=page.sources || references[page.id] || (section===5?[cox]:[regression]);
  return {...page,section,session:2,sectionId:section?"section-"+section:null,sessionId:"session-2",sources};
}
