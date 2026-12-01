/* Datenschutz-Abdeckung: beim Verlassen der App (App-Umschalter) sofort abdunkeln/verwischen, beim Öffnen sofort wieder frei. */
(function(){const pv=document.getElementById('pv');if(!pv)return;
const b=()=>{pv.classList.add('on');document.body.classList.add('pvon')},o=()=>{pv.classList.remove('on');document.body.classList.remove('pvon')};
const vis=()=>document.visibilityState=='visible';
document.addEventListener('visibilitychange',()=>vis()?o():b());
addEventListener('pagehide',b);addEventListener('freeze',b);addEventListener('blur',b);
addEventListener('pageshow',o);addEventListener('focus',()=>{if(vis())o()});document.addEventListener('resume',o);
['touchstart','pointerdown','mousedown','click','keydown'].forEach(n=>addEventListener(n,()=>{if(pv.classList.contains('on')&&vis())o()},true));
if(!vis())b()})();
