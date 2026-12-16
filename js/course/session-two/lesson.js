export function frame(heading, reading, evidence, notes, sourceLabel) {
  if (![heading, reading, notes].every(value=>typeof value==="string" && value.trim()) || !evidence)
    throw new Error("Incomplete instructional frame: "+heading);
  return {heading, reading, evidence, notes, sourceLabel};
}

export function page(id, title, minutes, prerequisites, kind, exampleId, frames) {
  if (!frames.length || minutes<=0) throw new Error("Incomplete lesson: "+id);
  const stepNotes=frames.map(f=>f.notes);
  return {id,title,minutes,prerequisites,kind,exampleId,frames,stepNotes,
    notes:stepNotes.join("\n\n"),maxStep:frames.length-1,interactive:frames.length>1 ||
    frames.some(f=>f.evidence.code),
    optional:false,type:kind==="chapter"?"introduction":kind,question:kind==="chapter"?frames[0].reading:undefined};
}

export function sectionIntro(id, title, question, notes, prerequisites, minutes = 0.5) {
  const opening = { visual: "chapter", layout: "chapter", heading: title, lead: question, notes, sourceLabel: title };
  return {
    id, title, question, notes, prerequisites, kind: "chapter", type: "introduction",
    frames: [opening], stepNotes: [notes], maxStep: 0, optional: false, interactive: false,
    exampleId: null, minutes,
  };
}
