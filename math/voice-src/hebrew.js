// Lists every Hebrew sentence, word and sound the lessons can say. Usage:
//   node hebrew.js > hebrew.json          {say:{key:id}, record:[[id, group, words to record]]}
//   node hebrew.js page > recorder.html   the page that records them with a Gemini key (from recorder-he.html)
//   node hebrew.js more > recorder.html   the same page, only for what ../voice/he.json does not have yet
// key: what the game looks up (the sentence without its full stop). Keys that sound the same share one recording.
const fs=require('fs'),path=require('path'),vm=require('vm'),dir=path.join(__dirname,'..');
global.window=global;for(const f of ['speech.js','lessons/he.js'])vm.runInThisContext(fs.readFileSync(path.join(dir,f),'utf8'));
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),grab=(a,b)=>eval('('+html.slice(html.indexOf(a)+a.length,html.indexOf(b,html.indexOf(a))).trim().replace(/;$/,'')+')');
const T={en:{}},HTXT=grab('const HTXT=','\nconst t='),TIPS=grab('const TIPS=','const tip='),TRACE=grab('const TIPSTRACE=','\nfunction');
const H=LESSONS.he,lines={},heb=s=>/[א-ת]/.test(s||''),marked=s=>/[\u05b0-\u05bc]/.test(s||'');
const add=s=>{if(heb(s))for(const p of SAY.split(s)){const k=SAY.key(p);if(heb(k))lines[k]=lines[k]||(/[.!?]["']?$/.test(p)?p:p+'.')}};
const taps=s=>{if(heb(s))for(const x of s.split(' '))if(heb(x)&&!x.includes('___'))add(x.replace(/[^\u05b0-\u05ea]+/g,'')+'.')};             // a tapped word, as sent() in index.html cuts it
const items=[...Object.values(H.meet),...H.levels.flatMap(l=>Object.values(l).filter(Array.isArray).flat().filter(q=>q&&q.t))];
for(const q of items){
  SAY.all(q).forEach(add);add(q.hh);
  if(['gap','scene','yn','quiz','aloud','order','pair','fam','pen'].includes(q.t)||q.rule)for(const s of [q.s,q.p,q.q,q.t==='fam'?'':q.a,q.t==='pair'&&q.w,q.fam,q.ex,q.rule?'':SAY.done(q),...(q.alt||[])].flat())if(typeof s==='string')taps(s);
}
Object.values(H.hints).forEach(h=>add(h[1]));for(const m of html.matchAll(/\[q\.h,q\.hh\]=\['[^']*','([^']*)'\]/g))add(m[1]);
for(const k of ['newl','newm','which1','firstq','missq','tileq','spellq','quizq','newr','lastq','famq','dictq','penq','isit','match','which','orderq','aloudq','traceq','tracel','stuck','winT','winP','allT','allP','test'])add(HTXT[k]);
Object.values(HTXT.pairq).forEach(add);add(HTXT.again+'?');add(HTXT.yesno[1]+'.');HTXT.yes.forEach(add);for(let n=2;n<=10;n++)add(HTXT.row(n));
Object.values(TIPS).forEach(t=>marked(t[1])&&add(t[1]));add(TRACE[1]);add(TRACE[3]);

// One syllable: letters that sound the same share a recording, written the way a voice reads best (דָּה for דָ and דַ).
const SOUND={'א':'א','ע':'א','ה':'ה','בּ':'בּ','ב':'ו','ו':'ו','ג':'ג','ד':'ד','ז':'ז','ח':'ח','כ':'ח','ט':'ט','ת':'ט','י':'י','כּ':'ק','ק':'ק','ל':'ל','מ':'מ','נ':'נ','ס':'ס','שׂ':'ס','פּ':'פּ','פ':'פ','צ':'צ','ר':'ר','שׁ':'שׁ'};
const TAIL={'ָ':'ָה','ַ':'ַה','ֶ':'ֶה','ֵ':'ֶה','ִ':'ִי','ֹ':'וֹ','ְ':'ֶה'};
function syllable(k){
  const m=k.normalize('NFD').match(/^([א-ת])([\u05b0-\u05c2]*)(וֹ|וּ|י)?$/);if(!m)return;
  const dot=/\u05bc/.test(m[2]),side=(m[2].match(/[\u05c1\u05c2]/)||[''])[0],v=m[2].replace(/[\u05bc\u05c1\u05c2]/g,''),c=SOUND[m[1]+side+(dot&&'בכפ'.includes(m[1])?'\u05bc':'')];
  if(!c)return;if(m[3]&&m[3]!=='י')return v?undefined:c+m[3];
  return v.length===1&&(m[3]?v==='ִ':true)&&TAIL[v]?c+(v==='ַ'?'ָה':TAIL[v]):undefined;
}
// What a voice would misread, written so that it can only be said one way. The key does not change.
const nfd=x=>x.normalize('NFD'),RESPELL=new Map(Object.entries({'בֵּית':'בֶּט.','בֵית':'וֶט.','חֵית':'חֵטְא.','טֵית':'טֶט.','כָף':'חָף.','כָף סוֹפִית':'חָף סוֹפִית.','דָּלֶת':'דָּאלֶת.','שִׂין':'סִין.',
  'שָׂם':'סָם.','שָּׂם':'סָם.','שָׂמָה':'סָמָה.','שָּׂמָה':'סָמָה.','לָךְ':'לָח.'}).map(([k,v])=>[nfd(k),v]));
const LETTER=new Set(Object.values(H.meet).filter(q=>heb(q.l)&&q.word).map(q=>nfd(SAY.key(SAY.split(q.say)[0]))).filter(k=>![nfd('כַּף'),nfd('קוֹף')].includes(k)));   // names of letters, but not those that are also lesson words
const say={},rec=new Map(),short=[];                                                     // short: a sheva, to be cut shorter than the recording it shares
for(const k in lines){const y=syllable(k),group=y?'sound':LETTER.has(nfd(k))?'letter':k.includes(' ')?'line':'word',
  text=y?(y==='יִי'?'יִיה':y)+'.':RESPELL.get(nfd(k))||(group==='word'?lines[k].normalize('NFD').replace(/^([^בגדכפתו\u05b0-\u05c2])([\u05b0-\u05bb\u05c1\u05c2]*)\u05bc/,'$1$2'):lines[k]);if(y&&/\u05b0/.test(k))short.push(k);if(!rec.has(text))rec.set(text,[rec.size,group,text]);say[k]=rec.get(text)[0]}
// Spare takes, for a person to choose from: f written with a bar over it, and words that differ from a common one only in their marks.
for(const [g,x] of [['sound','פָֿה.'],['sound','פִֿי.'],['sound','פֶֿה.'],['sound','פֿוּ.'],['sound','ווֹה.'],['letter','פֵֿא.'],['letter','פֵֿא סוֹפִית.']])rec.set(x,[rec.size,g,x]);
const TWICE=['יָשַׁן','יָשֵׁן','אוֹפָה','אוֹפֶה','שָׁם','שָׁר','שָׁרָה','שָׁטָה','גָּרָה','עוֹשָׂה','רוֹצָה','נוֹהֵג','שֶׁלְּךָ','הָיֹה','הָיָה','בֵית','כָף','פֵא','פֵא סוֹפִית','הַפִּיל יָשַׁן עַל הַמִּטָּה'];
const record=[...rec.values()],ids=new Map(Object.entries(say).map(([k,i])=>[nfd(k),i]));
const mode=process.argv[2],had=mode==='more'?JSON.parse(fs.readFileSync(path.join(dir,'voice/he.json'),'utf8')):{},old=new Set(Object.keys(say).filter(k=>had[k]).map(k=>say[k]));   // old: already recorded
if(!mode)console.log(JSON.stringify({say,record,short}));
else{
  const size={sound:48,letter:45,word:60,line:24},jobs=[];
  for(const g of ['sound','letter','word','line']){const l=record.filter(r=>r[1]===g&&!old.has(r[0])&&(mode==='page'||ids.has(nfd(r[2]).replace(/\.$/,''))||Object.values(say).includes(r[0]))),n=Math.ceil(l.length/size[g]);for(let i=0;i<n;i++)jobs.push([g,l.slice(Math.floor(i*l.length/n),Math.floor((i+1)*l.length/n)).map(r=>[r[0],r[2]])])}
  if(mode==='page')jobs.push(['twice',TWICE.map(k=>{const i=ids.get(nfd(k));if(i===undefined)throw Error('not in the list: '+k);return [i,record[i][2]]})]);
  console.log(fs.readFileSync(path.join(__dirname,'recorder-he.html'),'utf8').replace('/*JOBS*/[]',()=>JSON.stringify(jobs)).replace(/hebrew-voice(-so-far)?\.zip/g,x=>mode==='more'?x.replace('voice','voice-2'):x));
}
