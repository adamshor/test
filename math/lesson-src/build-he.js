// node build-he.js  - turns he-data.js into ../lessons/he.js, and stops if a word uses a letter or mark that has not been taught yet
// or if a wrong option sounds the same as the right one.
const fs=require('fs'),path=require('path'),{KEY,MARK,FINAL,LEVELS}=require('./he-data.js');
const nf=s=>s.normalize('NFC'),errs=[],bad=(...a)=>errs.push(a.join(' '));
const deep=x=>typeof x==='string'?nf(x):Array.isArray(x)?x.map(deep):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[nf(k),deep(v)])):x;
const K=deep(KEY),M=deep(MARK),L=deep([...LEVELS,...require('./he-data-2.js').map(l=>({meet:[],...l}))]),NEW=LEVELS.length,B=nf('בּ'),C=nf('כּ'),P=nf('פּ'),SH=nf('שׁ'),SI=nf('שׂ');
const V={'\u05b0':'_','\u05b1':'e','\u05b5':'e','\u05b6':'e','\u05b2':'a','\u05b7':'a','\u05b8':'a','\u05b3':'o','\u05b9':'o','\u05b4':'i','\u05bb':'u'};
const split=w=>nf(w).match(/[א-ת][\u05b0-\u05c7]*/g)||[], vowel=c=>V[[...c].find(x=>V[x])]||'';
const letter=c=>{const b=c[0],d=c.includes('\u05bc');return b==='ב'?(d?B:b):b==='כ'?(d?C:b):b==='פ'?(d?P:b):b==='ש'?(c.includes('\u05c2')?SI:SH):b};
const isO=(c,prev)=>c[0]==='ו'&&c.includes('\u05b9')&&prev&&!vowel(prev), isU=(c,prev)=>c==='ו\u05bc'&&prev&&!vowel(prev);
const tokens=w=>w.split(/[^א-ת\u05b0-\u05c7]+/).filter(Boolean).flatMap(x=>{const c=split(x);return c.flatMap((y,i)=>isO(y,c[i-1])?['o']:isU(y,c[i-1])?['u']:[letter(y),...(vowel(y)&&!(y[0]==='ך'&&vowel(y)==='_')?[vowel(y)]:[])])});
const SAME={'א':"'",'ע':"'",'ט':'T','ת':'T',[C]:'K','ק':'K','כ':'X','ח':'X','ך':'X','ב':'V','ו':'V','ס':'S',[SI]:'S','ף':'פ','ם':'מ','ן':'נ','ץ':'צ'};
const phon=w=>{const c=split(w);return c.map((y,i)=>{if(isO(y,c[i-1]))return 'o';if(isU(y,c[i-1]))return 'u';const v=vowel(y),l=letter(y);if(!v&&(l==='א'||(l==='ה'&&i===c.length-1)||(l==='י'&&i&&/[ie]/.test(vowel(c[i-1])))))return '';return (SAME[l]||l)+(v==='_'?'':v)}).join('')};
const plain=w=>w.replace(/[\u05b0-\u05c7]/g,'');
// tiles: a letter with its mark, joined to the vowel letter after it
const chunks=w=>{const c=split(w),o=[];c.forEach((y,i)=>{if(i&&(isO(y,c[i-1])||isU(y,c[i-1])||(y==='י'&&/[ie]/.test(vowel(c[i-1])))))o[o.length-1]+=y;else o.push(y)});return o};
const LOOK=[['ד','ר','ך'],['ה','ח','ת'],['ב','כ',B,C],['ו','ז','ן'],['ם','ס'],['ע','צ','ץ'],['ג','נ'],[SH,SI],['ט','מ']];
let seed=7;const rnd=n=>(seed=(seed*1103515245+12345)%2147483648)%n, mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const order=L.flatMap(l=>l.meet), isLetter=t=>t in K, syl=(t,v)=>{const g=t[0],dot=t.slice(1);return nf(g+dot+v)};
const sound=t=>phon(syl(t,'\u05b7'));
const others=(t,known,n=2,ok=()=>true)=>{                                                                    // look-alikes first; never the same sound, and never h next to a silent letter
  const quiet=x=>["'a",'הa'].includes(sound(x)),good=known.filter(x=>x!==t&&ok(x)&&sound(x)!==sound(t)&&!(quiet(x)&&quiet(t)));
  const near=good.filter(x=>LOOK.some(g=>g.includes(x)&&g.includes(t))),o=[];for(const x of [...mix(near).slice(0,1),...mix(good)])if(!o.includes(x)&&!o.some(y=>sound(y)===sound(x)))o.push(x);return o.slice(0,n)};
const A='\u05b8',HOW={a:[A],i:['\u05b4'],o:['וֹ'],e:['\u05b6'],u:['וּ'],_:['\u05b0']};
// spelling and tracing leave out the marks, so only words whose usual spelling without marks is the same
const std=w=>!/\u05bb/.test(w)&&!split(w).some((y,i,a)=>(y.includes('\u05b9')&&y[0]!=='ו')||(y.includes('\u05b4')&&a[i+1]!=='י')||(y[0]==='ו'&&i>0&&i<a.length-1&&!isO(y,a[i-1])&&!isU(y,a[i-1])));
const TWIN=['אַף','עָף','לָךְ','שָׂם','קַר','כַּמָּה','אַתָּה','רָאָה','כֵּן','בָּא'].map(nf), HOME=['בַּיִת','אִמָּא'].map(nf);             // TWIN: another word sounds the same, so not spelled by ear alone
// the same for steps 11 on, where a y sound inside a word is also written in more than one way
const FINE=['לֹא','מַיִם','הַמַּיִם','בַּמַּיִם','לִפְנֵי','לַיָּם','בַּיָּם','לַיַּעַר','לְיַד','טִיּוּל'].map(nf), std2=w=>FINE.includes(w)||std(w)&&!/\u05b3/.test(w)&&!split(w).some((y,i,a)=>i&&i<a.length-1&&y[0]==='י'&&y.length>1);
TWIN.push(...['אוֹר','עוֹר','קוֹל','מָחָר','כֹּחַ','קוֹרֵא'].map(nf));
const NEAR=[['אֳנִיָּה','סִירָה'],['תַּרְנְגֹלֶת','אֶפְרוֹחַ','צִפּוֹר','בַּרְוָז'],['לִוְיָתָן','דָּג','כָּרִישׁ'],['אוֹטוֹבּוּס','מְכוֹנִית'],['עָלֶה','עֵץ'],['פַּנְדָּה','קוֹאָלָה','דֹּב'],['מַחֲבַת','סִיר'],['חִפּוּשִׁית','דְּבוֹרָה']].map(deep);   // never offered together under a picture
const out={levels:[],meet:{}},words=[];
L.forEach((l,li)=>{
  const before=L.slice(0,li).flatMap(x=>x.meet),known=[...before,...l.meet],abc=[],read=[],write=[];
  const need=(...s)=>[...new Set(s.flat(3).flatMap(x=>isLetter(x)?[x]:tokens(x)))];
  const put=(to,q,s,at)=>{const n=need(...s);const miss=n.filter(x=>!known.includes(x));if(miss.length)bad(`step ${li+1}: ${q.t} ${q.w||q.s||q.a} uses ${miss.join(' ')} too early`);q.need=n.filter(x=>!before.includes(x)).join(' ');if(!q.need)delete q.need;to.push(q)};
  const same=(a,o,at)=>{if(new Set([a,...o].map(phon)).size!==o.length+1)bad(`step ${li+1}: options sound the same: ${a} / ${o.join(' / ')} ${at}`)};
  // ---- letters
  l.meet.forEach(t=>{
    const m=t in M?{t:'meet',l:M[t][0],note:M[t][1],nh:M[t][2],say:M[t][3]+' '+M[t][2]}:{t:'meet',l:t,say:K[t][0]+'. '+(K[t][1]?K[t][1]+'. ':'')+K[t][2]+'.'+(FINAL[t]?' '+nf('כָּכָה הִיא נִרְאֵית בְּסוֹף מִלָּה.'):''),word:K[t][2],...(K[t][3]?{pic:K[t][3]}:{}),...(FINAL[t]?{note:`At the end of a word, ${FINAL[t]} looks like this.`,nh:nf('כָּכָה הִיא נִרְאֵית בְּסוֹף מִלָּה.')}:{})};
    out.meet[t]=m;
  });
  const more=li>=NEW,ids=(l.rules||[]).map(([id,big,ex,say,note,nh])=>{out.meet['+'+id]={t:'meet',rule:1,l:big,ex,note,nh,say:say+' '+nh};return '+'+id});
  const letters=known.filter(isLetter),open=letters.filter(t=>!FINAL[t]),fresh=l.meet.filter(isLetter);
  for(const t of fresh){
    const upto=order.slice(0,Math.max(order.indexOf(t)+1,4)).filter(isLetter);
    if(!FINAL[t]){for(let n=0;n<2;n++){const o=others(t,(n?letters:upto).filter(x=>!FINAL[x]));if(o.length<2)continue;const v=n&&l.meet.length?'\u05b7':A;put(abc,{t:'hear',w:syl(t,v),o:o.map(x=>syl(x,v))},[syl(t,v),o.map(x=>syl(x,v))])}}
    const o=others(t,upto,2,x=>K[x][0].slice(0,1)!==K[t][0].slice(0,1)||x===FINAL[t]);if(o.length===2)put(abc,{t:'name',a:t,say:K[t][0]+'.',o},[t,o]);
  }
  const vow=known.filter(t=>t in M&&t!=='_');
  if(vow.length>1)for(const t of mix(open.filter(x=>!["ו","א"].includes(x))).slice(0,more?6:16)){const v=l.meet.find(x=>vow.includes(x))||vow[rnd(vow.length)],o=mix(vow.filter(x=>x!==v)).slice(0,2);if(o.length<2)o.push(...others(t,open,2-o.length));
    const w=syl(t,HOW[v][0]),os=o.map(x=>x in M?syl(t,HOW[x][0]):syl(x,HOW[v][0]));same(w,os,'vowels');put(abc,{t:'hear',w,o:os},[w,os])}
  if(!l.meet.length)for(const g of LOOK)for(const t of g){if(t in K&&g.length>2&&K[t][1]){const o=others(t,letters.filter(x=>!FINAL[x]));put(abc,{t:'name',a:t,say:K[t][0]+'.',o},[t,o])}}
  for(const [w,pic] of l.words){const t=letter(split(w)[0]);if(pic){const o=others(t,open.length>8?open:order.slice(0,Math.max(4,order.indexOf(t)+1)).filter(x=>isLetter(x)&&!FINAL[x]&&known.includes(x)),2,x=>!(x==='ו'&&/^[אע]ו/.test(plain(w))));if(o.length===2)put(abc,{t:'first',w,pic,a:t,o},[t,o])}}
  if(more)for(const [w,pic] of words.concat(l.words)){                                                        // the letter at the end, with its final form
    const c=split(w).at(-1),t=letter(c);if(!pic||vowel(c)||/[אהעוי]/.test(c[0]))continue;const o=others(t,letters.filter(x=>FINAL[x]||!Object.values(FINAL).includes(x[0])),2,x=>!'אהעוי'.includes(x[0])&&x!==B&&x!==C&&x!==P);if(o.length===2)abc.push({t:'last',w,pic,a:t,o})}
  for(const [w,...o] of l.hear||[]){same(w,o,'hear');for(const x of [abc,read])x.push({t:'hear',w,o})}
  // ---- words
  words.push(...l.words);
  const lead=(a,b)=>{const x=split(a),y=split(b);let n=0;if(plain(x[0])===plain(y[0]))n+=2;if(plain(x.at(-1))===plain(y.at(-1)))n+=1.500;return n-Math.abs(x.length-y.length)*.7};
  for(const [w,pic] of l.words){
    const pool=words.map(x=>x[0]).filter(x=>x!==w&&phon(x)!==phon(w)&&!(pic&&x===nf('אָדֹם'))&&!(more&&pic&&(!words.find(y=>y[0]===x)[1]||NEAR.some(g=>g.includes(x)&&g.includes(w))))),o=[];
    for(const x of pool.map(x=>[lead(w,x)+rnd(10)/12,x]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]))if(o.length<2&&!o.some(y=>phon(y)===phon(x)))o.push(x);
    same(w,o,'');if(pic)put(read,{t:'pic',w,pic,o},[w,o]);else put(read,{t:'hear',w,o},[w,o]);
    const c=chunks(w),at=w.length>3?rnd(c.length):0,x=c[at],t=letter(split(x)[0]),last=at===c.length-1&&!vowel(x)&&!/[וי]/.test(x.slice(1));
    const swap=y=>{let v=split(x)[0].slice(1).replace(/[\u05bc\u05c1\u05c2]/g,'');if(!'אהחע'.includes(y[0]))v=v.replace('\u05b2','\u05b7').replace('\u05b1','\u05b6').replace('\u05b3','\u05b8');else if(v==='\u05b0')v='\u05b2';return nf(y[0]+y.slice(1)+v)+x.slice(split(x)[0].length)};
    const fits=y=>last||x[0]==='ך'?!!FINAL[y]||!['כ','פ','מ','נ','צ',B,C,P].includes(y):!FINAL[y];
    const so=others(t,letters,2,fits).map(swap);if(so.length===2&&!(split(x)[0][0]==='ה'&&at===c.length-1&&at>0)&&letter(split(x)[0])!=='א'){const i=c.slice(0,at).join('').length;same(w,so.map(y=>w.slice(0,i)+y+w.slice(i+x.length)),'missing');put(write,{t:'miss',w,...(pic?{pic}:{}),i,n:x.length,o:so},[w,so])}
    if(c.length>1&&!(more&&c.length>5)&&!c.some((x,i)=>c.some((y,j)=>i<j&&x!==y&&phon(x)===phon(y)))){const ex=[];for(const y of [...others(t,letters,3,fits).map(swap),...mix(words.flatMap(z=>chunks(z[0])))])if(ex.length<2&&![...c,...ex].some(z=>phon(z)===phon(y)||z===y))ex.push(y);put(write,{t:'tiles',w,...(pic?{pic}:{}),g:c,x:ex},[w,ex])}
    if((more?std2:std)(w)&&plain(w).length<=6&&(pic||!TWIN.includes(w)))put(write,{t:'spell',w,...(pic?{pic}:{})},[w]);
  }
  for(const t of fresh)write.push({t:'trace',w:t[0],say:K[t][0]+'.',need:t});
  if(!fresh.length)for(const [w] of l.words.filter(x=>plain(x[0]).length<=(more?5:4)&&(std(x[0])||HOME.includes(x[0]))))write.push({t:'trace',w:plain(w),say:w+'.',need:need(w).filter(x=>!before.includes(x)).join(' ')||undefined});
  // ---- sentences
  for(const [s,a] of l.yn||[])put(read,{t:'yn',s,a:!!a},[s]);
  for(const [s,a,...o] of l.gap||[]){same(a,o,'gap');put(read,{t:'gap',s,a,o},[s,a,o])}
  const sc=x=>{const [a,r,b]=x.split(' ');if(!['on','under','by'].includes(r))bad('scene',x);return [a,r,b]};
  for(const [s,a,...o] of l.scene||[])put(read,{t:'scene',s,a:sc(a),o:o.map(sc)},[s]);
  for(const [p,q,a,...o] of l.quiz||[])put(read,{t:'quiz',p,q,a,o},[p,q,a,o]);
  for(const [s,v] of l.order||[]){const g=s.split(' ');put(write,{t:'order',s:g,...(v?{alt:Array.isArray(v)?v.map(x=>x.split(' ')):[[g[1],g[0],...g.slice(2)]]}:{})},[s])}
  for(const [k,w,a,...o] of l.pair||[]){same(a,o,'pair');if([a,...o].includes(w))bad(`step ${li+1}: ${w} is its own answer`);put(read,{t:'pair',k,w,a,o},[])}
  for(const x of l.syl||[]){const g=x.split('|'),w=g.join(''),ex=mix(l.syl.filter(y=>y!==x).flatMap(y=>y.split('|'))).filter((y,i,a)=>a.indexOf(y)===i&&!g.some(z=>phon(z)===phon(y))).slice(0,2);put(write,{t:'tiles',w,syl:1,g,x:ex},[])}
  for(const [w,a,fam,...o] of l.fam||[]){const c=split(w),n=c.findIndex(y=>y[0]===a),i=c.slice(0,n).join('').length;if(n<0||!plain(fam).includes(a))bad(`step ${li+1}: ${w} / ${fam} have no ${a}`);else put(write,{t:'fam',w,fam,a,i,n:c[n].length,o},[])}
  for(const s of l.dict||[]){for(const w of s.split(' '))if(!std2(w))bad(`step ${li+1}: ${w} in a dictation has more than one spelling without marks`);put(write,{t:'dict',s},[])}
  for(const [q,...pics] of l.pen||[])put(write,{t:'pen',q,pics},[]);
  for(const s of l.aloud||[])put(read,{t:'aloud',s},[s]);
  out.levels.push({name:l.name,meet:[...l.meet,...ids],abc,read,write});
  console.log(li+1,l.name,'letters',abc.length,'read',read.length,'write',write.length);
});
out.keys=Object.fromEntries(Object.entries(K).filter(x=>x[1][3]).map(([t,x])=>[t,x[3]]));
out.hints={hear:['Look at each letter and its mark. Go from right to left.','מִסְתַּכְּלִים עַל כָּל אוֹת וְעַל הַנִּקּוּד שֶׁלָּהּ, מִיָּמִין לִשְׂמֹאל.'],name:['Do you know a word that starts with this letter?','אֵיזוֹ מִלָּה מַתְחִילָה בָּאוֹת הַזֹּאת?'],
 first:['Say the word slowly. What sound comes first?','אוֹמְרִים אֶת הַמִּלָּה לְאַט. מָה הַצְּלִיל הָרִאשׁוֹן?'],pic:['Say what you see. Then read each word from right to left.','אוֹמְרִים מָה רוֹאִים בַּתְּמוּנָה, וְקוֹרְאִים כָּל מִלָּה מִיָּמִין לִשְׂמֹאל.'],
 gap:['Try each word in the sentence. Which one makes sense?','מְנַסִּים כָּל מִלָּה בַּמִּשְׁפָּט. אֵיזוֹ מַתְאִימָה?'],yn:['Read one word at a time, from right to left.','קוֹרְאִים מִלָּה אַחֲרֵי מִלָּה, מִיָּמִין לִשְׂמֹאל.'],scene:['Who is it? Where is it? Read slowly and check the pictures.','מִי זֶה? וְאֵיפֹה? קוֹרְאִים לְאַט וּבוֹדְקִים אֶת הַתְּמוּנוֹת.'],
 quiz:['Read the question again, then the story.','קוֹרְאִים שׁוּב אֶת הַשְּׁאֵלָה וְאֶת הַסִּפּוּר.'],miss:['Say the whole word slowly. Which sound is missing?','אוֹמְרִים אֶת כָּל הַמִּלָּה לְאַט. אֵיזֶה צְלִיל חָסֵר?'],tiles:['Say the word slowly. Start on the right with the first sound.','אוֹמְרִים אֶת הַמִּלָּה לְאַט, וּמַתְחִילִים מִיָּמִין בַּצְּלִיל הָרִאשׁוֹן.'],
 last:['Say the word slowly. What sound comes last?','אוֹמְרִים אֶת הַמִּלָּה לְאַט. מָה הַצְּלִיל הָאַחֲרוֹן?'],fam:['Look at the word above. It is from the same family, so it uses the same letter.','מִסְתַּכְּלִים עַל הַמִּלָּה לְמַעְלָה. הִיא מֵאוֹתָהּ מִשְׁפָּחָה, וְיֵשׁ בָּהּ אוֹתָהּ אוֹת.'],dict:['Say the sentence slowly and write one word at a time. You do not need the marks.','אוֹמְרִים אֶת הַמִּשְׁפָּט לְאַט, וְכוֹתְבִים מִלָּה אַחֲרֵי מִלָּה.'],
 pair:['Look at the end of each word. What changed?','מִסְתַּכְּלִים עַל סוֹף הַמִּלָּה. מָה הִשְׁתַּנָּה?'],pairkin:['Which word has the same letters and a meaning that is close?','בְּאֵיזוֹ מִלָּה יֵשׁ אוֹתָן אוֹתִיּוֹת?'],pairopp:['Read each word and think what it means.','קוֹרְאִים כָּל מִלָּה וְחוֹשְׁבִים מָה הִיא אוֹמֶרֶת.'],pairjoin:['Look at the start of each word: in, to or from?','מִסְתַּכְּלִים עַל הַהַתְחָלָה: אֵיפֹה, לְאָן אוֹ מֵאֵיפֹה?'],
 spell:['Say the word slowly, one sound at a time. You do not need the marks.','אוֹמְרִים אֶת הַמִּלָּה לְאַט, צְלִיל אַחֲרֵי צְלִיל.'],order:['Which word can come first? Put it on the right, then read the whole sentence.','אֵיזוֹ מִלָּה יְכוֹלָה לִהְיוֹת רִאשׁוֹנָה? שָׂמִים אוֹתָהּ מִיָּמִין, וְקוֹרְאִים אֶת כָּל הַמִּשְׁפָּט.']};
if(errs.length){console.log(errs.join('\n'),'\n'+errs.length+' problems');process.exit(1)}
fs.writeFileSync(path.join(__dirname,'../lessons/he.js'),`// Made by lesson-src/build-he.js from lesson-src/he-data.js.\n(window.LESSONS = window.LESSONS || {}).he = {"hints":${JSON.stringify(deep(out.hints))},"keys":${JSON.stringify(out.keys)},"meet":${JSON.stringify(out.meet)},"levels":[\n${out.levels.map(x=>JSON.stringify(x)).join(',\n')}\n]};\n`);
console.log('OK');
