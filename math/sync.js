// Keeps a player's progress the same on every device. Stored in Firestore, encrypted here first with a key made from the username and code.
{
const cfg=window.SYNC_CONFIG||{}, on=!!(cfg.projectId&&cfg.apiKey&&window.crypto?.subtle);
const base=`${cfg.host||'https://firestore.googleapis.com'}/v1/projects/${cfg.projectId}/databases/(default)/documents/players/`, auth=`key=${encodeURIComponent(cfg.apiKey)}`;
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';                                            // no 0 O 1 I L, which look alike
const code=()=>{let s='';while(s.length<8){const n=crypto.getRandomValues(new Uint8Array(1))[0];if(n<248)s+=ABC[n%31]}return s};
const tidyCode=x=>x.toUpperCase().replace(/[^A-Z0-9]/g,''), tidyUser=x=>x.normalize('NFC').toLowerCase().replace(/\s/g,'');
const known={};
const keys=(user,code)=>known[user+' '+code]=known[user+' '+code]||(async()=>{
  const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(code),'PBKDF2',false,['deriveBits']);
  const b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('learning-meadow:'+user.normalize('NFC')),iterations:300000},k,512));
  return {id:[...b.slice(0,32)].map(x=>x.toString(16).padStart(2,'0')).join(''),key:await crypto.subtle.importKey('raw',b.slice(32),'AES-GCM',false,['encrypt','decrypt'])};
})();
const lock=async(k,data)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k.key,new TextEncoder().encode(JSON.stringify(data))));let s='';for(const x of [iv,c])for(const y of x)s+=String.fromCharCode(y);return btoa(s)};
const open=async(k,v)=>{const b=Uint8Array.from(atob(v),c=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k.key,b.slice(12))))};
const ask=(url,o={})=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);return fetch(url,{cache:'no-store',...o,signal:c.signal}).finally(()=>clearTimeout(t))};
async function get(k){                                                                // {data,time}, or null when there is no such player
  const r=await ask(`${base}${k.id}?${auth}`);if(r.status===404)return null;if(!r.ok)throw r.status;
  const d=await r.json();return {data:await open(k,d.fields.v.stringValue),time:d.updateTime};
}
async function put(k,data,time){                                                      // false when another device wrote first
  const body=JSON.stringify({writes:[{update:{name:`projects/${cfg.projectId}/databases/(default)/documents/players/${k.id}`,fields:{v:{stringValue:await lock(k,data)}}},currentDocument:time?{updateTime:time}:{exists:false}}]});
  const r=await ask(`${base.replace(/\/players\/$/,'')}:commit?${auth}`,{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:body.length<60000});
  if([400,404,409,412].includes(r.status)&&/PRECONDITION|ALREADY_EXISTS|NOT_FOUND|ABORTED/.test(await r.clone().text()))return false;if(!r.ok)throw r.status;return true;
}
// ---------- joining two devices' progress: what both had before (b), here (l), online (r) ----------
const flat=x=>Array.isArray(x)?`[${x.map(flat)}]`:x&&typeof x==='object'?`{${Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+flat(x[k]))}}`:JSON.stringify(x)??'null';
const eq=(a,b)=>flat(a)===flat(b), box=x=>x&&typeof x==='object'&&!Array.isArray(x), num=(x,y=0)=>typeof x==='number'?x:y;
const LIST={work:8,tales:20};
function merge(b,l,r){
  const mine=num(l.at)>=num(r.at);
  const join=(b,l,r,path)=>{
    if(eq(r,b))return l;if(eq(l,b))return r;
    const k=path[0];                                                                  // counters come first: both devices can have gone from 10 to 11
    if(path.length===1&&(k==='friends'||k==='rounds'))return Math.max(k==='friends'?1:0,num(l)+num(r)-num(b));
    if(path.length===2&&k==='stats'&&Array.isArray(l)&&Array.isArray(r))return [0,1].map(i=>Math.max(0,num(l[i])+num(r[i])-num(b?.[i])));
    if(eq(l,r)&&!box(l))return l;
    if(path.length===1&&LIST[k]){const had=new Set((b||[]).map(flat)),keep=(x,y)=>x.filter(i=>!had.has(flat(i))||y.some(j=>eq(i,j))),a=keep(mine?l||[]:r||[],mine?r||[]:l||[]),z=keep(mine?r||[]:l||[],mine?l||[]:r||[]);return [...a,...z.filter(i=>!a.some(j=>eq(i,j)))].slice(0,LIST[k])}
    if(box(l)&&box(r)){const o={};for(const i of new Set([...Object.keys(l),...Object.keys(r)])){const v=join(b?.[i],l[i],r[i],[...path,i]);if(v!==undefined)o[i]=v}return o}
    return mine?l:r;
  };
  return {...join(b||{},l,r,[]),at:Math.max(num(l.at),num(r.at))};
}
window.SYNC={on,code,tidyCode,tidyUser,keys,get,put,merge,eq};
}
