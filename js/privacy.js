/* Datenschutz-Abdeckung: erscheint 1 Sekunde nachdem die App verlassen wird (Wischen am Rand, App-Umschalter, andere App)
   und bleibt, bis die App wieder geöffnet wird – dann sofort weg (blendet transparent aus). */
(function(){const pv=document.getElementById('pv');if(!pv)return;
const on=()=>{pv.classList.add('on');document.body.classList.add('pvon')},off=()=>{pv.classList.remove('on');document.body.classList.remove('pvon')};
const vis=()=>document.visibilityState=='visible';let tm=0,edge=0;
const cancel=()=>{clearTimeout(tm);tm=0},sched=()=>{if(tm)return;tm=setTimeout(()=>{tm=0;on()},1000)},show=()=>{cancel();off()};
const isEdge=t=>t&&(t.clientY>innerHeight-36||t.clientY<22);
document.addEventListener('visibilitychange',()=>vis()?show():sched());
document.addEventListener('webkitvisibilitychange',()=>vis()?show():sched());
addEventListener('pagehide',sched);addEventListener('freeze',sched);addEventListener('blur',sched);
addEventListener('pageshow',show);addEventListener('focus',()=>{if(vis())show()});document.addEventListener('resume',show);
addEventListener('touchstart',e=>{edge=isEdge(e.touches[0]);if(edge)sched();else show()},{capture:true,passive:true});
addEventListener('touchend',()=>{if(edge){edge=0;if(vis()&&!pv.classList.contains('on'))cancel()}},{capture:true,passive:true});
addEventListener('touchcancel',()=>{edge=0;sched()},{capture:true,passive:true});
['mousedown','click','keydown'].forEach(n=>addEventListener(n,()=>{if(vis())show()},true));
if(!vis())on()})();
