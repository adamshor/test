// Lists every English line of the lessons, one file per recording set. Usage: node lessons.js <out-dir>
// core: tips and praise; <grade>read, <grade>write: the items; <grade>words: words with a Hebrew meaning that can be tapped.
const fs=require('fs'),path=require('path'),vm=require('vm'),dir=path.join(__dirname,'..'),out=process.argv[2];
global.window=global;for(const f of ['speech.js','lessons/g1.js','lessons/g2.js','lessons/g3.js','lessons/g4.js'])vm.runInThisContext(fs.readFileSync(path.join(dir,f),'utf8'));
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),grab=(a,b)=>eval('('+html.slice(html.indexOf(a)+a.length,html.indexOf(b,html.indexOf(a))).trim().replace(/;$/,'')+')');
const T=grab('const T=','// ---------- friends').en,TIPS=grab('const TIPS=','const tip='),TRACE=grab('const TIPSTRACE=','\nfunction');
const set=lines=>{const o={};for(const l of lines)for(const p of SAY.split(l)){const k=SAY.key(p);o[k]=o[k]||['a',/[.!?]["']?$/.test(p)?p:p+'.']}return o};
const files={core:set([...Object.values(TIPS).map(t=>t[0]),TRACE[0],TRACE[2],T.isit,T.match,T.orderq,T.aloudq,T.traceq,T.freeq,T.which,T.stuck,...T.yes,...[3,5,8,10].map(T.row)])};
const heb=new Set();for(const g in LESSONS)Object.keys(LESSONS[g].he).forEach(w=>heb.add(w));
for(const g in LESSONS){
  const used=new Set(Object.keys(LESSONS[g].he));
  for(const s of ['read','write']){
    const items=LESSONS[g].levels.flatMap(l=>l[s]),o=files[g+s]={};
    LESSONS[g].levels.forEach((l,i)=>{const x=set(l[s].flatMap(SAY.all));for(const k in x)o[k]=o[k]||['abcdef'[i],x[k][1]]});              // one sound file per level
    for(const q of items)for(const x of [q.s,q.p,q.q,q.a,q.w].flat(2).join(' ').split(' ')){const w=x.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g,'');if(heb.has(w))used.add(w)}
  }
  files[g+'words']=set([...used].map(w=>w+'.'));
}
let n=0;for(const f in files){for(const k in files[f])if(f!=='core'&&files.core[k])delete files[f][k];fs.writeFileSync(path.join(out,f+'.json'),JSON.stringify(files[f]));n+=Object.keys(files[f]).length;console.log(f,Object.keys(files[f]).length,Object.keys(files[f]).join(' ').length)}
console.log(n,'lines');
