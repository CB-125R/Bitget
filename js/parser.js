/* trades.txt: Vorlage, Parser, Datei auf App anwenden, Synchronisation */
const FS={ok:0,n:0,err:[],t:0,txt:null,p:null,msg:'noch nicht geladen'};
const ro=()=>toast('Das ist hier nicht möglich'),esc=x=>String(x).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const TEMPLATE=`# trades.txt – wird von der App automatisch gelesen
# Zeilen mit # werden ignoriert. Trennzeichen: |  (auch ; oder Tab)
#
# KONTO | Futures | 10000        -> freies Futures-Guthaben VOR den Trades
# KONTO | Spot-USDT | 1000       -> aktuelles USDT im Spot-Konto
#
# FUTURES | Datum Uhrzeit | Coin | LONG/SHORT | Menge | Einstieg | Hebel | Ausstieg | Ausstiegsdatum | TP | SL | Notiz
# FUTURES | 2026-11-28 14:30 | BTC | LONG | menge=0.05 | einstieg=59500 | hebel=10x | tp=62000 | sl=58000 | notiz=Breakout
# Ausstieg leer lassen = Position ist noch offen
#
# SPOT | Datum Uhrzeit | Coin | KAUF/VERKAUF | Menge | Preis | Notiz
# SPOT | 2026-11-01 12:00 | BTC | KAUF | 0.10 | 58000 | Langfristig
`;
const nnum=x=>{x=String(x==null?'':x).replace(/[^\d.,\-]/g,'');if(!x)return NaN;const a=x.lastIndexOf(','),b=x.lastIndexOf('.');if(a>=0&&b>=0)x=a>b?x.replace(/\./g,'').replace(',','.'):x.replace(/,/g,'');else if(a>=0)x=(x.match(/,/g).length>1)?x.replace(/,/g,''):x.replace(',','.');return parseFloat(x)};
const nk=k=>k.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z]/g,'');
const KEYS={datum:'t',date:'t',zeit:'t',time:'t',coin:'s',symbol:'s',paar:'s',pair:'s',richtung:'d',seite:'d',side:'d',aktion:'d',menge:'q',qty:'q',groesse:'q',size:'q',anzahl:'q',einstieg:'e',entry:'e',preis:'e',price:'e',kurs:'e',hebel:'lev',leverage:'lev',lev:'lev',ausstieg:'x',exit:'x',close:'x',schluss:'x',ausstiegsdatum:'tx',exitdate:'tx',bis:'tx',tp:'tp',takeprofit:'tp',sl:'sl',stoploss:'sl',stop:'sl',notiz:'note',note:'note',kommentar:'note',gebuehr:'fee',gebuehren:'fee',fee:'fee',fees:'fee',margin:'mg',marge:'mg',trigger:'trg',ausloeser:'trg',triggerpreis:'trg',triggerrichtung:'td',ausfuehrung:'ex',ausfuehren:'ex',preistyp:'pt',triggertyp:'pt',tpmenge:'tq',slmenge:'sq',tps:'tps',sls:'sls'};
function pdt(x){x=String(x||'').trim().replace(/\s*Uhr\s*/i,'').replace('T',' ').replace(/,/g,' ').replace(/\s+/g,' ');if(!x)return NaN;let m=x.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?: (\d{1,2})[:.](\d{2})(?::(\d{2}))?)?$/),Y,M,D,h,mi,se;if(m){Y=+m[1];M=+m[2];D=+m[3];h=m[4];mi=m[5];se=m[6]}else if(m=x.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})(?: (\d{1,2})[:.](\d{2})(?::(\d{2}))?)?$/)){D=+m[1];M=+m[2];Y=+m[3];if(Y<100)Y+=2000;h=m[4];mi=m[5];se=m[6]}else return NaN;const d=new Date(Y,M-1,D,+(h||0),+(mi||0),+(se||0));return d.getMonth()==M-1?d.getTime():NaN}
const nsym=x=>{let t=String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'');for(let i=0;i<3;i++)t=t.replace(/(USDT|USDC|USD|PERPETUAL|PERP)$/,'');return t};
const plP=(s,ty)=>String(s||'').split('/').map(x=>x.split('@')).filter(a=>a.length==2&&nnum(a[0])>0&&nnum(a[1])>0).map(a=>({type:ty,trig:nnum(a[0]),q:nnum(a[1])}));
function parseTrades(txt){const err=[],fut=[],lim=[],spot=[],acct={};String(txt).split(/\r?\n/).forEach((raw,i)=>{const ln=i+1,l=raw.replace(/\s\/\/.*$/,'').replace(/#.*$/,'').trim();if(!l)return;const c=l.split(/[|;\t]/).map(x=>x.trim()),ty=(c[0]||'').toUpperCase().replace(/:$/,'');
try{if(c.length<2)throw 'Trennzeichen | fehlt';
if(['KONTO','GUTHABEN','BALANCE','KONTOSTAND'].includes(ty)){const set=(nm,v)=>{nm=nk(nm);if(!(v==v))throw 'Betrag ungültig';if(nm.startsWith('fut'))acct.fb=v;else if(nm.includes('spot')||nm=='usdt')acct.su=v;else throw 'Kontoname unbekannt (Futures oder Spot-USDT)'};const rest=c.slice(1);if(rest.some(x=>x.includes('='))){rest.forEach(x=>{const a=x.split('=');if(a.length>1)set(a[0],nnum(a[1]))})}else set(rest[0],nnum(rest[1]))}
else{const isF=['FUTURES','FUTURE','FUT','PERP','PERPETUAL','TRADE','POSITION','LIMIT'].includes(ty),isS=ty=='SPOT',isLm=ty=='LIMIT';if(!isF&&!isS)throw 'Typ unbekannt: '+(c[0]||'');
const order=isF?['t','s','d','q','e','lev','x','tx','tp','sl','note','fee','mg','trg','td','ex','pt','tq','sq','tps','sls']:['t','s','d','q','e','note','fee'],o={},pos=[];
c.slice(1).forEach(tk=>{const m=tk.match(/^([^=]+?)\s*=\s*(.*)$/),k=m?KEYS[nk(m[1])]:null;if(k&&order.includes(k))o[k]=m[2].trim();else pos.push(tk)});
let pi=0;order.forEach(k=>{if(o[k]!==undefined)return;if(pi<pos.length){o[k]=pos[pi];pi++}});
const t=pdt(o.t),s=nsym(o.s),d=String(o.d||'').toUpperCase(),q=nnum(o.q),e=nnum(o.e),fee=o.fee?nnum(o.fee):0;
if(!(t>0))throw 'Datum ungültig (z. B. 2026-11-28 14:30 oder 28.11.2026 14:30)';if(!P[s])throw 'Coin unbekannt: '+(o.s||'?')+' (BTC, ETH, SOL, XRP, DOGE)';if(!(q>0))throw 'Menge ungültig';if(!(e>0))throw (isF?'Einstieg':'Preis')+' ungültig';
if(isF){const L=['LONG','L','BUY','KAUF','KAUFEN'].includes(d),Sh=['SHORT','S','SELL','VERKAUF','VERKAUFEN'].includes(d);if(!L&&!Sh)throw 'Richtung muss LONG oder SHORT sein';const lev=o.lev?Math.round(nnum(o.lev)):1,x=o.x?nnum(o.x):0,tx=o.tx?pdt(o.tx):NaN;if(!(lev>=1))throw 'Hebel ungültig';if(o.x&&!(x>0))throw 'Ausstieg ungültig';if(o.tx&&!(tx>0))throw 'Ausstiegsdatum ungültig';
(isLm?lim:fut).push({ln,t,s,side:L?'L':'S',q,e,lev,x:isLm?0:(o.x?x:0),tx:tx>0?tx:t,tp:o.tp?nnum(o.tp)||0:0,sl:o.sl?nnum(o.sl)||0:0,note:o.note||'',fee:fee||0,mg:o.mg?nnum(o.mg)||0:0,trg:o.trg?nnum(o.trg)||0:0,td:String(o.td||'').toLowerCase(),ex:o.ex||'',pt:o.pt||'',tq:o.tq?nnum(o.tq)||0:0,sq:o.sq?nnum(o.sq)||0:0,pl:plP(o.tps,'TP').concat(plP(o.sls,'SL'))})}
else{const B=['KAUF','KAUFEN','BUY','K','B'].includes(d),V=['VERKAUF','VERKAUFEN','SELL','V'].includes(d);if(!B&&!V)throw 'KAUF oder VERKAUF';spot.push({ln,t,s,B,q,p:e,note:o.note||'',fee:fee||0})}}}
catch(e){err.push({ln,msg:e.message||String(e),raw:raw.trim()})}});return{err,fut,lim,spot,acct}}
function applyFile(r){r=rpFilter(r);let fb=r.acct.fb!=null?r.acct.fb:10000;const su=r.acct.su!=null?r.acct.su:0,hold={},pos=[],fh=[],sth=[],ol=[];
r.fut.slice().sort((a,b)=>a.t-b.t).forEach(o=>{const m=o.mg>0?o.mg:o.q*o.e/o.lev,id=1e6+o.ln;ol.push({k:'open',id,s:o.s,side:o.side,q:o.q,px:o.e,lev:o.lev,t:o.t});
if(o.x){const fd=fundAmt(o.side,o.q,o.e,o.t,o.tx),pnl=Math.max(-m,(o.side=='L'?o.x-o.e:o.e-o.x)*o.q)-o.fee+fd;fb+=pnl;fh.push({s:o.s,side:o.side,q:o.q,e:o.e,x:o.x,lev:o.lev,m,pnl,fd,t:o.tx,note:o.note,f:1});ol.push({k:'close',id,s:o.s,side:o.side,q:o.q,px:o.x,lev:o.lev,t:o.tx})}
else{fb-=m+o.fee;pos.push({id,s:o.s,side:o.side,q:o.q,px:o.e,e:o.e,lev:o.lev,mode:'Isolated',m,fee:o.fee||0,fe:o.fee||0,tp:o.tp,sl:o.sl,tq:o.tq||0,sq:o.sq||0,ptp:(o.pl||[]).map((e,i)=>({id:'f'+i,type:e.type,trig:e.trig,q:e.q,t:o.t})),rp:-(o.fee||0),rp0:-(o.fee||0),fd0:0,cg:0,t:o.t,note:o.note,f:1});const pp=r.fut.filter(z=>z!==o&&z.x&&z.s==o.s&&z.side==o.side&&z.t==o.t&&Math.abs(z.e-o.e)<1e-9&&/teilweise geschlossen/.test(z.note||''));if(pp.length){const P0=pos[pos.length-1];P0.cg=pp.reduce((a,z)=>a+(o.side=='L'?z.x-z.e:z.e-z.x)*z.q,0);const ft=pp.reduce((a,z)=>a+(z.fee||0),0)+(o.fee||0);P0.fe=ft;P0.fd0=pp.reduce((a,z)=>a+fundAmt(z.side,z.q,z.e,z.t,z.tx),0);P0.rp=P0.cg-ft+P0.fd0;P0.rp0=P0.rp;P0.np=pp.length}}});
r.spot.slice().sort((a,b)=>a.t-b.t).forEach(o=>{const h=hold[o.s]||{q:0,a:0};if(o.B){h.a=(h.q*h.a+o.q*o.p)/(h.q+o.q);h.q+=o.q;hold[o.s]=h;sth.push({s:o.s,side:'B',q:o.q,px:o.p,t:o.t,pnl:-o.fee,note:o.note});ol.push({k:'sb',s:o.s,side:'B',q:o.q,px:o.p,t:o.t})}
else{if(o.q>h.q+1e-12)r.err.push({ln:o.ln,msg:'Verkauf größer als Bestand ('+o.s+')',raw:''});const q=Math.min(o.q,h.q);sth.push({s:o.s,side:'S',q:o.q,px:o.p,t:o.t,pnl:(o.p-h.a)*q-o.fee,note:o.note});ol.push({k:'ss',s:o.s,side:'S',q:o.q,px:o.p,t:o.t});h.q=Math.max(0,h.q-o.q);hold[o.s]=h}});
Object.keys(hold).forEach(k=>{if(hold[k].q<1e-12)delete hold[k]});S.pos=pos;S.fh=fh;S.sth=sth;S.ol=ol;S.sh=hold;S.ord=(r.lim||[]).map(o=>{const b={id:2e6+o.ln,s:o.s,side:o.side,dir:'open',type:'Limit',kind:'limit',lev:o.lev,mode:'Isolated',q:o.q,px:o.e,m:0,t:o.t,tp:o.tp,sl:o.sl,note:o.note,f:1};if(o.trg>0){b.kind='trigger';b.type='Trigger';b.trg=o.trg;b.tdir=o.td=='le'||o.td=='ge'?o.td:(o.trg<(P[o.s]?P[o.s].p:o.trg)?'le':'ge');b.exT=/^l/i.test(o.ex)?'Limit':'Markt';b.trgT=o.pt||'Marktpreis'}return b});S.fb=fb;S.su=su;S.fmode=1;save()}
async function syncF(force){try{const g=GH();let t=null,api=false;
if(g.token){try{const r=await fetch('https://api.github.com/repos/'+g.repo+'/contents/trades.txt',{cache:'no-store',headers:{Authorization:'Bearer '+g.token,Accept:'application/vnd.github.raw+json'}});if(r.ok){t=await r.text();api=true}else if(r.status==404){t='';api=true}}catch(e){}}
if(t===null&&!g.token){const l=lget();if(l!=null)t=l}
if(t===null){const r=await fetch('trades.txt?'+Date.now(),{cache:'no-store'});FS.t=Date.now();if(!r.ok){FS.msg='Keine trades.txt gefunden ('+r.status+')';return}t=await r.text();if(FS.wr&&Date.now()-FS.wrT<3e5){if(t===FS.wr)FS.wr=null;else return}}else FS.wr=null;
FS.t=Date.now();if(RPN&&RP.txt!=null)t=RP.txt;if(!force&&t===FS.txt)return;FS.txt=t;const p=parseTrades(t);FS.p=p;FS.err=p.err;FS.n=p.fut.length+p.spot.length;
applyFile(p);FS.ok=1;FS.msg=g.token&&api?'Live mit GitHub verbunden':(lget()!=null?'Auf diesem Gerät gespeichert':'Gelesen aus trades.txt');R()}catch(e){FS.msg='Datei nicht erreichbar'}}
