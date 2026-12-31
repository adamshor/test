// Celebrations for a right answer. FUN.play({friends, text, big}) runs one at random, never the same twice in a row,
// and returns the notes to play with it. Each lasts under two seconds and never blocks a tap.
{
const C=['#e8386d','#ffd23f','#2667d8','#5cbf4a','#ff9f1c','#7a3fc0','#4fd0e8'], TAU=Math.PI*2;
const r=(a,b)=>a+Math.random()*(b-a), one=a=>a[Math.floor(Math.random()*a.length)];
let cv,cx,box,W,H,bits=[],raf=0,last=0,timer=0;
function stage(){
  if(!box){
    box=document.createElement('div');box.id='fun';box.setAttribute('aria-hidden','true');
    box.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9;direction:ltr';
    cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';box.append(cv);document.body.append(box);cx=cv.getContext('2d');
  }
  stop();W=innerWidth;H=innerHeight;const k=Math.min(2,devicePixelRatio||1);cv.width=W*k;cv.height=H*k;cx.setTransform(k,0,0,k,0,0);
}
function stop(){cancelAnimationFrame(raf);raf=0;clearTimeout(timer);bits=[];if(box){cx.clearRect(0,0,cv.width,cv.height);box.querySelectorAll('.f').forEach(e=>e.remove())}}
const SHAPE={
  dot:(b)=>{cx.beginPath();cx.arc(0,0,b.s,0,TAU);cx.fill()},
  strip:(b)=>cx.fillRect(-b.s,-b.s*.45,b.s*2,b.s*.9),
  star:(b)=>{cx.beginPath();for(let i=0;i<10;i++){const q=i%2?b.s*.45:b.s,a=i*Math.PI/5-Math.PI/2;cx.lineTo(Math.cos(a)*q,Math.sin(a)*q)}cx.fill()},
  heart:(b)=>{const s=b.s;cx.beginPath();cx.moveTo(0,s*.9);cx.bezierCurveTo(-s*1.6,-s*.2,-s*.7,-s*1.2,0,-s*.4);cx.bezierCurveTo(s*.7,-s*1.2,s*1.6,-s*.2,0,s*.9);cx.fill()},
  bubble:(b)=>{cx.lineWidth=2.5;cx.strokeStyle=b.c;cx.beginPath();cx.arc(0,0,b.s,0,TAU);cx.globalAlpha*=.25;cx.fill();cx.globalAlpha*=4;cx.stroke();cx.beginPath();cx.arc(-b.s*.35,-b.s*.35,b.s*.2,0,TAU);cx.fillStyle='#fff';cx.fill()},
  balloon:(b)=>{cx.beginPath();cx.ellipse(0,0,b.s*.8,b.s,0,0,TAU);cx.fill();cx.strokeStyle='#2d1b46';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(0,b.s);cx.quadraticCurveTo(8,b.s*1.6,0,b.s*2.3);cx.stroke();cx.globalAlpha*=.6;cx.fillStyle='#fff';cx.beginPath();cx.ellipse(-b.s*.3,-b.s*.4,b.s*.14,b.s*.26,.5,0,TAU);cx.fill()},
  flower:(b)=>{const g=Math.min(1,b.t/.6),h=b.stem*g;cx.strokeStyle='#2f8f3e';cx.lineWidth=5;cx.lineCap='round';cx.beginPath();cx.moveTo(0,0);cx.quadraticCurveTo(b.lean,-h/2,0,-h);cx.stroke();const p=Math.max(0,Math.min(1,(b.t-.4)/.35));cx.translate(0,-h);for(let i=0;i<6;i++){cx.beginPath();cx.arc(Math.cos(i*TAU/6)*b.s*.75*p,Math.sin(i*TAU/6)*b.s*.75*p,b.s*.52*p,0,TAU);cx.fill()}cx.fillStyle=b.c==='#ffd23f'?'#ff9f1c':'#ffd23f';cx.beginPath();cx.arc(0,0,b.s*.45*p,0,TAU);cx.fill()},
  arc:(b)=>{cx.globalAlpha*=.4;const g=Math.min(1,b.t/.8);cx.strokeStyle=b.c;cx.lineWidth=b.s;cx.beginPath();cx.arc(0,0,b.rad,Math.PI,Math.PI+Math.PI*g);cx.stroke()},
  ring:(b)=>{cx.strokeStyle=b.c;cx.lineWidth=6*(1-b.t/b.life);cx.beginPath();cx.arc(0,0,b.s+b.t*260,0,TAU);cx.stroke()},
};
const add=(shape,x,y,o={})=>bits.push({shape,x,y,vx:0,vy:0,g:0,s:6,c:one(C),a:0,va:0,t:-(o.wait||0),life:1.5,...o});
const burst=(x,y,n,o={})=>{const c=o.c;for(let i=0;i<n;i++){const a=i/n*TAU+r(-.1,.1),v=r(.55,1)*(o.v||260);add(o.shape||'dot',x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:220,drag:1.6,s:r(3,6),c:c||one(C),life:r(.8,1.2),...o})}};
function frame(now){
  const d=Math.min(.04,(now-last)/1000);last=now;cx.clearRect(0,0,W,H);
  for(const b of bits){
    b.t+=d;if(b.t<0)continue;
    b.vy+=b.g*d;if(b.drag){const k=Math.exp(-b.drag*d);b.vx*=k;b.vy*=k}
    b.x+=(b.vx+(b.sway?Math.sin(b.t*4+b.sway)*36:0))*d;b.y+=b.vy*d;b.a+=b.va*d;
    cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.fillStyle=b.c;cx.globalAlpha=Math.max(0,Math.min(1,(b.life-b.t)*3));SHAPE[b.shape](b);cx.restore();
  }
  bits=bits.filter(b=>b.t<b.life);
  raf=bits.length?requestAnimationFrame(frame):0;
}
// a picture or letter that moves across the page
function actor(html,css,keys,opt){
  const e=document.createElement('div');e.className='f';e.innerHTML=html;e.style.cssText='position:absolute;'+css;box.append(e);
  e.animate(keys,{duration:1500,fill:'both',easing:'ease-in-out',...opt}).onfinish=()=>e.remove();return e;
}
const svg=m=>`<svg viewBox="0 0 100 100" style="display:block;width:100%">${m}</svg>`;
const size=()=>Math.min(130,W*.26);
const SHOW={
  fireworks(o){for(let i=0;i<(o.big?6:3);i++){const c=one(C);burst(r(W*.15,W*.85),r(H*.12,H*.5),26,{c,wait:i*.22});}return [392,523,784]},
  confetti(){for(let i=0;i<90;i++)add('strip',r(0,W),r(-H*.3,-10),{vy:r(160,320),g:60,sway:r(.1,6),va:r(-7,7),s:r(5,9),life:r(1.4,2)});return [523,659,784,659]},
  bubbles(){for(let i=0;i<26;i++)add('bubble',r(0,W),H+r(10,120),{vy:-r(260,460),sway:r(.1,6),s:r(9,30),life:r(1.3,1.9)});return [659,784,988,1175]},
  stars(){for(let i=0;i<34;i++)add('star',r(-W*.2,W),r(-H*.25,H*.1),{vx:r(120,240),vy:r(240,420),va:r(-4,4),s:r(7,17),c:one(['#ffd23f','#ff9f1c','#fff']),life:1.7});return [988,784,988]},
  hearts(){for(let i=0;i<24;i++)add('heart',W/2+r(-40,40),H*.75,{vx:r(-W*.45,W*.45),vy:-r(260,560),g:260,s:r(9,20),c:one(['#e8386d','#ff8fb3','#ff5c8a']),life:1.6,wait:r(0,.25)});return [523,784]},
  flowers(){const n=Math.max(7,Math.round(W/75));for(let i=0;i<n;i++)add('flower',(i+.5)*W/n+r(-12,12),H,{stem:r(60,170),lean:r(-26,26),s:r(15,24),c:one(C.filter(c=>c!=='#5cbf4a')),life:1.9,wait:r(0,.3)});return [440,554,659,880]},
  balloons(){for(let i=0;i<13;i++)add('balloon',r(20,W-20),H+r(30,150),{vy:-r(330,520),sway:r(.1,6),s:r(22,34),life:1.9});return [523,587,659]},
  rainbow(){const R=Math.min(W*.46,H*.5);C.slice(0,6).forEach((c,i)=>add('arc',W/2,H*.72,{c:['#e8386d','#ff9f1c','#ffd23f','#5cbf4a','#2667d8','#7a3fc0'][i],rad:R-i*R*.075,s:R*.078,life:1.8}));burst(W/2+R*.8,H*.72,18,{shape:'star',wait:.8,s:9});return [523,659,784,1047]},
  rocket(o){const s=size();actor(svg(o.rocket||o.friends[0]),`width:${s}px;left:0;top:0`,[{transform:`translate(${-s}px,${H}px) rotate(35deg)`},{transform:`translate(${W}px,${-s}px) rotate(45deg)`}],{duration:1300,easing:'ease-in'});for(let i=0;i<34;i++){const k=i/34;add('star',k*W,H-k*H,{vx:r(-50,50),vy:r(20,120),s:r(5,11),c:one(['#ffd23f','#ff9f1c','#e8386d']),wait:.12+k*1.05,life:.7})}return [262,392,523,784]},
  parade(o){const s=size()*.8,l=[...o.friends].sort(()=>Math.random()-.5).slice(0,5);l.forEach((f,i)=>actor(svg(f),`width:${s}px;left:0;bottom:4px`,Array.from({length:9},(_,k)=>({transform:`translate(${-s*(1+i*1.1)+(W+s*(l.length+1)*1.1)*k/8}px,${k%2?-34:0}px) rotate(${k%2?8:-8}deg)`})),{duration:1900,easing:'linear'}));return [392,392,523,392]},
  peek(o){const s=size()*1.35,x=r(W*.1,W*.9-s);actor(svg(one(o.friends)),`width:${s}px;left:${x}px;top:${H}px`,[{transform:'translateY(0) rotate(0)'},{transform:`translateY(${-s*.95}px) rotate(-10deg)`,offset:.3},{transform:`translateY(${-s*.95}px) rotate(10deg)`,offset:.5},{transform:`translateY(${-s*.95}px) rotate(-8deg)`,offset:.7},{transform:'translateY(0) rotate(0)'}]);burst(x+s/2,H-s*.9,20,{shape:'star',wait:.35,s:9});return [587,784,587,784]},
  flip(o){const s=size()*1.2;actor(svg(one(o.friends)),`width:${s}px;left:${W/2-s/2}px;top:${H*.5-s/2}px`,[{transform:`translateY(${H*.6}px) scale(.6)`},{transform:`translateY(${-H*.22}px) rotate(360deg) scale(1.15)`,offset:.5},{transform:`translateY(${H*.6}px) rotate(720deg) scale(.6)`}]);for(let i=0;i<3;i++)add('ring',W/2,H*.3,{wait:.5+i*.14,life:.8,s:20});return [330,494,659,494]},
  letters(o){const l=(String(o.text||'WOW!').match(/\P{M}\p{M}*/gu)||[]).filter(c=>c!==' ').slice(0,16);if(/[א-ת]/.test(l[0]))l.reverse();const w=Math.min(64,W*.86/l.length);l.forEach((c,i)=>{const e=actor('',`left:${W/2-w*l.length/2+i*w}px;top:${H*.24}px;width:${w}px;text-align:center;font:600 ${w*1.05}px/1.1 Fredoka,Arial,sans-serif;color:${C[i%C.length]};-webkit-text-stroke:5px #fff;paint-order:stroke fill`,[{transform:'translateY(-60vh) rotate(-40deg)'},{transform:'translateY(0) rotate(8deg)',offset:.35},{transform:'translateY(-46px) rotate(-8deg)',offset:.5},{transform:'translateY(0)',offset:.65},{transform:'translateY(0)',opacity:1,offset:.88},{transform:'scale(1.5)',opacity:0}],{duration:1700,delay:i*45});e.textContent=c});return [523,587,659,784]},
};
let bag=[],prev='';
function play(o={}){
  try{
    stage();o.friends=o.friends?.length?o.friends:[o.rocket||''];
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){                          // calm version: a friend appears for a moment
      const s=size(),e=document.createElement('div');e.className='f';e.innerHTML=svg(one(o.friends));e.style.cssText=`position:absolute;width:${s}px;right:12px;bottom:12px`;box.append(e);timer=setTimeout(stop,1400);return [523,659];
    }
    if(!bag.length)bag=Object.keys(SHOW).sort(()=>Math.random()-.5);
    let k=o.only||bag.pop();if(k===prev&&bag.length&&!o.only)k=bag.pop();prev=k;
    const notes=SHOW[k](o);if(o.big&&k!=='fireworks')SHOW.fireworks({big:true});
    last=performance.now();raf=requestAnimationFrame(frame);return notes;
  }catch(e){return [523,659,784]}
}
window.FUN={play,stop,names:Object.keys(SHOW)};
}
