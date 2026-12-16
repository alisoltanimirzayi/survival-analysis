// The text students copy is extracted from the three runnable files.
import {readFileSync, writeFileSync} from "node:fs";
const blocks={};
for(const [lang,ext] of Object.entries({Stata:"do",Python:"py",R:"R"})){
  const source=readFileSync(new URL("../workshops/rossi."+ext,import.meta.url),"utf8").replaceAll("\r\n","\n");
  for(const [,indent,id,lines] of source.matchAll(/^( *)(?:#|\*) \[(\d\dB?)\] [^\n]+\n([\s\S]*?)^\1(?:#|\*) \[end\]$/gm)){
    const block=blocks[id]??={};
    if(block[lang])throw Error("Duplicate workshop block "+lang+" "+id);
    block[lang]=lines.trimEnd().split("\n").map(line=>line.slice(indent.length));
  }
}
for(const id of ["02","03","04","05","06","06B","07","07B","08","09"]){
  if(Object.keys(blocks[id]||{}).length!==3)throw Error("Incomplete workshop block "+id);
}
const dest=new URL("../js/course/session-two/rossi-commands.js",import.meta.url);
writeFileSync(dest,"// Generated from workshops/rossi.* by npm run build.\nexport default "+JSON.stringify(blocks,null,2)+";\n");
