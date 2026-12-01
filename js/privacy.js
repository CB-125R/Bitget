/* Datenschutz-Abdeckung: beim Verlassen der App (App-Umschalter, andere App) sofort abdunkeln, beim Öffnen sofort wieder frei.
   iOS macht das Umschalter-Bild sehr früh – darum zusätzlich schon beim Start der Wischgeste am Bildschirmrand abdecken. */
(function(){const pv=document.getElementById('pv');if(!pv)return;
const b=()=>{pv.classList.add('on');document.body.classList.add('pvon')},o=()=>{pv.classList.remove('on');document.body.classList.remove('pvon')};
const vis=()=>document.visibilityState=='visible';let edge=0,tm=0;
const isEdge=t=>t&&(t.clientY>innerHeight-36||t.clientY<22);
document.addEventListener('visibilitychange',()=>vis()?o():b());
document.addEventListener('webkitvisibilitychange',()=>vis()?o():b());
addEventListener('pagehide',b);addEventListener('freeze',b);addEventListener('blur',b);
addEventListener('pageshow',o);addEventListener('focus',()=>{if(vis())o()});document.addEventListener('resume',o);
addEventListener('touchstart',e=>{clearTimeout(tm);edge=isEdge(e.touches[0]);if(edge){b()}else if(pv.classList.contains('on')&&vis())o()},{capture:true,passive:true});
addEventListener('touchend',()=>{if(edge){edge=0;tm=setTimeout(()=>{if(vis())o()},180)}},{capture:true,passive:true});
addEventListener('touchcancel',()=>{edge=0;b();tm=setTimeout(()=>{if(vis()&&document.hasFocus()&&!document.hidden)o()},1500)},{capture:true,passive:true});
['pointerdown','mousedown','click','keydown'].forEach(n=>addEventListener(n,e=>{if(n=='pointerdown'&&e.pointerType=='touch')return;if(pv.classList.contains('on')&&vis()&&!edge)o()},true));
if(!vis())b()})();
