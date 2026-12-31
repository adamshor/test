// Counts for the creator's page (admin.html): who logs in, when, and how many rounds they finish. No real names, answers or progress.
// A log-in is opening the game, switching to a player, or coming back after 30 minutes. Counts wait on the device until they can be sent.
{
const cfg=window.SYNC_CONFIG||{}, KEY='learning-meadow-usage', GAP=30*60000;
const read=()=>{try{const x=JSON.parse(localStorage.getItem(KEY)||'null');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return {}}}, write=x=>{try{localStorage.setItem(KEY,JSON.stringify(x))}catch{}};
const day=()=>{const d=new Date();return `d${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`};
let busy=false;
function edit(user,f){const all=read(),u=all[user]=all[user]||{at:0,n:{}};f(u);write(all)}
const add=(user,...paths)=>edit(user,u=>{u.at=Date.now();for(const x of paths)u.n[x]=(u.n[x]||0)+1});      // n: counts not sent yet, such as {v:1,'d.d20270104.v':1}
async function send(p){
  if(busy||!p?.code)return;const n=read()[p.user]?.n;if(!n||!Object.keys(n).length)return;
  busy=true;
  try{
    const k=await SYNC.keys(p.user,p.code), doc=`projects/${cfg.projectId}/databases/(default)/documents`;
    const zero=['v','r'].filter(x=>!n[x]).map(x=>[x,0]);                               // both totals are always there
    const body=JSON.stringify({writes:[{update:{name:`${doc}/usage/${k.id}`,fields:{u:{stringValue:p.user}}},updateMask:{fieldPaths:['u']},
      updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'},...[...Object.entries(n),...zero].map(([fieldPath,x])=>({fieldPath,increment:{integerValue:String(x)}}))]}]});
    const r=await fetch(`${cfg.host||'https://firestore.googleapis.com'}/v1/${doc}:commit?key=${encodeURIComponent(cfg.apiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true});
    if(r.ok)edit(p.user,u=>{for(const x in n)if(!((u.n[x]-=n[x])>0))delete u.n[x]});
  }catch{}finally{busy=false}                                                          // offline: they go with the next ones
}
window.USAGE={
  here(p){                                                                             // called while the game is open
    if(!window.SYNC?.on||!p)return;const at=read()[p.user]?.at||0, gone=Date.now()-at;
    if(gone>GAP||gone<0){add(p.user,'v',`d.${day()}.v`);send(p)}else if(gone>60000)edit(p.user,u=>{u.at=Date.now()});
  },
  switched(p){if(window.SYNC?.on&&p){add(p.user,'v',`d.${day()}.v`);send(p)}},
  round(p,k){if(window.SYNC?.on&&p&&/^\w{1,20}$/.test(k)){add(p.user,'r',`d.${day()}.r`,`k.${k}`);send(p)}},
  forget(p){const all=read();delete all[p.user];write(all)}
};
}
