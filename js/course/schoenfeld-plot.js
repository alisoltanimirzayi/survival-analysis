import { fa } from "../calculations.js";
import { ageEvents } from "./session-two/diagnostics-model.js";

const months = ["اول","دوم","سوم","چهارم","پنجم","ششم"];
const signed = n => (n>0?"+":n<0?"−":"")+fa(Math.abs(n));
const isolate = s => '<bdi dir="ltr">'+s+'</bdi>';
const buttons = [["next","نقطهٔ بعدی"], ["prev","نقطهٔ قبلی"], ["play","نمایش خودکار"],
  ["pause","توقف"], ["all","نمایش همه"], ["reset","بازنشانی"]];
export const isPlot = l => l.id==="schoenfeld" && l.step===2;

export function plotControls(count, playing){
  return '<div class="sc-controls" role="group" aria-label="ساخت نمودار">'+buttons.map(([action,label])=>
    '<button data-plot="'+action+'"'+(disabled(action,count,playing)?' disabled':'')+'>'+label+'</button>').join("")+'</div>';
}
function disabled(action,count,playing){
  return {next:count===6,prev:!count,play:playing,pause:!playing,reset:!count}[action];
}
export function updatePlotControls(el,count,playing){
  for(const b of el.querySelectorAll("button[data-plot]")) b.disabled=!!disabled(b.dataset.plot,count,playing);
}

function observation(d){
  return "در ماه "+months[d.month-1]+"، فردی "+fa(d.age)+" ساله شاغل شد. سن مورد انتظار مدل "+fa(d.mean)+" سال بود. پس باقیمانده "+
    (d.difference>0?"مثبت ":"منفی ")+fa(Math.abs(d.difference))+" سال است.";
}
function row(d,active){
  return '<tr data-observation="'+d.month+'" class="'+(active?"chosen":"")+'"><td><button aria-pressed="'+active+
    '" aria-label="'+observation(d)+'">'+fa(d.month)+'</button></td><td>'+fa(d.age)+'</td><td>'+fa(d.mean)+'</td><td>'+
    isolate(signed(d.difference))+'</td></tr>';
}
function graph(count,selected){
  const x=d3.scaleLinear().domain([0,6]).range([53,477]);
  const y=d3.scaleLinear().domain([-6,8]).range([202,28]);
  const ticks=[8,6,4,2,0,-2,-4,-6];
  return '<svg class="sc-chart" viewBox="0 0 510 254" direction="ltr" role="group" aria-label="باقیمانده‌های خام سن بر حسب ماه اشتغال">'+
    '<text x="498" y="15" class="sc-axis" text-anchor="end">باقیماندهٔ شونفلد برای سن (سال)</text>'+
    ticks.map(v=>'<line class="'+(v===0?'sc-zero':'sc-grid')+'" x1="53" x2="498" y1="'+y(v)+'" y2="'+y(v)+'"/>'+
      '<text x="41" y="'+(y(v)+5)+'" text-anchor="end">'+(v?signed(v):fa(0))+'</text>').join("")+
    '<path class="sc-scale" d="M53 28V202H498"/>'+
    ageEvents.map(({month})=>'<text x="'+x(month)+'" y="222" text-anchor="middle" data-month="'+month+'" class="'+(month===selected?"chosen":"")+'">'+fa(month)+'</text>').join("")+
    '<text class="sc-axis" x="276" y="247" text-anchor="middle">زمان اشتغال (ماه)</text>'+
    ageEvents.slice(0,count).map(d=>{
      const a=x(d.month),b=y(d.difference),active=d.month===selected;
      return '<g data-dot="'+d.month+'" role="button" aria-pressed="'+active+'" tabindex="0" aria-label="'+observation(d)+'" transform="translate('+a+','+b+')" class="'+(active?'chosen':'')+'">'+
        '<g class="sc-guides"><path pathLength="1" d="M0 '+(202-b)+'V0"/><path pathLength="1" d="M'+(53-a)+' 0H0"/>'+
        '<text x="'+(d.month===6?-12:12)+'" y="-6" text-anchor="'+(d.month===6?"end":"start")+'">'+signed(d.difference)+'</text></g>'+
        '<circle r="15" class="sc-hit"/><circle class="sc-mark" r="5.6"/></g>';
    }).join("")+'</svg>';
}
function report(d){
  const equation=d?fa(d.age)+' − '+fa(d.mean)+' = '+signed(d.difference):'سن واقعی − سن مورد انتظار';
  return '<div class="sc-equation">'+(d?isolate(equation):equation)+'</div><p>'+
    (d?observation(d):'«نقطهٔ بعدی» را بزنید یا یک ردیف را انتخاب کنید. ماه، جای نقطه را روی محور افقی و باقیمانده، ارتفاع آن را نسبت به صفر نشان می‌دهد.')+'</p>';
}
function lead(text,done){
  return done?'هر نقطه روی این نمودار، حاصل همان تفریق ساده‌ای است که در گام قبل انجام دادیم. <span>حالا می‌خواهیم ببینیم آیا این اختلاف‌ها در طول زمان الگوی مشخصی دارند یا خیر.</span>':text;
}
export function construction(f,s){
  const {plotCount:n,plotRow:i}=s;
  return '<div class="sc-work"><p class="sc-lead">'+lead(f.lead,n===6)+'</p>'+
    '<div class="sc-pair"><table aria-label="شش رویداد فرضی به ترتیب زمان"><thead><tr>'+
    '<th>ماه اشتغال</th><th>سن واقعی فرد</th><th>سن مورد انتظار مدل</th><th>باقیمانده</th></tr></thead><tbody>'+
    ageEvents.map(d=>row(d,d.month===i)).join("")+'</tbody></table>'+
    '<div class="sc-figure">'+graph(n,i)+'</div></div>'+
    '<div class="sc-report" aria-live="polite" aria-atomic="true">'+report(ageEvents[i-1])+'</div>'+
    plotControls(n,s.plotPlaying)+'</div>';
}
// Leave controls, table and previously revealed points mounted during selection.
export function refreshConstruction(f,s,root){
  const {plotCount:n,plotRow:i}=s;
  const svg=root.querySelector(".sc-chart");
  const had=svg.querySelectorAll("[data-dot]").length;
  const previous=svg.querySelector("[data-dot].chosen");
  const changed=Number(previous?.dataset.dot)!==i;
  if(n!==had){
    const t=document.createElement("template");
    t.innerHTML=graph(n,i);
    for(const dot of svg.querySelectorAll("[data-dot]"))if(+dot.dataset.dot>n)dot.remove();
    for(const dot of t.content.querySelectorAll("[data-dot]"))if(+dot.dataset.dot>had)svg.append(dot);
    if((n===6)!==(had===6))root.querySelector(".sc-lead").innerHTML=lead(f.lead,n===6);
  }
  for(const row of root.querySelectorAll("[data-observation]")){
    const on=+row.dataset.observation===i;
    row.classList.toggle("chosen",on);
    row.querySelector("button").setAttribute("aria-pressed",String(on));
  }
  for(const tick of svg.querySelectorAll("[data-month]"))tick.classList.toggle("chosen",+tick.dataset.month===i);
  for(const dot of svg.querySelectorAll("[data-dot]")){
    const on=+dot.dataset.dot===i;
    dot.classList.toggle("chosen",on);
    dot.setAttribute("aria-pressed",String(on));
    dot.classList.toggle("arriving",on && n===had+1);
  }
  if(changed)root.querySelector(".sc-report").innerHTML=report(ageEvents[i-1]);
  updatePlotControls(root,n,s.plotPlaying);
}

// Only the audience owns a clock. The presenter sends the same commands and
// receives snapshots; returning to a saved slide never starts a timer.
export function plotPlayer(slide,read,dispatch){
  let timer=0;
  function stop(){clearTimeout(timer); timer=0;}
  function command(action,month){
    const state=read();
    if(!isPlot(state.location))return;
    const {plotCount=0,plotRow=0}=state.interactions.schoenfeld||{};
    let n=plotCount,i=plotRow;
    if(action==="select"){
      if(!Number.isInteger(month)||month<1||month>6)return;
      i=month;n=Math.max(n,i);
    }else if(action==="prev")i=n=Math.max(0,n-1);
    else if(action==="next"||action==="play")i=n=action==="play"&&n===6?1:Math.min(6,n+1);
    else if(action==="all")i=n=6;
    else if(action==="reset")i=n=0;
    else if(action!=="pause")return;
    stop();
    if(action==="play"&&n<6)timer=setTimeout(()=>command("play"),3500);
    dispatch({type:"PLOT_EVENT",count:n,row:i});
  }
  slide.addEventListener("click",e=>{
    const button=e.target.closest("[data-plot]"), target=e.target.closest("[data-observation],[data-dot]");
    if(!button&&!target)return;
    e.stopPropagation();
    if(button)command(button.dataset.plot);
    else command("select",Number(target.dataset.observation||target.dataset.dot));
  });
  slide.addEventListener("pointerover",e=>{
    const dot=e.target.closest("[data-dot]");
    if(e.pointerType==="mouse" && dot && !dot.classList.contains("chosen") && !dot.contains(e.relatedTarget))
      command("select",+dot.dataset.dot);
  });
  slide.addEventListener("keydown",e=>{
    const dot=e.target.closest("[data-dot]");
    if(!dot||!["Enter"," "].includes(e.key))return;
    e.stopPropagation();e.preventDefault();command("select",+dot.dataset.dot);
  });
  window.addEventListener("pagehide",stop);
  return {command,stop,get running(){return !!timer;}};
}
