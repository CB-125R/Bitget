/* Sheets: nach unten ziehen zum Schließen (flüssig, ohne Sprünge) */
(function(){let sh=null,y0=0,d=0,raf=0;
function ap(){raf=0;if(sh)sh.style.transform='translate3d(0,'+d+'px,0)'}
document.addEventListener('touchstart',e=>{sh=null;const t=e.target,s=t.closest&&t.closest('#ov .sh');if(!s||e.touches.length!=1)return;if(t.closest('.rg,input,select,textarea'))return;const sc=t.closest('[style*="overflow-y:auto"]');if(s.scrollTop>0||(sc&&sc.scrollTop>0))return;sh=s;y0=e.touches[0].clientY;d=0},{passive:true});
document.addEventListener('touchmove',e=>{if(!sh)return;const dy=e.touches[0].clientY-y0;d=Math.max(0,dy);sh.style.transition='none';if(!raf)raf=requestAnimationFrame(ap)},{passive:true});
function en(){if(!sh)return;const s=sh;sh=null;if(raf){cancelAnimationFrame(raf);raf=0}s.style.transition='transform .22s cubic-bezier(.2,.9,.3,1)';if(d>90){s.style.transform='translate3d(0,100%,0)';setTimeout(()=>{if(typeof cl=='function')cl()},200)}else s.style.transform='translate3d(0,0,0)'}
document.addEventListener('touchend',en,{passive:true});document.addEventListener('touchcancel',en,{passive:true})})()
