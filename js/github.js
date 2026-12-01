/* GitHub-Zugang, lokaler Datei-Modus, Lesen/Schreiben (ghOp) */
const GHK='pt_gh';
function ghDef(){try{if(/\.github\.io$/.test(location.hostname)){const o=location.hostname.split('.')[0],r=location.pathname.split('/')[1];if(o&&r)return o+'/'+r}}catch(e){}return 'cb-125r/Bitget'}
const GH=()=>{try{const x=JSON.parse(localStorage.getItem(GHK));if(x&&x.token)return x}catch(e){}return{repo:ghDef(),token:''}};
const b64d=b=>new TextDecoder().decode(Uint8Array.from(atob(String(b).replace(/\s/g,'')),c=>c.charCodeAt(0)));
const b64e=t=>{const u=new TextEncoder().encode(t);let x='';u.forEach(c=>x+=String.fromCharCode(c));return btoa(x)};
const ghReq=(method,body)=>{const g=GH();return fetch('https://api.github.com/repos/'+g.repo+'/contents/trades.txt',{method,cache:'no-store',headers:Object.assign({Authorization:'Bearer '+g.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined})};
async function ghGet(){const r=await ghReq('GET');if(r.status==404)return{text:TEMPLATE,sha:null};if(!r.ok)throw{st:r.status};const j=await r.json();return{text:b64d(j.content||''),sha:j.sha}}
let GHB=0;
const LTK='pt_txt',lget=()=>{try{return localStorage.getItem(LTK)}catch(e){return null}};
function locOp(fn){if(RPN){toast('Wiedergabe aktiv – Speichern gesperrt');return false}const cur=lget()!=null?lget():(FS.txt!=null?FS.txt:TEMPLATE);let nt;try{nt=fn(cur)}catch(e){toast(e.message||String(e));return false}try{localStorage.setItem(LTK,nt)}catch(e){toast('Speichern auf diesem Gerät nicht möglich');return false}FS.txt=nt;const p=parseTrades(nt);FS.p=p;FS.err=p.err;FS.n=p.fut.length+p.spot.length;applyFile(p);FS.ok=1;FS.msg='Auf diesem Gerät gespeichert';R();return true}
async function ghOp(fn,msg){if(RPN){toast('Wiedergabe aktiv – Speichern gesperrt');return false}if(!GH().token)return locOp(fn);if(GHB){toast('Einen Moment …');return false}GHB=1;
try{for(let a=0;a<2;a++){const cur=await ghGet();let nt;try{nt=fn(cur.text)}catch(e){toast(e.message||String(e));return false}
const r=await ghReq('PUT',Object.assign({message:'PaperTrade: '+(msg||'Update'),content:b64e(nt)},cur.sha?{sha:cur.sha}:{}));
if(r.ok){FS.txt=nt;FS.wr=nt;FS.wrT=Date.now();const p=parseTrades(nt);FS.p=p;FS.err=p.err;FS.n=p.fut.length+p.spot.length;applyFile(p);FS.ok=1;FS.msg='Gespeichert in trades.txt';return true}
if(r.status==409||r.status==422)continue;
if(r.status==401||r.status==403){toast('Schlüssel ungültig oder ohne Schreibrecht');return false}
toast('GitHub-Fehler '+r.status);return false}
toast('Datei wurde parallel geändert – bitte erneut versuchen');return false}
catch(e){toast(e&&e.st?(e.st==401?'Schlüssel ungültig oder abgelaufen':e.st==404?'Repository nicht gefunden':'GitHub-Fehler '+e.st):'Keine Verbindung');return false}
finally{GHB=0;R()}}
