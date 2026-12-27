// Lists every English sentence the game can say, as {key: [pack, words to record]}. Usage: node sentences.js > sentences.json
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const T=eval('('+html.slice(html.indexOf('const T={')+8,html.indexOf('// ---------- friends')).trim().replace(/;$/,'')+')').en;
const parts=s=>(s.match(/[^.!?]+[.!?]*/g)||[]).map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean);
const words=s=>s.replace(/\+/g,` ${T.plus} `).replace(/−/g,` ${T.minus} `).replace(/=/g,` ${T.eq} `);
const out={},add=(pack,text,spoken)=>parts(words(text)).forEach(p=>{const k=p.replace(/\.$/,'');out[k]=out[k]||[pack,spoken||(/[.!?]$/.test(p)?p:p+'.')]});
T.yes.forEach(y=>add('story',y));add('story',T.retry);add('story',T.vsay);
for(let c=2;c<=20;c++)for(let a=1;a<c;a++){
  const b=c-a;
  if(a>1&&b>1){T.sa.forEach(f=>add('story',f(a,b)));T.ss.forEach(f=>add('story',f(c,b)))}
  add('ask',`${a} ${T.plus} ${b}?`,`What is ${a} plus ${b}?`);add('ask',`${c} ${T.minus} ${b}?`,`What is ${c} minus ${b}?`);
  add('tell',`${a}+${b}=${c}`);add('tell',`${c}−${b}=${a}`);
  if(c===10||a===10)add('ask',`${a} ${T.plus} ${T.what} ${T.eq} ${c}?`);
  if(c===10)add('tell',T.hMiss(a));else if(a===10)add('tell',T.hUp(a,c));
  add('tell',T.hAdd(a,b));add('tell',T.hSub(c,b));
  if(a<10&&c>10)add('tell',T.hTen(a,10-a,c-10));
  if(c>10&&a<10)add('tell',T.hBack(c,c-10,b-(c-10)));
}
console.log(JSON.stringify(out));
