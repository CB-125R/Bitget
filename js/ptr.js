/* Pull-to-Refresh (nur Optik, lädt nichts neu): ganz oben weiter nach unten ziehen →
   Inhalt unter der Kopfzeile trennt sich weich, ein Symbol dreht sich ein, beim Loslassen kurze Lade-Animation, dann schließt sich die Lücke. */
(function(){
const st=document.createElement('style');st.textContent=`#pbr{position:fixed;left:50%;width:30px;height:30px;margin-left:-15px;pointer-events:none;z-index:7;opacity:0}
#pbr .pg{transform-origin:15px 15px;transition:none}#pbr .pa,#pbr .pb{transform-box:fill-box;transform-origin:50% 50%;transition:transform .25s ease}
#pbr.prs .pg{animation:ptrs .62s cubic-bezier(.45,.05,.55,.95) infinite}#pbr.prs .pa{transform:translate(-1px,2.5px) rotate(45deg) scale(.58,1.5)}#pbr.prs .pb{transform:translate(1px,-2.5px) rotate(45deg) scale(.58,1.5)}
@keyframes ptrs{to{transform:rotate(360deg)}}`;document.head.appendChild(st);
const sp=document.createElement('div');sp.id='pbr';
sp.innerHTML='<svg width="30" height="30" viewBox="0 0 30 30"><g class="pg"><rect class="pa" x="7" y="9.2" width="11" height="4.2" rx="2.1" fill="#c9cbd1" transform="rotate(-28 12.5 11.3)"/><rect class="pb" x="12" y="16.6" width="11" height="4.2" rx="2.1" fill="#c9cbd1" transform="rotate(-28 17.5 18.7)"/></g></svg>';
document.body.appendChild(sp);const g=sp.querySelector('.pg');
const app=document.getElementById('app'),pgEl=()=>document.getElementById('pg');
let y0=0,x0=0,arm=0,act=0,d=0,busy=0,mv=[],top0=0;
const rub=x=>78*(1-Math.exp(-x/150));
function split(){const p=pgEl();if(!p)return[];const k=[...p.children];let i=k.findIndex(c=>c.classList.contains('hfix'));if(i<0)i=0;return k.slice(i+1)}
function setD(v,anim){d=v;mv=split();mv.forEach(el=>{el.style.transition=anim?'transform .34s cubic-bezier(.2,.8,.2,1)':'none';el.style.transform=v>0.5?`translateY(${v}px)`:''});
const pr=Math.min(1,v/52);sp.style.transition=anim?'opacity .25s, top .34s cubic-bezier(.2,.8,.2,1)':'none';sp.style.top=(top0+v/2-15)+'px';
if(!sp.classList.contains('prs')){sp.style.opacity=String(Math.max(0,(v-8)/40));g.style.transform=`rotate(${-150+150*pr}deg) scale(${.55+.45*pr})`}}
function clear(){mv.forEach(el=>{el.style.transition='';el.style.transform=''});mv=[]}
function back(){setD(0,1);setTimeout(()=>{if(!act&&!busy&&d==0)clear()},380)}
function refresh(){busy=1;setD(56,1);g.style.transform='';sp.style.opacity='1';sp.classList.add('prs');
setTimeout(()=>{sp.classList.remove('prs');g.style.transition='transform .25s';g.style.transform='rotate(0deg) scale(1)';setTimeout(()=>{g.style.transition='';sp.style.transition='opacity .2s';sp.style.opacity='0';setTimeout(()=>{busy=0;back()},120)},260)},1250)}
new MutationObserver(()=>{if((act||busy)&&d>0)setD(d,0)}).observe(document.body,{childList:true,subtree:false});
const pgo=pgEl();if(pgo)new MutationObserver(()=>{if((act||busy)&&d>0)setD(d,0)}).observe(pgo,{childList:true});
app.addEventListener('touchstart',e=>{arm=0;act=0;if(busy||e.touches.length>1||document.getElementById('ov')||document.body.classList.contains('kpo')||app.scrollTop>0)return;
const t=e.target;if(t.closest&&t.closest('.cht,#cpc,input,textarea,select,.nav'))return;const s=split()[0];if(!s)return;top0=s.getBoundingClientRect().top;
y0=e.touches[0].clientY;x0=e.touches[0].clientX;arm=1},{passive:true});
app.addEventListener('touchmove',e=>{if(!arm)return;const t=e.touches[0],dy=t.clientY-y0,dx=t.clientX-x0;
if(!act){if(app.scrollTop>0||dy<-4||Math.abs(dx)>Math.abs(dy)+6){arm=0;return}if(dy>6){act=1;y0=t.clientY-6}else return}
if(e.cancelable)e.preventDefault();setD(rub(Math.max(0,t.clientY-y0)),0)},{passive:false});
const end=()=>{if(!act){arm=0;return}act=0;arm=0;if(d>=46)refresh();else back()};
app.addEventListener('touchend',end,{passive:true});app.addEventListener('touchcancel',end,{passive:true});
})();
