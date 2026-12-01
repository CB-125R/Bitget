/* Reiter Größe / Orders / Assets: Inhalt (inkl. „Aktuellen anzeigen“ und „Alle schließen/stornieren“) gleitet seitlich.
   Tippen auf den Reiter oder Wischen. Ab der Hälfte (oder bei schnellem Wisch) gleitet es selbst weiter, sonst zurück.
   Die Seite springt dabei nicht nach oben. */
(function(){
const ORD=['Größe','Orders','Assets'],GAP=22,EASE='cubic-bezier(.22,.61,.36,1)';
const st=document.createElement('style');st.textContent=`#pl.tsg{position:relative;overflow:hidden}#pl .tst{display:flex;align-items:flex-start;will-change:transform;backface-visibility:hidden;transform:translate3d(0,0,0)}#pl .tst>div{flex:none;min-width:0}`;document.head.appendChild(st);
window.PLA=0;let stg=null,raf=0,tgt=0;
const W=()=>{const e=document.getElementById('pl');return e?e.clientWidth:390};
function html(k){const s=U.pt;U.pt=k;let h='';try{h=pl()}catch(e){}U.pt=s;return h}
function tabsOn(k){document.querySelectorAll('.btr>span').forEach(sp=>{const t=sp.textContent;sp.classList.toggle('on',(k=='Größe'&&/^(Größe|Bestand)/.test(t))||(k=='Orders'&&/^Orders/.test(t))||(k=='Assets'&&/^Assets/.test(t)))})}
function stage(k,dir){const p=document.getElementById('pl');if(!p)return null;const h0=p.offsetHeight,w=W();
p.classList.add('tsg');const a=document.createElement('div');while(p.firstChild)a.appendChild(p.firstChild);const b=document.createElement('div');b.innerHTML=html(k);
const tr=document.createElement('div');tr.className='tst';tr.style.width=(2*w+GAP)+'px';tr.style.gap=GAP+'px';a.style.width=w+'px';b.style.width=w+'px';
if(dir>0){tr.appendChild(a);tr.appendChild(b)}else{tr.appendChild(b);tr.appendChild(a)}p.appendChild(tr);
p.style.minHeight=Math.max(h0,b.offsetHeight)+'px';window.PLA=1;
return {p,tr,k,dir,h0,w,base:dir>0?0:-(w+GAP)}}
function put(s,dx,ms){s.tr.style.transition=ms?`transform ${ms}ms ${EASE}`:'none';s.tr.style.transform=`translate3d(${s.base+dx}px,0,0)`}
function finish(s,commit,v){cancelAnimationFrame(raf);raf=0;const end=commit?-s.dir*(s.w+GAP):0,rest=Math.abs(end-tgt),sp=Math.max(.6,Math.min(2.5,Math.abs(v||0)));
const ms=Math.round(Math.max(170,Math.min(380,rest/sp)));put(s,end,ms);if(commit)tabsOn(s.k);
setTimeout(()=>{window.PLA=0;stg=null;if(commit){U.plmh=Math.max(s.h0,0);U.pt=s.k}else tabsOn(U.pt);const a=document.getElementById('app'),y=a?a.scrollTop:0;R();const a2=document.getElementById('app');if(a2)a2.scrollTop=y},ms+20)}
window.ptSw=function(k){if(k==U.pt||stg||U.ft!='Futures'&&k=='Assets'){if(k!=U.pt&&!stg){U.pt=k;R()}return}
const i0=ORD.indexOf(U.pt),i1=ORD.indexOf(k);if(i0<0||i1<0){U.pt=k;R();return}
const s=stage(k,i1>i0?1:-1);if(!s){U.pt=k;R();return}stg=s;tgt=0;put(s,0,0);requestAnimationFrame(()=>requestAnimationFrame(()=>finish(s,1,0)))};
/* Wischen: Finger 1:1, Darstellung im Bildtakt, Geschwindigkeit aus den letzten ~100 ms */
let x0=0,y0=0,mode=0,smp=[];
const okT=t=>t&&t.closest&&t.closest('#pl')&&!t.closest('input,textarea,select,.cht');
const draw=()=>{raf=0;if(stg)put(stg,tgt,0)};
addEventListener('touchstart',e=>{mode=0;if(stg||e.touches.length>1||!okT(e.target)||U.tab!='trade')return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;smp=[];mode=1},{capture:true,passive:true});
addEventListener('touchmove',e=>{if(!mode)return;const t=e.touches[0],ddx=t.clientX-x0,ddy=t.clientY-y0;
if(mode==1){if(Math.abs(ddy)>8&&Math.abs(ddy)>Math.abs(ddx)){mode=0;return}if(Math.abs(ddx)<8)return;
const i=ORD.indexOf(U.pt);if(i<0){mode=0;return}const dir=ddx<0?1:-1,k=ORD[i+dir];if(!k||(k=='Assets'&&U.ft!='Futures')){mode=3;return}
stg=stage(k,dir);if(!stg){mode=0;return}mode=2;x0=t.clientX}
if(e.cancelable)e.preventDefault();e.stopPropagation();if(mode==3)return;
let d=t.clientX-x0;if(d*stg.dir>0)d=d*.3;tgt=Math.max(-stg.w-GAP,Math.min(stg.w+GAP,d));
const now=performance.now();smp.push([now,t.clientX]);while(smp.length>2&&now-smp[0][0]>100)smp.shift();if(!raf)raf=requestAnimationFrame(draw)},{capture:true,passive:false});
const end=()=>{if(mode==2&&stg){let v=0;if(smp.length>1){const a=smp[0],b=smp[smp.length-1];v=(b[1]-a[1])/Math.max(1,b[0]-a[0])}
const prog=-tgt*stg.dir/(stg.w+GAP),fl=-v*stg.dir;finish(stg,prog>.5||(fl>.3&&prog>.06),v)}mode=0};
addEventListener('touchend',end,{capture:true,passive:true});addEventListener('touchcancel',end,{capture:true,passive:true});
/* Reiterleiste + „Aktuellen anzeigen“-Zeile bleiben beim Scrollen unter der Kopfzeile stehen */
const rs=document.documentElement.style;let lh=-1,lb=-1;
function stk(){const h=document.querySelector('#pg>.hfix'),b=document.querySelector('#pg>.bt'),hh=h?h.offsetHeight:0,bh=b?b.offsetHeight:0;if(hh!=lh){lh=hh;rs.setProperty('--hfh',hh+'px')}if(bh!=lb){lb=bh;rs.setProperty('--bth',bh+'px')}}
const pgN=document.getElementById('pg');if(pgN)new MutationObserver(stk).observe(pgN,{childList:true});addEventListener('resize',stk);setInterval(stk,1000);stk();
})();
