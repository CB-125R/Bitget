/* Eigene Zahlentastatur (iPhone-Optik) mit „Abgeschlossen“-Leiste.
   Betrags-/Mengenfelder: Leiste mit „Min. Order-Größe …“ links, Preisfelder: nur Glas-Pille „Abgeschlossen“. */
(function(){
const SEL='input[inputmode=decimal],input[inputmode=numeric]';
const fix=r=>{if(!r||r.nodeType!=1)return;const a=r.matches&&r.matches(SEL)?[r]:[];r.querySelectorAll&&r.querySelectorAll(SEL).forEach(i=>a.push(i));a.forEach(i=>{i.setAttribute('data-kp','1');i.setAttribute('inputmode','none')})};
fix(document.documentElement);
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(fix))).observe(document.documentElement,{childList:true,subtree:true});
const st=document.createElement('style');st.textContent=`#kp{position:fixed;left:0;right:0;bottom:0;z-index:2000;transform:translateY(105%);transition:transform .24s cubic-bezier(.2,.8,.2,1);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#kp.on{transform:none}
#kp .kb{display:flex;align-items:center;justify-content:space-between;height:44px;padding:0 16px;background:#131416;color:#7b7e86;font-size:15px}#kp .kb b{color:#5ab9d8;font-size:17px;font-weight:500}
#kp .kl{display:flex;justify-content:flex-end;padding:0 16px;margin-bottom:-2px;position:relative;z-index:1}#kp .kl b{background:rgba(26,27,30,.62);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);border:1px solid rgba(255,255,255,.13);border-radius:24px;height:46px;line-height:44px;padding:0 24px;color:#5ab9d8;font-size:17px;font-weight:500}
#kp .kg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#1b1c1e;border-radius:24px 24px 0 0;border:1px solid #2a2b2f;border-bottom:0;padding:22px 5px calc(10px + env(safe-area-inset-bottom,0px))}
#kp .k{height:48px;border-radius:9px;background:#3e3e40;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:27px;line-height:27px;font-family:-apple-system,system-ui,sans-serif}#kp .k small{color:#fff;font-size:10.5px;line-height:11px;letter-spacing:2.2px;margin-top:2px;font-weight:500}
#kp .k.n{background:none}#kp .k.p{background:#5a5a5d}#kp .k.n.p{background:#2c2c2e}body.kpo #app{padding-bottom:calc(130px + var(--kph,300px))}`;document.head.appendChild(st);
const el=document.createElement('div');el.id='kp';
const L={2:'ABC',3:'DEF',4:'GHI',5:'JKL',6:'MNO',7:'PQRS',8:'TUV',9:'WXYZ'};
const keys=[1,2,3,4,5,6,7,8,9,',',0,'⌫'].map(k=>k=='⌫'?`<div class="k n" data-k="b"><svg width="34" height="26" viewBox="0 0 34 26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M10.5 1.5h19a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3h-19L1.5 13z"/><path d="M15.5 8.5l9 9M24.5 8.5l-9 9"/></svg></div>`:k==','?`<div class="k n" data-k=","><span style="font-size:30px;margin-top:6px">,</span></div>`:`<div class="k" data-k="${k}">${k}${L[k]?`<small>${L[k]}</small>`:''}</div>`).join('');
el.innerHTML=`<div id="kh"></div><div class="kg">${keys}</div>`;document.body.appendChild(el);
let cur=null,sh=null,rep=0,rep2=0;
const qty=i=>{const p=(i.getAttribute('placeholder')||'')+' '+((i.parentNode.querySelector&&i.parentNode.querySelector('.lb2')||{}).textContent||'');return /^\s*(Betrag|Menge|Größe)/i.test(p)||/^(qt|cqt|eo_q|te_q|pa_q|tt_q|mga)$/.test(i.id)};
function minTxt(i){try{const s=U.sym,mn=(typeof FX!='undefined'?FX.min:.0001);let u=s,v=mn;if(i.id=='qt'&&U.unit&&U.unit!='BTC'){const p=P[s].p;u='USDT';v=U.unit=='KOSTEN'?mn*p/(S.lev||1):mn*p}
return 'Min. Order-Größe  '+(u=='USDT'?(+v.toFixed(2)):v)+' '+u}catch(e){return 'Min. Order-Größe'}}
function head(i){const h=document.getElementById('kh');h.innerHTML=qty(i)?`<div class="kb"><span>${minTxt(i)}</span><b>Abgeschlossen</b></div>`:`<div class="kl"><b>Abgeschlossen</b></div>`}
function fit(){if(!cur)return;const H=el.offsetHeight;document.documentElement.style.setProperty('--kph',H+'px');const r=cur.getBoundingClientRect(),lim=innerHeight-H-10;
const s=cur.closest&&cur.closest('.sh');if(s){if(sh&&sh!==s){sh.style.transform=''}sh=s;const cs=+(s.dataset.sy||0),d=Math.max(0,r.bottom+cs-lim);s.dataset.sy=d;s.style.transition='transform .22s';s.style.transform=d>0?`translateY(${-d}px)`:''}
else if(r.bottom>lim||r.top<60){const a=document.getElementById('app');if(a)a.scrollTop+=r.bottom-lim+14}}
function open(i){cur=i;head(i);document.body.classList.add('kpo');el.classList.add('on');setTimeout(fit,40);setTimeout(fit,280)}
function close(){cur=null;el.classList.remove('on');document.body.classList.remove('kpo');if(sh){sh.style.transform='';sh.dataset.sy=0;sh=null}}
document.addEventListener('focusin',e=>{const t=e.target;if(t&&t.tagName=='INPUT'&&t.getAttribute('data-kp'))open(t)});
document.addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(!(a&&a.tagName=='INPUT'&&a.getAttribute('data-kp')))close()},80));
setInterval(()=>{if(cur&&!document.body.contains(cur))close()},400);
function press(k){const i=cur;if(!i||!document.body.contains(i))return;let s=i.selectionStart,e=i.selectionEnd;if(s==null){s=e=i.value.length}
if(k=='b'){if(s==e&&s>0)s--;if(s==e)return;i.setRangeText('',s,e,'end')}
else{if(k==','){k='.';if(i.value.includes('.')&&s==e)return}i.setRangeText(String(k),s,e,'end')}
i.dispatchEvent(new Event('input',{bubbles:true}))}
const stop=()=>{clearTimeout(rep);clearInterval(rep2);document.querySelectorAll('#kp .p').forEach(x=>x.classList.remove('p'))};
function down(e){const t=e.target.closest&&e.target.closest('.k');if(t){e.preventDefault();t.classList.add('p');const k=t.dataset.k;press(k);if(k=='b'){rep=setTimeout(()=>{rep2=setInterval(()=>press('b'),70)},420)}return}
if(e.target.closest&&e.target.closest('#kh')&&e.target.closest('b')){e.preventDefault();if(cur)cur.blur()}else e.preventDefault()}
el.addEventListener('touchstart',down,{passive:false});el.addEventListener('mousedown',down);
['touchend','touchcancel','mouseup','mouseleave'].forEach(n=>el.addEventListener(n,stop));
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target&&e.target.getAttribute&&e.target.getAttribute('data-kp'))e.target.blur()});
})();
