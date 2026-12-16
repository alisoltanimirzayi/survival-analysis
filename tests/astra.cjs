const {chromium}=require("playwright-core"),fs=require("node:fs"),path=require("node:path"),http=require("node:http"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),out=path.join(root,"previews/astra");
fs.mkdirSync(out,{recursive:true});
const types={".js":"application/javascript",".html":"text/html; charset=utf-8",".css":"text/css",".woff2":"font/woff2",".webp":"image/webp",".jpg":"image/jpeg",".png":"image/png",".svg":"image/svg+xml",".csv":"text/csv",".json":"application/json"};
const server=http.createServer((req,res)=>{
 const uri=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
 const f=path.resolve(root,"."+ (uri==="/"?"/index.html":uri));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{"Content-Type":types[path.extname(f)]||"application/octet-stream"});
 fs.createReadStream(f).pipe(res);
});
const mode=process.argv[2]||"visual", issues=[];
assert.ok(["visual","changed","guide","presenter","flow","tools","aft","schoenfeld"].includes(mode));
if(mode==="visual")fs.writeFileSync(path.join(out,"controls.jsonl"),"");
function issuesInSlide(){
 const el=document.querySelector("#slide"),footer=el.querySelector("footer")?.getBoundingClientRect(),box=el.getBoundingClientRect(),bad=[];
 if(document.documentElement.scrollWidth>innerWidth+2)bad.push("page width");
 if(el.querySelector(".katex-error,path[d*='NaN'],path[d*='Infinity']"))bad.push("math/path");
 const mobile=innerWidth<1000;
 for(const x of el.querySelectorAll("h1,h2,.s5-stat,.s6-stat,.s7-stat,.s5-call,.s6-call,.s7-call,.s5-evidence,.s6-evidence,.s7-evidence,aside p,figure,.work-copy,.s5-copy,.s6-copy,.s7-copy,.evidence-table,.s5-math,.s6-math,.s7-math,.prominent-math,.s6-controls,.s7-controls,.s5-controls,.s5-note,.s6-note,.s7-note")){
  const r=x.getBoundingClientRect();if(!r.width||!r.height)continue;
  const name=x.className||x.tagName;
  if(footer && r.bottom>footer.top+1&&r.top<box.bottom)bad.push([name,"footer",Math.round(r.bottom-footer.top)]);
  if((r.right>box.right+3||r.left<box.left-3)&&!x.closest(".table-viewport,.mobile-figure"))bad.push([name,"outside"]);
  if(x.scrollWidth>x.clientWidth+3 && x.matches('[class*="-math"],[class*="-copy"],[class*="-stat"],.prominent-math'))bad.push([name,"scroll",x.scrollWidth-x.clientWidth]);
 }
 for(const x of el.querySelectorAll(".s5-chart,.s6-chart,.s7-chart")){
  const ts=[...x.querySelectorAll("text")].map(e=>[e.textContent,e.getBoundingClientRect()]);
  for(const [i,[t,a]] of ts.entries())for(const [v,b]of ts.slice(i+1)){
   if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4)bad.push(["labels",t,v]);
  }
 }
 return [...new Set(bad.map(JSON.stringify))];
}
const hash=(id,k)=>"#"+id+(k?"."+k:"");
const show=(p,id,k=0)=>p.locator('#slide[data-id="'+id+'"][data-step="'+k+'"] > footer').waitFor({state:"attached",timeout:6000});
(async()=>{
 const {course}=await import("../js/engine/course-manifest.js");
 const all=course.slides.flatMap(d=>Array.from({length:d.maxStep+1},(_,k)=>({d,id:d.id,k,f:d.frames?.[k]})));
 const revised=all.filter(x=>x.d.section>=5&&x.d.section<=7);
 assert.equal(revised.length,102);
 assert.deepEqual(course.sections.slice(4).map(s=>s.items.reduce((t,d)=>t+d.minutes,0)),[42,39,24,56]);
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const base="http://127.0.0.1:"+server.address().port+"/";
 const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:"chrome"});
 const ctx=await b.newContext({reducedMotion:"reduce",viewport:{width:1600,height:900}});
 ctx.setDefaultTimeout(5500);
 ctx.on("page",q=>q.on("pageerror",e=>issues.push([q.url(),e.message])));
 ctx.on("request",r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base))issues.push(["external",r.url()])});
 const p=await ctx.newPage();
 const jump=async(id,k=0)=>{await p.goto(base+"index.html"+hash(id,k));await show(p,id,k)};
 try{


 if(mode==="visual"||mode==="changed"){
 for(const [width,height] of [[1600,900],[1366,768],[390,844],...(mode==='changed'?[[1920,1080],[1280,720]]:[])]){
   await p.setViewportSize({width,height});
   await jump("ch5");
   let num=0;
   for(const {id,k,d,f} of all){
    if(mode==="changed" && !process.argv.slice(3).includes(id))continue;
    await jump(id,k);
    await p.evaluate(()=>document.fonts.ready);
    const bad=await p.evaluate(issuesInSlide);
    if(bad.length)issues.push([width,id,k,bad]);
    const info=await p.locator("#slide").evaluate(el=>({text:el.innerText,inputs:[...el.querySelectorAll("input,button,[data-param]")].map(x=>[x.tagName,x.dataset.param||x.id||x.dataset.go||x.dataset.lang||x.className,x.type])}));
    if(!info.text.trim()||(f?.heading&&d.section>=5&&d.section<=7&&!info.text.includes(f.heading)))issues.push([width,id,k,"missing text"]);
    if(mode==="visual"&&width===1600&&info.inputs.length)fs.appendFileSync(path.join(out,"controls.jsonl"),JSON.stringify({id,k,inputs:info.inputs})+"\n");
    if(width!==1366 || d.section>=5)await p.screenshot({path:path.join(out,width+"-"+id+"-"+k+".jpg"),quality:84,type:"jpeg",fullPage:width===390,animations:"disabled"});
    num++;
   }
   console.log(width,num,"states",issues.length,"warnings");
   fs.writeFileSync(path.join(out,mode+".json"),JSON.stringify(issues));
 }
 }


 if(mode==="presenter"||mode==="guide"){
   const {fresh,transition}=await import("../js/engine/navigation.js");
   const {speakerNotes}=await import("../js/course/introduction.js");
   if(mode==="guide"){
    await p.goto(base+"Instructor.html");
    const steps=await p.locator(".step").evaluateAll(els=>els.map(e=>[e.querySelector("a").hash,e.querySelector("h3").textContent.replace(" ↗",""),e.querySelector(":scope > p").textContent,e.querySelector("details p").textContent]));
    assert.equal(steps.length,102);
    for(const [i,{id,k,f}] of revised.entries()){
     const target=[hash(id,k),f.heading,f.lead,f.notes.split("\n\nمنبع")[0]];
     for(let j=0;j<4;j++)if(steps[i][j]!==target[j])issues.push([id,k,j,steps[i][j].slice(-28),target[j].slice(-28)]);
    }
    await p.locator('#toggle').click();assert.equal(await p.locator('details[open]').count(),0);
    await p.locator('#toggle').click();assert.equal(await p.locator('details[open]').count(),102);
    await p.pdf({path:path.join(out,'Instructor.pdf'),format:'A4',printBackground:true});
    const guideLinks=await p.locator('a[href^="index.html"]').evaluateAll(els=>els.map(e=>e.href));
    const q=await ctx.newPage();
    for(const link of guideLinks){await q.goto(link);const [id,k]=link.split("#")[1].split(".");await show(q,id,Number(k||0));}
    await q.close();
    for(const id of ["s5","s6","s7"]){await p.locator('nav a[href="#'+id+'"]').click();assert.ok(p.url().endsWith("#"+id))}
    await p.setViewportSize({width:390,height:844});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    console.log("Guide: notes, print, table of contents and",guideLinks.length,"lesson links.");
   } else {
    await jump("ch5");
    const pop=ctx.waitForEvent("page");await p.keyboard.press("p");const presenter=await pop;
    await presenter.setViewportSize({width:1366,height:768});
    let count=0;
    for(const {id,k,d,f} of [...all.filter(x=>x.d.index>=course.byId.ch5.index),...all.filter(x=>x.d.index<course.byId.ch5.index)]){
     await jump(id,k);
     const state={...fresh(), location:id==="contents"?{id,step:k,map:{reason:"initial",section:0,next:1}}:{id,step:k}};
     const next=transition(state,{type:"NEXT_STEP"});
     const notes=speakerNotes(d,state.location)||"";
     try{
       await presenter.waitForFunction(({id,k,l,notes})=>{
        const matches=(e,id,k)=>{const s=document.querySelector(e)?.contentDocument?.querySelector('#slide');return s?.dataset.id===id&&Number(s?.dataset.step)===k};
        return matches('#now',id,k)&&matches('#later',l.id,l.step)&&document.querySelector('#talk-notes').textContent===notes;
       },{id,k,l:next.location,notes},{timeout:3200});
       if(f?.heading && d.section>=5 && await presenter.locator("#talk-title").textContent()!==f.heading)issues.push(["presenter title",id,k]);
     }catch{
       issues.push([id,k,next.location.id,next.location.step,notes.slice(0,20),await presenter.evaluate(()=>[...document.querySelectorAll("iframe")].map(e=>e.contentDocument?.querySelector("#slide")?.dataset?.id).concat(document.querySelector("#talk-notes")?.textContent?.slice(0,20)))]);
       if(issues.filter(x=>x.length>4).length>5)break;
     }
     if(["ch5","cox.6","aft-output.3","param-refit.1","diagnoses.2","rossi-verify","conclusion.1"].includes(hash(id,k).slice(1)))await presenter.screenshot({path:path.join(out,"presenter-"+id+".jpg"),fullPage:true});
     count++;
    }
    console.log(count,"current + next slide previews and synchronized notes");
    await jump("ch5");await presenter.locator('[data-action="NEXT_STEP"]').click();await show(p,"cox-opening");
    await presenter.locator('[data-action="PREVIOUS_STEP"]').click();await show(p,"ch5");
    await presenter.locator('[data-action="OPEN_ROADMAP"]').click();await show(p,"contents");
    await p.keyboard.press("PageDown");await show(p,"ch5");
    await presenter.close();
   }
 }


 if(mode==="tools"){
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.copied=t}}}));
  await jump("ch5");
  const press=k=>p.keyboard.press(k), click=sel=>p.locator(sel).first().click(), stat=()=>p.locator(".s6-stat strong").allTextContents();
  await press("PageDown");await show(p,"cox-opening");await press("PageUp");await show(p,"ch5");
  await press("m");await click('#panel [data-id="cox"]');await show(p,"cox");
  await press("n");await p.locator(".script-notes").waitFor();await press("Escape");
  await p.locator("#panel").waitFor({state:"hidden"});
  await press("r");await show(p,"contents");await press("PageDown");await show(p,"cox");
  const reset=()=>click('#slide [data-go="reset"]');
  for(const [width,height] of [[1600,900],[390,844]]){
   await p.setViewportSize({width,height});
   await jump("aft-output",3);
   await reset();
   assert.deepEqual(await stat(),["۴ ماه","۵٫۶۶ ماه"]);
   const hr=p.locator('#slide input[type=range]');
   await hr.press("Home");for(let i=0;i<5;i++)await hr.press("ArrowRight");
   assert.deepEqual(await stat(),["۸ ماه","۸ ماه"]);
   await press("r");await show(p,"contents");await press("PageDown");await show(p,"aft-output",3);
   await p.reload();await show(p,"aft-output",3);assert.equal(Number(await hr.inputValue()),1);
   await reset();assert.equal(Number(await hr.inputValue()),2);
   await jump("param-extrapolation");await reset();assert.equal((await stat())[2],"۱۳٫۷۵");
   if(width===390){
    await click("#mobile-tools");assert.equal(await p.locator("#mobile-tools").getAttribute("aria-expanded"),"true");
    await click("#mobile-tools");
    const z=p.locator('#slide [data-zoom-figure]:visible').first();
    await z.click();assert.equal(await z.getAttribute("aria-expanded"),"true");await z.click();
    await p.mouse.move(160,510);await p.mouse.wheel(0,1250);
    await p.waitForFunction(()=>document.querySelector("#stage").scrollTop>0||window.scrollY>0||document.querySelector("#slide").scrollTop>0);
    await p.screenshot({path:path.join(out,'phone-scroll.jpg')});
   }
   let n=0;
   for(const name of "cox.6 ph partial.3 param-exponential.2 censored-likelihood.1 aft.1 aft-output.3 param-extrapolation schoenfeld.1 truncation risk-ledger survival hazard-ratio.1 hazard-patterns accumulation links".split(" ")){
    const [id,k=0]=name.split(".");await jump(id,+k);
    const ranges=p.locator('#slide input[type=range]');
    const vals=()=>ranges.evaluateAll(els=>els.map(x=>+x.value));
    const orig=await vals();assert.ok(orig.length||id==="schoenfeld",name);
    for(let i=0;i<orig.length;i++){
     const x=ranges.nth(i);
     await x.press("End");const hi=(await vals())[i],end=await p.locator("#slide").innerHTML();
     await x.press("Home");assert.ok((await vals())[i]<hi,name);assert.notEqual(await p.locator("#slide").innerHTML(),end,name);
     n++;
    }
    for(const preset of await p.locator('#slide button[data-value][data-param]').all()){
     await preset.click();
     if(id==="schoenfeld")assert.equal(await preset.getAttribute("aria-pressed"),"true");
    }
    await reset();assert.deepEqual(await vals(),orig,name);
   }
   await jump("risk");
   const risk=p.locator("#risk-canvas");
   await risk.click({position:{x:40,y:25}});await risk.press("End");
   const end=await risk.innerHTML();await risk.press("Home");assert.notEqual(end,await risk.innerHTML());await reset();
   await jump("np-exercise",1);await click(".lesson-reset");await show(p,"np-exercise");
   console.log(width,n,"sliders, reset, map, persistence, cohort, exercise");
  }
  await p.setViewportSize({width:1600,height:900});
  const downloaded=new Set();
  for(const {id,k} of all){
   if(!["data-software","setup","survival-setup","pooled-code","km-code","na-code","test-code","rossi-verify","rossi-cox","ph-code","ph-results","adjusted-curves","aft-code","aic-fit"].includes(id))continue;
   await jump(id,k);
   if(!await p.locator('#slide [data-lang]').count())continue;
   for(const lang of ["Stata","R","Python"]){
    await click('#slide [data-lang="'+lang+'"]');
    if(id==="data-software")continue;
    const lines=await p.locator('.code-line code').allTextContents();assert.ok(lines.length,id);
    if(await p.locator("[data-copy]").count()){
     await click("[data-copy]");assert.equal(await p.evaluate(()=>window.copied),lines.join("\n"));
    }
    for(const a of await p.locator(".code-resources a[download]").all()){
     const rel=await a.getAttribute("href");if(downloaded.has(rel))continue;
     const event=p.waitForEvent("download");await a.click();const d=await event;
     assert.ok(fs.readFileSync(await d.path()).equals(fs.readFileSync(path.join(root,rel))));downloaded.add(rel);
    }
   }
  }
  assert.equal(downloaded.size,4);console.log("Tabs, copy handler and downloads",...downloaded);
 }

 if(mode==="flow"){
  const {fresh,transition}=await import("../js/engine/navigation.js");
  const entry=course.sections[4].first;
  await jump(entry);
  await p.keyboard.press("f");await p.waitForFunction(()=>!!document.fullscreenElement);
  await p.keyboard.press("f");await p.waitForFunction(()=>!document.fullscreenElement);
  await p.keyboard.press("?");await p.locator('#reduced').check();await p.keyboard.press("Escape");
  const steps=[];
  let s={...fresh(), location:{id:entry,step:0}};
  for(let i=0;i<150;i++){
   const {id,step}=s.location;
   await show(p,id,step);
   steps.push(hash(id,step));
   if(id==="conclusion"&&step===course.byId.conclusion.maxStep)break;
   s=transition(s,{type:"NEXT_STEP"});
   await p.keyboard.press("PageDown");
  }
  assert.deepEqual(steps.filter(h=>h!=="#contents"),all.filter(x=>x.d.session===2).map(x=>hash(x.id,x.k)));
  console.log(steps.length,"consecutive session-two steps including maps");
  await jump("partial",3);
  await p.goto(base+"index.html");await p.locator('[data-go="continue"]').click();
  await show(p,"partial",3);
  await p.keyboard.press("m");await p.locator('#panel [data-id="cox"]').click();await show(p,"cox");
  await p.keyboard.press("m");await p.locator('#panel [data-action="RETURN_TO_INTERRUPTION"]').click();
  await show(p,"partial",3);
  await p.keyboard.press("m");await p.locator('#panel [data-action="SKIP_SECTION"]').click();await show(p,"contents");
  await p.keyboard.press("PageDown");await show(p,"ch6");
  console.log("Full screen, motion, resume, return, skip section");
 }


 if(mode==="aft"){
  const {speakerNotes}=await import("../js/course/introduction.js");
  const {fresh,transition}=await import("../js/engine/navigation.js");
  const targets=all.filter(x=>x.d.index>=course.byId["param-refit"].index&&x.d.index<=course.byId["fit-tradeoff"].index);
  await jump("model-axes");
  const pop=ctx.waitForEvent("page");await p.keyboard.press("p");const talk=await pop;
  const now=talk.frameLocator("#now"),later=talk.frameLocator("#later");
  const testView=(frame,id,k)=>frame.locator('#slide[data-id="'+id+'"][data-step="'+k+'"] > footer').waitFor({state:"attached"});
  const presets=[1,.8,.5,1.5,2], expected=[...presets,.5];
  const input=p.locator("#slide input[type=range]");
  const fa=x=>x.toLocaleString("fa-IR");
  for(const [width,height] of [[1600,900],[1920,1080],[1366,768],[1280,720],[390,844]]){
   await p.setViewportSize({width,height});await talk.setViewportSize({width,height});
   for(const {d,id,k,f} of targets){
    await jump(id,k);
    const location={id,step:k},next=transition({...fresh(),location},{type:"NEXT_STEP"}).location;
    await testView(now,id,k);await testView(later,next.id,next.step);
    assert.equal(await talk.locator('#talk-notes').textContent(),speakerNotes(d,location));
    assert.equal(await talk.locator('#talk-title').textContent(),f.heading);
    await talk.evaluate(()=>document.fonts.ready);
    if(await talk.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2))issues.push([width,id,k,"wide presenter"]);
    if(width===390){
     const stage=p.locator("#stage");
     const scroll=await stage.evaluate(e=>e.scrollHeight-e.clientHeight);
     if(scroll>1){
      await stage.evaluate(e=>{e.scrollTop=e.scrollHeight});
      assert.ok(await stage.evaluate(e=>e.scrollTop+e.clientHeight>=e.scrollHeight-1));
      await p.screenshot({path:path.join(out,'bottom-'+width+'-'+id+'-'+k+'.jpg'),quality:83,type:"jpeg"});
      await stage.evaluate(e=>{e.scrollTop=0});
     }
    }
    await talk.screenshot({path:path.join(out,'talk-'+width+'-'+id+'-'+k+'.jpg'),fullPage:true,quality:81,type:"jpeg"});
    if(id!=="aft-median")continue;
    const reset=p.locator('#slide [data-go="reset"]');
    const verify=async(tr)=>{
     const answer="۱۰ × "+fa(tr)+" = "+fa(tr*10);
     assert.equal(+await input.inputValue(),tr);
     assert.equal(await p.locator('.aft-arithmetic bdi').textContent(),answer);
     await now.locator('.aft-arithmetic bdi').filter({hasText:answer}).waitFor({state:'attached'});
     const lengths=await p.locator('.aft-track i').evaluateAll(a=>a.map(x=>parseFloat(x.style.width)));
     assert.equal(lengths[0],50);assert.ok(Math.abs(lengths[1]-50*tr)<1e-9);
     assert.ok((await p.locator('.s6-call').textContent()).includes(tr===1?"تفاوتی ندارد":tr===2?"دو برابر":tr===.5?"نصف":tr>1?"طولانی‌تر":"کوتاه‌تر"));
    };
    await verify(expected[k]);
    if(width===390 && await p.locator(".s6-call").evaluate(el=>el.getBoundingClientRect().bottom>document.querySelector("#controls").getBoundingClientRect().top))issues.push(["answer below fold",k]);
    if(k===0)for(const tr of presets){
     const choice=p.locator('#slide button[data-value="'+tr+'"]');
     await choice.click();assert.equal(await choice.getAttribute("aria-pressed"),"true");await verify(tr);
    }
    await input.press("Home");await input.press("ArrowRight");await verify(.55);
    await input.press("End");await verify(2);
    await reset.click();await verify(expected[k]);
   }
   console.log(width,targets.length,"audience/presenter states; timeline, presets and resets checked");
  }
  await jump('aft-median',1);await input.press('End');
  await p.keyboard.press('PageDown');await show(p,'aft-median',2);assert.equal(+await input.inputValue(),.5);
  await p.keyboard.press('PageUp');await show(p,'aft-median',1);assert.equal(+await input.inputValue(),2);
  await p.reload();await show(p,'aft-median',1);assert.equal(+await input.inputValue(),2);
  await talk.close();
 }

 if(mode==="schoenfeld"){
   const expected=[7,4,-2,1,-3,-5], fa=x=>x.toLocaleString("fa-IR");
   const signed=v=>(v>0?"+":"−")+fa(Math.abs(v));
   const click=(key,q=p)=>q.locator('button[data-plot="'+key+'"]').click();
   const dots=q=>q.locator('.sc-chart [data-dot]');
   const origin=course.byId.schoenfeld;
   assert.equal(origin.maxStep,3);
   await jump("schoenfeld",1);
   const pop=ctx.waitForEvent("page");await p.keyboard.press("p");const talk=await pop;
   const now=talk.frameLocator("#now"),later=talk.frameLocator("#later");
   const verify=async(n,i=n)=>{
    await show(p,"schoenfeld",2);
    await p.waitForFunction(([n,i])=>document.querySelectorAll(".sc-chart [data-dot]").length===n && (!n || +document.querySelector(".sc-chart [data-dot].chosen")?.dataset.dot===i),[n,i]);
    assert.equal(await dots(p).count(),n);
    const target=i?'[data-dot="'+i+'"].chosen':'.sc-chart:not(:has([data-dot]))';
    await now.locator(target).waitFor({state:"attached"});
    await later.locator('[data-s7="trend"]').waitFor({state:"attached"});
    assert.equal(await dots(now).count(),n);
    const cues=origin.frames[2].cues;
    assert.equal(await talk.locator('#talk-notes').textContent(),cues[i]+(n===6?"\n\n"+cues[7]:""));
    assert.deepEqual(await p.locator(".sc-pair tbody tr td:last-child bdi").allTextContents(),expected.map(signed));
    if(n){
      assert.equal(await p.locator('.sc-pair tr.chosen').getAttribute("data-observation"),String(i));
      const text=fa([40,35,30,34,28,25][i-1])+" − "+fa([33,31,32,33,31,30][i-1])+" = "+signed(expected[i-1]);
      assert.equal(await p.locator(".sc-equation bdi").textContent(),text);
      const positions=await dots(p).evaluateAll(els=>els.map(e=>{
        const m=e.transform.baseVal.getItem(0).matrix;
        return [m.e,m.f];
      }));
      for(const [j,[x,y]] of positions.entries()){
        assert.ok(Math.abs((x-53)*6/424-(j+1))<.001);
        assert.ok(Math.abs((202-y)*14/174-6-expected[j])<.001);
      }
    }
    const layout=await p.evaluate(()=>{
      const r=q=>document.querySelector(q).getBoundingClientRect();
      const bad=[];
      for(const sel of [".sc-report",".sc-work",".sc-lead",".sc-pair table",".sc-controls",".sc-chart"]){
        const el=document.querySelector(sel);
        if(el.scrollWidth>el.clientWidth+2||r(sel).bottom>r("#slide footer").top+1)bad.push(sel);
      }
      if(innerWidth>=1000 && r(".sc-chart").right>r(".sc-pair table").left)bad.push("columns");
      if(r(".sc-pair table").bottom>r(".sc-report").top+1)bad.push("rows");
      if(r(".sc-lead").bottom>r(".sc-pair table").top+1)bad.push("lead");
      return bad;
    });
    if(layout.length)issues.push([width,n,i,layout]);
   };
   let width;
   for(const size of [[1600,900],[1920,1080],[1366,768],[1280,720],[390,844]]){
    width=size[0];
    const vp={width,height:size[1]};
    await p.setViewportSize(vp);await talk.setViewportSize(vp);
    const snap=async(name,q=p)=>{
      if(q===p&&width===390)await p.locator("#stage").evaluate((e,top)=>e.scrollTop=top?0:e.scrollHeight,name==="trend"||name==="entry");
      await q.screenshot({path:path.join(out,width+"-sc-"+name+".jpg"),quality:94,type:"jpeg",fullPage:q===talk,animations:'disabled'});
    };
    await jump("schoenfeld",1);
    await p.locator('#slide [data-param="diagPerson"][data-value="0"]').click();
    assert.match(await p.locator(".s7-stat strong").textContent(),/−13\.333/);
    await p.keyboard.press("PageDown");await show(p,"schoenfeld",2);
    if(await dots(p).count())await click("reset");
    await verify(0);if(width===390)await snap('entry');
    await snap('empty');
    for(let i=1;i<=6;i++){
      await click('next',i===2?talk:p);await verify(i);
      if([1,3,6].includes(i))await snap('point'+i);
      if(i===3)await snap("presenter",talk);
      if(i===6&&width===390){await p.locator("#stage").evaluate(e=>e.scrollTop=0);await p.screenshot({path:path.join(out,"390-sc-complete-top.jpg"),quality:94,type:"jpeg"});}
    }
    await p.locator('[data-dot="2"]').hover();await verify(6,2);
    await p.locator('[data-dot="1"]').click();await verify(6,1);
    await p.locator('[data-observation="5"] td:nth-child(2)').click();await verify(6,5);
    await click("prev");await verify(5);
    await click("reset");await verify(0);
    await p.locator('[data-observation="4"] button').press("Enter");await verify(4);
    await p.locator('[data-dot="2"]').press("Space");await verify(4,2);
    await click("all");await verify(6);
    await p.keyboard.press("PageDown");await show(p,"schoenfeld",3);await snap("trend");if(width===390)await snap("trend-bottom");
    await p.keyboard.press("PageUp");await verify(6);
    await click("reset");await p.keyboard.press("PageUp");await show(p,"schoenfeld",1);
    console.log(width,"coordinates, row and point controls, presenter, navigation");
   }
   await p.setViewportSize({width:1600,height:900});await talk.setViewportSize({width:1366,height:768});
   await p.keyboard.press("PageDown");await verify(0);
   await click("play",talk);await verify(1);
   assert.equal(await p.locator(".sc-work").evaluate(e=>e.getAnimations({subtree:true}).length),0);
   await click("pause");await p.waitForTimeout(3650);await verify(1);
   await click("play");await verify(2);
   await p.locator('[data-dot="3"]').waitFor();await verify(3);
   await click("pause",talk);
   await click("all");await click("play");await verify(1);
   await p.keyboard.press("PageDown");await show(p,'schoenfeld',3);await p.keyboard.press("PageUp");
   await p.waitForTimeout(3600);await verify(1);
   await p.emulateMedia({reducedMotion:"no-preference"});
   await click("next");await verify(2);
   assert.ok(await p.locator('.arriving').evaluate(el=>el.getAnimations({subtree:true}).length>0));
   await click("all");await verify(6);
   await click("reset");await p.locator('.sc-controls button[data-plot="next"]').press("Space");await verify(1);
   await p.keyboard.press("?");await p.locator("#reduced").check();await p.keyboard.press("Escape");
   await click("next");await verify(2);assert.equal(await p.locator(".sc-work").evaluate(e=>e.getAnimations({subtree:true}).length),0);
   await click("next");await click("next");await click("play");await verify(5);
   await p.locator('[data-dot="6"]').waitFor();await verify(6);
   assert.ok(await p.locator('.sc-controls [data-plot="pause"]').isDisabled());await talk.close();
   console.log("auto, pause, replay, cancel on exit, reduced and animated modes");
 }
 } finally {await b.close();fs.writeFileSync(path.join(out,mode+".json"),JSON.stringify(issues,null,1));console.log(JSON.stringify(issues).slice(0,1700));}
 assert.equal(issues.length,0);
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());