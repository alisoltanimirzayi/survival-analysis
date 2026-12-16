import { analysis, residualPlot, calc, curve, graphics, sheet, note } from "./graphics.js";
import stratified from "../../data/rossi-stratified.json";
import fit from "../../data/rossi-fit.json";
import adjustment from "../../data/rossi-adjustment.json";
import { forestFigure } from "../figures.js";
import { fa } from "../calculations.js";

const { groups, cox, aft } = analysis;
const names = {Weibull:"وایبل", LogNormal:"لگ‌نرمال", LogLogistic:"لگ‌لجستیک"};
const pct = (x, places = 2) => fa(x * 100,places) + "٪";
const hr = fit[0];
const w = aft.Weibull;
const c52 = cox.prediction.at(-1).slice(1);
// S(t) = exp(-ln(2) * (t/median)^k). Use the same fitted curves as the workshop.
const shape = Math.log(-Math.log(w.s52[0])/Math.LN2) / Math.log(52/w.median[0]);
const times = s => w.median.map(m => m * (-Math.log(s)/Math.LN2)**(1/shape));
const groupLabels = ["بدون کمک", "با کمک"];
const raw = groups.map(g => g.curve.at(-1)[1]);
const pair = ([x,y],n=2) => [pct(x,n),pct(y,n)];
const figures={
  observedGroups:()=>sheet(["گروه","بازداشت","بدون بازداشت","بقای هفتهٔ ۵۲"],groups.map((g,i)=>[
    groupLabels[i],fa(g.events),fa(g.n-g.events),pct(raw[i],1)
  ])) + note("در گروه کمک مالی، ۱۶۸ نفر از ۲۱۶ نفر تا هفتهٔ ۵۲ بازداشت نشدند. با تقسیم ۱۶۸ بر ۲۱۶ به ۷۷٫۸٪ می‌رسیم."),
  compareCox:()=>sheet(["مدل کاکس","گروه مرجع","نسبت مخاطرهٔ کمک"],[
    ["فقط کمک مالی","بدون کمک",fa(adjustment[0].hr,4)],
    ["هفت متغیر","بدون کمک",fa(hr.hr,4)]
  ],1) + note("در هر دو مدل، نسبت مخاطره گروه دریافت‌کننده کمک مالی به گروه بدون کمک مالی برآورد شده است. این نسبت از طریق نمایی کردن ضریب رگرسیونی متغیر کمک مالی در مدل کاکس به دست می‌آید."),
  forestOne:()=>calc("HR=\\exp("+Math.log(hr.hr).toFixed(4)+")\\approx "+hr.hr.toFixed(4))+
    calc("(1-"+hr.hr.toFixed(4)+")\\times100\\approx31.6")+
    sheet(["حد پایین فاصلهٔ ۹۵٪","نسبت مخاطره","حد بالای فاصلهٔ ۹۵٪"],[[hr.low,hr.hr,hr.high].map(v=>fa(v,4))])+
    note("اگر میزان بازداشت در دو گروه برابر باشد، نسبت مخاطره یک است."),
  diagnosticPair:()=>'<div class="cox-twins">'+[["سن",cox.ageResiduals],["سابقهٔ کار",stratified.workResiduals]].map(([label,points])=>'<section><h3>'+label+'</h3>'+residualPlot(points,label)+'</section>').join("")+'</div>',
  stratified:()=>sheet(["مدل کاکس","نسبت مخاطرهٔ کمک","مقدار p برای سن"],[
    ["یک میزان پایه",fa(hr.hr,4),fa(cox.ph.age,5)],["دو میزان پایه بر حسب سابقهٔ کار",fa(stratified.finHR,4),fa(stratified.ageP,5)]])+
    note("در هر مدل برای کمک مالی یک ضریب داریم. مقدار p برای سن را با پایتون (lifelines) و بدون تبدیل هفتهٔ رویداد محاسبه کرده‌ایم."),
  profile52:()=>graphics.profile()+sheet(["بقای هفتهٔ ۵۲",...groupLabels],[
    ["کاپلان–مایر · دو گروه واقعی",...pair(raw,1)],["کاکس · دو حالت فرضی",...pair(c52)]
  ]),
  aftResult:()=>sheet(["خروجی مدل وایبل","برآورد"],[
    ["پارامتر شکل مشترک",fa(shape,4)],["ضریب کمک مالی",fa(Math.log(w.trFin),4)]
  ])+calc("TR=\\exp("+Math.log(w.trFin).toFixed(4)+")\\approx "+w.trFin.toFixed(3))+
    calc("("+w.trFin.toFixed(3)+"-1)\\times100=31.3")+
    note("در کاکس دو میزان را در یک هفته مقایسه کردیم. اینجا زمان رسیدن به یک سطح بقا را مقایسه می‌کنیم."),
  aftTimes:()=>curve({xmax:130,height:330,xticks:[0,26,52,78,104,130],yticks:[0,0.5,0.9],
    unit:"هفته پس از آزادی", cursor:52,bars:[{from:52,to:130,v:1}],
    series:[1,0].map(i=>({points:Array.from({length:261},(_,n)=>[n/2,0.5**((n/2/w.median[i])**shape)])})),
    guides:[0.9,0.5].flatMap(v=>times(v).map((t,i)=>({t,v,color:i?"var(--blue)":"var(--ink)"})))})+
    note("خط آبی برای نمونهٔ با کمک و خط‌چین برای نمونهٔ بدون کمک است. بخش سایه‌دار پس از پایان پیگیری است.")+
    sheet(["بقا","بدون کمک (هفته)","با کمک (هفته)","نسبت زمان"],[0.9,0.5].map(s=>{
      const [x,y]=times(s);
      return [pct(s),fa(x,1),fa(y,1),fa(y/x,3)];
    })),
  aftCriteria:()=>sheet(["مدل","<bdi dir='ltr'>−2 ln L</bdi>","AIC","BIC"],Object.entries(aft).map(([m,v])=>
    [names[m],fa(-2*v.ll,3),fa(v.aic,3),fa(v.bic,3)]))+calc("AIC_{W}="+(-2*w.ll).toFixed(3)+"+2("+w.parameters+")="+w.aic.toFixed(3))+
    note("محاسبهٔ وایبل از ستون دوم شروع می‌شود. در این جدول فقط مدل‌هایی را مقایسه می‌کنیم که با درست‌نمایی کامل برازش شده‌اند."),
  withinFollowup:()=>sheet(["بقای هفتهٔ ۵۲",...groupLabels],[
    ["کاکس",...pair(c52)],...Object.entries(aft).map(([m,v])=>[names[m],...pair(v.s52)])
  ])+note("در هر ستون فقط یک نمونه را دنبال می‌کنیم. خروجی پایتون را می‌بینید. در نرم‌افزارهای دیگر ممکن است رقم آخر اندکی تفاوت داشته باشد."),
  tailPrediction:()=>curve({width:900,height:285,xmax:104,unit:"هفته پس از آزادی",variable:"S(t)",xticks:[0,26,52,78,104],cursor:52,
    bars:[{from:52,to:104,v:1}],series:Object.entries(stratified.profileCurves).map(([name,rows],i)=>({
      points:rows.filter(([t])=>t<=104).map(([t,s])=>[t,s]),color:["var(--blue)","var(--ink)","var(--vermilion)"][i],dashed:i===1}))})+
    note("برای نمونهٔ بدون کمک، بخش سایه‌دار برون‌یابی است. آبی وایبل، خط‌چین لگ‌نرمال و قرمز لگ‌لجستیک است.")+
    sheet(["هفته",...Object.values(names)],[52,104].map(t=>[fa(t),...Object.keys(names).map(m=>pct(stratified.profileCurves[m].find(r=>r[0]===t)[1]))])),
  reportRossi:()=>sheet(["مقایسه با گروه بدون کمک","نتیجه"],[
    ["کاکس · نسبت مخاطره",fa(hr.hr,4)+" با فاصلهٔ اطمینان ۹۵٪ از "+fa(hr.low,4)+" تا "+fa(hr.high,4)],
    ["کاپلان–مایر · بقای خام دو گروه در هفتهٔ ۵۲","با کمک "+pct(raw[1],1)+" و بدون کمک "+pct(raw[0],1)],
    ["کاکس · بقای دو نمونهٔ فرضی در هفتهٔ ۵۲","با کمک "+pct(c52[1])+" و بدون کمک "+pct(c52[0])],
    ["وایبل · نسبت زمان",fa(w.trFin,3)+" یعنی انتظار "+pct(w.trFin-1,1)+" طولانی‌تر در گروه کمک برای رسیدن به بقای یکسان."]
  ])+note("هر دو میانهٔ وایبل برون‌یابی‌اند، چون پیگیری در هفتهٔ ۵۲ پایان یافت."),
};
function evidence(frame,s){
  const e=frame.evidence;
  if(typeof e==="string"){
    const draw=figures[e];
    if(!draw) throw new Error("Missing session-two evidence: "+e);
    return draw(s);
  }
  if(e.math) return calc(e.math);
  if(e.heads) return sheet(e.heads,e.rows);
  return '<blockquote class="second-question">'+e.question+'</blockquote>';
}
function calculation(evidence,lang){
  const block={profile52:"06B",aftTimes:"07B",withinFollowup:"09",tailPrediction:"09"}[evidence];
  if(!block)return "";
  return '<button class="rossi-calc" data-supplement="'+block+'" aria-haspopup="dialog">کد محاسبه · <bdi>'+block+' · '+lang+'</bdi></button>';
}
export function secondPage(d,s,codePage){
  const f=d.frames[s.step];
  if(f.evidence==="diagnosticPair") return '<div class="second-forest diagnostic-wide"><h1>'+f.heading+'</h1><p>'+f.reading+'</p><figure>'+figures.diagnosticPair(s)+'</figure></div>';
  if(f.evidence==="forestAll") return '<div class="second-forest"><h1>'+f.heading+'</h1><p>'+f.reading+'</p><figure>'+forestFigure(s.mobile)+'</figure></div>';
  if(f.evidence.code) return codePage({title:f.heading,body:f.reading,block:f.evidence.block,code:f.evidence.code},s);
  return '<div class="cox-page second-page" data-workshop-view="'+(typeof f.evidence==="string" ? f.evidence : "table")+'"><header><p class="cox-group">'+d.title+'</p><h1>'+f.heading+'</h1></header>'+
    '<div class="cox-spread"><figure data-second-evidence>'+evidence(f,s)+'</figure><aside><p>'+f.reading+'</p>'+
    calculation(f.evidence,s.lang)+
    (f.extra?'<details class="second-extra"><summary>مطالعهٔ تکمیلی · '+f.extra[0]+'</summary><p>'+f.extra[1]+'</p></details>':'')+
    '</aside></div></div>';
}
export function refreshSecond(d,s){
  const figure=document.querySelector('[data-second-evidence]');
  if(figure)figure.innerHTML=evidence(d.frames[s.step],s);
}
