/* Pull-to-Refresh (nur Optik, lädt nichts neu).
   Ganz oben weiter nach unten ziehen → Inhalt unter der Kopfzeile trennt sich, zwei Pfeile gehen waagerecht auseinander
   (leicht versetzt, gleitend mit dem Finger). Solange gezogen wird, reagiert nichts anderes (kein Scrollen, kein Tippen).
   Loslassen (egal wann) → nach der Schwelle kurz zusammen + drehen, sonst direkt zurück zum Ursprung. */
(function(){
const TH=46;
const st=document.createElement('style');st.textContent=`#pbr{position:fixed;left:50%;width:70px;height:50px;margin-left:-35px;pointer-events:none;z-index:5;opacity:0}
#pbr .pg{transform-origin:35px 25px}#pbr .pa,#pbr .pb{transition:none}#pbr.mrg .pa,#pbr.mrg .pb{transition:transform .26s cubic-bezier(.3,.7,.3,1)}
#pbr.prs .pg{animation:ptrs .62s cubic-bezier(.45,.05,.55,.95) 2}@keyframes ptrs{to{transform:rotate(360deg)}}`;document.head.appendChild(st);
const sp=document.createElement('div');sp.id='pbr';
sp.innerHTML='<svg width="70" height="50" viewBox="0 0 70 50"><g class="pg"><polygon class="pa" fill="#eceef1"/><polygon class="pb" fill="#eceef1"/></g></svg>';
document.body.appendChild(sp);const pa=sp.querySelector('.pa'),pb=sp.querySelector('.pb');
/* Pfeil (6 Punkte) ↔ Viereck: m=0 Pfeil, m=1 Viereck */
const CH=[[30.5,17.4],[32.9,19.8],[27.7,25],[32.9,30.2],[30.5,32.6],[22.9,25]],cx=29.6,h=3.3,
QD=[[cx-h,25-h],[cx+h,25-h],[cx+h,25],[cx+h,25+h],[cx-h,25+h],[cx-h,25]];
const setM=m=>{const L=CH.map((p,i)=>[p[0]+(QD[i][0]-p[0])*m,p[1]+(QD[i][1]-p[1])*m]);
pa.setAttribute('points',L.map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join(' '));pb.setAttribute('points',L.map(p=>(70-p[0]).toFixed(2)+','+(50-p[1]).toFixed(2)).join(' '))};setM(0);
let raf=0;const morph=dur=>{cancelAnimationFrame(raf);const t0=performance.now(),e=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const f=now=>{const t=now-t0,m=t<260?e(t/260):t>dur-320?e(Math.max(0,(dur-t)/320)):1;setM(m);if(t<dur)raf=requestAnimationFrame(f);else setM(0)};raf=requestAnimationFrame(f)};
const spread=p=>{const x=.5+13*p,y=3.5;pa.style.transform=`translate(${-x}px,${-y}px)`;pb.style.transform=`translate(${x}px,${y}px)`};spread(0);
const app=document.getElementById('app'),pgEl=()=>document.getElementById('pg');
let y0=0,x0=0,arm=0,act=0,d=0,busy=0,mv=[],top0=0,snap=0,noclk=0;
const rub=x=>78*(1-Math.exp(-x/150));
function split(){const p=pgEl();if(!p)return[];const k=[...p.children];let i=k.findIndex(c=>c.classList.contains('hfix'));if(i<0)i=0;return k.slice(i+1)}
function setD(v,anim){d=v;mv=split();mv.forEach(el=>{el.style.transition=anim?(anim==2?'transform .55s cubic-bezier(.25,.8,.25,1)':'transform .34s cubic-bezier(.2,.8,.2,1)'):'none';el.style.transform=v>0.5?`translateY(${v}px)`:''});
if(anim!=2)sp.style.transition=anim?'opacity .25s, top .34s cubic-bezier(.2,.8,.2,1)':'none';else sp.style.transition='opacity .5s ease, transform .5s ease, top .55s cubic-bezier(.25,.8,.25,1)';sp.style.top=(top0+v-44)+'px';
if(!busy&&anim!=2){if(!anim)sp.style.transform='';sp.style.opacity=String(Math.min(1,Math.max(0,(v-10)/26)));
const s=v>=TH;if(s&&!snap){snap=1;try{hap()}catch(e){}}else if(!s)snap=0;spread(Math.min(1,Math.max(0,(v-30)/44)))}}
function clear(){mv.forEach(el=>{el.style.transition='';el.style.transform=''});mv=[]}
function back(){busy=0;setD(0,1);setTimeout(()=>{if(!act&&!busy&&d==0)clear()},380)}
function refresh(){setTimeout(()=>{try{chartLoad()}catch(e){}},500);busy=1;sp.style.opacity='1';sp.classList.add('mrg');spread(0);setD(56,1);
setTimeout(()=>{sp.classList.add('prs');morph(1240);setTimeout(()=>{sp.classList.remove('prs','mrg');sp.style.transition='opacity .5s ease, transform .5s ease';sp.style.opacity='0';sp.style.transform='scale(.82)';setTimeout(()=>{busy=0;setD(0,2);setTimeout(()=>{if(!act&&!busy&&d==0){clear();sp.style.transform=''}},560)},180)},1250)},200)}
const keep=()=>{if((act||busy)&&d>0)setD(d,0)};
new MutationObserver(keep).observe(document.body,{childList:true});const pgo=pgEl();if(pgo)new MutationObserver(keep).observe(pgo,{childList:true});
const inApp=t=>t&&t.closest&&t.closest('#app');
addEventListener('touchstart',e=>{arm=0;if(act)return;if(busy||e.touches.length>1||!inApp(e.target)||document.getElementById('ov')||document.body.classList.contains('kpo')||app.scrollTop>0)return;
const t=e.target;if(t.closest('.cht,#cpc,input,textarea,select,.nav'))return;const s=split()[0];if(!s)return;top0=s.getBoundingClientRect().top;
y0=e.touches[0].clientY;x0=e.touches[0].clientX;arm=1},{capture:true,passive:true});
addEventListener('touchmove',e=>{if(!arm&&!act)return;const t=e.touches[0];
if(!act){const dy=t.clientY-y0,dx=t.clientX-x0;if(app.scrollTop>0||dy<-4||Math.abs(dx)>Math.abs(dy)+6){arm=0;return}if(dy>6){act=1;y0=t.clientY-6}else return}
if(e.cancelable)e.preventDefault();e.stopPropagation();setD(rub(Math.max(0,t.clientY-y0)),0)},{capture:true,passive:false});
const end=e=>{if(!act){arm=0;return}if(e.cancelable)e.preventDefault();e.stopPropagation();act=0;arm=0;noclk=Date.now()+450;if(d>=TH)refresh();else back()};
addEventListener('touchend',end,{capture:true,passive:false});addEventListener('touchcancel',end,{capture:true,passive:false});
['click','mousedown','mouseup','pointerup'].forEach(n=>addEventListener(n,e=>{if(Date.now()<noclk){e.preventDefault();e.stopPropagation()}},true));

/* Chart-Lade-Optik: 0,5 s nach dem Loslassen wird der geöffnete Chart 2 s grau mit Lade-Rad */
const cs=document.createElement('style');cs.textContent=`#cld{position:fixed;z-index:41;background:#0f0f0f;pointer-events:none;opacity:0;transition:opacity .18s;display:none}#cld.on{opacity:1}
#cld .w{position:absolute;left:50%;top:50%;width:36px;height:36px;margin:-18px 0 0 -18px}#cld i{position:absolute;left:15.5px;top:0;width:5px;height:12px;border-radius:2.5px;background:#8d9097;transform-origin:2.5px 18px;opacity:.22;animation:cldo .8s linear infinite}
@keyframes cldo{0%{opacity:.95}100%{opacity:.22}}`;document.head.appendChild(cs);
const cl_=document.createElement('div');cl_.id='cld';cl_.innerHTML='<div class="w">'+[0,1,2,3,4,5,6,7].map(i=>`<i style="transform:rotate(${i*45}deg);animation-delay:${(i-8)*0.1}s"></i>`).join('')+'</div>';document.body.appendChild(cl_);
let craf=0,cend=0;
function chartLoad(){const c=document.getElementById('cpc');if(!c)return;cend=performance.now()+2000;cl_.style.display='block';requestAnimationFrame(()=>cl_.classList.add('on'));cancelAnimationFrame(craf);
const f=now=>{const e=document.getElementById('cpc');if(!e||now>cend){cl_.classList.remove('on');setTimeout(()=>{if(performance.now()>cend)cl_.style.display='none'},200);return}
const r=e.getBoundingClientRect();Object.assign(cl_.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});craf=requestAnimationFrame(f)};craf=requestAnimationFrame(f)}
})();
