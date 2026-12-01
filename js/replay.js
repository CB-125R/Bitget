/* Zeitreise / Wiedergabe: Chart, Preise und Positionen laufen ab einem gewählten Zeitpunkt in Echtzeit */
let RP={key:'',min:0,nx:Infinity,busy:0,err:''};
const RC={},RHs={},RAN={};
const rpMinArr=s=>{const m=RC[s];if(!m)return[];if(!m.arr){m.arr=[...m.map.values()].sort((a,b)=>a[0]-b[0])}return m.arr};
const rpHist=(s,g,end)=>J('https://api.bitget.com/api/v2/spot/market/history-candles?symbol='+s+'USDT&granularity='+g+'&endTime='+Math.floor(end)+'&limit=200').then(r=>(r.data||[]).map(x=>[+x[0],+x[1],+x[2],+x[3],+x[4]]));
async function rpFetchMin(s,end){const rows=await rpHist(s,'1min',end);const m=RC[s]||(RC[s]={map:new Map(),hi:0,lo:Infinity,arr:null});rows.forEach(r=>m.map.set(r[0],r));if(rows.length){m.arr=null;const ts=rows.map(r=>r[0]);m.hi=Math.max(m.hi,Math.max(...ts));m.lo=Math.min(m.lo,Math.min(...ts))}return rows.length}
function rpPx(s,t){const a=rpMinArr(s);if(!a.length)return null;let lo=0,hi=a.length-1,i=-1;while(lo<=hi){const m=(lo+hi)>>1;if(a[m][0]<=t){i=m;lo=m+1}else hi=m-1}if(i<0)return null;const c=a[i],d=t-c[0];if(d>=6e4)return c[4];const f=d/6e4,pts=c[4]>=c[1]?[c[1],c[3],c[2],c[4]]:[c[1],c[2],c[3],c[4]],k=Math.min(2,Math.floor(f*3)),u=f*3-k;return pts[k]+(pts[k+1]-pts[k])*u}
const rpNow=()=>{const r=S.rp;if(!r||!r.on)return null;if(r.pause)return r.vp;return Math.min(Date.now(),r.t0+(Date.now()-r.w0)*(r.sp||1))};
function rpAct(){RPN=S.rp&&S.rp.on?rpNow:null}
/* Datei-Zustand zum virtuellen Zeitpunkt */
function rpFilter(r){if(!RPN)return r;const v=RPN();let nx=Infinity;const fut=[];
(r.fut||[]).forEach(o=>{if(o.t>v){nx=Math.min(nx,o.t);return}
if(o.x&&o.tx>v){nx=Math.min(nx,o.tx);const c=Object.assign({},o);c.x=0;c.tx=0;c.fee=c.q*c.e*FEE_T;c._cv=1;fut.push(c);return}fut.push(o)});
const mp=new Map(),out=[];fut.forEach(o=>{if(o.x){out.push(o);return}const k=[o.s,o.side,o.t,o.e,o.lev].join('|'),m=mp.get(k);if(!m){mp.set(k,o);out.push(o)}else if(m._cv||o._cv){const mg=x=>x.mg>0?x.mg:x.q*x.e/x.lev;m.mg=mg(m)+mg(o);m.q+=o.q;m.fee+=o.fee;m._cv=1}else out.push(o)});
RP.nx=nx;const lim=(r.lim||[]).filter(o=>{if(o.t>v){RP.nx=Math.min(RP.nx,o.t);return false}return true});return Object.assign({},r,{fut:out,lim})}
/* Kerzen */
function rpBuild(s){const key=U.tf,tf=TF[key],iv=tf[1],v=RPN?RPN():Date.now(),p=P[s].p,out=[];
if(!tf[0]){const b=Math.floor(v/1e3)*1e3;for(let i=299;i>=0;i--){const t=b-i*1e3,o=rpPx(s,t),c=i==0?p:rpPx(s,t+1e3);if(o==null||c==null)continue;out.push({t,o,c,h:Math.max(o,c),l:Math.min(o,c)})}if(out.length>5)H[s]=out;return}
const hk=s+'|'+key,h=RHs[hk];if(!h){rpLoadHist(s,key);}
const A=h?h.A:Math.floor(v/iv)*iv;let base=[];if(h){base=h.base.slice(-300)}
const a=rpMinArr(s),mp=new Map();let first=null;for(const c of a){if(c[0]<A||c[0]>v)continue;const b=A+Math.floor((c[0]-A)/iv)*iv,x=mp.get(b);if(!x)mp.set(b,{t:b,o:c[1],h:c[2],l:c[3],c:c[4]});else{x.h=Math.max(x.h,c[2]);x.l=Math.min(x.l,c[3]);x.c=c[4]}}
const fw=[...mp.values()].sort((x,y)=>x.t-y.t);const bt=A+Math.floor((v-A)/iv)*iv;let last=fw[fw.length-1];
if(!last||last.t<bt){const o=last?last.c:p;last={t:bt,o,h:Math.max(o,p),l:Math.min(o,p),c:p};fw.push(last)}else{last.c=p;last.h=Math.max(last.h,p);last.l=Math.min(last.l,p)}
if(h&&fw[0]&&fw[0].t==A&&h.L&&(!a.length||a[0][0]>A)){fw[0].o=h.L.o;fw[0].h=Math.max(fw[0].h,h.L.o);fw[0].l=Math.min(fw[0].l,h.L.o)}
const all=base.concat(fw).slice(-1000);if(all.length>=2)H[s]=all}
async function rpLoadHist(s,key){const hk=s+'|'+key;if(RHs[hk]===0||RHs[hk])return;RHs[hk]=0;const tf=TF[key],iv=tf[1],t0=S.rp?S.rp.t0:Date.now();
try{const rows=await rpHist(s,tf[0],t0+1);if(!rows.length){delete RHs[hk];return}rows.sort((a,b)=>a[0]-b[0]);const L=rows[rows.length-1],nat=tf[1]/(tf[2]||1);let A,base=[];
const inside=L[0]+nat>t0;if(inside){A=L[0];rows.pop()}else A=L[0]+nat;
if(tf[2]>1){A=A;const g=new Map();rows.forEach(r=>{const b=A+Math.floor((r[0]-A)/iv)*iv,x=g.get(b);if(!x)g.set(b,{t:b,o:r[1],h:r[2],l:r[3],c:r[4]});else{x.h=Math.max(x.h,r[2]);x.l=Math.min(x.l,r[3]);x.c=r[4]}});base=[...g.values()].sort((a,b)=>a.t-b.t)}
else base=rows.map(r=>({t:r[0],o:r[1],h:r[2],l:r[3],c:r[4]}));
RHs[hk]={A,base,L:inside?{o:L[1]}:null};RP.key=''}catch(e){delete RHs[hk]}}
/* Daten nachladen */
async function rpEnsure(){if(RP.busy||!RPN)return;RP.busy=1;try{const v=RPN(),lim=Math.min(Date.now(),v+40*6e4);for(const s of Object.keys(P)){const m=RC[s];if(!m||!m.hi||m.hi>=lim||m.hi+6e4>Date.now()-6e4)continue;await rpFetchMin(s,Math.min(Date.now(),m.hi+200*6e4))}}catch(e){}RP.busy=0}
async function rpStart(t0){const bt=$('#rpb');if(bt)bt.textContent='Lade Daten …';RP.err='';
try{for(const s of Object.keys(P)){RC[s]=null;delete RC[s];await rpFetchMin(s,Math.min(Date.now(),t0+120*6e4));const ok=rpPx(s,t0);if(ok==null)throw new Error('Keine Kursdaten für '+s+' ab diesem Zeitpunkt')}
await rpLog('# Wiedergabe gestartet am '+rpFmt(Date.now())+' – Chart und Kurse ab '+rpFmt(t0)+' ');Object.keys(RHs).forEach(k=>delete RHs[k]);RP.txt=FS.txt||'';S.rp={on:1,t0,w0:Date.now(),sp:1,pause:0,txt:RP.txt};rpAct();save();rpSnap();applyFile(parseTrades(RP.txt));S.rp.eq0=eqNow();rpLog('# '+rpStamp()+' Konto Futures bei Start: Verfügbar '+f(fAv(),2)+' USDT | Eigenkapital '+f(eqNow(),2)+' USDT');RP.key='';rpTick();U.rpm='';toast('Wiedergabe gestartet');R()}
catch(e){RP.err=e.message||'Daten nicht erreichbar';toast(RP.err);if(bt)bt.textContent='Wiedergabe starten'}}
function rpSnap(){for(const s of Object.keys(P)){const o=P[s],a=rpPx(s,(RPN?RPN():Date.now())-864e5);const p=rpPx(s,RPN());o.o=a!=null?a:(p!=null?p:o.o);if(p!=null){o.p=p;o.l=p}}}
async function rpStop(){const v=rpNow(),e0=S.rp&&S.rp.eq0,e1=eqNow(),n=(RP.txt||'').split(/\r?\n/).filter(x=>x.trim()&&x.trim()[0]!='#').length-(FS.p?0:0),ln=['# Wiedergabe beendet am '+rpFmt(Date.now())+' – erreichte Zeit '+rpFmt(v)+' | Konto Futures: Start '+(e0!=null?f(e0,2):'–')+' → Ende '+f(e1,2)+' USDT (Eigenkapital)'+(e0!=null?', Veränderung '+(e1-e0>=0?'+':'')+f(e1-e0,2)+' USDT':'')+' | Offene Positionen am Ende: '+S.pos.length];await (RP.q||Promise.resolve());S.rp=null;RPN=null;RP.txt=null;RP.key='';save();toast('Wiedergabe beendet');await rpLog(ln);syncF(1).then(()=>{Object.keys(P).forEach(genC);lv();lk();R()})}
function rpSpeed(x){const r=S.rp;if(!r)return;const v=rpNow();r.t0=v;r.w0=Date.now();r.sp=x;save();R()}
function rpPause(){const r=S.rp;if(!r)return;if(r.pause){r.t0=r.vp;r.w0=Date.now();r.pause=0}else{r.vp=rpNow();r.pause=1}save();R()}
const rpFmt=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return z(d.getDate())+'.'+z(d.getMonth()+1)+'.'+String(d.getFullYear()).slice(2)+' '+z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds())};
function rpTick(){if(!RPN)return;const v=RPN();let ch=0;for(const s of Object.keys(P)){const p=rpPx(s,v);if(p!=null){const o=P[s];o.l=o.p;o.p=p}}
const key=U.sym+'|'+U.tf+'|'+(TF[U.tf][0]?Math.floor(v/6e4):Math.floor(v/1e3));if(RP.key!=key){RP.key=key;rpBuild(U.sym)}else{const a=H[U.sym],z=a&&a[a.length-1];if(z){const p=P[U.sym].p;z.c=p;z.h=Math.max(z.h,p);z.l=Math.min(z.l,p)}}
rpFill();rpEnsure();const e=$('#rpt');if(e)e.textContent=rpFmt(v)+(S.rp.pause?' ⏸':'');const e2=$('#rpt2');if(e2)e2.textContent=rpFmt(v)+(S.rp.pause?' ⏸':'');
if(v>=RP.nx&&FS.p){RP.nx=Infinity;applyFile(FS.p);R()}}
const eqNow=()=>S.fb+S.pos.reduce((a,q)=>a+q.m+upl(q)+fundLive(q),0);
const rpStamp=()=>'['+rpFmt(RPN?RPN():Date.now())+']';
async function rpReal(lines){let ok=false;for(let i=0;i<6&&!ok;i++){RP.bypass=1;try{ok=await ghOp(t=>addL(t,lines),'Wiedergabe-Notiz')}catch(e){}RP.bypass=0;if(!ok)await new Promise(r=>setTimeout(r,1200))}
if(RPN&&RP.txt!=null){FS.txt=RP.txt;const p=parseTrades(RP.txt);FS.p=p;FS.err=p.err;FS.n=p.fut.length+p.spot.length;applyFile(p);R()}return ok}
function rpLog(lines){lines=[].concat(lines);RP.q=(RP.q||Promise.resolve()).then(()=>rpReal(lines));return RP.q}
const rpKonto=()=>'Konto Futures: Verfügbar '+f(fAv(),2)+' USDT | Eigenkapital '+f(eqNow(),2)+' USDT'+(S.rp&&S.rp.eq0!=null?' (Start '+f(S.rp.eq0,2)+', Veränderung '+(eqNow()-S.rp.eq0>=0?'+':'')+f(eqNow()-S.rp.eq0,2)+')':'');
function rpOp(fn,msg){if(RP.txt==null)RP.txt=FS.txt||'';const old=RP.txt;let nt;try{nt=fn(old)}catch(e){toast(e.message||String(e));return false}
RP.txt=nt;FS.txt=nt;if(S.rp)S.rp.txt=nt;const p=parseTrades(nt);FS.p=p;FS.err=p.err;FS.n=p.fut.length+p.spot.length;applyFile(p);FS.ok=1;FS.msg='Wiedergabe (nur diese Sitzung)';
const A=new Set(old.split(/\r?\n/).map(x=>x.trim())),B=new Set(nt.split(/\r?\n/).map(x=>x.trim())),st=rpStamp(),lg=[];
nt.split(/\r?\n/).map(x=>x.trim()).forEach(l=>{if(l&&l[0]!='#'&&!A.has(l))lg.push('# '+st+' '+(msg||'Eintrag')+': '+l)});
old.split(/\r?\n/).map(x=>x.trim()).forEach(l=>{if(l&&l[0]!='#'&&!B.has(l)&&!lg.some(z=>z.includes(l.slice(0,40))))lg.push('# '+st+' Entfernt/geändert: '+l)});
lg.push('# '+st+' '+rpKonto());rpLog(lg);return true}
function rpFill(){if(!RPN||RP.fb)return;for(const o of S.ord){if(!o.f||o.dir!='open')continue;const p=P[o.s].p;if(o.side=='L'?p<=o.px:p>=o.px){RP.fb=1;const id=o.id;rpOp(t=>{const L=t.split(/\r?\n/),ln=id-2e6;if(!L[ln-1]||!/^\s*LIMIT/i.test(L[ln-1]))throw new Error('Limit-Order nicht gefunden');L.splice(ln-1,1);return addL(L.join('\n'),[fLine({t:RPN(),s:o.s,side:o.side,q:o.q,e:o.px,lev:o.lev,tp:o.tp,sl:o.sl,fee:o.q*o.px*FEE_M,note:'Limit gefüllt'})])},'Limit-Order ausgeführt');RP.fb=0;R();return}}}
function rpBanner(){return `<div class="bnr" style="color:#17b9d8"><span style="flex:1">Wiedergabe · <b id="rpt">${rpFmt(RPN())}</b></span><i onclick="go('sync')" style="font-style:normal;color:var(--mu)">Einstellungen</i></div>`}
function rpCard(){const r=S.rp,on=r&&r.on,ls=x=>{const d=new Date(x),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes())},dv=U.rpd||ls(Date.now()-864e5);
return `<div class="lc"><h5>Zeitreise (Wiedergabe)</h5><small style="font-weight:400;line-height:1.45;margin:0 0 8px;display:block">Wähle einen Zeitpunkt in der Vergangenheit. Chart, Kurse und Positionen starten dort und laufen in Echtzeit weiter. Spätere Kerzen und Trades werden nicht angezeigt. Trades während der Wiedergabe gelten nur für diese Sitzung, TP/SL und Liquidation wirken zum damaligen Kurs. In trades.txt landen nur Notizen mit # (Eröffnungen, Schließungen, Kontostand).</small>
${on?`<div class="ln"><span class="mu">Aktuelle Zeit</span><b id="rpt2">${rpFmt(RPN())}${r.pause?' ⏸':''}</b></div><div class="sg"><span class="${(r.sp||1)==1?'on':''}" onclick="rpSpeed(1)">1×</span><span class="${r.sp==10?'on':''}" onclick="rpSpeed(10)">10×</span><span class="${r.sp==60?'on':''}" onclick="rpSpeed(60)">60×</span></div><div style="display:flex;gap:10px"><button class="b" style="flex:1;margin:0;background:var(--l2)" onclick="rpPause()">${r.pause?'Weiter':'Pause'}</button><button class="b br" style="flex:1;margin:0" onclick="rpStop()">Beenden</button></div>`
:`<small>Startzeitpunkt</small><input class="lf2" type="datetime-local" value="${dv}" oninput="U.rpd=this.value"><button class="b bu" id="rpb" onclick="rpGo()">Wiedergabe starten</button>${RP.err?`<small class="cr" style="margin:0">${esc(RP.err)}</small>`:''}`}</div>`}
function rpGo(){const t=new Date(U.rpd||document.querySelector('input[type=datetime-local]').value).getTime();if(!(t>0))return toast('Zeitpunkt wählen');if(t>Date.now()-6e4)return toast('Zeitpunkt muss in der Vergangenheit liegen');rpStart(t)}
function rpInit(){rpAct();if(!RPN)return;(async()=>{try{for(const s of Object.keys(P)){await rpFetchMin(s,Math.min(Date.now(),S.rp.t0+120*6e4))}rpSnap();RP.key='';if(FS.p)applyFile(FS.p);R()}catch(e){}})()}
rpAct();RP.txt=RPN&&S.rp&&S.rp.txt!=null?S.rp.txt:null;setTimeout(rpInit,0);
