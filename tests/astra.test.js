import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { course } from "../js/engine/course-manifest.js";
import { fresh } from "../js/engine/navigation.js";
import { validate } from "../js/engine/persistence.js";
import { staggered, sample, earlier, partialLikelihood } from "../js/course/session-two/employment.js";
import { predict, withMedian, exposure, maximum } from "../js/course/session-two/parametric-model.js";

test("session two timing, steps and order of prerequisite slides", () => {
  const session = course.slides.filter(d => d.session === 2);
  const lessons = session.filter(d => d.section >= 5 && d.section <= 7);
  const time = rows => rows.reduce((total,d) => total + d.minutes, 0);
  assert.deepEqual(course.sections.slice(4).map(s => time(s.items)), [42,39,24,56]);
  assert.equal(course.byId["break-2"].minutes, 15);
  assert.equal(time(session), 180);
  assert.equal(lessons.length, 47);
  const five=course.sections[4];
  assert.equal(five.title,course.byId.ch5.title);
  assert.equal(five.first,"ch5-workshop-resource");
  assert.deepEqual(five.items.slice(0,4).map(d=>d.id),
    ["ch5-workshop-resource","ch5-recommended-resources","ch5","cox-opening"]);
  for (const copy of five.items.slice(0,2)) {
    const original=course.byId[copy.id.slice(4)];
    assert.equal(original.session,1);
    assert.equal(copy.title,original.title);
    assert.deepEqual(copy.books || copy.image,original.books || original.image);
  }
  assert.equal(lessons.flatMap(d => d.frames).length, 102);
  for (const d of session) {
    for (const id of d.prerequisites) assert.ok(course.byId[id]?.index < d.index, d.id+" needs "+id);
    assert.equal(d.frames.length, d.maxStep+1);
    for(const f of d.frames) assert.ok(f.heading && f.notes, d.id);
  }
});
test("prior workshop progress survives the new preparation step exactly once", () => {
  const saved = fresh(), id = "rossi-verify";
  delete saved.workshopRevision;
  saved.location = {id,step:0};
  saved.progress.steps[id] = [0,1];
  const migrated = validate(saved);
  for (const s of [migrated,validate(migrated)]) {
    assert.deepEqual(s.location, {id,step:1});
    assert.deepEqual(s.progress.steps[id], [1,2]);
  }
});
test("distinct employment cohorts and the first event moved one month earlier", () => {
  assert.equal(staggered.reduce((n,[,start,end]) => n+end-start, 0), 9);
  const months = rows => rows.reduce((n,[,end]) => n+end,0);
  assert.equal(months(sample),12);
  assert.equal(months(earlier),11);
  assert.equal(exposure,12);
  assert.equal(maximum,2/12);
  assert.equal(partialLikelihood(1),1/6);
  assert.ok(partialLikelihood(Math.SQRT2)>partialLikelihood(1));
});
test("shared-shape Weibull medians and month-eight extrapolation", () => {
  for (const k of [1,2]) for (const hr of [1,2]) {
    const ref = withMedian(k,8);
    const m = 8*hr**(-1/k);
    assert.ok(Math.abs(ref.S(m)**hr-.5)<1e-10);
    assert.ok(Math.abs(withMedian(k,m).h(6)/ref.h(6)-hr)<1e-10);
  }
  assert.equal((100*predict(8).gap).toFixed(2),"13.75");
});
test("Rossi follow-up and first arrests", () => {
  const rows = readFileSync(new URL("../data/rossi.csv",import.meta.url),"utf8").trim()
    .split(/\r?\n/).slice(1).map(line => line.split(",").map(Number));
  assert.equal(rows.length,432);
  assert.equal(rows.filter(([,a]) => a===1).length,114);
  assert.ok(rows.every(([week,a]) => week>0 && week<=52 && (a===1 || week===52)));
});

test("PH/AFT introduction comes before the two-group curves and lasts nine minutes", () => {
  const part=course.sections[5].items;
  const intro=part.slice(part.findIndex(d=>d.id==="model-axes"),part.findIndex(d=>d.id==="param-groups"));
  assert.equal(intro.reduce((n,d)=>n+d.minutes,0),9);
  assert.equal(intro.flatMap(d=>d.frames).length,19);
  assert.equal(part.reduce((n,d)=>n+d.minutes,0),39);
  assert.deepEqual(course.byId["aft-median"].frames.slice(0,5).map(f=>10*f.ratio),[10,8,5,15,20]);
});
test("four and six months have the same median ratio under either shape, but not the same upper quartile ratio", () => {
  const ref=withMedian(2,4),same=withMedian(2,6),different=withMedian(1,6);
  for(const s of [.25,.5,.75]) assert.ok(Math.abs(same.quantile(s)/ref.quantile(s)-1.5)<1e-10);
  assert.equal((different.median/ref.median).toFixed(2),"1.50");
  assert.equal((different.quantile(.25)/ref.quantile(.25)).toFixed(2),"2.12");
  assert.equal(Math.log(6/4).toFixed(4),"0.4055");
  assert.equal((Math.exp(.4055)*4).toFixed(2),"6.00");
});

import {jobFollowUp,ageEvents,bins} from "../js/course/session-two/diagnostics-model.js";
import {transition} from "../js/engine/navigation.js";

test("Schoenfeld points use the risk set at each event, including those still followed before censoring",()=>{
  assert.equal(jobFollowUp.filter(r=>!r[3]).length,6);
  assert.deepEqual(ageEvents.map(d=>[d.month,d.age,d.mean,d.difference]),[
    [1,40,33,7],[2,35,31,4],[3,30,32,-2],[4,34,33,1],[5,28,31,-3],[6,25,30,-5]
  ]);
  for(const {month,mean} of ageEvents){
    const risk=jobFollowUp.filter(([exit])=>exit>=month);
    assert.equal(risk.length,14-2*month);
    assert.equal(risk.reduce((sum,[,age,score])=>sum+score*(age-mean),0),0);
  }
  const [flat,fall]=JSON.parse(readFileSync(new URL("../data/diagnostic-examples.json",import.meta.url)));
  assert.ok(bins(flat,3).every(([,avg])=>Math.abs(avg)<.15));
  const means=bins(fall,3).map(([,v])=>v);
  assert.ok(means.every((v,i)=>!i||v<means[i-1]));
});
test("prior trend progress moves to step four and plotting never creates another step",()=>{
  const saved=fresh(),id="schoenfeld";
  saved.diagnosticRevision=3;
  saved.location={id,step:2};
  saved.progress.steps[id]=[0,1,2];
  const migrated=validate(saved);
  assert.deepEqual(migrated.location,{id,step:3});
  assert.deepEqual(migrated.progress.steps[id],[0,1,3]);
  const plot=transition(migrated,{type:"PREVIOUS_STEP"});
  const last=transition(plot,{type:"PLOT_EVENT",count:6,row:6});
  assert.deepEqual(last.location,{id,step:2});
  assert.equal(validate(last).interactions.schoenfeld.plotCount,6);
  const next=transition(last,{type:"NEXT_STEP"});
  assert.equal(next.location.step,3);
  assert.equal(transition(next,{type:"PREVIOUS_STEP"}).interactions.schoenfeld.plotRow,6);
  const lesson=course.byId[id];
  assert.equal(lesson.frames.length,4);
  assert.equal(lesson.frames.reduce((t,f)=>t+f.minutes,0),lesson.minutes);
});
