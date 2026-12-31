// What the game says for each lesson item. Shared by the game and by voice-src, which records these lines.
{
const split=s=>s.replace(/(?<!\b(?:Mr|Mrs|Ms|Dr|St))([.!?]["']?)\s+(?=["'A-Z0-9א-ת])/g,'$1\n').split('\n').map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean);
const key=s=>s.replace(/\.$/,'');
const word=q=>['hear','miss','tiles','spell','trace','first'].includes(q.t);
const ask=q=>q.say?q.say:word(q)?q.w+'.'+(q.s?' '+q.s:''):q.t==='part'||q.t==='fix'||q.t==='story'?q.q:q.t==='dict'?q.s:'';           // said at once
const aid=q=>ask(q)||(q.t==='quiz'?q.p+(/[.!?]["']?$/.test(q.p)?' ':'. ')+q.q:q.t==='order'?q.s.join(' '):q.t==='yn'||q.t==='scene'?q.s:'');              // said after a hint
const done=q=>q.say?q.say:q.t==='yn'&&!q.a?'':q.w?q.w+'.':q.t==='gap'?q.s.replace('___',q.a):q.t==='order'?q.s.join(' '):q.t==='fix'||q.t==='quiz'?q.a:q.s||'';
window.SAY={split,key,ask,aid,done,all:q=>[ask(q),aid(q),done(q),q.h||''].filter(Boolean)};
}
