/* Reiter Größe / Orders / Assets: Inhalt gleitet seitlich (Orders kommt von rechts, Größe von links),
   per Tippen auf den Reiter oder per Wischen nach links/rechts. Die Seite springt dabei nicht nach oben. */
(function(){
const ORD=['Größe','Orders','Assets'];
const st=document.createElement('style');st.textContent=`#pl.tsg{position:relative;overflow:hidden}#pl .tsa,#pl .tsb{will-change:transform}#pl .tsb{position:absolute;top:0;left:0;width:100%}`;document.head.appendChild(st);
window.PLA=0;let stg=null;
const W=()=>{const e=document.getElementById('pl');return e?e.clientWidth:390};
function html(k){const s=U.pt;U.pt=k;let h='';try{h=pl()}catch(e){}U.pt=s;return h}
function tabsOn(k){document.querySelectorAll('.btr>span').forEach(sp=>{const t=sp.textContent;sp.classList.toggle('on',(k=='Größe'&&/^(Größe|Bestand)/.test(t))||(k=='Orders'&&/^Orders/.test(t))||(k=='Assets'&&/^Assets/.test(t)))})}
function stage(k,dir){const p=document.getElementById('pl');if(!p)return null;const h0=p.offsetHeight;
p.classList.add('tsg');const a=document.createElement('div');a.className='tsa';while(p.firstChild)a.appendChild(p.firstChild);const b=document.createElement('div');b.className='tsb';b.innerHTML=html(k);p.appendChild(a);p.appendChild(b);p.style.minHeight=Math.max(h0,b.offsetHeight)+'px';window.PLA=1;
return {p,a,b,k,dir,h0}}
function pos(s,dx,anim){const w=W(),tr=anim?'transform .3s cubic-bezier(.25,.8,.25,1)':'none';s.a.style.transition=tr;s.b.style.transition=tr;s.a.style.transform=`translateX(${dx}px)`;s.b.style.transform=`translateX(${dx+s.dir*w}px)`}
function finish(s,commit){const w=W();pos(s,commit?-s.dir*w:0,1);setTimeout(()=>{window.PLA=0;stg=null;
if(commit){U.plmh=Math.max(s.h0,0);U.pt=s.k}else tabsOn(U.pt);const y=document.getElementById('app').scrollTop;R();const a=document.getElementById('app');if(a)a.scrollTop=y},310)}
window.ptSw=function(k){if(k==U.pt||stg||U.ft!='Futures'&&k=='Assets'){if(k!=U.pt&&!stg){U.pt=k;R()}return}
const i0=ORD.indexOf(U.pt),i1=ORD.indexOf(k);if(i0<0||i1<0){U.pt=k;R();return}
const s=stage(k,i1>i0?1:-1);if(!s){U.pt=k;R();return}stg=s;tabsOn(k);pos(s,0,0);requestAnimationFrame(()=>requestAnimationFrame(()=>finish(s,1)))};
/* Wischen */
let x0=0,y0=0,t0=0,mode=0,dx=0;
const okT=t=>t&&t.closest&&t.closest('#pl')&&!t.closest('input,textarea,select,.cht');
addEventListener('touchstart',e=>{mode=0;if(stg||e.touches.length>1||!okT(e.target)||U.tab!='trade')return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();mode=1},{capture:true,passive:true});
addEventListener('touchmove',e=>{if(!mode)return;const t=e.touches[0],ddx=t.clientX-x0,ddy=t.clientY-y0;
if(mode==1){if(Math.abs(ddy)>10&&Math.abs(ddy)>Math.abs(ddx)){mode=0;return}if(Math.abs(ddx)<10)return;
const i=ORD.indexOf(U.pt);if(i<0){mode=0;return}const dir=ddx<0?1:-1,j=i+dir,k=ORD[j];if(!k||(k=='Assets'&&U.ft!='Futures')){mode=3;x0=t.clientX;return}
stg=stage(k,dir);if(!stg){mode=0;return}mode=2;x0=t.clientX}
if(e.cancelable)e.preventDefault();e.stopPropagation();
if(mode==3){return}dx=t.clientX-x0;if(dx*stg.dir>0)dx=dx*.25;pos(stg,dx,0)},{capture:true,passive:false});
const end=()=>{if(mode==2&&stg){const w=W(),v=Math.abs(dx)/Math.max(1,Date.now()-t0),c=-dx*stg.dir>w*.28||(v>.45&&-dx*stg.dir>30);if(c)tabsOn(stg.k);finish(stg,c)}mode=0;dx=0};
addEventListener('touchend',end,{capture:true,passive:true});addEventListener('touchcancel',end,{capture:true,passive:true});
})();
