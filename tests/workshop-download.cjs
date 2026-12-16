const {chromium}=require("playwright-core"),fs=require("node:fs"),path=require("node:path"),http=require("node:http"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");

const types={".js":"application/javascript",".html":"text/html; charset=utf-8",".css":"text/css",".woff2":"font/woff2",".webp":"image/webp",".jpg":"image/jpeg",".png":"image/png",".svg":"image/svg+xml",".csv":"text/csv",".json":"application/json"};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://localhost").pathname;
 if(!u.startsWith("/survival-analysis/")){res.writeHead(404);res.end();return}
 const uri=decodeURIComponent(u.slice("/survival-analysis".length));
 const f=path.resolve(root,"."+ (uri==="/"?"/index.html":uri));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{"Content-Type":types[path.extname(f)]||"application/octet-stream"});
 fs.createReadStream(f).pipe(res);
});

const cp=require("node:child_process"),os=require("node:os");
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"آزمون کارگاه رسی "));
const stata=process.env.STATA_PATH||"C:/Program Files/StataNow19/StataMP-64.exe";
const rscript=process.env.RSCRIPT_PATH||"C:/Program Files/R/R-4.6.0/bin/Rscript.exe";
const run=(file,args,cwd)=>cp.spawnSync(file,args,{cwd,encoding:"utf8",timeout:180000,windowsHide:true,env:{...process.env,...(file===rscript?{LANG:"en_US.UTF-8",LC_ALL:"en_US.UTF-8"}:{}),PYTHONUTF8:"1",PYTHONDONTWRITEBYTECODE:"1"}});
function stataRun(dir,script,pre="",args=""){
 const work=fs.mkdtempSync(path.join(tmp,"batch-"));
 fs.writeFileSync(path.join(work,"qa.do"),'if c(MP) set processors 1\nset linesize 200\nset graphics off\nset more off\ncd "'+dir.replaceAll("\\","/")+'"\n'+pre+'\ndo "'+script.replaceAll("\\","/")+'" '+args+'\ndisplay "DONE_ROSSI"\n');
 const proc=run(stata,["/e","do","qa.do"],work);
 if(proc.error)throw proc.error;
 const log=fs.readFileSync(path.join(work,"qa.log"),"utf8").split(". do qa.do").pop();
 return {status:/^DONE_ROSSI\s*$/m.test(log)&&!/^r\(\d+\);/m.test(log)?0:1,stdout:log,stderr:""};
}
async function download(p,dir,lang){
 fs.mkdirSync(dir,{recursive:true});
 await p.locator('[data-lang="'+lang+'"]').click();
 for(const a of await p.locator('.code-resources a[download]').all()){
  const evt=p.waitForEvent('download');await a.click();const d=await evt;
  await d.saveAs(path.join(dir,d.suggestedFilename()));
 }
 const rows=fs.readdirSync(dir);assert.equal(rows.length,2);
 assert.ok(rows.includes("rossi.csv"));
 return rows.find(x=>x!=="rossi.csv");
}
const execute=(lang,dir,fn,more=[])=>lang==="Stata"?stataRun(dir,fn,"",more.join(" ")):lang==="Python"?run(process.env.PYTHON_PATH||"python",[fn,...more],dir):run(rscript,["--vanilla",fn,...more],dir);

// Independently count possible exact matches. Never filter the model data.
function checkRows(file){
 const rows=fs.readFileSync(file,"utf8").trim().split(/\r?\n/).slice(1).map(l=>l.split(",").map(Number));
 const events=rows.filter(r=>r[1]===1),censored=rows.filter(r=>r[1]===0);
 assert.deepEqual([rows.length,events.length,censored.length],[432,114,318]);
 assert.ok(censored.every(r=>r[0]===52));
 for(const fin of [0,1]){
  const group=rows.filter(r=>r[2]===fin);
  assert.equal(group.length,216);
  assert.equal(group.filter(r=>!r[1]).length,fin?168:150);
 }
 const key=r=>r.slice(3).join(",");
 const matched=events.filter(e=>rows.some(r=>r[0]>=e[0] && r[2]!==e[2] && key(r)===key(e)));
 assert.equal(matched.length,26);
 assert.equal(rows.filter(r=>key(r)==="25,1,1,0,1,3").length,0);
 console.log("432 observations, 114 events, 318 censored at 52. Exact counterparts for 26 events; zero profile matches.");
}
function verify(result,label){
 if(result.error)throw result.error;
 assert.equal(result.status,0,label+" "+result.stderr+result.stdout.slice(-600));
 const numbers=(result.stdout.match(/(?:\d+\.\d+|\.\d+)/g)||[]).map(Number);
 // Console tables differ by language and optimizer. Read printed values, not the deck JSON.
 const actual=[];
 for(const [tol,...expected] of [
  [.00001,.694444,.777778,.691378,.684257,.470237,.995684,.683756,.723962,.801696],
  [.00004,1.403695,.272163,1.312801],[.003,23.288,30.572,89.122,116.999],
  [.001,1377.833,1384.469,1377.877,1414.449,1421.085,1414.493],
  [.0004,.42279,.47128,.52083,.72225,.80087,.72162,.80303,.72234,.80258]
 ]){
  for(const x of expected){
   const value=numbers.filter(n=>Math.abs(n-x)<tol).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0];
   assert.ok(value!==undefined,label+" missing "+x);
   actual.push(value);
  }
 }
 console.log(label,"passed",label.endsWith("full")?actual.join(" "):"");
}
async function copySequence(p,url,lang){
 const lines=[];
 const commands=(await import("../js/course/session-two/rossi-commands.js")).default;
 const steps=["rossi-verify","rossi-verify.1","rossi-cox","ph-code","ph-results","adjusted-curves","adjusted-curves.1","aft-code","aft-code.2","aic-fit","prediction-check","prediction-check.1"];
 const blocks=["01","02","03","04","05","06","06B","07","07B","08","09","09"];
 for(const [i,step] of steps.entries()){
  await p.goto(url+"#"+step);
  const [id,k="0"]=step.split(".");
  await p.locator('#slide[data-id="'+id+'"][data-step="'+k+'"] footer').waitFor();
  const extra=["06B","07B","09"].includes(blocks[i]);
  await p.evaluate(()=>window.copied=null);
  if(extra){
   await p.locator('[data-supplement="'+blocks[i]+'"]').click();
   await p.locator('#panel [data-copy]').click();
  }else {
   assert.equal(await p.locator('[data-lang][aria-pressed=true]').getAttribute("data-lang"),lang);
   assert.ok(await p.evaluate(()=>document.querySelector('.work-copy').getBoundingClientRect().bottom<=document.querySelector('.code-resources').getBoundingClientRect().top+1),lang+" overlap "+step);
   await p.locator('#slide [data-copy]').click();
  }
  const code=await p.evaluate(()=>window.copied);
  assert.ok(code);
  if(i)assert.equal(code,commands[blocks[i]][lang].join("\n"));
  if(extra)await p.keyboard.press("Escape");
  if(i!==steps.length-1)lines.push(code);
 }
 return lines.join("\n\n")+"\n";
}
(async()=>{
 console.log("Logs",tmp);
 const csv=path.join(root,"data/rossi.csv");
 checkRows(csv);
 const data=["rossi.csv","rossi-analysis.json","rossi-stratified.json"].map(file=>path.join(root,"data",file));
 const original=data.map(f=>fs.readFileSync(f));
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const url="http://127.0.0.1:"+server.address().port+"/survival-analysis/index.html";
 const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:"chrome"});
 try{
 const p=await b.newPage({viewport:{width:1600,height:900},reducedMotion:"reduce"});p.setDefaultTimeout(9000);
 const errors=[];
 p.on("pageerror",e=>errors.push(String(e)));
 await p.addInitScript(()=>Object.defineProperty(navigator,"clipboard",{value:{writeText:async t=>{window.copied=t}}}));
 await p.route("**/course-settings.js",r=>r.fulfill({body:"globalThis.courseSettings={sessionTwoOpen:true}"}));
 const files=[];
 for(const lang of ["R","Python","Stata"]){
   await p.goto(url+"#rossi-verify");
   await p.locator('#slide[data-id="rossi-verify"][data-step="0"] footer').waitFor();
   const dir=path.join(tmp,lang);
   const name=await download(p,dir,lang);
   const bundled=path.join(root,"workshops",name);
   assert.ok(fs.readFileSync(path.join(dir,name)).equals(fs.readFileSync(bundled)));
   assert.ok(fs.readFileSync(path.join(dir,"rossi.csv")).equals(original[0]));
   await p.evaluate(()=>document.fonts.ready);
   const copied=await copySequence(p,url,lang);
   files.push({dir,lang,name,bundled,copied});
   console.log(lang,"download and copy OK");
 }
 await p.route("**/course-settings.js",r=>r.fulfill({body:"globalThis.courseSettings={sessionTwoOpen:false}"}));
 await p.reload();
 await p.goto(url+"#rossi-verify");
 await p.locator('#slide footer').waitFor();
 assert.equal(await p.locator('#slide[data-id="rossi-verify"]').count(),0);
 await p.goto(url+"#setup");
 await p.locator('#slide[data-id="setup"] footer').waitFor();
 for(const {lang} of files){
   const folder=path.join(tmp,"first "+lang);
   const name=await download(p,folder,lang);
   assert.match(name,/^rossi-session-1\./);
   assert.doesNotMatch(fs.readFileSync(path.join(folder,name),"utf8"),/\[07B\]|--session-two/);
 }
 assert.deepEqual(errors,[]);
 await p.close();
 for(const {dir,lang,name,bundled,copied} of files){
   const stage=path.join(tmp,"گام به گام "+lang);
   fs.mkdirSync(stage);
   fs.writeFileSync(path.join(stage,name),copied);
   fs.copyFileSync(path.join(dir,"rossi.csv"),path.join(stage,"rossi.csv"));
   const runs=[
    ["full",dir,name,[]],["direct",dir,name,[lang==="Stata"?"2":"--session-two"]],
    ["copied",stage,name,[]],["repository",lang==="Stata"?path.join(root,"data"):root,bundled,[]]
   ];
   for(const [label,cwd,script,args] of runs){
     const result=execute(lang,cwd,script,args);
     fs.writeFileSync(path.join(tmp,lang+"-"+label+".txt"),(result.stdout||"")+(result.stderr||""));
     verify(result,lang+" "+label);
     // Stata echoes the commands in skipped branches. Check actual output headings.
     const first={Stata:/^Log-rank test/m,R:/^survdiff\(/m,Python:/^Pooled median/m}[lang];
     assert.equal(first.test(result.stdout),label==="full"||label==="repository",lang+" first workshop "+label);
   }
   assert.equal(fs.readdirSync(dir).length,2);
   const missing=path.join(tmp,"بدون داده "+lang);
   fs.mkdirSync(missing);
   fs.copyFileSync(path.join(dir,name),path.join(missing,name));
   const failure=execute(lang,missing,name);
   assert.notEqual(failure.status,0);
   assert.ok(/Missing rossi.csv[^\n]*Checked/.test(failure.stderr+failure.stdout),lang+" missing file diagnostic");
   assert.ok((failure.stderr+failure.stdout).includes("بدون داده"));
   if(lang==="Stata"){
     const busy=stataRun(dir,name,"set obs 1\ngenerate marker=1");
     assert.notEqual(busy.status,0);
     assert.ok(/^Data already in memory/m.test(busy.stdout));
     assert.doesNotMatch(busy.stdout,/^\. import delimited/m);
   }
   console.log(lang,"guards passed");
 }
 // Isolate --export from the actual classroom data and use a conflicting local CSV.
 const dev=path.join(tmp,"توسعه");
 for(const folder of ["workshops","js","data"])fs.mkdirSync(path.join(dev,folder),{recursive:true});
 fs.writeFileSync(path.join(dev,"js/main.js"),"");
 fs.copyFileSync(csv,path.join(dev,"data/rossi.csv"));
 fs.copyFileSync(path.join(root,"workshops/rossi.py"),path.join(dev,"workshops/rossi.py"));
 fs.writeFileSync(path.join(dev,"rossi.csv"),"wrong data");
 verify(execute("Python",dev,"workshops/rossi.py",["--export"]),"export");
 for(const file of data.slice(1)){
   const exported=JSON.parse(fs.readFileSync(path.join(dev,"data",path.basename(file))));
   const baseline=JSON.parse(fs.readFileSync(file));
   assert.deepEqual(Object.keys(exported).sort(),Object.keys(baseline).sort());
   if(exported.aft)assert.ok(Math.abs(exported.aft.Weibull.aic-1377.833)<.001);
   else assert.ok(Math.abs(exported.finHR-.683756)<.00001);
 }
 data.forEach((f,i)=>assert.ok(fs.readFileSync(f).equals(original[i])));
 console.log("Export isolated, original data unchanged, lock and first-workshop downloads passed.");
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());
