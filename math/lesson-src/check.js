// node check.js 1  - checks lessons/g1.js against FORMAT.md
const fs=require('fs'),path=require('path'),g=process.argv[2];
const PICS='frog rabbit cat bear star pig panda lion chick rocket koala fox dog mouse rainbow sun hat box bed fish ship cup bus egg net map bug ball tree cake kite bike book door moon cloud boat house apple key leaf duck hen snake spoon clock sock shell drum flag lamp pan van car train bee nest bone rose plane whale goat coat corn shark fork bird brush ring king chair'.split(' ');
const src=fs.readFileSync(path.join(__dirname,`../lessons/g${g}.js`),'utf8'),errs=[],m=src.match(/^\(window\.LESSONS = window\.LESSONS \|\| \{\}\)\[(\d)\] = ([\s\S]*);\s*$/);
if(!m||m[1]!==g){console.log('wrong wrapper');process.exit(1)}
const L=JSON.parse(m[2]),bad=(w,e)=>errs.push(w+': '+e),okText=/^[A-Za-z0-9 .,?!'":;\-]+$/;
if(L.levels.length!==6)bad('grade','needs 6 levels');
const R=['hear','pic','gap','yn','scene','part','quiz','aloud'],W=['trace','miss','tiles','spell','order','fix','dict','gap','story'],seen=new Set(),count={};
L.levels.forEach((v,li)=>{
  if(!v.name||!/[\u05d0-\u05ea]/.test(v.nameHe||''))bad('L'+(li+1),'name or nameHe');
  for(const[k,types]of[['read',R],['write',W]]){
    if((v[k]||[]).length<18)bad(`L${li+1} ${k}`,'fewer than 18 items');
    (v[k]||[]).forEach((q,i)=>{
      const at=`L${li+1} ${k}[${i}] ${q.t} ${q.w||q.a||q.s||''}`,id=k+JSON.stringify([q.t,q.w,q.s,q.q,q.p]);count[q.t]=(count[q.t]||0)+1;
      if(!types.includes(q.t))return bad(at,'type not allowed here');
      if(seen.has(id))bad(at,'duplicate item');seen.add(id);
      const free=['aloud','trace','story'].includes(q.t);
      if(!free&&(!q.h||q.h.length>90||!okText.test(q.h)))bad(at,'hint missing, too long or odd characters');
      if(q.w!==undefined&&!/^[a-z]+('[a-z]+)?$/.test(q.w))bad(at,'w must be one lower-case word');
      for(const s of [].concat(q.s||[],q.p||[],q.q||[],q.c||[],q.t==='yn'?[]:(typeof q.a==='string'?q.a:[])))if(typeof s==='string'&&!okText.test(s.replace('___','')))bad(at,'odd characters in: '+s);
      if(['hear','pic','gap','quiz','miss','fix'].includes(q.t)){
        const a=q.t==='miss'?q.w.substr(q.i,q.n):q.a??q.w;
        if(!Array.isArray(q.o)||q.o.length<2||q.o.length>3)return bad(at,'needs 2 or 3 wrong options');
        if(new Set([a,...q.o]).size!==q.o.length+1)bad(at,'options repeat');
        if(!a)bad(at,'no answer');
      }
      if(q.t==='pic'&&!PICS.includes(q.w))bad(at,'not in the picture list');
      if(q.t==='gap'&&(q.s.match(/___/g)||[]).length!==1)bad(at,'needs ___ once');
      if(q.t==='yn'&&typeof q.a!=='boolean')bad(at,'a must be true or false');
      if(q.t==='scene'){const all=[q.a,...(q.o||[])];if(all.length!==3)bad(at,'needs 2 wrong scenes');const key=([x,r,y])=>r==='by'?[x,y].sort().join()+r:r==='under'?y+'on'+x:x+'on'+y;
        all.forEach(s=>{if(!PICS.includes(s[0])||!PICS.includes(s[2])||!['on','under','by'].includes(s[1])||s[0]===s[2])bad(at,'bad scene '+s)});if(new Set(all.map(key)).size!==3)bad(at,'two scenes mean the same')}
      if(q.t==='part'&&(q.parts.join('')!==q.w||!q.parts.includes(q.a)))bad(at,'parts must join to w and include a');
      if(q.t==='quiz'&&q.p.split(/\s+/).length>[0,35,60,90,120][g])bad(at,'passage too long');
      if(q.t==='trace'&&q.w.length>5)bad(at,'too long to trace');
      if(q.t==='tiles'&&(q.g.join('')!==q.w||!q.x||q.x.length<2||q.x.length>3||q.x.some(x=>q.g.includes(x))))bad(at,'tiles');
      if(q.t==='order'&&(q.s.length<3||q.s.length>8||!/[.?!]$/.test(q.s.at(-1))||(q.alt||[]).some(a=>[...a].sort().join()!==[...q.s].sort().join())))bad(at,'order');
      if(q.t==='dict'&&(q.s.split(' ').length>8||!/^[A-Z][A-Za-z ',]*[.?!]$/.test(q.s)))bad(at,'dictation text');
      if(q.t==='story'&&(+g<3||!q.c||q.c.length<3||q.c.length>4))bad(at,'story');
      if(q.w&&q.w.length>2&&q.t!=='trace'&&!L.he[q.w])bad(at,'no Hebrew meaning');
    });
  }
});
for(const[k,v]of Object.entries(L.he))if(!/^[\u05d0-\u05ea][\u05d0-\u05ea "'\-,()\/;=a-z]*$/.test(v))bad('he '+k,v);
console.log(errs.length?errs.slice(0,60).join('\n')+`\n${errs.length} problems`:'OK',JSON.stringify(count));process.exit(errs.length?1:0);
module.exports={PICS};
