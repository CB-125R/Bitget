/* „Schnelle Order“: Tipp auf ⊕ an der Fadenkreuz-Preisbox im großen Chart */
let QO=null;
function kdQuick(px){const s=U.sym,k=fxK(s);QO={tab:'open',px:String(+(+px).toFixed(k)),mk:0,pct:0,qty:''};sheet(`${fxGrab}<div id="qo"></div>`);qoDraw()}
function qoMax(sd){const p=QO.mk?P[U.sym].p:num(QO.px);return fxMax(sd,p)}
function qoQ(sd){const d=fxD(U.sym);if(QO.tab=='open'){if(QO.pct>0&&!QO.qty)return fxFl(qoMax(sd)*QO.pct/100,d);return fxFl(num(QO.qty),d)}const q=fxPosOf(sd);return q?(QO.pct>=100?q.q:fxFl(q.q*QO.pct/100,d)):0}
function qoDraw(){const e=document.getElementById('qo');if(!e)return;const s=U.sym,k=fxK(s),d=fxD(s),op=QO.tab=='open',p=QO.mk?P[s].p:num(QO.px),
tb=(t,l)=>`<span class="${QO.tab==t?'on':''}" onclick="QO.tab='${t}';QO.pct=0;QO.qty='';qoDraw()">${l}</span>`,
lq=fxPosOf('L'),sq=fxPosOf('S');
let amt,sub,btn;
if(op){const cL=qoQ('L')*p/fxLev('L'),cS=qoQ('S')*p/fxLev('S');
amt=`<div class="qoin"><input id="qoq" inputmode="decimal" placeholder="Betrag" value="${QO.qty?QO.qty:QO.pct>0?QO.pct+'%':''}" oninput="QO.qty=this.value;QO.pct=0;qoUp()"><b>${s} <svg width="10" height="6" viewBox="0 0 10 6"><path d="M0 0h10L5 6z" fill="currentColor"/></svg></b></div>`;
sub='';btn=`<button class="b bu" onclick="qoGo('L')">Kaufen · ${fxLev('L')}x<small>${f(cL,2)} USDT</small></button><button class="b br" onclick="qoGo('S')">Verkaufen · ${fxLev('S')}x<small>${f(cS,2)} USDT</small></button>`}
else{amt=`<div class="qoin"><small>Betrag(${s})</small><input id="qoq" inputmode="numeric" value="${QO.pct}%" oninput="QO.pct=Math.max(0,Math.min(100,num(this.value)));qoUp(1)"></div>`;
sub=`<div class="qosub">≈ <span class="cu">${f(lq?qoQ('L'):0,d)}</span> / <span class="cr">${f(sq?qoQ('S'):0,d)}</span> ${s}</div>`;
btn=`<button class="b bu" onclick="qoGo('S')">Short schließen · ${fxLev('S')}x</button><button class="b br" onclick="qoGo('L')">Long schließen · ${fxLev('L')}x</button>`}
e.innerHTML=`<div class="qoh"><b>Schnelle Order</b><span>Einstellung</span><i></i><span onclick="cl();kdClose&&kdClose();go('trade',U.sym)">Futures ›</span></div>
<div class="qotb">${tb('open','Öffnen')}${tb('close','Schließen')}</div>
<div class="qorow"><div class="qoin qop"><small>Preis</small><input id="qopx" inputmode="decimal" value="${QO.mk?'':QO.px}" placeholder="${QO.mk?'Marktpreis':''}" oninput="QO.px=this.value;QO.mk=0;qoUp()"><em>≈€${f((p||0)*EUR,2)}</em></div><span class="qomk ${QO.mk?'on':''}" onclick="QO.mk=QO.mk?0:1;if(!QO.mk&&!num(QO.px))QO.px=String(P[U.sym].p);qoDraw()">Marktpreis</span></div>
${amt}${sub}${rng('qorg',0,100,1,QO.pct,[0,25,50,75,100],'qoSl','%')}
<div class="qoav">Verfügbar: <b>${f(fAv(),4)} USDT</b></div><div class="qobt">${btn}</div>`}
function qoSl(v){QO.pct=+v;QO.qty='';const i=document.getElementById('qoq');if(i)i.value=v>0||QO.tab=='close'?v+'%':'';qoUp(1)}
function qoUp(){const ae=document.activeElement,a=ae&&ae.id,pos=a&&ae.selectionStart;qoDraw();if(a&&a!='qorg'){const el=document.getElementById(a);if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(_){}}}}
function qoGo(sd){const s=U.sym,p=QO.mk?P[s].p:num(QO.px);if(!(p>0))return toast('Preis eingeben');const q=qoQ(sd);if(!(q>0))return toast(QO.tab=='open'?'Betrag eingeben':'Prozent wählen');
if(QO.tab=='open'){const sv={fmt:U.fmt,px:U.px,qty:U.qty,fpct:U.fpct,unit:U.unit,tpon:U.tpon};U.fmt=QO.mk?'Markt':'Limit';U.px=String(p);U.qty=String(q);U.fpct=null;U.unit=s;U.tpon=0;cl();try{fxOpenBtn(sd)}finally{Object.assign(U,sv)}return}
const pq=fxPosOf(sd);if(!pq)return toast('Keine '+(sd=='L'?'Long':'Short')+'-Position');cl();
if(S.fmode){return QO.pct>=100?fClose([pq.id],'Position schließen'):fPart(pq.id,q,P[s].p)}
const sv={cfmt:U.cfmt,cpx:U.cpx,cq:U.cq,cfp:U.cfp};U.cfmt=QO.mk?'Markt':'Limit';U.cpx=String(p);U.cfp=QO.pct;U.cq='';try{fxCloseGo(sd)}finally{Object.assign(U,sv)}}
(function(){const s=document.createElement('style');s.textContent=`#qo .qoh{display:flex;align-items:center;gap:10px;margin:4px 0 16px}#qo .qoh b{font-size:19px;margin-right:auto}#qo .qoh span{color:#a9acb3;font-size:13.5px}#qo .qoh i{width:1px;height:14px;background:#3a3d44}
#qo .qotb{display:flex;background:#1b1c20;border-radius:9px;padding:3px;margin-bottom:10px}#qo .qotb span{flex:1;text-align:center;padding:8px 0;border-radius:7px;color:#8a8e97;font-size:14.5px}#qo .qotb span.on{background:#3a3c42;color:#fff}
#qo .qorow{display:flex;gap:8px}#qo .qoin{position:relative;background:#1b1c20;border-radius:10px;padding:8px 12px;margin-bottom:8px;display:flex;flex-direction:column;flex:1}#qo .qoin small{color:#8a8e97;font-size:11.5px}#qo .qoin input{background:none;border:0;color:#fff;font-size:17px;padding:2px 0;outline:none;width:100%}
#qo .qoin em{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-style:normal;color:#8a8e97;font-size:12.5px}#qo .qoin>b{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-weight:500;font-size:15px;display:flex;gap:6px;align-items:center}#qo .qoin:not(.qop)>input{padding:9px 0}
#qo .qomk{background:#1b1c20;border-radius:10px;width:84px;display:flex;align-items:center;justify-content:center;font-size:13.5px;margin-bottom:8px;color:#c9ccd2}#qo .qomk.on{color:#fff;box-shadow:inset 0 0 0 1px #fff}
#qo .qosub{color:#8a8e97;font-size:12px;margin:-2px 0 6px}#qo .qoav{color:#8a8e97;font-size:12.5px;margin:12px 0 16px}#qo .qoav b{color:#fff;font-weight:500}
#qo .qobt{display:flex;gap:10px}#qo .qobt .b{flex:1;height:44px;border-radius:10px;font-size:15px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15}#qo .qobt .b small{font-size:11px;opacity:.85}`;document.head.appendChild(s)})();
