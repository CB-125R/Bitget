/* Großer Chart: offene Position mit TP/SL-Kästchen, Linien ziehen, danach TP- bzw. SL-Menü */
window.KDG=null;window.KDT=null;
function kdPosSvg(q,o){const{pw,cy,fp,L,un,roi,c,yy,yr,top,bot}=o,inV=v=>{const t=yr(v);return t>=top+2&&t<=bot-2},k=fxK(q.s),qs=String(+q.q.toFixed(4)),cw=t=>t.length*5.6+12,H=17;let s='',x=4;
const box=(t,fill,col,w)=>{const r=`<rect x="${x}" y="${yy-H/2}" width="${w}" height="${H}" rx="4" fill="${fill}" stroke="${col}" stroke-width=".9"/><text x="${x+w/2}" y="${yy+3.8}" fill="${fill==col?'#fff':col}" font-size="10.5" text-anchor="middle">${t}</text>`;const b={x1:x,x2:x+w};x+=w+3;return [r,b]};
const t1=(L?'Long':'Short')+(roi>=0?'+':'')+roi.toFixed(2)+'%',w1=cw(t1),w2=cw(qs);let r;
s+=`<rect x="4" y="${yy-H/2}" width="${w1+w2}" height="${H}" rx="4" fill="#0b0c0e" stroke="${c}" stroke-width=".9"/><path d="M8 ${yy-H/2}h${w1-4}v${H}h-${w1-4}a4 4 0 0 1 -4 -4v-${H-8}a4 4 0 0 1 4 -4z" fill="${c}"/><text x="${4+w1/2}" y="${yy+3.8}" fill="#fff" font-size="10.5" text-anchor="middle">${t1}</text><text x="${4+w1+w2/2}" y="${yy+3.8}" fill="${c}" font-size="10.5" text-anchor="middle">${qs}</text>`;
KDH.push({id:q.id,k:'pos',x1:4,x2:4+w1+w2,y:yy});x=4+w1+w2+3;
const drag=KDG&&KDG.id==q.id?KDG:null;
['tp','sl'].forEach(kd=>{if(KDT!=q.id||drag)return;const t=kd.toUpperCase();r=box(t,'#0b0c0e',c,24);s+=r[0];KDH.push({id:q.id,k:kd,x1:r[1].x1,x2:r[1].x2,y:yy})});
const xe=x;if(!inV(q.e)){s='';KDH=KDH.filter(h=>h.id!=q.id)}else s=`<line x1="${xe}" x2="${pw-66}" y1="${yy}" y2="${yy}" stroke="${c}" stroke-width="1" stroke-dasharray="3 3"/>`+s+`<rect x="${pw-58}" y="${yy-8}" width="56" height="16" rx="4" fill="#0b0c0e" stroke="${c}" stroke-width=".9"/><text x="${pw-30}" y="${yy+3.6}" fill="${c}" font-size="10" text-anchor="middle">${fp(q.e)}</text>`;RTY.push(yy);
const cx=pw*.77;
const line=(kd,px,act,pq_,pid)=>{const tp=kd=='tp',col=tp?'#4fb4d6':'#ea4579',y2=cy(px),lab=`${tp?'TP':'SL'} ${L?'Long':'Short'} schließen`,lq=pq_>0&&pq_<q.q?String(+pq_.toFixed(4)):qs,w1=lab.length*5.4+14,w2=lq.length*5.6+10;RTY.push(y2);
let h=`<line x1="${w1+w2+8}" x2="${pw-60}" y1="${y2}" y2="${y2}" stroke="${col}" stroke-width="${act?1:.7}" ${act?'':'stroke-dasharray="4 3"'}/><rect x="4" y="${y2-8.5}" width="${w1+w2}" height="17" rx="4" fill="#0b0c0e" stroke="${col}" stroke-width=".9"/><text x="11" y="${y2+3.8}" fill="${col}" font-size="10.5">${lab}</text><text x="${w1+6}" y="${y2+3.8}" fill="${col}" font-size="10.5">${lq}</text><rect x="${pw-58}" y="${y2-8}" width="56" height="16" rx="4" fill="#0b0c0e" stroke="${col}" stroke-width=".9"/><text x="${pw-30}" y="${y2+3.6}" fill="${col}" font-size="10" text-anchor="middle">${fp(px)}</text>`;
KDH.push({id:q.id,k:kd,x1:4,x2:w1+w2+6,y:y2,ln:1,pid},{id:q.id,k:kd,x1:pw-60,x2:pw,y:y2,ln:1,pid});
if(act){h+=`<line x1="${cx}" x2="${cx}" y1="${Math.min(yy,y2)}" y2="${Math.max(yy,y2)}" stroke="${col}" stroke-width="1"/><circle cx="${cx}" cy="${y2}" r="3.2" fill="${col}"/><circle cx="${cx}" cy="${yy}" r="3" fill="#0b0c0e" stroke="${col}"/>`;
const mq=pq_>0&&pq_<q.q?pq_:q.q,pn=(L?px-q.e:q.e-px)*mq,ro=pn/(fxIM(q)*mq/q.q)*100;h+=tip(y2,`Geschätzter Gewinn`,`${pn>=0?'+':''}${f(pn,4)}USDT(${ro>=0?'+':''}${f(ro)}%)`,pn>=0,`${tp?'TP':'SL'}-Menge`,lq+q.s)}
return h};
const LS=kdList(q);LS.forEach(e=>{const act=drag&&drag.k==e.k&&drag.pid==e.pid;if(!act&&inV(e.px))s+=line(e.k,e.px,0,e.q,e.pid)});
if(drag&&drag.k!='pos'){const e=LS.find(e=>e.k==drag.k&&e.pid==drag.pid);s+=line(drag.k,drag.px,1,e?e.q:(drag.pid=='new'?q.q:(drag.k=='tp'?q.tq:q.sq)),drag.pid)}
if(KDT==q.id&&!drag&&inV(q.e))s+=tip(yy,'Aktueller Gewinn',`${un>=0?'+':''}${f(un,4)}USDT(${roi>=0?'+':''}${f(roi)}%)`,un>=0,'Betrag',qs+q.s);
return s}
/* alle TP/SL einer Position: Haupt-TP/SL (pid null) + beliebig viele weitere (q.ptp) */
function kdList(q){const a=[];if(q.tp)a.push({k:'tp',px:q.tp,q:q.tq||0,pid:null});if(q.sl)a.push({k:'sl',px:q.sl,q:q.sq||0,pid:null});(q.ptp||[]).forEach(e=>a.push({k:e.type=='TP'?'tp':'sl',px:e.trig,q:e.q,pid:String(e.id)}));return a}
function tip(y,l1,v1,up,l2,v2){const w=Math.min(innerWidth-20,(l1.length+v1.length)*6.1+22),dn=y-50<30,yt=dn?y+15:y-50;return `<g><rect x="4" y="${yt}" width="${w}" height="36" rx="7" fill="#f1f2f4"/><path d="${dn?`M18 ${yt}l6 -6 6 6z`:`M18 ${yt+36}l6 6 6-6z`}" fill="#f1f2f4"/><text x="12" y="${yt+15}" font-size="10.5" fill="#222">${l1}  <tspan fill="${up?'#17a3c9':'#e8336f'}">${v1}</tspan></text><text x="12" y="${yt+29}" font-size="10.5" fill="#222">${l2}  <tspan fill="#222">${v2}</tspan></text></g>`}
/* Während TP/SL gezogen wird: Seite und Chart dahinter festhalten */
function kdLock(on){const el=document.getElementById('kd');if(!el)return;el.style.overflow=on?'hidden':'';el.style.touchAction=on?'none':'';const c=document.getElementById('kdc');if(c)c.style.touchAction=on?'none':''}
addEventListener('touchcancel',()=>{if(window.KDG){KDG=null;kdLock(0);if(window.kdPaint)kdPaint()}},true);
/* Gesten */
(function(){let d=null;const loc=e=>{const c=document.getElementById('kdc');if(!c)return null;const r=c.getBoundingClientRect(),t=e.touches[0]||e.changedTouches[0];return{x:t.clientX-r.left,y:t.clientY-r.top}};
const pxAt=y=>{const Y=window.KDY;if(!Y)return 0;return Y.mx-(y-Y.top)/(Y.bot-Y.top)*(Y.mx-Y.mn)};
let OC=null;addEventListener('touchstart',e=>{d=null;OC=null;if(KDT&&e.touches.length==1){const t=e.touches[0],pp=loc(e),hit=pp&&e.target.closest&&e.target.closest('#kdc')&&(window.KDH||[]).some(h=>pp.x>=h.x1&&pp.x<=h.x2&&Math.abs(pp.y-h.y)<11);if(!hit)OC={x:t.clientX,y:t.clientY}}if(!document.getElementById('kd')||!e.target.closest||!e.target.closest('#kdc')||e.touches.length>1)return;const p=loc(e);if(!p)return;
const hx=(window.KDH||[]).filter(h=>p.x>=h.x1&&p.x<=h.x2&&Math.abs(p.y-h.y)<11).length;if(!hx&&p.x>(document.getElementById('kdc').clientWidth-62)){if(typeof G!='undefined')G=null;if(typeof LPT!='undefined')clearTimeout(LPT);d={k:'vz',y0:p.y,v0:CV.vz||1};return}
const h=(window.KDH||[]).filter(h=>p.x>=h.x1&&p.x<=h.x2&&Math.abs(p.y-h.y)<11).sort((a,b)=>(b.ln?0:1)-(a.ln?0:1))[0];if(!h)return;
if(typeof G!='undefined')G=null;if(typeof LPT!='undefined')clearTimeout(LPT);const q=S.pos.find(x=>x.id==h.id);if(!q)return;
const pid=h.ln?h.pid:(q[h.k]?'new':null),ent=h.ln&&h.pid?(q.ptp||[]).find(x=>String(x.id)==h.pid):null;
d={id:h.id,k:h.k,y0:p.y,mv:0,q,ln:h.ln,pid};if(h.k!='pos'){KDG={id:h.id,k:h.k,pid,px:h.ln?(ent?ent.trig:q[h.k]):q.e};KDT=null;kdLock(1);kdPaint()}},{capture:true,passive:true});
document.addEventListener('touchmove',e=>{if(!d||d.k=='pos')return;if(e.cancelable)e.preventDefault();e.stopPropagation();const p=loc(e);if(d.k=='vz'){CV.vz=Math.max(.25,Math.min(6,d.v0*Math.exp((p.y-d.y0)/180)));kdPaint();return}d.mv=Math.max(d.mv,Math.abs(p.y-d.y0));const k=fxK(d.q.s);KDG.px=+pxAt(p.y).toFixed(k);kdPaint()},{capture:true,passive:false});
document.addEventListener('touchend',e=>{if(d&&d.k!='vz'&&d.k!='pos'&&e.cancelable)e.preventDefault();if(OC){const t=e.changedTouches[0];if(Math.hypot(t.clientX-OC.x,t.clientY-OC.y)<10&&KDT){KDT=null;kdPaint()}OC=null}if(!d)return;const D=d;d=null;if(D.k=='vz')return;if(D.k=='pos'){KDT=KDT==D.id?null:D.id;kdPaint();return}
kdLock(0);const q=D.q,L=fxL(q),tp=D.k=='tp';let px=KDG.px;if(D.mv<5&&!D.ln){const n=(q.ptp||[]).filter(x=>x.type==(tp?'TP':'SL')).length+(q[D.k]?1:0);px=P[q.s].p*(1+((L==tp)?1:-1)*.01*(n+1))}KDG=null;kdPaint();kdOneSheet(q.id,D.k,+(+px).toFixed(fxK(q.s)),D.pid)},{capture:true,passive:false});
})();
/* Einzelnes TP- bzw. SL-Menü (Bestätigen speichert über das normale TP/SL) */
function kdOneSheet(id,kind,px,pid){const q=S.pos.find(x=>x.id==id);if(!q)return;fxNorm(q);const k=fxK(q.s);const ent=pid&&pid!='new'?(q.ptp||[]).find(x=>String(x.id)==pid):null;
fxTS={id,tab:'all',tp:q.tp?String(+q.tp.toFixed(k)):'',sl:q.sl?String(+q.sl.toFixed(k)):'',tp0:q.tp?String(+q.tp.toFixed(k)):'',sl0:q.sl?String(+q.sl.toFixed(k)):'',src:q.tpS=='M'?'Mark':'Letzter',add:null,one:kind,had:!!q[kind]};
fxTS.pid=pid||null;if(pid){fxTS.had=!!ent;fxTS[kind]=ent?String(+ent.trig.toFixed(k)):''}fxTS.px0=fxTS[kind];fxTS[kind]=String(px);fxTS.tr={trg:'',cb:'',q:''};fxTS.mmr='';const pq=ent?ent.q:pid=='new'?0:(kind=='tp'?q.tq:q.sq);fxTS.oq=String(+(pq>0&&pq<q.q?pq:q.q).toFixed(fxD(q.s)));fxTS.oq0=fxTS.oq;fxTS[kind+'0']=fxTS.px0;kdOneDraw()}
function kdOqHint(){const q=fxTsPos();if(!q)return '';const kind=fxTS.one,v=num(fxTS[kind]),k=fxK(q.s),d=fxD(q.s),oq=Math.min(q.q,num(fxTS.oq)||0),L=fxL(q),tp=kind=='tp',g=(L?tp:!tp)?'≥':'≤';let h=`Positionsgröße: <span style="color:#fff">${f(q.q,d)} ${q.s}</span>`;
if(v&&oq>0){const pn=(L?v-q.e:q.e-v)*oq,ro=pn/(fxIM(q)*oq/q.q)*100,c=pn>=0?'#17a3c9':'#e8336f';h+=`<br>Wenn der Letzter Preis <span style="color:#fff">${g}${f(v,k)} USDT</span> erreicht, wird die Position (<span style="color:#fff">${f(oq,d)} ${q.s}</span>) beim <span style="color:#fff">Bester Ausführungspreis</span> geschlossen. Der geschätzte Gewinn ist <span style="color:${c}">${pn>=0?'':'-'}${f(Math.abs(pn),4)} USDT (${ro>=0?'+':''}${f(ro)}%)</span>.`}return h}
function kdOqUp(){const h=$('#kd_oh');if(h)h.innerHTML=kdOqHint();if(typeof fxTsBtn=='function')fxTsBtn()}
function kdOq(v){const q=fxTsPos();fxTS.oq=v;const r=$('#rg_oq');if(r&&q){const i=r.querySelector('input');i.value=Math.min(100,num(v)/q.q*100);rgi(i,1)}kdOqUp()}
function kdOqSl(v){const q=fxTsPos();if(!q)return;const d=fxD(q.s);let x=Math.floor(q.q*v/100*Math.pow(10,d))/Math.pow(10,d);if(v>=100)x=q.q;fxTS.oq=v>0?String(+x.toFixed(d)):'';const e=$('#kd_oq');if(e)e.value=fxTS.oq;kdOqUp()}
function kdOneDraw(){const q=fxTsPos();if(!q)return cl();const kind=fxTS.one,k=fxK(q.s),p=P[q.s].p,L=fxL(q),tp=kind=='tp';
const title=(tp?'Take Profit':'Stop Loss')+(fxTS.had?' ändern':' hinzufügen'),row=(l,v,c)=>`<div class="ln" style="height:26px"><span class="mu">${l}</span><span ${c?`style="color:${c}"`:''}>${v}</span></div>`;
sheet(`${fxGrab}<div class="ln" style="margin:2px 0 12px"><b style="font-size:21px">${title}</b><span onclick="cl()"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M3 3l14 14M17 3L3 17" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg></span></div>
<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px"><b style="font-size:16px">${q.s}USDT</b><span class="kdtag cr">${L?'Long':'Short'} schließen</span><span class="kdtag cr">${q.lev}x</span><span class="kdtag">${q.mode||'Isolated'}</span></div>
${row('Letzter Preis',f(p,k))}${row('Richtpreis',f(p*(1-.0002),k))}${row('Eintrittspreis',f(q.e,k))}${row('Geschätzter Liq.-Preis',f(fxLiq(q),k),'#f5a623')}
${fxTpBlk(kind).replace(/<div id="hh_(tp|sl)">[\s\S]*?<\/div>$/,'<div id="hh_$1"></div>').replace(/<div class="ln" style="margin:18px 0 8px"><b style="font-size:16px">([^<]*)<\/b>/,'<div class="ln" style="margin:18px 0 8px"><b style="font-size:17px">$1</b><span style="display:flex;align-items:center;gap:14px;color:var(--mu)"><span onclick="fxTS.'+kind+'=\'\';kdOneDraw()">🗑</span><span style="width:1px;height:18px;background:var(--ln)"></span><label style="display:flex;align-items:center;gap:6px;color:#fff"><i style="width:16px;height:16px;border:1.5px solid #8d9097;border-radius:4px"></i>Limit</label></span>').replace(/<span onclick="fxTS\.(tp|sl)='';fxTpDraw\(\)" style="color:var\(--mu\)">🗑<\/span>/,'')}
<div class="in" style="margin-top:12px"><small class="lb2">Betrag(${q.s})</small><input id="kd_oq" value="${fxTS.oq}" inputmode="decimal" oninput="kdOq(this.value)"></div>${rng('rg_oq',0,100,1,Math.min(100,num(fxTS.oq)/q.q*100),[0,25,50,75,100],'kdOqSl','%')}
<div id="kd_oh" style="font-size:13px;color:var(--mu);margin:8px 0 0;line-height:1.45">${kdOqHint()}</div>
<button id="tsok" class="wbtn" style="margin-top:18px" onclick="kdOneOk()">Bestätigen</button>`);fxTsBtn()}
(function(){const o=window.fxTpDraw;window.fxTpDraw=function(){if(typeof fxTS!='undefined'&&fxTS&&fxTS.one)return kdOneDraw();return o.apply(this,arguments)};
const s=document.createElement('style');s.textContent=`.kdtag{font-size:12.5px;border:1px solid #3a3d44;border-radius:5px;padding:1px 6px;color:#d6d8dc}.kdtag.cr{border-color:#6b2b42;color:#ea4579}.kdsl{position:relative;display:flex;justify-content:space-between;align-items:center;height:22px;margin:8px 2px 0}.kdsl i{position:absolute;left:0;right:0;top:10px;height:2px;background:#fff}.kdsl b{position:relative;width:9px;height:9px;background:#fff;transform:rotate(45deg);border-radius:1px}.kdsl b.on{width:13px;height:13px}`;document.head.appendChild(s)})();

(function(){const s=document.createElement('style');s.textContent=`.cht{position:relative}#kdc::before{content:'';position:absolute;left:0;right:62px;top:26px;bottom:18px;background:url(chart-logo.jpeg) center/38% auto no-repeat;opacity:.16;pointer-events:none;z-index:0}#kdc>svg{position:relative;z-index:1}.cht>svg{position:relative;z-index:1}`;document.head.appendChild(s)})();

/* Bestätigen im einzelnen TP-/SL-Menü: Preis + Menge (Teilschließung) speichern */
function kdOneOk(){const q=fxTsPos();if(!q)return cl();const kind=fxTS.one,tp=kind=='tp',L=fxL(q),p=P[q.s].p,v=num(fxTS[kind]),d=fxD(q.s);let oq=+(Math.min(q.q,num(fxTS.oq)||0)).toFixed(d);
if(v&&!(oq>0))return toast('Betrag eingeben');if(v&&oq<FX.min)return toast('Mindestbetrag '+FX.min+' '+q.s);
if(v&&tp&&(L?v<=p:v>=p))return toast('Der Take-Profit-Kurs sollte '+(L?'>':'<')+' dem aktuellen Kurs sein');
if(v&&!tp&&(L?v>=p:v<=p))return toast('Der Stop-Loss-Kurs sollte '+(L?'<':'>')+' dem aktuellen Kurs sein');
const qk=tp?'tq':'sq',pq=v&&oq<q.q-1e-9?oq:0;let ch;
if(fxTS.pid){let pl=(q.ptp||[]).map(e=>({id:e.id,type:e.type,trig:e.trig,q:e.q,t:e.t}));if(fxTS.pid=='new'){if(v)pl.push({id:fxN(),type:tp?'TP':'SL',trig:v,q:oq,t:Date.now()})}else{const e=pl.find(x=>String(x.id)==fxTS.pid);if(e){if(v){e.trig=v;e.q=oq}else pl=pl.filter(x=>x!==e)}}ch={ptp:pl}}
else ch={[kind]:v||0,[qk]:pq};
if(S.fmode){const id=q.id,fc=ch.ptp?{pl:ch.ptp}:ch;cl();return ghOp(t=>repLine(t,id,fc),tp?'Take Profit':'Stop Loss').then(ok=>ok&&kdToast('Modifikation abgeschlossen'))}
Object.assign(q,ch);if(tp)q.tpS=fxTS.src=='Mark'?'M':'L';else q.slS=fxTS.src=='Mark'?'M':'L';q.u=Date.now();save();cl();kdToast('Modifikation abgeschlossen');R()}
(function(){const o=window.fxTsBtn;window.fxTsBtn=function(){if(typeof fxTS!='undefined'&&fxTS&&fxTS.one){const b=$('#tsok');const h=$('#kd_oh');if(h)h.innerHTML=kdOqHint();if(!b)return;const kd=fxTS.one,ch=fxTS[kd]!=fxTS[kd+'0']||fxTS.oq!=fxTS.oq0||!fxTS.had;b.style.background=ch?'#fff':'#3a3b40';b.style.color=ch?'#000':'#8a8e97';return}return o.apply(this,arguments)}})();

/* weiße Bestätigungs-Box mittig: blendet weich ein und wieder aus */
function kdToast(m){let t=document.getElementById('kdtoast');if(t)t.remove();t=document.createElement('div');t.id='kdtoast';t.textContent=m;document.body.appendChild(t);requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('on')));setTimeout(()=>{t.classList.remove('on');t.classList.add('off')},1500);setTimeout(()=>t.remove(),2100)}
(function(){const s=document.createElement('style');s.textContent=`#kdtoast{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) scale(.94);background:#f1f2f4;color:#111;font-size:16px;padding:13px 22px;border-radius:12px;z-index:9999;opacity:0;pointer-events:none;white-space:nowrap;transition:opacity .35s ease,transform .35s ease;box-shadow:0 6px 24px rgba(0,0,0,.35)}#kdtoast.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#kdtoast.off{opacity:0;transform:translate(-50%,-50%) scale(.97);transition:opacity .55s ease,transform .55s ease}`;document.head.appendChild(s)})();
