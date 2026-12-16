// From the course root run node tests/section-eight.cjs after npm run build.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {chromium} = require("playwright-core");
const root = path.resolve(__dirname,"..");
const out = path.join(root,"previews","section-eight");
const uri = pathToFileURL(path.join(root,"index.html")).href;
const executablePath = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe","/usr/bin/chromium"].find(p=>p && fs.existsSync(p));
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const {course}=await import("../js/engine/course-manifest.js");
  const lesson = course.slides.filter(d=>d.section===8);
  const pages = course.slides.slice(lesson[0].index);
  const states = pages.flatMap(d=>d.frames.map((f,k)=>({f,k,id:d.id,n:d.index+1})));
  assert.equal(lesson.reduce((sum,d)=>sum+d.minutes,0),56);
  for(const d of lesson) for(const key of d.prerequisites) assert.ok(course.byId[key]?.index<d.index,key);
  const a=require("../data/rossi-analysis.json"), alt=require("../data/rossi-stratified.json");
  const w=a.aft.Weibull, k=Math.log(-Math.log(w.s52[0])/Math.LN2)/Math.log(52/w.median[0]);
  assert.equal(k.toFixed(4),"1.4037");
  assert.ok(Math.abs(w.median[1]/w.median[0]-w.trFin)<1e-8);
  assert.equal((100*(alt.profileCurves.LogLogistic[8][1]-alt.profileCurves.Weibull[8][1])).toFixed(1),"4.9");
  for(const l of ["Stata","R","Python"]){
    const lines=states.filter(({f})=>f.evidence?.code).map(({f})=>f.evidence.code[l].join("\n"));
    fs.writeFileSync(path.join(out,"steps."+({Stata:"do",R:"R",Python:"py"})[l]),lines.join("\n\n")+"\n");
  }
  const b=await chromium.launch({executablePath,headless:true});
  const problems=[];
  try {
    const p=await b.newPage({offline:true,reducedMotion:"reduce"});
    p.setDefaultTimeout(4500);
    p.on("pageerror",e=>problems.push(String(e)));
    await p.route("**/course-settings.js",r=>r.fulfill({body:"globalThis.courseSettings={sessionTwoOpen:true}"}));
    const show=async s=>p.locator('#slide[data-id="'+s.id+'"][data-step="'+s.k+'"] > footer').waitFor();
    for(const width of [1600,390,320,768]){
      await p.setViewportSize({width,height:width===1600?900:844});
      await p.goto(uri+"#diagnostics-practice.1");
      await p.locator('#slide[data-id="diagnostics-practice"] footer').waitFor();
      await p.keyboard.press("PageDown");
      await p.locator('#slide[data-id="contents"] footer').waitFor();
      await p.keyboard.press("PageDown");
      for(const s of states){
        if(s.id==="conclusion" && s.k===0){
          await p.locator('#slide[data-id="contents"] footer').waitFor();
          await p.keyboard.press("PageDown");
        }
        await show(s);
        if(s.f.evidence?.code){
          for(const lang of ["R","Python","Stata"]){
            await p.locator('[data-lang="'+lang+'"]').click();
            assert.deepEqual(await p.locator('.code-line code').allTextContents(),s.f.evidence.code[lang]);
            const overflow=await p.locator(".code-print").evaluate(e=>e.scrollWidth-e.clientWidth);
            if(width===1600 && overflow>2)problems.push([s.id,lang,"code overflow",overflow]);
          }
        }
        await p.evaluate(()=>document.fonts.ready);
        const issues=await p.evaluate(()=>{
          const errors=[], slide=document.querySelector("#slide"),footer=slide.querySelector("footer").getBoundingClientRect();
          if(document.documentElement.scrollWidth>innerWidth+2)errors.push("page width");
          if(slide.querySelector(".katex-error,path[d*='NaN'],path[d*='Infinity']"))errors.push("math or path");
          for(const e of slide.querySelectorAll("h1,aside,.work-copy,.coding,.figure-note,figure,.evidence-table,.prominent-math,.second-forest h3")){
            const r=e.getBoundingClientRect();
            if(innerWidth>1024 && r.bottom>footer.top+1)errors.push([e.className||e.tagName,"bottom",Math.round(r.bottom-footer.top)]);
            if(e.matches(".prominent-math,.work-copy") && e.scrollWidth>e.clientWidth+2)errors.push([e.className,"width",e.scrollWidth-e.clientWidth]);
          }
          return errors;
        });
        if(issues.length)problems.push([width,s.id,s.k,issues]);
        if(width===1600||width===390)await p.screenshot({path:path.join(out,width+"-"+s.n+"-"+(s.k+1)+".png"),animations:"disabled",fullPage:width===390});
        if(s!==states.at(-1))await p.keyboard.press("PageDown");
      }
      if(width===1600) for(const s of states.slice(0,-1).reverse()){
        await p.keyboard.press("PageUp");
        if(s.id==="session-2-summary"){
          await p.locator('#slide[data-id="contents"] footer').waitFor();
          await p.keyboard.press("PageUp");
        }
        await show(s);
      }
    }
    console.log("Checked",states.length,"steps including the recap at four widths",JSON.stringify(problems));
    assert.deepEqual(problems,[]);
  } finally {await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
