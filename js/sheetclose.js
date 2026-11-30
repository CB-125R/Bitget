/* Sheets: nach unten ziehen zum Schließen; Listen-Sheets (rb): Kopf schließt, Liste gibt nur elastisch nach */
(function(){let sh=null,y0=0,d=0,raf=0,mode='';
function ap(){raf=0;if(!sh)return;const t=mode=='rb'?(Math.sign(d)*Math.min(46,Math.pow(Math.abs(d),.78))):Math.max(0,d);sh.style.transform='translate3d(0,'+t+'px,0)'}
document.addEventListener('touchstart',e=>{sh=null;const t=e.target,s=t.closest&&t.closest('#ov .sh');if(!s||e.touches.length!=1||s.closest('#ov').dataset.x)return;
if(s.classList.contains('rb')){const h=t.closest('.shh'),b=t.closest('.shb');if(t.closest('.rg,input,select,textarea'))return;if(h){sh=s;mode='c'}else if(b){sh=b;mode='rb'}else return;y0=e.touches[0].clientY;d=0;return}
if(t.closest('.rg,input,select,textarea'))return;const sc=t.closest('[style*="overflow-y:auto"]');if(s.scrollTop>0||(sc&&sc.scrollTop>0))return;sh=s;mode='c';y0=e.touches[0].clientY;d=0},{passive:true});
document.addEventListener('touchmove',e=>{if(!sh)return;d=e.touches[0].clientY-y0;if(mode=='c')d=Math.max(0,d);sh.style.transition='none';if(!raf)raf=requestAnimationFrame(ap)},{passive:true});
function en(){if(!sh)return;const s=sh,m=mode;sh=null;if(raf){cancelAnimationFrame(raf);raf=0}
if(m=='rb'){s.style.transition='transform .42s cubic-bezier(.2,1.25,.4,1)';s.style.transform='translate3d(0,0,0)';return}
if(d>90){s.style.transition='';if(typeof cl=='function')cl()}else{s.style.transition='transform .24s cubic-bezier(.2,.9,.3,1)';s.style.transform='translate3d(0,0,0)'}}
document.addEventListener('touchend',en,{passive:true});document.addEventListener('touchcancel',en,{passive:true})})()
