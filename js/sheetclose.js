(function(){let sh=null,y0=0,d=0;
document.addEventListener('touchstart',e=>{sh=null;const t=e.target,s=t.closest&&t.closest('#ov .sh');if(!s||e.touches.length!=1)return;if(t.closest('.rg,input,select,textarea'))return;const sc=t.closest('[style*="overflow-y:auto"]');if(s.scrollTop>0||(sc&&sc.scrollTop>0))return;sh=s;y0=e.touches[0].clientY;d=0},{passive:true});
document.addEventListener('touchmove',e=>{if(!sh)return;const dy=e.touches[0].clientY-y0;if(dy<=0){d=0;sh.style.transform='';return}d=dy;sh.style.transition='none';sh.style.transform='translateY('+dy+'px)'},{passive:true});
function en(){if(!sh)return;const s=sh;sh=null;s.style.transition='transform .22s ease';if(d>90){s.style.transform='translateY(100%)';setTimeout(()=>{if(typeof cl=='function')cl()},180)}else s.style.transform=''}
document.addEventListener('touchend',en,{passive:true});document.addEventListener('touchcancel',en,{passive:true})})()
