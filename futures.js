/* ===== futures.js – Futures-Engine: Isolated-Margin, Orders, TP/SL, Gebühren ===== */
const FX={tk:.0006,mk:.00019,mm:.004,mx:.9042,cf:1.1021,min:.0001};
S.levL=S.levL||S.lev||10;S.levS=S.levS||S.lev||10;S.oh=S.oh||[];S.td=S.td||[];S.nid=S.nid||2e6;
if(!S.v2){S.v2=1;if(!S.fmode)S.mode='Isolated'}
S.mode=S.mode||'Isolated';
S.ord=(S.ord||[]).map(o=>o.kind?o:{id:o.id,kind:'limit',dir:'open',type:'Limit',s:o.s,side:o.side,q:o.q,px:o.px,lev:o.lev,mode:o.mode||'Isolated',m:o.m||o.q*o.px/o.lev,tp:o.tp||0,sl:o.sl||0,t:o.t||Date.now()});
S.pos.forEach(q=>{q.fee=q.fee||0;q.fe=q.fe||q.fee;q.rp=q.rp||0;q.cg=q.cg||0;q.ptp=q.ptp||[];q.mq=q.mq||q.q;q.mode=q.mode||'Isolated';q.u=q.u||q.t});
const fxN=()=>++S.nid,fxD=s=>Q[s]||4,fxK=s=>P[s].k,fxL=q=>q.side=='L';
const fxLev=sd=>sd=='L'?S.levL:S.levS;
const fxFl=(v,d)=>{const z=Math.pow(10,d);return Math.floor(v*z+1e-9)/z};
const fxUp=q=>(fxL(q)?P[q.s].p-q.e:q.e-P[q.s].p)*q.q;
const fxIM=q=>q.q*q.e/q.lev,fxPV=q=>q.q*P[q.s].p,fxMM=q=>fxPV(q)*(FX.mm+FX.tk);
const fxMMR=q=>{const b=q.m+fxUp(q);return b>0?fxMM(q)/b*100:100};
const fxLiqRaw=(side,e,qty,m,mode)=>{if(!(qty>0))return 0;const r=FX.mm+FX.tk,mm=mode=='Cross'?m+Math.max(0,S.fb):m,v=side=='L'?(e*qty-mm)/(qty*(1-r)):(mm+e*qty)/(qty*(1+r));return v>0?v:0};
const fxLiq=q=>fxLiqRaw(q.side,q.e,q.q,q.m,q.mode);
const fxBE=q=>{const ro=q.fee>0?q.fee/(q.q*q.e):FX.tk;return fxL(q)?q.e*(1+ro)/(1-FX.tk):q.e*(1-ro)/(1+FX.tk)};
const fxMaxRed=q=>q.mode=='Cross'?0:Math.max(0,fxFl(q.m-fxIM(q),4));
upl=fxUp;liq=fxLiq;
const fxMax=(sd,px)=>px>0?fAv()*fxLev(sd)/px*FX.mx:0;
const fxTier=l=>{const T=[[3,150e6],[5,75e6],[7,36e6],[10,15e6],[20,8e6],[25,5e6],[50,1.2e6],[75,5e5],[100,3e5],[125,15e4]];for(const[a,b]of T)if(l<=a)return b;return 15e4};
const fxRef=()=>P[U.sym].p;
/* ---------- Verlauf ---------- */
function fxOH(o,fq,avg,fee,status,x){S.oh.unshift(Object.assign({id:fxN(),s:o.s,side:o.side,dir:o.dir,type:o.type||'Markt',px:o.px||0,q:o.q,fq,avg,fee,status,lev:o.lev,mode:o.mode,t0:o.t||Date.now(),t:Date.now()},x||{}));if(S.oh.length>300)S.oh.length=300}
function fxTD(s,side,dir,px,q,fee,role,pnl){S.td.unshift({t:Date.now(),s,side,dir,px,q,fee,role,pnl:pnl||0});if(S.td.length>300)S.td.length=300}
/* ---------- Öffnen ---------- */
function fxFillOpen(o,px,maker){const fee=o.q*px*(maker?FX.mk:FX.tk),m=o.q*px/o.lev,now=Date.now();
let q=S.pos.find(x=>x.s==o.s&&x.side==o.side&&x.mode==o.mode&&!x.f);
if(q){const nq=q.q+o.q;q.e=(q.q*q.e+o.q*px)/nq;q.q=nq;q.m+=m;q.fee+=fee;q.fe+=fee;q.rp-=fee;q.lev=o.lev;q.mq=Math.max(q.mq,nq)}
else{q={id:fxN(),s:o.s,side:o.side,q:o.q,e:px,lev:o.lev,mode:o.mode,m,fee,fe:fee,rp:-fee,cg:0,t:now,tp:0,sl:0,ptp:[],mq:o.q};S.pos.push(q)}
if(o.tp){q.tp=o.tp;q.tpS=o.tpS||'L'}if(o.sl){q.sl=o.sl;q.slS=o.slS||'L'}q.u=now;
lg({id:q.id,s:q.s,side:q.side,q:o.q,e:px,lev:q.lev,t:now},'open');
fxOH(o,o.q,px,fee,'Abgeschlossen');fxTD(o.s,o.side,'open',px,o.q,fee,maker?'Maker':'Taker');save();return q}
/* ---------- Schließen ---------- */
function fxClose(q,cq,px,maker,tag,liq_){cq=Math.min(cq,q.q);if(!(cq>0))return 0;const L=fxL(q),fr=cq/q.q,ms=q.m*fr,gross=liq_?-ms:(L?px-q.e:q.e-px)*cq,fee=liq_?0:cq*px*(maker?FX.mk:FX.tk),ofee=q.fee*fr,now=Date.now();
S.fb+=Math.max(0,ms+gross-fee);q.rp+=gross-fee;q.cg+=gross;q.fe+=fee;q.xs=(q.xs||0)+cq;q.xv=(q.xv||0)+cq*px;q.m-=ms;q.fee-=ofee;q.q-=cq;q.u=now;
lg({id:q.id,s:q.s,side:q.side,q:cq,x:px,lev:q.lev},'close');
fxOH({s:q.s,side:q.side,dir:'close',type:maker?'Limit':'Markt',px:maker?px:0,q:cq,lev:q.lev,mode:q.mode,t:now},cq,px,fee,'Abgeschlossen',{pid:q.id,e:q.e,rpl:gross,tag:tag||'',roi:gross/(cq*q.e/q.lev)*100});
fxTD(q.s,q.side,'close',px,cq,fee,maker?'Maker':'Taker',gross-fee);
if(q.q<1e-9){S.pos=S.pos.filter(x=>x!==q);S.ord=S.ord.filter(o=>o.pid!=q.id);const im=q.mq*q.e/q.lev;S.fh.push({s:q.s,side:q.side,q:q.mq,e:q.e,x:q.xv/q.xs,lev:q.lev,m:im,mode:q.mode,pnl:q.rp,roi:q.rp/im*100,cq:q.xs,xv:q.xv,t0:q.t,t:now,tag:tag||'',fe:q.fe})}
else{for(const e of q.ptp)e.q=Math.min(e.q,q.q)}
save();return gross-fee}
function fxLiquidate(q){fxClose(q,q.q,fxLiq(q),false,'Liquidation',1)}
/* ---------- Ausführung von Orders ---------- */
function fxCancelO(o,why){S.fb+=o.m||0;o.m=0;S.ord=S.ord.filter(x=>x!==o);fxOH(o,0,0,0,'Storniert');save()}
function fxExec(o,px,maker){const p=S.pos.find(x=>x.id==o.pid);
if(o.dir=='open'){const q=o.vis&&o.q>o.vis?o.vis:o.q,sub=Object.assign({},o,{q});let res=o.m||0;if(o.vis&&q<o.q){const part=res*q/o.q;res-=part;o.m=res;S.fb+=part}else{S.fb+=res;o.m=0}
const need=q*px/o.lev+q*px*(maker?FX.mk:FX.tk);if(need>fAv()+1e-9){fxCancelO(o);return toast('Order storniert – nicht genug Guthaben')}S.fb-=need;fxFillOpen(sub,px,maker);
if(o.vis&&q<o.q){o.q-=q}else S.ord=S.ord.filter(x=>x!==o)}
else{const q=p||S.pos.find(x=>x.s==o.s&&x.side==o.side);if(!q){S.ord=S.ord.filter(x=>x!==o);return}const cq=Math.min(o.q,q.q);S.ord=S.ord.filter(x=>x!==o);fxClose(q,cq,px,maker,'')}
save()}
function fxCross(o,p){return o.dir=='open'?(o.side=='L'?p<=o.px:p>=o.px):(o.side=='L'?p>=o.px:p<=o.px)}
function fxEng(){if(S.fmode)return;const now=Date.now();
for(const o of [...S.ord]){if(!S.ord.includes(o))continue;const p=P[o.s].p;
if(o.dir=='close'&&!S.pos.some(x=>x.s==o.s&&x.side==o.side)){S.ord=S.ord.filter(x=>x!==o);continue}
if(o.kind=='limit'){if(fxCross(o,p))fxExec(o,o.px,true)}
else if(o.kind=='trigger'){const hit=o.tdir=='le'?p<=o.trg:p>=o.trg;if(hit){if(o.exT=='Markt'){const m=o.m;S.fb+=m;o.m=0;fxExec(o,p,false)}else{o.kind='limit';o.type='Limit';if(o.dir=='open'){const r=o.q*o.px/o.lev+o.q*o.px*FX.tk;if(r>fAv()){fxCancelO(o);toast('Trigger-Order storniert – nicht genug Guthaben');continue}S.fb-=r;o.m=r}}}}
else if(o.kind=='trail'){const L=o.side=='L',open=o.dir=='open',up=open?!L:L; // up=true: verfolgt Hoch, löst bei Rücksetzer aus
if(!o.armed){if(!o.trg||(o.tdir=='le'?p<=o.trg:p>=o.trg)){o.armed=1;o.ext=p}}
if(o.armed){o.ext=up?Math.max(o.ext,p):Math.min(o.ext,p);const hit=up?p<=o.ext*(1-o.cb/100):p>=o.ext*(1+o.cb/100);if(hit){S.ord=S.ord.filter(x=>x!==o);fxRun(o,p)}}}
else if(o.kind=='twap'){if(now>=o.nx){const q=Math.min(o.sl,o.q);o.nx=now+o.iv;o.q-=q;const sub=Object.assign({},o,{q,type:'TWAP'});if(o.q<1e-9)S.ord=S.ord.filter(x=>x!==o);fxRun(sub,p,1)}}}
for(const q of [...S.pos]){if(!S.pos.includes(q))continue;const p=P[q.s].p,L=fxL(q);
const lq=fxLiq(q);if(q.q>0&&(L?p<=lq:p>=lq)){fxLiquidate(q);continue}
if(q.amc&&fxMMR(q)>=80){const add=Math.min(S.fb,Math.max(0,fxMM(q)/.5-(q.m+fxUp(q))));if(add>0){S.fb-=add;q.m+=add}}
if(q.mmrsl&&fxMMR(q)>=q.mmrsl){fxClose(q,q.q,p,false,'MMR SL');continue}
if(q.tp&&(L?p>=q.tp:p<=q.tp)){const t=q.tp;q.tp=0;fxClose(q,q.q,p,false,'TP');if(!S.pos.includes(q))continue}
if(q.sl&&(L?p<=q.sl:p>=q.sl)){q.sl=0;fxClose(q,q.q,p,false,'SL');if(!S.pos.includes(q))continue}
for(const e of [...q.ptp]){if(!S.pos.includes(q))break;const ge=e.type=='TP'?L:!L;if(ge?p>=e.trig:p<=e.trig){q.ptp=q.ptp.filter(x=>x!==e);fxClose(q,e.q,p,false,e.type)}}
if(q.tr&&S.pos.includes(q)){const t=q.tr;if(!t.armed&&(L?p>=t.trg:p<=t.trg)){t.armed=1;t.ext=p}if(t.armed){t.ext=L?Math.max(t.ext,p):Math.min(t.ext,p);if(L?p<=t.ext*(1-t.cb/100):p>=t.ext*(1+t.cb/100)){q.tr=null;fxClose(q,Math.min(t.q,q.q),p,false,'Trailing')}}}}}
eng=fxEng;
/* sofort ausführen / hinlegen */
function fxRun(o,p,slice){ // Market-Ausführung zum aktuellen Preis
if(o.dir=='open'){const m=o.q*p/o.lev,fee=o.q*p*FX.tk;if(m+fee>fAv()+1e-9){toast('Nicht genug Guthaben');return false}S.fb-=m+fee;fxFillOpen(o,p,false);return true}
const q=S.pos.find(x=>x.s==o.s&&x.side==o.side);if(!q){toast('Keine Position zum Schließen');return false}fxClose(q,Math.min(o.q,q.q),p,false,'');return true}
function fxRest(o){const r=o.dir=='open'?o.q*o.px/o.lev+o.q*o.px*FX.tk:0;if(r>fAv()+1e-9){toast('Nicht genug Guthaben');return false}S.fb-=r;o.m=r;o.id=fxN();o.t=Date.now();S.ord.push(o);save();return true}
/* ---------- Formular lesen & Orders aufgeben ---------- */
if(!U.fmt)U.fmt='Limit';if(!U.unit)U.unit='BTC';if(!U.tpm)U.tpm='Preis';if(U.fpct===undefined)U.fpct=null;if(!U.exT)U.exT='Limit';if(!U.trgT)U.trgT='Marktpreis';if(!U.tif)U.tif='GTC';
const FXT=['Limit','Erweitertes Limit','Markt','Trigger','Trailing-Stop','Gestaffelte Order','Iceberg','TWAP'];
const fxPrice=(kind,v,sd,e,qty,lev)=>{const dir=sd=='L'?1:-1,sg=kind=='tp'?1:-1;switch(U.tpm){case'ROI':return e*(1+dir*sg*v/lev/100);case'Änderung':return e*(1+dir*sg*v/100);case'P&L':return qty>0?e+dir*sg*v/qty:0;default:return v}};
function fxEntryPx(){const p=fxRef();if(U.fmt=='Limit'||U.fmt=='Erweitertes Limit'||U.fmt=='Iceberg')return num(U.px)||p;if(U.fmt=='Trigger'&&U.exT=='Limit')return num(U.px)||p;return p}
function fxQty(sd){const pr=fxEntryPx(),d=fxD(U.sym);if(U.fpct!=null)return fxFl(fxMax(sd,pr)*U.fpct/100,d);let v=num(U.qty);if(U.unit=='USDT')v=pr>0?v/pr:0;return fxFl(v,d)}
function fxBuild(sd){const s=U.sym,p=P[s].p,t=U.fmt,q=fxQty(sd),lev=fxLev(sd);
if(!(q>0))return toast(U.qty||U.fpct?'Min. Order-Größe '+FX.min+' '+s:'Betrag eingeben'),null;if(q<FX.min-1e-12)return toast('Min. Order-Größe '+FX.min+' '+s),null;
const o={s,side:sd,dir:'open',type:t=='Markt'?'Markt':t=='Erweitertes Limit'?'Limit':t,lev,mode:S.mode,q,px:0,tp:0,sl:0,t:Date.now(),kind:'limit'};
if(t!='Markt'&&t!='Trailing-Stop'&&t!='TWAP'&&t!='Trigger'){o.px=num(U.px);if(!(o.px>0))return toast('Preis eingeben'),null}
if(t=='Trigger'){o.kind='trigger';o.trg=num(U.trg);if(!(o.trg>0))return toast('Trigger-Preis eingeben'),null;if(o.trg==p)return toast('Trigger-Preis darf nicht dem aktuellen Kurs entsprechen'),null;o.tdir=o.trg<p?'le':'ge';o.exT=U.exT;o.trgT=U.trgT;if(o.exT=='Limit'){o.px=num(U.px);if(!(o.px>0))return toast('Ausführungspreis eingeben'),null}else o.px=0}
if(t=='Trailing-Stop'){o.kind='trail';o.cb=num(U.cb);if(!(o.cb>0&&o.cb<=50))return toast('Callback-Rate zwischen 0.1 und 50 % eingeben'),null;o.trg=num(U.trg)||0;o.tdir=o.trg&&o.trg<p?'le':'ge'}
if(t=='Iceberg'){o.vis=fxFl(num(U.vis),fxD(s));if(!(o.vis>=FX.min&&o.vis<q))return toast('Sichtbare Menge muss kleiner als die Gesamtmenge sein'),null}
if(t=='TWAP'){o.kind='twap';const n=Math.max(2,Math.min(20,Math.round(num(U.twn)||5))),dur=num(U.twd)||1;o.sl=fxFl(q/n,fxD(s));if(o.sl<FX.min)return toast('Teilmenge zu klein'),null;o.iv=Math.max(3000,dur*6e4/n);o.nx=Date.now()+o.iv}
if(t=='Gestaffelte Order'){o.kind='scale';o.pa=num(U.sca);o.pb=num(U.scb);o.n=Math.max(2,Math.min(10,Math.round(num(U.scn)||3)));if(!(o.pa>0&&o.pb>0))return toast('Preisbereich eingeben'),null}
if(U.tpon&&(U.tp||U.sl)){const e=o.px>0&&t!='Markt'?o.px:p;if(U.tp){o.tp=fxPrice('tp',num(U.tp),sd,e,q,lev);if(sd=='L'?o.tp<=e:o.tp>=e)return toast('Der Take-Profit-Kurs sollte '+(sd=='L'?'>':'<')+' '+f(e,fxK(s))+' sein'),null}
if(U.sl){o.sl=fxPrice('sl',num(U.sl),sd,e,q,lev);if(sd=='L'?o.sl>=e:o.sl<=e)return toast('Der Stop-Loss-Kurs sollte '+(sd=='L'?'<':'>')+' '+f(e,fxK(s))+' sein'),null;if(o.sl<=0)return toast('Ungültiger Stop-Loss'),null}}
return o}
function fxOpenBtn(sd){if(S.fmode)return fxFileOpen(sd);const o=fxBuild(sd);if(!o)return;if((o.tp||o.sl)&&!S.rem)return fxRem(()=>fxSubmit(o));fxSubmit(o)}
function fxDone(ok){if(ok){U.qty='';U.fpct=null;toast('Erfolgreich');R()}}
function fxSubmit(o){const p=P[o.s].p,t=U.fmt;let ok=false;
if(t=='Markt')ok=fxRun(o,p);
else if(t=='Limit'||t=='Erweitertes Limit'||t=='Iceberg'){const cr=o.side=='L'?o.px>=p:o.px<=p;
if(t=='Erweitertes Limit'){if(U.tif=='Nur Maker'&&cr)return toast('Post-Only: Order würde sofort ausgeführt und wurde abgelehnt');if((U.tif=='IOC'||U.tif=='FOK')&&!cr){fxOH(o,0,0,0,'Storniert');save();R();return toast('Order storniert – Preis nicht erreichbar ('+U.tif+')')}}
if(cr&&t!='Iceberg')ok=fxRun(o,p);else ok=fxRest(o)}
else if(t=='Trigger'||t=='Trailing-Stop'){o.m=0;o.id=fxN();S.ord.push(o);save();ok=true}
else if(t=='TWAP'){o.m=0;o.id=fxN();const first=Object.assign({},o,{q:o.sl,type:'TWAP'});if(!fxRun(first,p))return;o.q-=o.sl;o.nx=Date.now()+o.iv;S.ord.push(o);save();ok=true}
else if(t=='Gestaffelte Order'){const n=o.n,qe=fxFl(o.q/n,fxD(o.s));if(qe<FX.min)return toast('Teilmenge zu klein');let c=0;for(let i=0;i<n;i++){const px=+(o.pa+(o.pb-o.pa)*i/(n-1)).toFixed(fxK(o.s)),so=Object.assign({},o,{kind:'limit',type:'Limit',q:qe,px,tp:o.tp,sl:o.sl});const cr=o.side=='L'?px>=p:px<=p;if(cr?fxRun(so,p):fxRest(so))c++}ok=c>0}
fxDone(ok)}
function fxFileOpen(sd){const t=U.fmt,mk=t=='Markt';if(!mk&&t!='Limit'&&t!='Erweitertes Limit')return toast('Hier gibt es Markt- und Limit-Orders');const q=fxQty(sd);if(!(q>0))return toast('Betrag eingeben');if(!mk&&!(num(U.px)>0))return toast('Preis eingeben');
let tp=0,sl=0;if(U.tpon){const e=mk?P[U.sym].p:num(U.px);if(U.tp)tp=fxPrice('tp',num(U.tp),sd,e,q,fxLev(sd));if(U.sl)sl=fxPrice('sl',num(U.sl),sd,e,q,fxLev(sd))}
U.qty=String(q);const om=U.mt;U.mt=mk?'Market':'Limit';S.lev=fxLev(sd);const o=U.tpon,a=U.tp,b=U.sl;U.tpon=!!(tp||sl);U.tp=tp?String(tp):'';U.sl=sl?String(sl):'';fOpen(sd);U.tpon=o;U.tp=a;U.sl=b;U.mt=om}
/* ---------- Schließen-Formular ---------- */
if(!U.cfmt)U.cfmt='Limit';if(U.cfp===undefined)U.cfp=null;
const fxPosOf=sd=>S.pos.find(q=>q.s==U.sym&&q.side==sd);
function fxCloseGo(sd){const q=fxPosOf(sd);if(!q)return toast('Keine '+(sd=='L'?'Long':'Short')+'-Position');
if(S.fmode)return fClose([q.id],'Position schließen');
let cq=U.cfp!=null?fxFl(q.q*U.cfp/100,fxD(q.s)):fxFl(num(U.cq)||q.q,fxD(q.s));if(U.cfp==null&&!U.cq)cq=q.q;cq=Math.min(cq,q.q);if(!(cq>0))return toast('Betrag eingeben');
const p=P[q.s].p,o={s:q.s,side:sd,dir:'close',type:U.cfmt=='Markt'?'Markt':'Limit',lev:q.lev,mode:q.mode,q:cq,px:0,pid:q.id,kind:'limit',m:0,t:Date.now()};
if(U.cfmt=='Markt'){fxRun(o,p)}else{o.px=num(U.cpx);if(!(o.px>0))return toast('Preis eingeben');if(fxCross(o,p))fxRun(o,p);else{o.id=fxN();S.ord.push(o);save()}}
U.cq='';U.cfp=null;toast('Erfolgreich');R()}
function fxCloseBtn(id){const q=S.pos.find(x=>x.id==id);if(!q)return;if(S.fmode)return fClose([id],'Position schließen');fxClose(q,q.q,P[q.s].p,false,'');toast('Erfolgreich');R()}
cl1=id=>fxCloseSheet(id);
allc=()=>{const l=U.cur?S.pos.filter(q=>q.s==U.sym):S.pos;if(!l.length)return toast('Keine Positionen');fxModal(`<div style="text-align:center"><div style="width:54px;height:54px;border-radius:50%;background:#33250a;color:#f5a623;font-size:30px;font-weight:700;line-height:54px;margin:4px auto 14px">!</div><b class="big" style="font-size:20px">Alle schließen</b></div><p style="font-size:16px;line-height:1.5;margin:20px 0 22px">Alle verfügbaren Positionen werden zum besten Preis geschlossen, ausgenommen Orders von Schlusspositionen.<br>Sind Sie sicher, dass Sie alle Positionen schließen möchten?</p><div style="display:flex;gap:12px"><button class="b" style="flex:1;margin:0;height:50px;background:#1f2024" onclick="cl()">Abbrechen</button><button class="b" style="flex:1;margin:0;height:50px;background:#fff;color:#000" onclick="fxAllGo()">Bestätigen</button></div>`)};
function fxAllGo(){cl();if(S.fmode)return fClose(S.pos.map(q=>q.id),'Alle Positionen schließen');const l=U.cur?S.pos.filter(q=>q.s==U.sym):[...S.pos];[...l].forEach(q=>fxClose(q,q.q,P[q.s].p,false,''));toast('Erfolgreich');R()}
function fxModal(h){cl();const d=document.createElement('div');d.id='ov';d.style.alignItems='center';d.onclick=e=>{if(e.target==d)cl()};d.innerHTML=`<div class="sh" style="border-radius:22px;margin:0 14px;padding:22px 20px;width:auto;flex:1">${h}</div>`;document.body.appendChild(d)}
let fxCS={};
function fxCsTg(){if(S.fmode)return;fxCS.type=fxCS.type=='Markt'?'Limit':'Markt';fxCsDraw()}
function fxCloseSheet(id){const q=S.pos.find(x=>x.id==id);if(!q)return;fxCS={id,type:'Markt',px:'',pct:100,amt:q.q};fxCsDraw()}
const fxCsQ=()=>S.pos.find(x=>x.id==fxCS.id);
const fxCsOpen=q=>S.ord.filter(o=>o.dir=='close'&&o.pid==q.id).reduce((a,o)=>a+o.q,0);
function fxCsRows(){const q=fxCsQ();if(!q)return '';const p=fxCS.type=='Markt'?P[q.s].p:(num(fxCS.px)||P[q.s].p),a=fxCS.amt,pn=(fxL(q)?p-q.e:q.e-p)*a,ro=pn/(a*q.e/q.lev||1)*100,d=fxD(q.s),op=fxCsOpen(q),mx=Math.max(0,q.q-op);
return `<div class="ln" style="height:27px"><span class="mu">Größe</span><span>${f(q.q,d)} ${q.s}</span></div><div class="ln" style="height:27px"><span class="mu">Offene Bestellungen</span><span>${f(op,d)} ${q.s}</span></div><div class="ln" style="height:27px"><u>Max schließen</u><span>${f(mx,d)} ${q.s}</span></div><div class="ln" style="height:27px"><span class="mu">Gesch. Schlussgewinn</span><span class="${col(pn)}">${f(pn,4)} USDT(${ro>=0?'+':''}${f(ro)}%)</span></div><div class="ln" style="height:27px"><span class="mu">Gesch. Schließungsgebühr</span><span>${f(a*p*(fxCS.type=='Markt'?FX.tk:FX.mk),4)} USDT</span></div>`}
function fxCsDraw(){const q=fxCsQ();if(!q)return cl();const L=fxL(q),k=fxK(q.s),mk=fxCS.type=='Markt',bg=L?'#0e2830':'#2a1019',cc=L?'cu':'cr';
sheet(`${fxGrab}${fxHead('Schließen',1)}<div class="ln" style="margin:6px 0 4px"><b style="font-size:20px">${q.s}USDT</b><span class="tags" style="margin:0 0 0 8px;flex:1;display:flex;justify-content:flex-start"><span class="${cc}" style="background:${bg}">${L?'Long':'Short'}</span><span class="${cc}" style="background:${bg}">${q.lev}x</span><span>${q.mode}</span></span></div><div class="ln" style="height:26px"><span class="mu">Richtpreis</span><span>${f(P[q.s].p,k)} USDT</span></div><div class="ln" style="height:26px"><span class="mu">Eintrittspreis</span><span>${f(q.e,k)} USDT</span></div>
<div style="display:flex;gap:10px;margin:14px 0 8px"><div class="in" style="flex:1.6;display:flex;align-items:center;border:1px solid var(--ln);margin:0">${mk?'<span class="mu" style="flex:1;white-space:nowrap;font-size:13.5px;overflow:hidden">Zum Marktpreis ausfüllen</span>':`<input value="${fxCS.px}" placeholder="Preis" oninput="fxCS.px=this.value;fxCsUp()" inputmode="decimal">`}<b class="mu" style="padding-left:6px">USDT</b></div><div class="in" style="flex:1;display:grid;place-items:center;border:1.5px solid #fff;margin:0;font-weight:700" onclick="fxCsTg()">${mk?'Marktpreis':'Limit'}</div></div>
<div class="in" style="padding:8px 12px;min-height:56px"><small>Betrag(${q.s})</small><input id="csa" value="${String(+fxCS.amt.toFixed(fxD(q.s)))}" oninput="fxCsIn(this.value)" inputmode="decimal"></div>${rng('csr',0,100,1,fxCS.pct,[0,25,50,75,100],'fxCsPct','%')}<div id="csrows" style="margin:10px 0 6px">${fxCsRows()}</div><button class="wbtn" onclick="fxCsOk()">Bestätigen</button>`)}
function fxCsUp(){const e=$('#csrows');if(e)e.innerHTML=fxCsRows()}
function fxCsIn(v){const q=fxCsQ();fxCS.amt=Math.min(q.q,Math.max(0,num(v)));fxCS.pct=Math.round(fxCS.amt/q.q*100);const r=$('#csr');if(r){const i=r.querySelector('input');i.value=fxCS.pct;rgi(i,1)}fxCsUp()}
function fxCsPct(v){const q=fxCsQ();fxCS.pct=+v;fxCS.amt=v>=100?q.q:fxFl(q.q*v/100,fxD(q.s));const e=$('#csa');if(e)e.value=String(fxCS.amt);fxCsUp()}
function fxCsOk(){const q=fxCsQ();if(!q)return cl();const a=fxCS.amt;if(!(a>0))return toast('Betrag eingeben');const p=P[q.s].p;
if(S.fmode){const id=q.id;cl();return fPart(id,a)}
if(fxCS.type=='Markt'){fxClose(q,a,p,false,'')}else{const px=num(fxCS.px);if(!(px>0))return toast('Preis eingeben');const o={s:q.s,side:q.side,dir:'close',type:'Limit',lev:q.lev,mode:q.mode,q:a,px,pid:q.id,kind:'limit',m:0,t:Date.now()};if(fxCross(o,p))fxClose(q,a,p,false,'');else{o.id=fxN();S.ord.push(o);save()}}
cl();toast('Erfolgreich');R()}
cs=side=>{const l=S.pos.filter(q=>q.s==U.sym&&q.side==side);if(!l.length)return toast('Keine Position');if(S.fmode)return fClose(l.map(q=>q.id),'Position schließen');l.forEach(q=>fxClose(q,q.q,P[q.s].p,false,''));toast('Erfolgreich');R()};
rev=function(id){if(S.fmode)return fRev(id);const q=S.pos.find(x=>x.id==id);if(!q)return;const p=P[q.s].p,sd=q.side=='L'?'S':'L',qq=q.q,lev=fxLev(sd),mode=q.mode,s=q.s;
const need=qq*p/lev+qq*p*FX.tk;const back=q.m+(fxL(q)?p-q.e:q.e-p)*qq-qq*p*FX.tk;if(need>S.fb+Math.max(0,back)+1e-9)return toast('Nicht genug Guthaben');
fxClose(q,qq,p,false,'Revers');fxRun({s,side:sd,dir:'open',type:'Markt',lev,mode,q:qq,px:0,tp:0,sl:0,t:Date.now()},p);toast('Erfolgreich');R()};
cx=function(id){if(S.fmode)return fLimDel(id);const o=S.ord.find(x=>x.id==id);if(!o)return;fxCancelO(o);toast('Stornierungsantrag übermittelt');R()};
function fxCancelAll(){const l=U.cur?S.ord.filter(o=>o.s==U.sym):[...S.ord];if(!l.length&&!fxVirt().length)return toast('Keine Orders');
if(S.fmode){const ns=l.filter(o=>o.f).map(o=>o.id-2e6).sort((a,b)=>b-a);if(!ns.length)return toast('Keine Orders');return ghOp(t=>{const L=t.split(/\r?\n/);ns.forEach(n=>{if(parseTrades(L[n-1]||'').lim.length)L.splice(n-1,1)});return L.join('\n')},'Orders stornieren').then(ok=>ok&&toast('Orders storniert'))}[...l].forEach(o=>fxCancelO(o));fxVirt().forEach(v=>v.del&&v.del());toast('Stornierungsantrag übermittelt');R()}
/* ---------- Hilfen für Anzeige ---------- */
const fxTg=(t,c)=>`<span class="${c||''}">${t}</span>`;
const fxSd=(dir,sd)=>{const buy=(dir=='open')==(sd=='L');return `<span class="${buy?'cu':'cr'}" style="${buy?'background:#0e2830':'background:#2a1019'}">${dir=='open'?'Open ':'Close '}${sd=='L'?'long':'short'}</span>`};
/* ---------- Virtuelle TP/SL-Orders (aus Positionen) ---------- */
function fxVirt(){const a=[];for(const q of S.pos){fxNorm(q);const L=fxL(q),cs_=L?'≥':'≤';
if(q.sl)a.push({q,k:'Positions-SL',trig:(L?'≤':'≥')+f(q.sl,fxK(q.s)),amt:'Alle schließbar',t:q.u,edit:()=>fxTpSheet(q.id,'all'),del:()=>{q.sl=0;save()}});
if(q.tp)a.push({q,k:'Positions-TP',trig:(L?'≥':'≤')+f(q.tp,fxK(q.s)),amt:'Alle schließbar',t:q.u,edit:()=>fxTpSheet(q.id,'all'),del:()=>{q.tp=0;save()}});
for(const e of q.ptp)a.push({q,k:'Partielle '+e.type,trig:((e.type=='TP')==L?'≥':'≤')+f(e.trig,fxK(q.s)),amt:f(e.q,fxD(q.s)),t:e.t,edit:()=>fxTpSheet(q.id,'part'),del:()=>{q.ptp=q.ptp.filter(x=>x!==e);save()}});
if(q.tr)a.push({q,k:'Trailing-TP/SL',trig:(L?'≥':'≤')+f(q.tr.trg,fxK(q.s))+' · CB '+q.tr.cb+'%',amt:f(q.tr.q,fxD(q.s)),t:q.u,edit:()=>fxTpSheet(q.id,'trail'),del:()=>{q.tr=null;save()}});
if(q.mmrsl)a.push({q,k:'MMR SL',trig:'MMR ≥'+q.mmrsl+'%',amt:'Alle schließbar',t:q.u,edit:()=>fxTpSheet(q.id,'mmr'),del:()=>{q.mmrsl=0;save()}})}
return a}
const fxVE=[];function fxVDo(i,k){const v=fxVE[i];if(v)v[k]();R()}
const fxOCount=()=>S.ord.length+fxVirt().length;
function fxOrdCard(o){const k=fxK(o.s),sym=o.s+'USDT',st=o.kind=='trigger'?'Trigger':o.kind=='trail'?'Trailing':o.kind=='twap'?'TWAP':o.vis?'Iceberg':'Limit';
const head=`<div class="ln"><b>${sym} ›</b><small>${fdt(o.t)}</small></div><div class="tags">${fxSd(o.dir,o.side)}<span>${o.lev}x</span><span>${o.mode}</span><span>${st}</span><span>USDT</span></div>`;
let b;if(o.kind=='trigger')b=`<div class="g3"><div><u>Trigger-Preis(USDT)</u><b>${o.tdir=='le'?'≤':'≥'}${f(o.trg,k)}</b></div><div><u>Ordermenge (${o.s})</u><b>${f(o.q,fxD(o.s))}</b></div><div><u>Auslöser-Typen</u><b>${o.trgT}</b></div></div><div class="g3"><div><u>Preis ausführen(USDT)</u><b>${o.exT=='Markt'?'Marktpreis':f(o.px,k)}</b></div><div><u>Nur Reduzieren</u><b>${o.dir=='close'?'Ja':'Nein'}</b></div></div>`;
else if(o.kind=='trail')b=`<div class="g3"><div><u>Aktivierung</u><b>${o.trg?(o.tdir=='le'?'≤':'≥')+f(o.trg,k):'sofort'}</b></div><div><u>Ordermenge (${o.s})</u><b>${f(o.q,fxD(o.s))}</b></div><div><u>Callback-Rate</u><b>${o.cb}%</b></div></div><div class="g3"><div><u>Status</u><b>${o.armed?'Aktiv · Extrem '+f(o.ext,k):'Wartet'}</b></div></div>`;
else if(o.kind=='twap')b=`<div class="g3"><div><u>Restmenge (${o.s})</u><b>${f(o.q,fxD(o.s))}</b></div><div><u>Teilmenge</u><b>${f(o.sl,fxD(o.s))}</b></div><div><u>Intervall</u><b>${Math.round(o.iv/1000)} s</b></div></div>`;
else b=`<div class="g3"><div><u>Preis(USDT)</u><b>${f(o.px,k)}</b></div><div><u>Ordermenge (${o.s})</u><b>${f(o.q,fxD(o.s))}</b></div><div><u>Reserviert</u><b>${f(o.m||0,2)}</b></div></div><div class="g3"><div><u>Nur Reduzieren</u><b>${o.dir=='close'?'Ja':'Nein'}</b></div>${o.vis?`<div><u>Sichtbar</u><b>${f(o.vis,fxD(o.s))}</b></div>`:''}${o.tp||o.sl?`<div><u>TP/SL</u><b>${o.tp?f(o.tp,k):'--'}/${o.sl?f(o.sl,k):'--'}</b></div>`:''}</div>`;
return `<div class="pc">${head}${b}<div class="btns">${o.f?'':`<button onclick="fxEditO(${o.id})">Ändern</button>`}<button onclick="cx(${o.id})">Abbrechen</button></div></div>`}
function fxVCard(v,i){const q=v.q,k=fxK(q.s);fxVE[i]=v;const sell=fxL(q);
return `<div class="pc"><div class="ln"><b>${q.s}USDT ›</b><small>${fdt(v.t)}</small></div><div class="tags"><span class="${sell?'cr':'cu'}" style="background:${sell?'#2a1019':'#0e2830'}">Close ${sell?'long':'short'}</span><span>${q.lev}x</span><span>${q.mode}</span><span>${v.k}</span><span>USDT</span></div><div class="g3"><div><u>Trigger-Preis(USDT)</u><b>${v.trig}</b></div><div><u>Ordermenge (${q.s})</u><b>${v.amt}</b></div><div><u>Auslöser-Typen</u><b>Marktpreis</b></div></div><div class="g3"><div><u>Preis ausführen(USDT)</u><b>Marktpreis</b></div><div><u>Nur Reduzieren</u><b>Ja</b></div></div><div class="btns"><button onclick="fxVDo(${i},'edit')">Ändern</button><button onclick="fxVDo(${i},'del')">Abbrechen</button></div></div>`}
/* ---------- Positionskarte ---------- */
function fxPcard(q){fxNorm(q);const p=P[q.s].p,k=fxK(q.s),u=fxUp(q),im=fxIM(q),L=fxL(q),roe=u/im*100,unit=U.pu=='USDT'?'USDT':q.s,qv=U.pu=='USDT'?f(fxPV(q),2):f(q.q,fxD(q.s));
const tpsl=(q.tp||q.sl)?`<span><span class="cu">${q.tp?f(q.tp,k):'--'}</span>/<span class="cr">${q.sl?f(q.sl,k):'--'}</span></span>`:'<span>--/--</span>';
const nt=q.ptp.filter(e=>e.type=='TP').length,ns=q.ptp.filter(e=>e.type=='SL').length;
return `<div class="pc"><div class="pch"><b>${q.s}USDT<svg width="9" height="12" viewBox="0 0 9 12"><path d="M2 1.5l4.5 4.5L2 10.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></b><span>${mi('candle')}<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4M8 13l8 4"/></svg></span></div>
<div class="pct"><span class="${L?'cu':'cr'} tl ${L?'':'sh'}">${L?'Long':'Short'}</span><span class="cu tl lv" onclick="fxLevSheet()"><u>${q.lev}x</u><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 20l1-4L16.5 4.5a2 2 0 012.8 0l.2.2a2 2 0 010 2.8L8 19z"/></svg></span><span>${q.mode}</span><span>USDT</span></div>
<div class="pcg two"><div><u>Nicht realisierter Gewinn/Verlust (USDT)</u><b class="big2 ${col(u)}">${f(u,4)}<small>≈ €${f(u*EUR)}</small></b></div><div><u>ROE</u><b class="big2 ${col(u)}">${u>=0?'+':''}${f(roe)}%</b></div></div>
<div class="pcg"><div><span class="pcl" onclick="U.pu=U.pu=='USDT'?'':'USDT';R()"><u>Größe (${unit})</u><em>▾</em></span><b>${qv}</b></div><div><u>Margin (USDT)</u><b>${f(q.m,4)}<span class="pcp" onclick="fxMarginSheet(${q.id})"><svg width="7" height="7" viewBox="0 0 7 7"><path d="M3.5 0v7M0 3.5h7" stroke="currentColor" stroke-width="1.3"/></svg></span></b></div><div><u>MMR</u><b>${f(fxMMR(q))}%</b></div></div>
<div class="pcg"><div><u>Eintrittspreis</u><b>${f(q.e,k)}</b></div><div><u>Richtpreis</u><b>${f(p,k)}</b></div><div><u>Geschätzter Liq.-Preis</u><b style="color:#f5a623">${q.mode=='Cross'&&S.fb<=0?'--':f(fxLiq(q),k)}</b></div></div>
<div class="pcr" onclick="fxRealSheet(${q.id})"><u>Realisierter Gewinn/Verlust(USDT)</u><b class="${col(q.rp)}">${f(q.rp,3)}</b></div>
<div class="btns"><button onclick="fxTpSheet(${q.id},'all')">TP/SL</button><button onclick="rev(${q.id})">Revers</button><button onclick="cl1(${q.id})">Schließen</button></div></div>`}
function fxRealSheet(id){const q=S.pos.find(x=>x.id==id);if(!q)return;const v=(x,pl)=>`<span class="${x<0?'cr':x>0?'cu':''}">${(pl&&x>0?'+':'')+f(x,8)} USDT</span>`,fe=q.fe||0;
sheet(`${fxGrab}<b class="big" style="font-size:22px;display:block;margin:6px 0 22px">Realisierter Gewinn/Verlust</b>
<div class="rrow"><span>Realisierter Gewinn/Verlust</span>${v(q.rp||0)}</div><div class="rrow"><span>Schlussgewinn</span>${v(q.cg||0)}</div><div class="rrow"><span>Finanzierungsgebühr</span><span>--</span></div><div class="rrow"><span>Transaktionsgebühr</span>${fe>0?`<span class="cr">-${f(fe,8)} USDT</span>`:'<span>--</span>'}</div>
<p class="mu" style="font-size:13.5px;line-height:1.5;margin:22px 0 24px">Anmerkung: Realisierte P&amp;L beinhalten Schlussgewinne, Finanzierungsraten und abgezogene Transaktionsgebühren (Taker 0,06 % / Maker 0,019 %).${q.np?' Teilgewinne: '+q.np+'× geschlossen.':''}</p><button class="b" style="background:#fff;color:#000;border-radius:28px;height:52px;font-size:17px" onclick="cl()">Bestätigen</button>`)}
function fxNorm(q){if(!q.ptp)q.ptp=[];if(q.fee==null)q.fee=0;if(q.fe==null)q.fe=q.fee;if(q.rp==null)q.rp=0;if(q.cg==null)q.cg=0;if(!q.mq)q.mq=q.q;if(!q.mode)q.mode='Isolated';if(!q.u)q.u=q.t||Date.now();return q}
/* ---------- Formular ---------- */
const fxInfoI='<svg width="14" height="14" viewBox="0 0 14 14" style="flex:none"><circle cx="7" cy="7" r="7" fill="#8a8e97"/><path d="M7 6v4M7 3.5v1.2" stroke="#0a0b0d" stroke-width="1.6"/></svg>';
const fxSel=(lbl,on)=>`<div class="in fxs" onclick="${on}">${fxInfoI}<b>${lbl}</b><i class="tri"></i></div>`;
const fxFld=(id,lab,val,oninp,extra,inm,at)=>`<div class="in amt" style="display:flex;align-items:center"><div style="flex:1;min-width:0"><small class="lb2">${lab}</small><input id="${id}" value="${val}" placeholder="${lab}" oninput="${oninp}" inputmode="${inm||'decimal'}" enterkeyhint="done" ${at||''}></div>${extra||''}</div>`;
const fxDrop=(t,on)=>`<b style="white-space:nowrap;padding-left:6px" onclick="${on}">${t} <i class="tri"></i></b>`;
function fxTpUnit(k){return k.toUpperCase()+' ('+({Preis:'USDT',ROI:'ROI %','Änderung':'Änderung %','P&L':'P&L USDT'})[U.tpm]+')'}
function fxTip(k){const v=num(U[k]);if(!v)return '<span style="color:#17b9d8">Kaufen</span> Gewinn ≈-- (--%)<br><span style="color:#ff3a7e">Verkaufen</span> Gewinn ≈-- (--%)';const p=fxEntryPx(),qL=fxQty('L')||0,qS=fxQty('S')||0,lL=fxLev('L'),lS=fxLev('S');
const one=(sd,q,lev)=>{if(!(q>0))return '−(−%)';const px=fxPrice(k,v,sd,p,q,lev),pn=(sd=='L'?px-p:p-px)*q,ro=pn/(q*p/lev)*100,s=pn>=0?'+':'';return `${s}${f(pn,4)} (${s}${f(ro)}%)`};
return `<span style="color:#17b9d8">Kaufen</span> Gewinn ≈${one('L',qL,lL)}<br><span style="color:#ff3a7e">Verkaufen</span> Gewinn ≈${one('S',qS,lS)}`}
function fxTpIn(k,v){U[k]=v;['tp','sl'].forEach(x=>{const e=$('#fxtip_'+x);if(e){e.innerHTML=x==k?fxTip(k):'';e.style.display=x==k?'block':'none'}});bt_()}
function fxTpF(k){['tp','sl'].forEach(x=>{const e=$('#fxtip_'+x);if(e){e.innerHTML=x==k?fxTip(k):'';e.style.display=x==k?'block':'none'}})}
function fxTpB(k){const e=$('#fxtip_'+k);if(e)e.style.display='none'}
function fxTpMode(k){if(U.tpm!=k){U.tpm=k;U.tp='';U.sl=''}cl();R()}
function fxTpModeSheet(){const O=[['Preis','Preis (USDT)','Legen Sie TP/SL-Trigger-Preise auf der Grundlage des Coin-Preises fest.'],['ROI','ROI (%)','Legen Sie TP/SL-Triggerpreise auf Grundlage des geschätzten ROI fest.'],['Änderung','Änderung (%)','Legen Sie TP/SL-Triggerpreise auf der Grundlage der prozentualen Veränderung des Order-Preises fest.'],['P&L','P&L (USDT)','Setzen Sie TP/SL-Triggerpreise auf der Grundlage des geschätzten P&L.']];fxRb('<b class="big" style="font-size:22px;display:block;margin:6px 0 20px">TP/SL-Einstellungen</b>',`${O.map(([k,t,d])=>`<div class="fxopt ${U.tpm==k?'on':''}" onclick="fxTpMode('${k}')"><b>${t}</b><span>${d}</span></div>`).join('')}`)}
function fxTpBlock(){return `<label style="display:flex;gap:8px;align-items:center;margin:10px 0 6px"><input type="checkbox" ${U.tpon?'checked':''} onchange="U.tpon=this.checked;R()"><u style="border:0;color:var(--tx);font-size:13px">TP/SL</u><span style="flex:1"></span>${U.tpon?'<span class="mu" style="font-size:13px" onclick="fxTpModeSheet()">Erweitert</span>':''}</label>${U.tpon?`<div style="position:relative"><div id="fxtip_tp" class="fxtip" style="display:none"></div>${fxFld('ftp',fxTpUnit('tp'),U.tp,"fxTpIn('tp',this.value)",fxDrop(U.tpm,'fxTpModeSheet()'),'decimal','onfocus="fxTpF(\'tp\')" onblur="fxTpB(\'tp\')"')}</div><div style="position:relative"><div id="fxtip_sl" class="fxtip" style="display:none"></div>${fxFld('fsl',fxTpUnit('sl'),U.sl,"fxTpIn('sl',this.value)",fxDrop(U.tpm,'fxTpModeSheet()'),'decimal','onfocus="fxTpF(\'sl\')" onblur="fxTpB(\'sl\')"')}</div>`:''}`}
function fxPriceRow(){return `<div style="display:flex;gap:6px"><div class="in" style="display:flex;align-items:center;flex:1.5"><div style="flex:1;min-width:0"><small>Preis</small><input id="px" value="${U.px}" oninput="U.px=this.value;fxQsub();bt_()" inputmode="decimal"></div><b onclick="stp(-1)" style="padding:0 8px">−</b><b onclick="stp(1)" style="padding:0 4px">+</b></div><div class="in" style="flex:.8;display:grid;place-items:center;font-weight:700" onclick="U.px=P[U.sym].p.toFixed(P[U.sym].k);R()">BBO</div></div>`}
function fxQtyRow(){const un=U.unit=='USDT'?'USDT':U.sym,shown=U.fpct!=null?U.fpct+'%':U.qty;
return `<div class="in amt" style="display:flex;align-items:center"><div style="flex:1;min-width:0"><small class="lb2">Betrag(${un})</small><input id="qt" value="${shown}" placeholder="Betrag" onfocus="fxQfocus()" oninput="fxQin(this.value)" inputmode="decimal"></div>${fxDrop(un,'fxUnitSheet()')}</div><div id="fxqs" class="fxqs">${fxQsubT()}</div>${rng('pc',0,100,1,U.fpct||0,[0,25,50,75,100],'fxPct','%')}`}
function fxQsubT(){const B=x=>`<span style="color:#4fb4d6">${x}</span>`,Rr=x=>`<span style="color:#ea4579">${x}</span>`,sl='<span style="color:var(--mu)"> / </span>',u=t=>`<u style="display:inline;font-size:inherit;color:var(--mu)">${t}</u>`,ap='<span style="color:var(--mu)">≈</span> ';
const d=fxD(U.sym);if(U.fpct!=null||(num(U.qty)&&U.unit=='USDT'))return ap+B(f(fxQty('L'),d))+sl+Rr(f(fxQty('S'),d))+' '+u(U.sym);if(!num(U.qty))return '';const v=num(U.qty)*fxEntryPx();return ap+B(f(v,2))+sl+Rr(f(v,2))+' '+u('USDT')}
function fxQsub(){const e=$('#fxqs');if(e)e.innerHTML=fxQsubT()}
function fxQfocus(){if(U.fpct!=null){U.qty=String(fxQty('L')||'');U.fpct=null;const e=$('#qt');if(e){e.value=U.qty;U.unit='BTC'}}}
function fxQin(v){U.qty=v;U.fpct=null;fxQsub();bt_();const r=$('#pc');if(r){const i=r.querySelector('input');i.value=0;rgi(i,1)}}
function fxPct(v){U.fpct=+v;U.qty='';const e=$('#qt');if(e)e.value=v>0?v+'%':'';if(!(v>0))U.fpct=null;fxQsub();bt_()}
function fxOpenForm(){const t=U.fmt;let h=fxSel(t,'fxTypeSheet()');
if(t=='Limit'||t=='Erweitertes Limit')h+=fxPriceRow()+(t=='Erweitertes Limit'?`<div class="in fxs" onclick="fxTifSheet()"><b>Gültigkeit</b><span style="flex:1"></span><b>${U.tif}</b><i class="tri"></i></div>`:'');
else if(t=='Markt')h+=`<div class="in mu fxdis">Zum Marktpreis ausfüllen</div>`;
else if(t=='Trigger')h+=fxFld('trg','Trigger-Preis(USDT)',U.trg||'',"U.trg=this.value;bt_()",fxDrop(U.trgT=='Marktpreis'?'Markt':'Letzter',"U.trgT=U.trgT=='Marktpreis'?'Letzter Preis':'Marktpreis';R()"))+(U.exT=='Limit'?fxFld('px','Preis ausführen(USDT)',U.px,"U.px=this.value;fxQsub();bt_()",fxDrop('Limit',"U.exT='Markt';R()")):`<div class="in" style="display:flex;align-items:center"><span class="mu" style="flex:1">Zum Marktpreis ausfüllen</span>${fxDrop('Markt',"U.exT='Limit';R()")}</div>`);
else if(t=='Trailing-Stop')h+=fxFld('trg','Aktivierungspreis(USDT) – optional',U.trg||'',"U.trg=this.value")+fxFld('cb','Callback-Rate',U.cb||'',"U.cb=this.value",'<b style="padding-left:6px">%</b>')+`<div style="display:flex;gap:6px;margin:2px 0"><span class="chp" onclick="U.cb='5';R()">5%</span><span class="chp" onclick="U.cb='10';R()">10%</span></div>`;
else if(t=='Gestaffelte Order')h+=fxFld('sca','Preis von',U.sca||'',"U.sca=this.value")+fxFld('scb','Preis bis',U.scb||'',"U.scb=this.value")+fxFld('scn','Anzahl Orders (2–10)',U.scn||'',"U.scn=this.value",'','numeric');
else if(t=='Iceberg')h+=fxPriceRow()+fxFld('vis','Sichtbare Menge('+U.sym+')',U.vis||'',"U.vis=this.value");
else if(t=='TWAP')h+=fxFld('twd','Dauer (Minuten)',U.twd||'',"U.twd=this.value")+fxFld('twn','Anzahl Teile (2–20)',U.twn||'',"U.twn=this.value",'','numeric');
return h+fxQtyRow()+fxTpBlock()}
function fxCloseForm(){const t=U.cfmt,lq=fxPosOf('L'),sq=fxPosOf('S'),mxq=Math.max(lq?lq.q:0,sq?sq.q:0);
const seg=`<div class="in fxs" onclick="fxCTypeSheet()">${fxInfoI}<b>${t}</b><i class="tri"></i></div>`,pr=t=='Limit'?`<div style="display:flex;gap:6px"><div class="in" style="display:flex;align-items:center;flex:1.5"><div style="flex:1;min-width:0"><small>Preis</small><input value="${U.cpx||P[U.sym].p.toFixed(P[U.sym].k)}" oninput="U.cpx=this.value" inputmode="decimal"></div></div><div class="in" style="flex:.8;display:grid;place-items:center;font-weight:700" onclick="U.cpx=P[U.sym].p.toFixed(P[U.sym].k);R()">BBO</div></div>`:`<div class="in mu fxdis">Zum Marktpreis ausfüllen</div>`;
return seg+pr+`<div class="in amt" style="display:flex;align-items:center"><div style="flex:1;min-width:0"><small class="lb2">Betrag(${U.sym})</small><input id="cqt" value="${U.cfp!=null?U.cfp+'%':U.cq||''}" placeholder="Betrag" onfocus="U.cfp=null" oninput="U.cq=this.value;U.cfp=null" inputmode="decimal"></div><b style="padding-left:6px">${U.sym}</b></div>${rng('cpc',0,100,1,U.cfp||0,[0,25,50,75,100],'fxCpct','%')}`}
/* ---------- #bt ---------- */
const fxBtRow=(a,b)=>`<div class="ln"><u>${a}</u><span>${b}</span></div>`;
const _bt0=bt;
bt=function(){if(U.ft!='Futures')return _bt0();const s=U.sym,p=P[s].p,k=fxK(s),d=fxD(s);
if(U.oc=='Schließen'){const L=fxPosOf('L'),Sh=fxPosOf('S');return fxBtRow('Schließbar (Long)',(L?f(L.q,d):'0')+' '+s)+`<button class="b bu" onclick="fxCloseGo('L')">Long schließen</button>`+fxBtRow('Schließbar (Short)',(Sh?f(Sh.q,d):'0')+' '+s)+`<button class="b br" onclick="fxCloseGo('S')">Short schließen</button>`}
const ep=fxEntryPx(),mk=U.fmt=='Markt'||U.fmt=='Trigger'&&U.exT=='Markt';
const side=sd=>{const q=fxQty(sd),lev=fxLev(sd),m=q*ep/lev,lq=q>0?f(fxLiqRaw(sd,ep,q,m,S.mode),k):'--';
return fxBtRow('Max öffnen',f(fxMax(sd,ep),d)+' '+s)+(q>0?fxBtRow('Geschätzter Liq.-Preis',`<span class="${sd=='L'?'cu':'cr'}">${lq}</span> USDT`):'')};
const cst=sd=>{const q=fxQty(sd);return f(q*ep/fxLev(sd)*FX.cf)+' USDT'};
return fxBtRow('Verfügbar',f(fAv(),4)+' USDT <b onclick="xf()" style="display:inline-block;width:13px;height:13px;background:#fff;color:#000;border-radius:3px;text-align:center;line-height:13px;font-size:12px;vertical-align:-1px">+</b>')+(mk?fxBtRow('Slippage','<span onclick="fxSlipSheet()">Deaktiviert ▾</span>'):'')+
side('L')+`<button class="b bu" onclick="fxOpenBtn('L')">Long öffnen<small>${cst('L')}</small></button>`+side('S')+`<button class="b br" onclick="fxOpenBtn('S')">Short öffnen<small>${cst('S')}</small></button>`};
bt_=()=>{const e=$('#bt');if(e)e.innerHTML=bt()};
ff=()=>{const lv=`<span style="color:var(--upb)">${S.levL}x</span> <span style="color:var(--dnb)">${S.levS}x</span>`;
return `<div class="chips2"><span onclick="fxModeSheet()">${S.mode}</span><span onclick="fxLevSheet()">${lv}</span><span>S</span></div><div class="seg">${['Öffnen','Schließen'].map(x=>`<span class="${U.oc==x?'on':''}" onclick="U.oc='${x}';R()">${x}</span>`).join('')}</div>${U.oc=='Öffnen'?fxOpenForm():fxCloseForm()}<div id="bt">${bt()}</div>`};
/* ---------- Tabs unten ---------- */
btabs=fu=>{const n=fu?S.pos.length:Object.keys(S.sh).length;return `<div class="bt"><div class="btr">${[['Größe',fu?`Größe(${n})`:'Bestand'],['Orders',`Orders(${fu?fxOCount():S.ord.length}) <i class="tri"></i>`],['Bots','Bots(0)'],['Kopieren','Kopieren'],['Assets','Assets']].map(([k,l])=>`<span class="${U.pt==k?'on':''}" ${['Größe','Orders','Assets'].includes(k)?`onclick="U.pt='${k}';R()"`:''}>${l}</span>`).join('')}</div><span class="bth" onclick="go('fo')">${mi('hist')}</span></div>${fu&&(U.pt=='Größe'||U.pt=='Orders')?`<div class="aa"><label><input type="checkbox" ${U.cur?'checked':''} onchange="U.cur=this.checked;R()">Aktuellen anzeigen</label><span class="fl">${mi('flt')}</span><button class="wb" onclick="${U.pt=='Größe'?'allc()':'fxCancelAll()'}">${U.pt=='Größe'?'Alle schließen':'Alle stornieren'}</button></div>`:''}`};
const _pl0=pl;
pl=function(){if(U.ft!='Futures')return _pl0();S.pos.forEach(fxNorm);const cur=x=>!U.cur||x.s==U.sym;
if(U.pt=='Größe'){const a=S.pos.filter(cur);return a.length?a.map(fxPcard).join(''):emp()}
if(U.pt=='Orders'){fxVE.length=0;const a=S.ord.filter(cur),v=fxVirt().filter(x=>cur(x.q));return a.length||v.length?a.map(fxOrdCard).join('')+v.map(fxVCard).join(''):emp()}
if(U.pt=='Assets'){const um=S.pos.reduce((a,q)=>a+fxUp(q),0),pm=S.pos.reduce((a,q)=>a+q.m,0),rs=S.ord.reduce((a,o)=>a+(o.m||0),0);return `<div class="pc">${fxBtRow('Verfügbar',f(fAv(),4)+' USDT')+fxBtRow('Positionsmargin',f(pm,4)+' USDT')+fxBtRow('Reserviert (Orders)',f(rs,4)+' USDT')+fxBtRow('Nicht realisierter G/V',`<span class="${col(um)}">${f(um,4)} USDT</span>`)+fxBtRow('Eigenkapital',f(S.fb+pm+rs+um,4)+' USDT')}</div>`}
return emp()};
/* ---------- Sheets ---------- */
const fxGrab='<div style="width:40px;height:4px;border-radius:2px;background:#3a3b40;margin:-8px auto 16px"></div>';
const fxHead=(t,x)=>`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b class="big" style="font-size:20px">${t}</b>${x?'<span onclick="cl()" style="font-size:22px;color:var(--mu)">✕</span>':''}</div>`;
const fxCard2=(on,t,d,fn)=>`<div class="fxc ${on?'on':''}" onclick="${fn}"><b>${t}</b><p>${d}</p></div>`;
function fxModeSheet(){let sel=S.mode;window.fxMS=m=>{sel=m;document.querySelectorAll('#ov .fxc').forEach(e=>e.classList.toggle('on',e.dataset.m==sel))};
sheet(`${fxGrab}${fxHead('Margin-Modus')}<p class="mu" style="font-size:13px;margin-bottom:14px">Anpassung des Margin-Modus ist nur für aktuelle Futures wirksam</p><div class="fxc ${sel=='Cross'?'on':''}" data-m="Cross" onclick="fxMS('Cross')"><b>Cross</b><p>Alle Positionen unter demselben Margin-Asset teilen dasselbe Margin-Saldo. Im Falle einer Liquidation riskieren Trader den Verlust des gesamten Margin-Saldos zusammen mit allen Positionen unter dem Margin-Asset.</p></div><div class="fxc ${sel=='Isolated'?'on':''}" data-m="Isolated" onclick="fxMS('Isolated')"><b>Isolated</b><p>Im Isolated-Margin-Modus wird jeder Position ein bestimmter Betrag an Margin zugewiesen. Wenn die Margin einer Position unter das Niveau der Erhaltungsmarge fällt, wird die Position liquidiert, und der maximale Verlust ist auf die Margin der Position begrenzt. Sie können die Margin für eine bestimmte Position im Isolated-Margin-Modus erhöhen oder verringern.</p></div><button class="wbtn" onclick="fxModeOk(window.fxMSel())">Bestätigen</button>`);window.fxMSel=()=>sel}
function fxModeOk(m){if(S.pos.length||S.ord.length){if(m!=S.mode)return toast('Nicht möglich, solange Positionen oder Orders offen sind')}S.mode=m;save();cl();toast('Modifikation abgeschlossen');R()}
const fxRb=(head,body)=>{sheet(`<div class="shh">${fxGrab}${head}</div><div class="shb">${body}</div>`);const e=document.querySelector('#ov .sh');if(e)e.classList.add('rb')};
function fxTypeSheet(){fxRb(`<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><b class="big" style="font-size:20px">Order-Typ</b><span onclick="fxTypeInfo('${U.fmt}')">${fxInfoI}</span></div>`,`${FXT.map(x=>`<div class="fxr ${U.fmt==x?'on':''}" onclick="fxSetType('${x}')"><span>${x}</span>${U.fmt==x?'<i>✓</i>':''}</div>`).join('')}`)}
function fxSetType(x){U.fmt=x;U.fpct=null;if(['Limit','Erweitertes Limit','Iceberg'].includes(x)&&!U.px)U.px=P[U.sym].p.toFixed(P[U.sym].k);cl();R()}
function fxCTypeSheet(){sheet(`${fxGrab}${fxHead('Order-Typ')}${['Limit','Markt'].map(x=>`<div class="fxr ${U.cfmt==x?'on':''}" onclick="U.cfmt='${x}';cl();R()"><span>${x}</span>${U.cfmt==x?'<i>✓</i>':''}</div>`).join('')}`)}
function fxTifSheet(){sheet(`${fxGrab}${fxHead('Gültigkeit')}${[['GTC','Gültig bis Storno'],['Nur Maker','Post-Only: wird abgelehnt, wenn sofort ausführbar'],['IOC','Sofort oder Storno'],['FOK','Komplett oder Storno']].map(([x,d])=>`<div class="fxr ${U.tif==x?'on':''}" onclick="U.tif='${x}';cl();R()"><span>${x}<br><small>${d}</small></span>${U.tif==x?'<i>✓</i>':''}</div>`).join('')}`)}
function fxUnitSheet(){fxRb(fxHead('Einheit'),`${[U.sym,'USDT'].map(x=>`<div class="fxr ${(U.unit=='USDT'?'USDT':U.sym)==x?'on':''}" onclick="U.unit='${x=='USDT'?'USDT':'BTC'}';U.qty='';U.fpct=null;cl();R()"><span>${x}</span></div>`).join('')}`)}
function fxSlipSheet(){let a=!!S.slT,b=!!S.slW;sheet(`${fxGrab}${fxHead('Slippage',1)}<div class="ln" style="height:40px"><b>Slippage-Toleranz ⓘ</b><label class="sw"><input type="checkbox" ${a?'checked':''} onchange="window.fxSl1=this.checked"><i></i></label></div><div class="ln" style="height:40px"><b>Slippage-Warnung ⓘ</b><label class="sw"><input type="checkbox" ${b?'checked':''} onchange="window.fxSl2=this.checked"><i></i></label></div><p style="color:#f5a623;font-size:13px;line-height:1.5;margin-top:10px">Wenn diese Option aktiviert ist, wird jede reguläre Markt-Order den Slippage-Einstellungen folgen. Dies gilt nicht für Orders, die über Copy-Trading, Trading-Bots oder Candlestick-Charts platziert werden.</p><button class="wbtn" onclick="S.slT=window.fxSl1??S.slT;S.slW=window.fxSl2??S.slW;save();cl()">Bestätigen</button>`)}
function fxRem(cb){window.fxRemCb=cb;sheet(`<div style="text-align:center"><b class="big" style="font-size:20px">Erinnerung</b></div><p style="font-size:14px;line-height:1.5;margin:14px 0">Die TP/SL kann erst nach Ausführung der Order ausgelöst werden. Nachdem Sie eine Order platziert haben, werden die TP/SL-Orders standardmäßig entsprechend Ihrem tatsächlichen Transaktionsvolumen platziert. Wenn die Order storniert wurde, storniert das System die TP/SL-Order automatisch.</p><p style="color:#ff3a7e;font-size:14px;line-height:1.5;margin-bottom:14px">Bei starken Marktschwankungen und der Auslösung der Take-Profit bzw. des Stop-Limits kann der tatsächliche Transaktionspreis von dem in diesem Moment geltenden Preis abweichen. Take-Profit- oder Stop-Limit-Orders können auch nicht oder nicht vollständig ausgeführt werden.</p><label style="display:flex;gap:8px;align-items:center;margin-bottom:14px;color:var(--mu)"><input type="checkbox" onchange="window.fxRn=this.checked">Nicht mehr erinnern</label><button class="wbtn" style="margin-top:0" onclick="if(window.fxRn){S.rem=1;save()}cl();window.fxRemCb()">OK</button>`)}
const FXI={Limit:['Limit-Orders ermöglichen es Nutzern, zum angegebenen oder einem besseren Kurs zu kaufen oder zu verkaufen.','BBO (bester Geld- und Briefkurs): Reicht eine Limit-Order zum Kurs der Orderbuch-Stufe ein, die dem vom Nutzer ausgewählten BBO-Typ entspricht.','Falls der aktuelle Marktpreis $100 beträgt, wird eine auf $90 festgelegte Limit-Kauforder erst dann ausgeführt, wenn der Marktpreis auf $90 oder darunter fällt.'],
'Erweitertes Limit':['Erweiterte Limit-Orders bieten zusätzliche Gültigkeitsoptionen: GTC (gültig bis Storno), Nur Maker (Post-Only), IOC (sofort oder Storno) und FOK (komplett oder Storno).'],
Markt:['Eine Markt-Order wird sofort zum besten verfügbaren Preis ausgeführt. Es fällt die Taker-Gebühr (0,06 %) an.'],
Trigger:['Eine Trigger-Order ermöglicht es Tradern, im Voraus einen Trigger-Preis festzulegen. Die Limit- oder Market-Order wird erst aktiviert, wenn der Marktpreis diesen Kurs erreicht.','Falls der aktuelle Marktpreis $100 (A) beträgt, können Sie einen Trigger-Preis bei $90 oder bei $110 darüber festlegen. Wenn der Marktpreis auf $110 steigt oder auf $90 fällt, wird die Trigger-Order aktiviert. Die entsprechende Market- oder Limit-Order wird dann automatisch platziert.'],
'Trailing-Stop':['Ein Trailing-Stop folgt dem Kurs mit einem festen Abstand (Callback-Rate). Er löst aus, sobald der Kurs vom besten Wert seit Aktivierung um die Callback-Rate zurückfällt.'],
'Gestaffelte Order':['Verteilt Ihre Gesamtmenge gleichmäßig in mehrere Limit-Orders zwischen zwei Preisen.'],
Iceberg:['Eine Iceberg-Order zeigt nur eine sichtbare Teilmenge der Gesamtmenge. Ist sie ausgeführt, wird automatisch die nächste Teilmenge nachgelegt.'],
TWAP:['Eine TWAP-Order teilt die Gesamtmenge in gleich große Teile, die in regelmäßigen Abständen über die gewählte Dauer zum Marktpreis ausgeführt werden.']};
function fxTypeInfo(t){sheet(`${fxGrab}<div class="tabs" style="gap:16px;padding:0 0 12px">${FXT.map(x=>`<span class="${x==t?'on':''}" onclick="fxTypeInfo('${x}')">${x}</span>`).join('')}</div>${(FXI[t]||[]).map(x=>`<p style="font-size:14px;line-height:1.55;margin-bottom:12px">${x}</p>`).join('')}<svg viewBox="0 0 300 90" width="100%" style="margin:6px 0"><rect x="0" y="45" width="300" height="40" fill="#0e2d36"/><path d="M0 70 L50 55 L100 65 L170 28 L230 62 L300 40" fill="none" stroke="#fff" stroke-width="2"/><circle cx="170" cy="28" r="4" fill="#fff"/><circle cx="230" cy="62" r="4" fill="#17b9d8"/></svg>`)}
/* Leverage */
let fxLL=10,fxLS=10;
function fxLvUp(){const a=$('#lvmL'),b=$('#lvmS');if(a)a.textContent=f(fxTier(fxLL),0)+' SUSDT';if(b)b.textContent=f(fxTier(fxLS),0)+' SUSDT';const l=$('#lvbL'),s=$('#lvbS');if(l)l.textContent=fxLL+'x';if(s)s.textContent=fxLS+'x';const ok=$('#lvok');if(ok){const ch=fxLL!=S.levL||fxLS!=S.levS;ok.style.background=ch?'#fff':'#3a3b40';ok.style.color=ch?'#000':'#8a8e97'}}
function fxLvL(v){fxLL=Math.round(v);fxLvUp()}function fxLvS(v){fxLS=Math.round(v);fxLvUp()}
function fxLvB(w,d){const v=Math.min(125,Math.max(1,(w=='L'?fxLL:fxLS)+d));if(w=='L')fxLL=v;else fxLS=v;const e=$(w=='L'?'#lvL input':'#lvS input');e.value=v;rgi(e,1);fxLvUp()}
function fxLevSheet(){fxLL=S.levL;fxLS=S.levS;const blk=(w,t,v,id)=>`<b style="font-size:16px;display:block;margin:6px 0 10px">${t}</b><div class="levb" style="margin:0 0 6px;height:46px"><span onclick="fxLvB('${w}',-1)">−</span><b id="lvb${w}">${v}x</b><span onclick="fxLvB('${w}',1)">+</span></div>${rng('lv'+w,1,125,1,v,[1,25,50,75,100,125],'fxLv'+w,'x')}<div class="lvl" style="margin-top:-4px"><span>1x</span><span>25x</span><span>50x</span><span>75x</span><span>100x</span><span>125x</span></div><div class="ln" style="margin-bottom:14px"><span class="mu">Max. Öffnung nach Anpassung der Hebelwirkung</span><b id="lvm${w}" style="white-space:nowrap">${f(fxTier(v),0)} SUSDT</b></div>`;
sheet(`${fxGrab}${fxHead('Leverage anpassen')}${blk('L','Hebelwirkung von Long-Positionen',fxLL)}${blk('S','Hebelwirkung von Short-Positionen',fxLS)}<p style="color:#f5a623;font-size:12.5px;line-height:1.5">* Wenn Sie den Leverage jetzt anpassen, sind alle Positionen und ausstehenden Orders davon betroffen.<br>Wenn Sie sich für einen Trader mit einem Leverage von mehr als 10x entscheiden, kann dies leicht zur Liquidation führen. Bitte mit Bedacht einstellen!</p><button id="lvok" class="wbtn" style="background:#3a3b40;color:#8a8e97" onclick="fxLvOk()">Bestätigen</button>`)}
function fxLvOk(){if(fxLL==S.levL&&fxLS==S.levS)return;
if(S.fmode){S.levL=fxLL;S.levS=fxLS;S.lev=fxLL;save();cl();toast('Modifikation abgeschlossen');return R()}
for(const q of S.pos){const nl=fxL(q)?fxLL:fxLS;if(nl==q.lev)continue;const diff=q.q*q.e/nl-q.q*q.e/q.lev;if(diff>S.fb+1e-9)return toast('Nicht genug Guthaben für diesen Leverage');}
for(const q of S.pos){const nl=fxL(q)?fxLL:fxLS;if(nl==q.lev)continue;const diff=q.q*q.e/nl-q.q*q.e/q.lev;S.fb-=diff;q.m+=diff;q.lev=nl}
for(const o of S.ord){const nl=o.side=='L'?fxLL:fxLS;if(nl!=o.lev&&o.dir=='open'&&o.m){const nr=o.q*(o.px||P[o.s].p)/nl+o.q*(o.px||P[o.s].p)*FX.tk;S.fb+=o.m-nr;o.m=nr}o.lev=nl}
S.levL=fxLL;S.levS=fxLS;S.lev=S.levL;save();cl();toast('Modifikation abgeschlossen');R()}
/* ---------- Margin anpassen ---------- */
let fxMg={};
const fxMgPos=()=>S.pos.find(x=>x.id==fxMg.id);
const fxMgMaxV=q=>fxMg.tab=='add'?fxFl(S.fb,4):fxMaxRed(q);
function fxMarginSheet(id){const q=S.pos.find(x=>x.id==id);if(!q)return;if(q.mode=='Cross')return toast('Margin-Anpassung gibt es nur im Isolated-Modus');fxMg={id,tab:'add',amt:0,amc:!!q.amc};fxMgDraw()}
function fxMgLiqT(){const q=fxMgPos();if(!q||!(fxMg.amt>0))return '–';const nm=q.m+(fxMg.tab=='add'?1:-1)*fxMg.amt;return f(fxLiqRaw(q.side,q.e,q.q,nm,'Isolated'),fxK(q.s))+' USDT'}
function fxMgDraw(){const q=fxMgPos();if(!q)return;const add=fxMg.tab=='add',mx=fxMgMaxV(q),pct=mx>0?Math.min(100,fxMg.amt/mx*100):0,k=fxK(q.s);
sheet(`${fxGrab}${fxHead('Anpassung der Margin',1)}<div class="tabs" style="gap:20px;padding:0 0 14px;font-size:15px"><span class="${add?'on':''}" onclick="fxMg.tab='add';fxMg.amt=0;fxMgDraw()">Marge erhöhen</span><span class="${add?'':'on'}" onclick="fxMg.tab='red';fxMg.amt=0;fxMgDraw()">Marge verringern</span></div>
<div class="in" style="padding:8px 12px;min-height:54px"><small>Betrag eingeben(USDT)</small><input id="mga" value="${fxMg.amt?String(+fxMg.amt.toFixed(4)):''}" placeholder="0" oninput="fxMgIn(this.value)" inputmode="decimal"></div>
${rng('mgr',0,100,1,pct,[0,25,50,75,100],'fxMgPct','%')}<div class="lvl" style="margin:-2px 0 14px;font-size:11px"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>
<div class="ln" style="height:28px"><span class="mu">${add?'Maximal addierbar':'Maximal abnehmbar'}</span><span>${f(mx,4)} USDT</span></div><div class="ln" style="height:28px"><span class="mu">Liquidationspreis</span><span>${f(fxLiq(q),k)} USDT</span></div><div class="ln" style="height:28px"><span class="mu">Liquidationspreis nach ${add?'Erhöhung':'Senkung'}</span><span id="mgl">${fxMgLiqT()}</span></div><div class="ln" style="height:32px"><span class="mu">Automatischer Margin-Call</span><label class="sw"><input type="checkbox" ${fxMg.amc?'checked':''} onchange="fxMg.amc=this.checked"><i></i></label></div><button class="wbtn" onclick="fxMgOk()">Bestätigen</button>`)}
function fxMgIn(v){const q=fxMgPos(),mx=fxMgMaxV(q);fxMg.amt=Math.max(0,num(v));const r=$('#mgr');if(r){const i=r.querySelector('input');i.value=mx>0?Math.min(100,fxMg.amt/mx*100):0;rgi(i,1)}const e=$('#mgl');if(e)e.textContent=fxMgLiqT()}
function fxMgPct(v){const q=fxMgPos(),mx=fxMgMaxV(q);fxMg.amt=fxFl(mx*v/100,4);const e=$('#mga');if(e)e.value=fxMg.amt?String(fxMg.amt):'';const l=$('#mgl');if(l)l.textContent=fxMgLiqT()}
function fxMgOk(){const q=fxMgPos();if(!q)return cl();q.amc=fxMg.amc;const a=fxMg.amt;if(!(a>0)){save();cl();return}const mx=fxMgMaxV(q);if(a>mx+1e-9)return toast(fxMg.tab=='add'?'Nicht genug Guthaben':'Maximal abnehmbar: '+f(mx,4));
if(fxMg.tab!='add'){const nl=fxLiqRaw(q.side,q.e,q.q,q.m-a,'Isolated'),p=P[q.s].p;if(fxL(q)?nl>=p*.999:(nl<=p*1.001))return toast('Zu wenig Margin – Liquidationsgefahr')}if(S.fmode){const nm=fxMg.tab=='add'?q.m+a:q.m-a,id=q.id;cl();return fMargin(id,+nm.toFixed(8))}if(fxMg.tab=='add'){S.fb-=a;q.m+=a}else{S.fb+=a;q.m-=a}q.u=Date.now();save();cl();toast('Erfolgreich');R()}
/* ---------- TP/SL (Position) ---------- */
let fxTS={};
const fxTsPos=()=>S.pos.find(x=>x.id==fxTS.id);
function fxRoiOf(q,px){return (fxL(q)?px-q.e:q.e-px)*q.q/fxIM(q)*100}
function fxPxOfRoi(q,roi){return fxL(q)?q.e*(1+roi*q.lev/ (100*q.lev*q.lev)*q.lev):0}
function fxPxRoi(q,roi){const d=fxL(q)?1:-1;return q.e*(1+d*roi/q.lev/100)}
function fxTpSheet(id,tab){const q=S.pos.find(x=>x.id==id);if(!q)return;fxNorm(q);
if(S.fmode&&tab!='all')return toast('Partieller TP/SL ist hier nicht verfügbar – nutze „Gesamte Position“');
if(!S.rem2){S.rem2=1;save();return fxRem2(()=>fxTpSheet(id,tab))}
const k=fxK(q.s);fxTS={id,tab:tab||'all',tp:q.tp?String(+q.tp.toFixed(k)):'',sl:q.sl?String(+q.sl.toFixed(k)):'',tp0:q.tp?String(+q.tp.toFixed(k)):'',sl0:q.sl?String(+q.sl.toFixed(k)):'',src:q.tpS=='M'?'Mark':'Letzter',add:null};
if(tab=='trail'&&q.tr)fxTS.tr={trg:String(q.tr.trg),cb:String(q.tr.cb),q:String(q.tr.q)};else fxTS.tr={trg:'',cb:'',q:''};fxTS.mmr=q.mmrsl?String(q.mmrsl):'';fxTpDraw()}
function fxRem2(cb){window.fxRemCb2=cb;sheet(`<b class="big" style="font-size:20px">Erinnerung</b><div style="max-height:52vh;overflow-y:auto;margin:12px 0;font-size:13.5px;line-height:1.55"><p><b>Trailing-TP/SL</b></p><p style="margin:6px 0 12px">Take Profit &amp; Stop Loss bezieht sich auf eine Strategie, bei der die von den Tradern platzierten Orders auf dem Markt im Rahmen eines Callbacks platziert werden. Wenn der Marktpreis/Richtpreis den höchsten/niedrigsten Preis (1 +/- Callback-Spanne) berührt, nachdem der Trader die Strategie festgelegt hat, werden die Orders zum besten Marktpreis platziert.</p><p style="color:#f5a623;margin-bottom:12px">Wenn TP/SL aufgrund einer extremen Marktfluktuation ausgelöst wird, kann der tatsächliche Ausführungspreis vom Echtzeitpreis abweichen und die TP/SL-Order kann ganz oder teilweise nicht ausgeführt werden.</p><p><b>MMR SL</b></p><p style="margin:6px 0 12px">Wenn die MMR 100 % erreicht, wird die Liquidation/Reduzierung der Position ausgelöst. Je höher die MMR ist, desto höher ist das Risiko einer Liquidation. Der MMR-Stop-Loss dient dazu, eine Order zur Schließung der Position zum Marktpreis zu platzieren, wenn die MMR den konfigurierten Schwellenwert erreicht, wodurch das Risiko einer Positionsliquidation verringert wird.</p><p style="color:#f5a623">Hinweis: Aufgrund von Marktschwankungen kann es Situationen geben, in denen der Stop-Loss nicht ausgeführt werden kann, z. B. wenn der Markt stark schwankt, kann die MMR ansteigen und direkt die Liquidation der Position auslösen.</p></div><button class="wbtn" style="margin-top:0" onclick="cl();window.fxRemCb2()">Verstanden</button>`)}
function fxTpHint(kind){const q=fxTsPos(),v=num(fxTS[kind]);if(!q||!v)return '';const k=fxK(q.s),pn=(fxL(q)?v-q.e:q.e-v)*q.q,ro=pn/fxIM(q)*100,tp=kind=='tp',ge=fxL(q)==tp?'≤':'≥';const g=(fxL(q)?tp:!tp)?'≥':'≤';
return `<p id="h_${kind}" style="font-size:12.5px;line-height:1.5;margin:6px 0 0;color:var(--mu)">Wenn der ${fxTS.src=='Mark'?'Richtpreis':'Letzter Preis'} ${(tp==fxL(q))?'≥':'≤'}${f(v,k)} SUSDT erreicht, wird die Position (${f(q.q,fxD(q.s))} ${q.s}) beim Bester Ausführungspreis geschlossen. Der geschätzte Gewinn ist <span class="${pn>=0?'cu':'cr'}">${f(pn,4)} SUSDT (${ro>=0?'+':''}${f(ro)}%)</span>.</p>`}
function fxTpBlk(kind){const q=fxTsPos(),k=fxK(q.s),tp=kind=='tp',v=num(fxTS[kind]),roi=v?fxRoiOf(q,v):0,sl=Math.min(200,Math.abs(roi)),title=tp?'TP (Take-Profit)':'SL (Stop-Loss)';
return `<div class="ln" style="margin:18px 0 8px"><b style="font-size:16px">${title}</b>${fxTS[kind]?`<span onclick="fxTS.${kind}='';fxTpDraw()" style="color:var(--mu)">🗑</span>`:''}</div><div style="display:flex;gap:8px"><div class="in" style="flex:1.1;display:flex;align-items:center"><div style="flex:1;min-width:0"><small class="lb2" style="${v?'':'display:none'}">Trigger-Preis(${fxTS.src})</small><input id="ts_${kind}" value="${fxTS[kind]}" placeholder="Trigger-Preis" oninput="fxTsIn('${kind}',this.value)" inputmode="decimal"></div><b onclick="fxTS.src=fxTS.src=='Mark'?'Letzter':'Mark';fxTpDraw()" style="font-size:14px;white-space:nowrap">${fxTS.src} <i class="tri"></i></b></div><div class="in" style="flex:.9;display:flex;align-items:center"><div style="flex:1;min-width:0"><small class="lb2" style="${v?'':'display:none'}">ROI(%)</small><input id="tr_${kind}" value="${v?f(roi).replace(/,/g,''):''}" placeholder="ROI" oninput="fxTsRoi('${kind}',this.value)" inputmode="decimal"></div><b style="font-size:14px">% <i class="tri"></i></b></div></div>${rng('rg_'+kind,0,200,1,sl,[0,50,100,150,200],'fxTsSl'+kind[0],'%')}<div class="lvl" style="font-size:11px;margin:-2px 0 4px"><span>0%</span><span>50%</span><span>100%</span><span>150%</span><span>200%</span></div><div id="hh_${kind}">${fxTpHint(kind)}</div>`}
function fxTsRefresh(kind,fromRoi){const q=fxTsPos(),v=num(fxTS[kind]),roi=v?fxRoiOf(q,v):0;const h=$('#hh_'+kind);if(h)h.innerHTML=fxTpHint(kind);if(!fromRoi){const e=$('#tr_'+kind);if(e)e.value=v?f(roi).replace(/,/g,''):''}const r=$('#rg_'+kind);if(r){const i=r.querySelector('input');i.value=Math.min(200,Math.abs(roi));rgi(i,1)}fxTsBtn()}
function fxTsIn(kind,v){fxTS[kind]=v;fxTsRefresh(kind,0)}
function fxTsRoi(kind,v){const q=fxTsPos(),r=num(v);fxTS[kind]=r?String(+fxPxRoi(q,r).toFixed(fxK(q.s))):'';const e=$('#ts_'+kind);if(e)e.value=fxTS[kind];fxTsRefresh(kind,1)}
function fxTsSl(kind,v){const q=fxTsPos(),tp=kind=='tp',sgn=tp?1:-1,px=fxPxRoi(q,sgn*v);fxTS[kind]=v>0?String(+px.toFixed(fxK(q.s))):'';const e=$('#ts_'+kind);if(e)e.value=fxTS[kind];const t=$('#tr_'+kind);if(t)t.value=v>0?String(sgn*v):'';const h=$('#hh_'+kind);if(h)h.innerHTML=fxTpHint(kind);fxTsBtn()}
function fxTsSlt(v){fxTsSl('tp',v)}
function fxTsSls(v){fxTsSl('sl',v)}
function fxTsBtn(){const b=$('#tsok');if(!b)return;const ch=fxTS.tab=='all'?(fxTS.tp!=fxTS.tp0||fxTS.sl!=fxTS.sl0):true;b.style.background=ch?'#fff':'#3a3b40';b.style.color=ch?'#000':'#8a8e97'}
function fxTpDraw(){const q=fxTsPos();if(!q)return cl();const k=fxK(q.s),p=P[q.s].p,L=fxL(q),t=fxTS.tab;
const tabs=[['all','Gesamte Position'],['part','Teilposition'],['trail','Trailing-TP/SL'],['mmr','MMR SL']];
let body='',btn='Bestätigen',act='fxTsOk()';
if(t=='all')body=fxTpBlk('tp')+fxTpBlk('sl');
else if(t=='part'){if(fxTS.add){const a=fxTS.add;body=`<div class="seg" style="margin:10px 0"><span class="${a.type=='TP'?'on':''}" onclick="fxTS.add.type='TP';fxTpDraw()">Take-Profit</span><span class="${a.type=='SL'?'on':''}" onclick="fxTS.add.type='SL';fxTpDraw()">Stop-Loss</span></div>${fxFld('pa_t','Trigger-Preis('+fxTS.src+')',a.trig||'',"fxTS.add.trig=this.value",'')}${fxFld('pa_q','Betrag('+q.s+')',a.q||'',"fxTS.add.q=this.value",'<b style="padding-left:6px">'+q.s+'</b>')}<div style="display:flex;gap:6px;margin:4px 0">${[25,50,75,100].map(x=>`<span class="chp" onclick="fxTS.add.q=String(fxFl(${q.q}*${x}/100,${fxD(q.s)}));fxTpDraw()">${x}%</span>`).join('')}</div>`;act='fxPartOk()'}
else{body=`<div class="ln" style="margin:6px 0 10px"><span class="mu">Nach Order-Zeit ▾</span><span onclick="fxTS.add=null;fxPartAll()" class="chp" style="padding:5px 12px">Alle stornieren</span></div>`+(q.ptp.length?q.ptp.map((e,i)=>{const pn=(L?e.trig-q.e:q.e-e.trig)*e.q,ro=pn/(e.q*q.e/q.lev)*100;return `<div style="margin-bottom:14px"><div class="ln"><b style="font-size:16px">${e.type}-Letzter</b><small>${fdt(e.t)}</small></div><div class="g3"><div><u>Trigger-Preis</u><b>${((e.type=='TP')==L?'≥':'≤')}${f(e.trig,k)}</b></div><div><u>Betrag(${q.s})</u><b>${f(e.q,fxD(q.s))}</b></div><div><u>Preis ausführen</u><b>Marktpreis</b></div></div><small style="margin:4px 0">Geschätzter P&L <span class="${pn>=0?'cu':'cr'}">${f(pn,4)} SUSDT (${ro>=0?'+':''}${f(ro)}%)</span></small><div class="btns"><button onclick="fxPartEdit(${i})">Ändern</button><button onclick="fxPartDel(${i})">Abbrechen</button></div></div>`}).join(''):'<p class="mu" style="text-align:center;padding:30px 0">Keine Teil-TP/SL</p>')+`<div class="ln" style="margin-top:6px"><small>Positionsgröße: ${f(q.q,fxD(q.s))} ${q.s}</small></div>`;btn='Weiter';act="fxTS.add={type:'TP',trig:'',q:''};fxTpDraw()"}}
else if(t=='trail'){const tr=fxTS.tr;body=`<b style="display:block;margin:16px 0 8px">TP/SL</b>${fxFld('tt_t','Trigger-Preis('+fxTS.src+')',tr.trg,"fxTS.tr.trg=this.value",`<b onclick="fxTS.src=fxTS.src=='Mark'?'Letzter':'Mark';fxTpDraw()" style="font-size:14px">${fxTS.src} <i class="tri"></i></b>`)}<b style="display:block;margin:14px 0 8px">Callback-Rate</b><div style="display:flex;gap:6px;align-items:center"><div style="flex:1">${fxFld('tt_c','Callback-Rate',tr.cb,"fxTS.tr.cb=this.value",'<b style="padding-left:6px">%</b>')}</div><span class="chp" onclick="fxTS.tr.cb='5';fxTpDraw()">5%</span><span class="chp" onclick="fxTS.tr.cb='10';fxTpDraw()">10%</span></div>${fxFld('tt_q','Betrag',tr.q,"fxTS.tr.q=this.value",'<b style="padding-left:6px">'+q.s+'</b>')}<small>Verbleibend: ${f(q.q,fxD(q.s))} ${q.s}</small>`;act='fxTrOk()'}
else body=`<b style="display:block;margin:16px 0 8px">MMR SL</b>${fxFld('mm_v','MMR-Schwelle (%)',fxTS.mmr,"fxTS.mmr=this.value",'<b style="padding-left:6px">%</b>')}<p class="mu" style="font-size:12.5px;line-height:1.5;margin-top:8px">Aktuelle MMR: ${f(fxMMR(q))} %. Erreicht die MMR die Schwelle, wird die Position zum Marktpreis geschlossen, bevor sie bei 100 % liquidiert wird. Leer lassen zum Entfernen.</p>`,act='fxMmrOk()';
sheet(`${fxGrab}<div style="display:flex;justify-content:space-between;align-items:center"><span style="display:flex;align-items:center;gap:6px"><b class="big" style="font-size:20px">TP/SL</b>${fxInfoI}</span><span onclick="cl()" style="font-size:22px;color:var(--mu)">✕</span></div><div class="ln" style="margin:12px 0 4px"><b style="font-size:16px">${q.s}USDT</b><span class="tags" style="margin:0 0 0 8px;flex:1;display:flex;justify-content:flex-start"><span class="${L?'cu':'cr'}" style="background:${L?'#0e2830':'#2a1019'}">${L?'Long':'Short'}</span><span class="cu" style="background:#0e2830">${q.lev}x</span><span>${q.mode}</span></span></div>
${[['Letzter Preis',f(p,k)],['Richtpreis',f(p,k)],['Eintrittspreis',f(q.e,k)],['Geschätzter Liq.-Preis','<span style="color:#f5a623">'+f(fxLiq(q),k)+'</span>']].map(([a,b])=>`<div class="ln" style="height:24px"><span class="mu">${a}</span><span>${b}</span></div>`).join('')}
<div class="tabs" style="gap:14px;padding:16px 0 4px;font-size:14px;margin-bottom:-4px">${tabs.map(([a,b])=>`<span class="${t==a?'on':''}" onclick="fxTS.tab='${a}';fxTS.add=null;fxTpDraw()">${b}</span>`).join('')}</div>${body}<button id="tsok" class="wbtn" style="${t=='all'&&fxTS.tp==fxTS.tp0&&fxTS.sl==fxTS.sl0?'background:#3a3b40;color:#8a8e97':''}" onclick="${act}">${btn}</button>`);
document.querySelector('#ov .sh').style.minHeight='78vh'}
function fxTsOk(){const q=fxTsPos();if(!q)return cl();const L=fxL(q),p=P[q.s].p,tp=num(fxTS.tp),sl=num(fxTS.sl);
if(fxTS.tp==fxTS.tp0&&fxTS.sl==fxTS.sl0)return;
if(tp&&(L?tp<=p:tp>=p))return toast('Der Take-Profit-Kurs sollte '+(L?'>':'<')+' dem aktuellen Kurs sein');
if(sl&&(L?sl>=p:sl<=p))return toast('Der Stop-Loss-Kurs sollte '+(L?'<':'>')+' dem aktuellen Kurs sein');
if(S.fmode){const id=q.id;cl();return ghOp(t=>repLine(t,id,{tp,sl}),'TP/SL').then(ok=>ok&&toast('Erfolgreich'))}
q.tp=tp;q.sl=sl;q.tpS=fxTS.src=='Mark'?'M':'L';q.slS=q.tpS;q.u=Date.now();save();cl();toast('Erfolgreich');R()}
function fxPartOk(){const q=fxTsPos(),a=fxTS.add,L=fxL(q),p=P[q.s].p,trig=num(a.trig),qq=fxFl(num(a.q),fxD(q.s));if(!(trig>0))return toast('Trigger-Preis eingeben');if(!(qq>=FX.min&&qq<=q.q+1e-9))return toast('Betrag zwischen '+FX.min+' und '+f(q.q,fxD(q.s)));
if(a.type=='TP'&&(L?trig<=p:trig>=p))return toast('Der Take-Profit-Kurs sollte '+(L?'>':'<')+' dem aktuellen Kurs sein');if(a.type=='SL'&&(L?trig>=p:trig<=p))return toast('Der Stop-Loss-Kurs sollte '+(L?'<':'>')+' dem aktuellen Kurs sein');
if(a.idx!=null)q.ptp.splice(a.idx,1);q.ptp.push({id:fxN(),type:a.type,trig,q:qq,t:Date.now()});save();toast('Erfolgreich');fxTS.add=null;fxTpDraw();R()}
function fxPartEdit(i){const q=fxTsPos(),e=q.ptp[i];fxTS.add={type:e.type,trig:String(e.trig),q:String(e.q),idx:i};fxTpDraw()}
function fxPartDel(i){const q=fxTsPos();q.ptp.splice(i,1);save();fxTpDraw();R()}
function fxPartAll(){const q=fxTsPos();q.ptp=[];save();fxTpDraw();R()}
function fxTrOk(){const q=fxTsPos(),tr=fxTS.tr,L=fxL(q),p=P[q.s].p,trg=num(tr.trg),cb=num(tr.cb),qq=fxFl(num(tr.q)||q.q,fxD(q.s));if(!(trg>0))return toast('Trigger-Preis eingeben');if(!(cb>0&&cb<=50))return toast('Callback-Rate zwischen 0.1 und 50 %');if(L?trg<p:trg>p)return toast('Trigger-Preis muss '+(L?'über':'unter')+' dem aktuellen Kurs liegen');
q.tr={trg,cb,q:Math.min(qq,q.q),armed:0};save();cl();toast('Erfolgreich');R()}
function fxMmrOk(){const q=fxTsPos(),v=num(fxTS.mmr);if(v&&(v<=fxMMR(q)||v>=100))return toast('Schwelle muss zwischen aktueller MMR ('+f(fxMMR(q))+' %) und 100 % liegen');q.mmrsl=v||0;save();cl();toast('Erfolgreich');R()}
/* ---------- Order ändern ---------- */
function fxEditO(id){const o=S.ord.find(x=>x.id==id);if(!o)return;const k=fxK(o.s),d=fxD(o.s);window.fxEO={id};
const fl=(i,l,v)=>fxFld(i,l,v,'');
sheet(`${fxGrab}${fxHead('Order ändern',1)}${o.kind=='trigger'?fl('eo_t','Trigger-Preis(USDT)',o.trg):''}${o.kind=='trail'?fl('eo_cb','Callback-Rate (%)',o.cb):''}${o.kind=='limit'||(o.kind=='trigger'&&o.exT=='Limit')?fl('eo_p','Preis(USDT)',o.px):''}${o.kind=='twap'?'':fl('eo_q','Betrag('+o.s+')',o.q)}<button class="wbtn" onclick="fxEditOk()">Bestätigen</button>`)}
function fxEditOk(){const o=S.ord.find(x=>x.id==window.fxEO.id);if(!o)return cl();const g=i=>{const e=$('#'+i);return e?num(e.value):null},t=g('eo_t'),p=g('eo_p'),qv=g('eo_q'),cb=g('eo_cb');
if(qv!=null&&!(qv>=FX.min))return toast('Min. Order-Größe '+FX.min);if(p!=null&&!(p>0))return toast('Preis eingeben');
if(t!=null){if(!(t>0))return toast('Trigger-Preis eingeben');o.trg=t;o.tdir=t<P[o.s].p?'le':'ge'}if(cb!=null&&cb>0)o.cb=cb;
if(o.dir=='open'&&o.m){const np=p!=null?p:o.px,nq=qv!=null?fxFl(qv,fxD(o.s)):o.q,nr=nq*np/o.lev+nq*np*FX.tk;if(nr-o.m>S.fb+1e-9)return toast('Nicht genug Guthaben');S.fb+=o.m-nr;o.m=nr}
if(p!=null)o.px=p;if(qv!=null)o.q=fxFl(qv,fxD(o.s));save();cl();toast('Erfolgreich');R()}
/* ---------- Seite: Orders (Positionen / Offene Orders / Verlauf …) ---------- */
const fxRow=(a,b,c)=>`<div class="ln fxrow"><span class="mu">${a}</span><span ${c?'class="'+c+'"':''}>${b}</span></div>`;
const fxFilt=(a,x)=>`<div class="fxf">${a.map(t=>`<span>${t} <i class="tri"></i></span>`).join('')}<span style="flex:1"></span>${x||''}</div>`;
function fxFoPos(q){fxNorm(q);const k=fxK(q.s),p=P[q.s].p,u=fxUp(q),L=fxL(q),ro=u/fxIM(q)*100,d=fxD(q.s);
return `<div class="pc"><div class="ln"><b style="font-size:16px">${q.s}USDT ›</b><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="12" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 11l8-4M8 13l8 4"/></svg></div><div class="tags"><span class="${L?'cu':'cr'}" style="background:${L?'#0e2830':'#2a1019'}">${L?'Long':'Short'}</span><span class="cu" style="background:#0e2830">${q.lev}x ✎</span><span>${q.mode}</span><span>USDT</span></div>
${fxRow('Positionsgröße',f(q.q,d)+' '+q.s)}${fxRow('Eintrittspreis',f(q.e,k)+' USDT')}${fxRow('Richtpreis',f(p,k)+' USDT')}${fxRow('Break-even-Preis',f(fxBE(q),k)+' USDT')}${fxRow('Wert der Position',f(fxPV(q),4)+' USDT')}${fxRow('Margin',f(q.m,4)+' USDT <span onclick="fxMarginSheet('+q.id+')" style="border:1.5px solid var(--tx);border-radius:50%;padding:0 4px;font-size:11px">+</span>')}${fxRow('Nicht realisierter Gewinn/Verlust',f(u,4)+' USDT/'+(ro>=0?'+':'')+f(ro)+'%',col(u))}${fxRow('Gebühr','-'+f(q.fe,4)+' USDT','cr')}${fxRow('Finanzierungsgebühr','--')}${fxRow('Schlussgewinn',f(q.cg,2)+' USDT')}${fxRow('Realisierter Gewinn/Verlust',f(q.rp,4)+' USDT',col(q.rp))}${fxRow('Geschätzter Liq.-Preis','<span style="color:#f5a623">'+f(fxLiq(q),k)+' USDT</span>')}${fxRow('Gesamter TP/SL',(q.tp?f(q.tp,k):'--')+'/'+(q.sl?f(q.sl,k):'--')+' ✎')}${fxRow('Partieller TP/SL','TP '+q.ptp.filter(e=>e.type=='TP').length+' / SL '+q.ptp.filter(e=>e.type=='SL').length+' ✎')}${fxRow('Trailing-TP/SL',q.tr?f(q.tr.trg,k)+' / '+q.tr.cb+'% ✎':'-- ✎')}${fxRow('MMR SL',q.mmrsl?q.mmrsl+'% ✎':'-- ✎')}${fxRow('Aktualisierungszeit',fdt(q.u))}
<div class="btns"><button onclick="fxTpSheet(${q.id},'all')">TP/SL</button><button onclick="rev(${q.id})">Revers</button><button onclick="cl1(${q.id})">Schließen</button></div></div>`}
function fxFoHist(o){const k=fxK(o.s),d=fxD(o.s),cl_=o.dir=='close';
return `<div class="pc"><div class="ln"><b style="font-size:16px">${o.s}USDT ›</b></div><div class="tags">${fxSd(o.dir,o.side)}<span>${o.lev}x</span><span>${o.mode}</span><span>${o.type=='Markt'?'Markt':'Limit'}</span><span>USDT</span></div>${fxRow('Orderpreis',o.px?f(o.px,k):'Marktpreis')}${fxRow('Ordermenge',f(o.q,d)+' '+o.s)}${fxRow('Gefüllte Menge',f(o.fq,d)+' '+o.s)}${fxRow('Durchsch. Ausführungspreis',o.avg?f(o.avg,k)+' USDT':'--')}${cl_?fxRow('Eintrittspreis',f(o.e,k)+' USDT'):''}${fxRow('Gebühr',f(o.fee,8)+' USDT')}${fxRow('Nur Reduzieren',cl_?'Ja':'Nein')}${cl_?fxRow('Realisierter Gewinn/Verlust',f(o.rpl,5)+' USDT',col(o.rpl))+fxRow('Realisierter ROI',(o.roi>=0?'+':'')+f(o.roi)+'%',col(o.roi)):''}${fxRow('Status',o.status)}${fxRow('Order-Zeit',fdt(o.t))}</div>`}
function fxFoClosed(x){const k=fxK(x.s),L=x.side=='L',d=fxD(x.s);if(x.xv==null)return `<div class="pc"><div class="ln"><b>${x.s}USDT ›</b></div><div class="tags"><span class="${L?'cu':'cr'}">${L?'Long':'Short'}</span><span>${x.lev}x</span></div>${fxRow('Position P&L',f(x.pnl,4)+' USDT',col(x.pnl))}${fxRow('Eintritt → Ausstieg',f(x.e,k)+' → '+f(x.x,k))}${fxRow('Menge',f(x.q,d))}${fxRow('Schließzeit',fdt(x.t))}</div>`;
return `<div class="pc"><div class="ln"><b style="font-size:16px">${x.s}USDT ›</b></div><div class="tags"><span class="${L?'cu':'cr'}" style="background:${L?'#0e2830':'#2a1019'}">${L?'Long':'Short'}</span><span>${x.lev}x</span><span>${x.mode}</span>${x.tag?`<span>${x.tag}</span>`:''}</div>${fxRow('Position P&L',(x.pnl>=0?'+':'')+f(x.pnl,3)+' USDT',col(x.pnl))}${fxRow('Positions-ROI',(x.roi>=0?'+':'')+f(x.roi)+'%',col(x.roi))}${fxRow('Durchschn. Einstiegspreis',f(x.e,k)+' USDT')}${fxRow('Durchschn. Ausstiegspreis',f(x.x,k)+' USDT')}${fxRow('Max. Positionsgröße',f(x.q,d)+' '+x.s)}${fxRow('Geschlossene Menge',f(x.cq,d)+' '+x.s)}${fxRow('Ausstiegswert',f(x.xv,4)+' USDT')}${fxRow('Offene Zeit',fdt(x.t0))}${fxRow('Schließzeit',fdt(x.t))}</div>`}
function fxFoTd(x){const k=fxK(x.s),d=fxD(x.s);return `<div class="pc"><div class="ln"><b>${x.s}USDT ›</b><small>${fdt(x.t)}</small></div><div class="tags">${fxSd(x.dir,x.side)}<span>${x.role}</span></div>${fxRow('Ausführungspreis',f(x.px,k)+' USDT')}${fxRow('Menge',f(x.q,d)+' '+x.s)}${fxRow('Gebühr',f(x.fee,8)+' USDT')}${x.dir=='close'?fxRow('Realisierter G/V',f(x.pnl,4)+' USDT',col(x.pnl)):''}</div>`}
PG.fo=()=>{const T=['Position','Offene Orders','Order-Verlauf','Historische Positionen','Trade-Details'];if(!T.includes(U.fot))U.fot='Position';fxVE.length=0;S.pos.forEach(fxNorm);let b='';
if(U.fot=='Position')b=fxFilt(['Alle Futures','Standard'],'<button class="wb" style="flex:none;height:24px;font-size:12.5px" onclick="allc()">Alle schließen</button>')+(S.pos.length?S.pos.map(fxFoPos).join(''):emp());
else if(U.fot=='Offene Orders'){const v=fxVirt();b=fxFilt(['Alle Futures','Alle Orders','Alle Arten'],'<button class="wb" style="flex:none;height:24px;font-size:12.5px" onclick="fxCancelAll()">Alle stornieren</button>')+(S.ord.length||v.length?S.ord.map(fxOrdCard).join('')+v.map(fxVCard).join(''):emp())}
else if(U.fot=='Order-Verlauf')b=fxFilt(['Alle Futures','Limit | Markt','Alle Arten'])+(S.oh.length?S.oh.map(fxFoHist).join(''):emp());
else if(U.fot=='Historische Positionen')b=fxFilt(['Alle Futures'])+(S.fh.length?S.fh.slice().sort((a,c)=>c.t-a.t).map(fxFoClosed).join(''):emp());
else b=fxFilt(['Alle Futures'])+(S.td.length?S.td.map(fxFoTd).join(''):emp());
return `<div class="fohd"><span onclick="go('trade')" style="font-size:24px;padding-right:18px">←</span><b>USDT-M Futures-Orders</b><i class="tri" style="margin-left:6px"></i></div><div class="tabs fot">${T.map(t=>`<span class="${U.fot==t?'on':''}" onclick="U.fot='${t}';R()">${t}</span>`).join('')}</div>${b}`};
/* ---------- CSS ---------- */
(()=>{const s=document.createElement('style');s.textContent=`.fxs{display:flex;align-items:center;gap:8px;height:28px;min-height:28px;margin:6px 0;padding:0 10px}.fxs b{font-size:15px;flex:0 1 auto}.fxs .tri{margin-left:auto}.fxs small{display:block;margin:0;font-size:11px}
.fxopt{border:1px solid var(--ln);border-radius:22px;padding:20px 22px;margin:0 0 14px}.fxopt.on{border:2px solid #fff;padding:19px 21px}.fxopt b{display:block;font-size:20px;font-weight:500;margin-bottom:8px}.fxopt span{display:block;color:var(--mu);font-size:15.5px;line-height:1.4}
.pch{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.pch b{font-size:17.5px;font-weight:700;display:flex;align-items:center;gap:7px}.pch b svg{margin-top:1px}.pch span{display:flex;gap:20px;color:#8e9097;align-items:center}
.pct{display:flex;gap:7px;margin:0 0 4px}.pct span{display:inline-flex;align-items:center;gap:3px;height:24px;padding:0 8px;border-radius:8px;border:1px solid #232529;background:#141518;color:#a5a8b0;font-size:12.5px;font-weight:500}
.pct span.tl{background:rgba(79,180,214,.1);border-color:rgba(79,180,214,.45)}.pct span.tl.sh{background:rgba(234,69,121,.1);border-color:rgba(234,69,121,.45)}.pct .lv u{border-bottom:1px dashed currentColor;font-size:12.5px;color:inherit;display:inline-block;line-height:14px}
.rrow{display:flex;justify-content:space-between;gap:10px;font-size:15.5px;line-height:1.4;margin:0 0 12px}.rrow>span:last-child{text-align:right}
.pcg{display:grid;grid-template-columns:1fr 1fr 1fr;margin:12px 0}.pcg.two{grid-template-columns:1fr auto}
.pcg>div:last-child{text-align:right}.pcg>div:last-child u,.pcg>div:last-child .pcl{margin-left:auto}
.pcg u{font-size:10.5px;font-weight:400;margin-bottom:5px;line-height:13px}
.pcg b{display:flex;align-items:center;height:19px;font-size:13.5px;font-weight:500;letter-spacing:-.1px}.pcg>div:last-child b{justify-content:flex-end}
.pcg b.big2{font-size:17px;height:24px;font-weight:500}.pcg b.big2 small{font-size:11px;font-weight:400;margin-left:3px;color:var(--mu)}
.pcl{display:flex;align-items:center;gap:5px;width:max-content;margin-bottom:5px}.pcl u{margin:0}.pcl em{font-style:normal;font-size:10px;color:var(--mu);line-height:13px}
.pcp{display:inline-flex;align-items:center;justify-content:center;width:12px;height:12px;border:1.3px solid var(--tx);border-radius:50%;margin-left:6px;flex:none;box-sizing:content-box}
.pcr{display:flex;justify-content:space-between;align-items:center;border:1px solid #2a2c31;border-radius:14px;padding:6px 12px;margin:10px 0 10px}.pcr u{font-size:11.5px;color:var(--mu);margin:0}.pcr b{font-size:13.5px;font-weight:500}
.fxdis{display:flex;align-items:center;height:40px;color:#5d6068;font-size:15px}.fxtip{background:#fff;color:#111;font-size:11px;border-radius:4px;padding:2px 6px;line-height:1.35;width:max-content;max-width:calc(100vw - 30px);position:absolute;left:0;bottom:calc(100% - 4px);z-index:30;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.4)}
.fxqs{font-size:13px;min-height:0;margin:-1px 0 2px;line-height:14px}.chp{background:var(--in);border-radius:8px;padding:7px 14px;font-size:13px;white-space:nowrap}
.fxc{border:1px solid var(--ln);border-radius:12px;padding:14px;margin:12px 0}.fxc.on{border:1.5px solid #fff}.fxc b{font-size:16px}.fxc p{color:var(--mu);font-size:12.5px;line-height:1.5;margin-top:8px}
.fxr{display:flex;justify-content:space-between;align-items:center;padding:15px 10px;font-size:16px;border-radius:8px}.fxr.on{background:#232428}.fxr i{font-style:normal}
.fohd{display:flex;align-items:center;font-size:18px;margin:2px 0 14px}.fot{gap:16px;font-size:15px;padding:4px 0 10px}.fxf{display:flex;gap:16px;align-items:center;font-size:12.5px;color:var(--mu);margin:2px 0 8px;white-space:nowrap}.fxf .tri{margin-left:4px}
.fxrow{height:32px;font-size:14px}.fxrow .mu{color:var(--mu)}.fxrow span:last-child{text-align:right}
#ov .sh{background:#17181b}.sh .tags span{background:var(--in)}`;document.head.appendChild(s)})();
S.pos.forEach(fxNorm);
function fxCpct(v){U.cfp=v>0?+v:null;U.cq='';const i=$('#cqt');if(i)i.value=v>0?v+'%':''}
R();
