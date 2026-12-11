/* Datei-Aktionen: öffnen, schließen, teilschließen, Margin, Limit, Auto TP/SL/Liq, Gebühren */
const FEE_T=.0006,FEE_M=.00019;
const fn8=v=>String(+(+v).toFixed(8)),fn2=v=>String(+(+v).toFixed(6));
const fdt=t=>{const d=new Date(t),q=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+q(d.getMonth()+1)+'-'+q(d.getDate())+' '+q(d.getHours())+':'+q(d.getMinutes())+':'+q(d.getSeconds())};
const cnote=x=>String(x).replace(/[|\r\n#]/g,' ').trim();
const fLine=o=>['FUTURES',fdt(o.t),o.s,o.side=='L'?'LONG':'SHORT','menge='+fn8(o.q),'einstieg='+fn8(o.e),'hebel='+o.lev+'x'].concat(o.mg>0?['margin='+fn8(o.mg)]:[],o.x?['ausstieg='+fn8(o.x),'ausstiegsdatum='+fdt(o.tx)]:[],o.tp?['tp='+fn8(o.tp)]:[],o.tp&&o.tq>0&&o.tq<o.q-1e-12?['tpmenge='+fn8(o.tq)]:[],o.sl?['sl='+fn8(o.sl)]:[],o.sl&&o.sq>0&&o.sq<o.q-1e-12?['slmenge='+fn8(o.sq)]:[],(o.pl||[]).some(e=>e.type=='TP')?['tps='+o.pl.filter(e=>e.type=='TP').map(e=>fn8(e.trig)+'@'+fn8(e.q)).join('/')]:[],(o.pl||[]).some(e=>e.type=='SL')?['sls='+o.pl.filter(e=>e.type=='SL').map(e=>fn8(e.trig)+'@'+fn8(e.q)).join('/')]:[],o.fee?['gebuehr='+fn8(o.fee)]:[],o.note?['notiz='+cnote(o.note)]:[]).join(' | ');
const limLine=o=>['LIMIT',fdt(o.t),o.s,o.side=='L'?'LONG':'SHORT','menge='+fn8(o.q),'preis='+fn8(o.e),'hebel='+o.lev+'x'].concat(o.trg>0?['trigger='+fn8(o.trg),'triggerrichtung='+(o.td=='le'?'le':'ge'),'ausfuehrung='+(o.ex=='Limit'?'Limit':'Markt'),'preistyp='+(o.pt||'Marktpreis')]:[],o.tp?['tp='+fn8(o.tp)]:[],o.sl?['sl='+fn8(o.sl)]:[],o.note?['notiz='+cnote(o.note)]:[]).join(' | ');
const sLine=o=>['SPOT',fdt(o.t),o.s,o.B?'KAUF':'VERKAUF','menge='+fn8(o.q),'preis='+fn8(o.p)].concat(o.note?['notiz='+cnote(o.note)]:[]).join(' | ');
const addL=(text,ls)=>text.replace(/\s*$/,'')+'\n'+ls.join('\n')+'\n';
const fo=id=>FS.p&&FS.p.fut.find(x=>x.ln==id-1e6);
function repLine(text,id,ch){const ln=id-1e6,L=text.split(/\r?\n/),raw=L[ln-1],c=raw!=null?parseTrades(raw).fut[0]:null,b=fo(id);
if(!c||!b||c.s!=b.s||c.side!=b.side||Math.abs(c.q-b.q)>1e-9||Math.abs(c.e-b.e)>1e-9||c.x)throw new Error('Datei hat sich geändert – bitte synchronisieren');const nv=Object.assign({},c,ch);if(ch.fa)nv.fee=(c.fee||0)+ch.fa;L[ln-1]=fLine(nv);return L.join('\n')}
function setKonto(text,which,v){const L=text.split(/\r?\n/),nm=which=='fut'?'Futures':'Spot-USDT',okey=k=>{k=nk(k);return which=='fut'?k.startsWith('fut'):(k.includes('spot')||k=='usdt')};let done=false;
for(let i=L.length-1;i>=0&&!done;i--){const l=L[i].replace(/#.*$/,'').trim();if(!l)continue;const c=l.split(/[|;\t]/).map(x=>x.trim());if(!['KONTO','GUTHABEN','BALANCE','KONTOSTAND'].includes((c[0]||'').toUpperCase().replace(/:$/,'')))continue;const r=c.slice(1);
if(r.some(x=>x.includes('='))){let hit=false;const nc=r.map(x=>{const a=x.split('=');if(a.length>1&&okey(a[0])){hit=true;return a[0].trim()+'='+fn2(v)}return x});if(hit){L[i]='KONTO | '+nc.join(' | ');done=true}}
else if(r.length>=2&&okey(r[0])){L[i]='KONTO | '+nm+' | '+fn2(v);done=true}}
if(!done)L.push('KONTO | '+nm+' | '+fn2(v));return L.join('\n')}
async function fOpen(side){const s=U.sym,q=num(U.qty),mk=U.mt=='Market',pr=P[s].p,px=mk?pr:num(U.px);if(!(q>0&&px>0))return toast('Betrag eingeben');
if(!mk&&!(side=='L'?px>=pr:px<=pr)){return fLimit(side,px,q,S.lev,U.tpon?num(U.tp):0,U.tpon?num(U.sl):0)}
if(typeof fxTier=='function'&&q*pr>fxTier(S.lev)+1e-6)return toast('Max. Öffnung bei '+S.lev+'x: '+f(fxTier(S.lev),0)+' USDT');if(q*pr/S.lev+q*pr*FEE_T>fAv()+1e-9)return toast('Nicht genug Guthaben');const o={t:NOWT(),s,side,q,e:pr,lev:S.lev,fee:q*pr*FEE_T,tp:U.tpon?num(U.tp):0,sl:U.tpon?num(U.sl):0,note:'live'};
if(await ghOp(t=>addL(t,[fLine(o)]),'Live '+(side=='L'?'Long ':'Short ')+s)){U.qty='';U.pct=0;R();toast('Order ausgeführt – in trades.txt gespeichert')}}
async function fClose(ids,msg){const ps=ids.map(id=>S.pos.find(x=>x.id==id)).filter(Boolean);if(!ps.length)return toast('Keine Position');const now=NOWT();
const sn=ps.map(q=>[q.side,q.q,q.s,P[q.s].p]);if(await ghOp(t=>{ps.forEach(q=>{t=repLine(t,q.id,{x:P[q.s].p,tx:now,fa:q.q*P[q.s].p*FEE_T})});return t},msg||'Position schließen'))sn.forEach(a=>oNote(...a))}
async function fRev(id){const q=S.pos.find(x=>x.id==id);if(!q)return;const p=P[q.s].p,now=NOWT(),o={t:now,s:q.s,side:q.side=='L'?'S':'L',q:q.q,e:p,lev:q.lev,tp:0,sl:0,fee:q.q*p*FEE_T,note:'live umgekehrt'};
if(await ghOp(t=>addL(repLine(t,q.id,{x:p,tx:now,fa:q.q*p*FEE_T}),[fLine(o)]),'Position umkehren'))oNote(q.side,q.q,q.s,p)}
async function fTps(id){const tp=num($('#ttp').value),sl=num($('#tsl').value);cl();if(await ghOp(t=>repLine(t,id,{tp,sl}),'TP/SL'))toast('TP/SL gespeichert')}
function chkL(text,id){const ln=id-1e6,L=text.split(/\r?\n/),c=L[ln-1]!=null?parseTrades(L[ln-1]).fut[0]:null,b=fo(id);
if(!c||!b||c.s!=b.s||c.side!=b.side||Math.abs(c.q-b.q)>1e-9||Math.abs(c.e-b.e)>1e-9||c.x)throw new Error('Datei hat sich geändert – bitte synchronisieren');return{L,c,ln}}
function partLine(text,id,cq,px,now,ov){const{L,c,ln}=chkL(text,id),r=cq/c.q,m=c.mg>0?c.mg:c.q*c.e/c.lev;
const rest=Object.assign({},c,{q:c.q-cq,mg:m*(1-r),fee:c.fee*(1-r)},ov||{});if(rest.tq>=rest.q)rest.tq=0;if(rest.sq>=rest.q)rest.sq=0;rest.pl=(rest.pl||[]).map(e=>Object.assign({},e,{q:Math.min(e.q,rest.q)}));const done=Object.assign({},c,{q:cq,mg:m*r,fee:c.fee*r+cq*px*FEE_T,x:px,tx:now,tp:0,sl:0,tq:0,sq:0,pl:[],note:((c.note?c.note+' ':'')+'teilweise geschlossen').trim()});
L[ln-1]=fLine(rest);return addL(L.join('\n'),[fLine(done)])}
async function fPart(id,cq,px){const q=S.pos.find(x=>x.id==id);if(!q)return false;px=px>0?px:P[q.s].p;if(cq>=q.q-1e-9)return fClose([id],'Position schließen');const now=NOWT();
const ok=await ghOp(t=>partLine(t,id,cq,px,now),'Teilweise schließen');if(ok)oNote(q.side,cq,q.s,px);return ok}
async function fMargin(id,nm){const q=S.pos.find(x=>x.id==id);if(!q)return false;const ok=await ghOp(t=>repLine(t,id,{mg:nm}),'Margin anpassen');if(ok)toast('Margin angepasst – gespeichert');return ok}
async function fLimDel(id){const ln=id-2e6;const ok=await ghOp(t=>{const L=t.split(/\r?\n/),c=L[ln-1]!=null?parseTrades(L[ln-1]).lim[0]:null;if(!c)throw new Error('Datei hat sich geändert – bitte synchronisieren');L.splice(ln-1,1);return L.join('\n')},'Limit-Order stornieren');if(ok)toast('Limit-Order storniert')}
async function fLimit(side,px,q,lev,tp,sl){const o={t:NOWT(),s:U.sym,side,q,e:px,lev,tp,sl,note:''};const ok=await ghOp(t=>addL(t,[limLine(o)]),'Limit-Order');if(ok){U.qty='';U.pct=0;R();toast('Limit-Order platziert')}return ok}
let FAB=0,FAT=0;
function fAuto(){if(FAB||GHB||Date.now()<FAT||typeof fxLiq!='function')return;
for(const q of S.pos){if(!q.f)continue;const p=P[q.s].p,L=q.side=='L';let x=0,why='';
if(q.tp&&(L?p>=q.tp:p<=q.tp)){x=q.tp;why='Take Profit'}else if(q.sl&&(L?p<=q.sl:p>=q.sl)){x=q.sl;why='Stop Loss'}
if(x&&why!='Liquidation'){const pq=why=='Take Profit'?q.tq:q.sq;if(pq>0&&pq<q.q-1e-9){FAB=1;const id=q.id,now=NOWT(),ov=why=='Take Profit'?{tp:0,tq:0}:{sl:0,sq:0};ghOp(t=>partLine(t,id,pq,x,now,ov),why+' teilweise '+q.s).then(ok=>{FAB=0;if(ok)oNote(q.side,pq,q.s,x);else FAT=Date.now()+30000});return}}
if(!x&&q.ptp&&q.ptp.length){const e=q.ptp.find(e=>(e.type=='TP')==L?p>=e.trig:p<=e.trig);if(e){FAB=1;const id=q.id,now=NOWT(),why2=e.type=='TP'?'Take Profit':'Stop Loss',rest=q.ptp.filter(z=>z!==e).map(z=>({type:z.type,trig:z.trig,q:z.q}));const op=e.q<q.q-1e-9?(t=>partLine(t,id,e.q,e.trig,now,{pl:rest})):(t=>repLine(t,id,{x:e.trig,tx:now,fa:q.q*e.trig*FEE_T,pl:[]}));ghOp(op,why2+' '+q.s).then(ok=>{FAB=0;if(ok)oNote(q.side,Math.min(e.q,q.q),q.s,e.trig);else FAT=Date.now()+30000});return}}
if(!x){let lq=0;try{lq=fxLiq(q)}catch(e){}if(lq>0&&(L?p<=lq:p>=lq)){x=lq;why='Liquidation'}}
if(!x)continue;FAB=1;const id=q.id,now=NOWT();
ghOp(t=>repLine(t,id,{x,tx:now,fa:q.q*x*FEE_T}),why+' '+q.s).then(ok=>{FAB=0;if(ok)oNote(q.side,q.q,q.s,x);else FAT=Date.now()+30000});return}}
async function fSpot(){const s=U.sym,q=num(U.qty),mk=U.mt=='Market',pr=P[s].p,px=mk?pr:num(U.px),B=U.sd=='B';if(!(q>0))return toast('Betrag eingeben');if(!mk&&(B?px<pr:px>pr))return toast('Limit nicht erreicht – nutze Market oder passe den Preis an');
if(B){if(q*pr>S.su+1e-9)return toast('Nicht genug USDT – Spot-USDT unter Sync setzen')}else{const h=S.sh[s];if(!h||q>h.q+1e-12)return toast('Nicht genug '+s)}
const o={t:NOWT(),s,B,q,p:pr,note:'live'},nsu=B?S.su-q*pr:S.su+q*pr;
if(await ghOp(t=>setKonto(addL(t,[sLine(o)]),'spot',nsu),'Live Spot '+(B?'Kauf ':'Verkauf ')+s)){U.qty='';U.pct=0;R();toast('Order ausgeführt – gespeichert')}}
async function saveKonto(){const a=num($('#kfb').value),b=num($('#ksu').value);if(await ghOp(t=>setKonto(setKonto(t,'fut',a),'spot',b),'Konten'))toast('Konten gespeichert')}
function ghSave(){const repo=($('#ghr').value||'').trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$/,'').replace(/\/+$/,''),tk=($('#ght').value||'').trim(),token=tk||GH().token;
if(!/^[\w.-]+\/[\w.-]+$/.test(repo))return toast('Repository im Format name/repo eintragen');if(!token)return toast('Schlüssel eintragen');if(!/^[\w-]+$/.test(token))return toast('Schlüssel enthält ungültige Zeichen');
try{localStorage.setItem(GHK,JSON.stringify({repo,token}))}catch(e){return toast('Speichern auf diesem Gerät nicht möglich')}$('#ght').value='';ghTest()}
async function ghTest(){FS.gh='prüfe …';R();try{const g=GH(),r=await ghReq('GET');
if(r.ok)FS.gh='● Verbunden';else if(r.status==401)FS.gh='Schlüssel ungültig oder abgelaufen';else if(r.status==404){const r2=await fetch('https://api.github.com/repos/'+g.repo,{headers:{Authorization:'Bearer '+g.token}});FS.gh=r2.ok?'● Verbunden – trades.txt wird beim ersten Trade angelegt':'Repository nicht gefunden oder kein Zugriff'}else FS.gh='GitHub-Fehler '+r.status}catch(e){FS.gh='Keine Verbindung'}
await syncF(1);R()}
function ghDel(){if(confirm('Schlüssel von diesem Gerät entfernen?')){try{localStorage.removeItem(GHK)}catch(e){}FS.gh='';toast('Schlüssel entfernt');R()}}
const kontoCard=()=>`<div class="lc"><h5>Konten in der Datei</h5><small>Futures-Startguthaben (USDT, vor allen Trades)</small><input id="kfb" class="lf2" value="${FS.p&&FS.p.acct.fb!=null?fn2(FS.p.acct.fb):10000}" inputmode="decimal"><small>Spot-USDT (aktuell)</small><input id="ksu" class="lf2" value="${fn2(S.su)}" inputmode="decimal"><button class="b bu" onclick="saveKonto()">In trades.txt speichern</button></div>`;
const ghCard=()=>{const g=GH(),has=!!g.token;return `<div class="lc"><h5>Live-Trades in GitHub speichern</h5><div class="ln"><span class="mu">Status</span><b class="${has?'cu':'mu'}" style="text-align:right">${has?esc(FS.gh||'● Schlüssel gespeichert'):'○ Kein Schlüssel – nur Lesen'}</b></div><small>Repository</small><input id="ghr" class="lf2" value="${esc(g.repo)}" autocapitalize="off" autocorrect="off" style="font-size:15px"><small>GitHub-Schlüssel ${has?'(gespeichert – leer lassen zum Behalten)':'(beginnt mit github_pat_)'}</small><input id="ght" class="lf2" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="${has?'••••••••••••••••':'github_pat_…'}" style="font-size:15px"><button class="b bu" onclick="ghSave()">Speichern &amp; verbinden</button>${has?'<button class="b" style="background:var(--l2)" onclick="ghDel()">Schlüssel von diesem Gerät entfernen</button>':''}<small style="font-weight:400;line-height:1.5">Der Schlüssel bleibt nur auf diesem Gerät. Er braucht „Contents: Read and write“ für genau dieses Repository. Niemals in trades.txt oder in den Code schreiben.</small></div>${has&&S.fmode?kontoCard():''}`};

/* Limit-/Trigger-Orders aus der Datei automatisch ausführen (live und Wiedergabe) */
let FLB=0;const FNF={};
function fFill(){if(FLB||GHB||FAB)return;if(!RPN&&Date.now()<FAT)return;
for(const o of S.ord){if(!o.f||o.dir!='open'||!P[o.s]||!(P[o.s].p>0))continue;const p=P[o.s].p;let go=0,mk=0;
if(o.kind=='trigger'){if(o.tdir=='le'?p<=o.trg:p>=o.trg){go=1;mk=o.exT=='Markt'}}else if(o.side=='L'?p<=o.px:p>=o.px)go=1;
if(!go)continue;const to=o.kind=='trigger'&&!mk;const ep=mk?p:o.px;
if(!to){const need=o.q*ep/o.lev+o.q*ep*(mk?FEE_T:FEE_M);if(need>fAv()+1e-9){if(!(FNF[o.id]>Date.now())){FNF[o.id]=Date.now()+6e4;toast('Order nicht ausgeführt – nicht genug Guthaben')}continue}}
FLB=1;const id=o.id;
ghOp(t=>{const L=t.split(/\r?\n/),ln=id-2e6,c=L[ln-1]!=null?parseTrades(L[ln-1]).lim[0]:null;if(!c)throw new Error('Order nicht gefunden – bitte synchronisieren');
if(to){L[ln-1]=limLine(Object.assign({},c,{e:c.e,trg:0}));return L.join('\n')}
L.splice(ln-1,1);return addL(L.join('\n'),[fLine({t:NOWT(),s:c.s,side:c.side,q:c.q,e:ep,lev:c.lev,tp:c.tp,sl:c.sl,fee:c.q*ep*(mk?FEE_T:FEE_M),note:mk?'Trigger-Order ausgelöst':'Limit gefüllt'})])},to?'Trigger-Order ausgelöst':'Order ausgeführt').then(ok=>{FLB=0;if(ok)toast(to?'Trigger ausgelöst – Limit-Order aktiv':'Order ausgeführt – '+o.s+(o.side=='L'?' Long':' Short'));else if(!RPN)FAT=Date.now()+30000});return}}
async function fTrig(side,q,trg,ex,px,pt,lev,tp,sl){const p=P[U.sym].p,o={t:NOWT(),s:U.sym,side,q,e:ex=='Limit'?px:trg,lev,tp,sl,note:'',trg,td:trg<p?'le':'ge',ex,pt};const ok=await ghOp(t=>addL(t,[limLine(o)]),'Trigger-Order');if(ok){U.qty='';U.pct=0;U.fpct=null;R();toast('Trigger-Order platziert')}return ok}
async function fOrdEdit(id,ch,msg){const ln=id-2e6;return ghOp(t=>{const L=t.split(/\r?\n/),c=L[ln-1]!=null?parseTrades(L[ln-1]).lim[0]:null;if(!c)throw new Error('Datei hat sich geändert – bitte synchronisieren');const nv=Object.assign({},c,ch);if(nv.trg>0&&c.trg>0&&ch.trg!=null&&ch.td==null)nv.td=ch.trg<(P[c.s]?P[c.s].p:ch.trg)?'le':'ge';L[ln-1]=limLine(nv);return L.join('\n')},msg||'Order ändern')}
