/* Zahlentastatur: „Fertig“-Leiste über der Tastatur (iPhone-Zahlenblock hat keine Eingabetaste) */
(function(){const b=document.createElement('div');b.id='kbd';b.textContent='Fertig';
b.style.cssText='position:fixed;left:0;right:0;height:42px;line-height:42px;text-align:right;padding:0 20px;background:var(--cd,#1a1b1f);border-top:1px solid var(--ln,#2a2c31);color:#17b9d8;font-size:17px;font-weight:600;z-index:300;display:none';
document.body.appendChild(b);const vv=window.visualViewport;
function pos(){b.style.top=((vv?vv.offsetTop+vv.height:innerHeight)-42)+'px'}
function isNum(t){return t&&t.tagName=='INPUT'&&/decimal|numeric|tel/.test(t.getAttribute('inputmode')||'')}
document.addEventListener('focusin',e=>{if(isNum(e.target)){pos();b.style.display='block'}});
document.addEventListener('focusout',()=>setTimeout(()=>{if(!isNum(document.activeElement))b.style.display='none'},60));
if(vv){vv.addEventListener('resize',pos);vv.addEventListener('scroll',pos)}
b.addEventListener('touchstart',e=>{e.preventDefault();const a=document.activeElement;if(a&&a.blur)a.blur()},{passive:false});
b.addEventListener('mousedown',e=>{e.preventDefault();const a=document.activeElement;if(a&&a.blur)a.blur()});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&isNum(e.target))e.target.blur()});
})();
