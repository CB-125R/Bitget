/* Jarvis-Anruf: Fish-Audio- und Twilio-Schlüssel als GitHub-Secrets speichern, Testanruf starten.
   Die Schlüssel werden im Browser mit dem öffentlichen Schlüssel des Repos verschlüsselt
   und nur als GitHub-Secret abgelegt. Auf diesem Gerät bleibt nur, WANN gespeichert wurde. */
const JVK='pt_jv',JVWF='jarvis.yml';
const JVF=[
 ['FISH_API_KEY','Fish-Audio-Schlüssel',1],
 ['TWILIO_ACCOUNT_SID','Twilio Account SID (beginnt mit AC)',1],
 ['TWILIO_API_KEY','Twilio API-Key SID (beginnt mit SK, leer wenn Auth Token)',1],
 ['TWILIO_SECRET','Twilio API-Secret oder Auth Token',1],
 ['TWILIO_FROM','Twilio-Nummer (Anrufer), z. B. +49…',0],
 ['TWILIO_TO','Deine Handynummer, z. B. +49…',0]];
const JV=()=>{try{return JSON.parse(localStorage.getItem(JVK))||{}}catch(e){return{}}};
let JVS='';

/* BLAKE2b mit frei wählbarer Länge (für die Nonce der Sealed Box) */
function b2b(inp,outlen){const M=(1n<<64n)-1n,IV=[0x6a09e667f3bcc908n,0xbb67ae8584caa73bn,0x3c6ef372fe94f82bn,0xa54ff53a5f1d36f1n,0x510e527fade682d1n,0x9b05688c2b3e6c1fn,0x1f83d9abfb41bd6bn,0x5be0cd19137e2179n],
S=[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],[14,10,4,8,9,15,13,6,1,12,0,2,11,7,5,3],[11,8,12,0,5,2,15,13,10,14,3,6,7,1,9,4],[7,9,3,1,13,12,11,14,2,6,5,10,4,0,15,8],[9,0,5,7,2,4,10,15,14,1,11,12,6,8,3,13],[2,12,6,10,0,11,8,3,4,13,7,5,15,14,1,9],[12,5,1,15,14,13,4,10,0,7,6,3,9,2,8,11],[13,11,7,14,12,1,3,9,5,0,15,4,8,6,2,10],[6,15,14,9,11,3,0,8,12,2,13,7,1,4,10,5],[10,2,8,4,7,6,1,5,15,11,9,14,3,12,13,0]],
rot=(x,n)=>((x>>n)|(x<<(64n-n)))&M,h=IV.slice();h[0]^=0x01010000n^BigInt(outlen);
const comp=(blk,t,last)=>{const m=[];for(let i=0;i<16;i++){let w=0n;for(let j=7;j>=0;j--)w=(w<<8n)|BigInt(blk[i*8+j]);m.push(w)}
const v=h.concat(IV);v[12]^=BigInt(t)&M;v[13]^=BigInt(t)>>64n;if(last)v[14]^=M;
const G=(a,b,c,d,x,y)=>{v[a]=(v[a]+v[b]+x)&M;v[d]=rot(v[d]^v[a],32n);v[c]=(v[c]+v[d])&M;v[b]=rot(v[b]^v[c],24n);v[a]=(v[a]+v[b]+y)&M;v[d]=rot(v[d]^v[a],16n);v[c]=(v[c]+v[d])&M;v[b]=rot(v[b]^v[c],63n)};
for(let r=0;r<12;r++){const s=S[r%10];G(0,4,8,12,m[s[0]],m[s[1]]);G(1,5,9,13,m[s[2]],m[s[3]]);G(2,6,10,14,m[s[4]],m[s[5]]);G(3,7,11,15,m[s[6]],m[s[7]]);G(0,5,10,15,m[s[8]],m[s[9]]);G(1,6,11,12,m[s[10]],m[s[11]]);G(2,7,8,13,m[s[12]],m[s[13]]);G(3,4,9,14,m[s[14]],m[s[15]])}
for(let i=0;i<8;i++)h[i]^=v[i]^v[i+8]};
let t=0,i=0;while(inp.length-i>128){t+=128;comp(inp.subarray(i,i+128),t,0);i+=128}
const last=new Uint8Array(128);last.set(inp.subarray(i));t+=inp.length-i;comp(last,t,1);
const out=new Uint8Array(outlen);for(let k=0;k<outlen;k++)out[k]=Number((h[k>>3]>>BigInt(8*(k&7)))&0xffn);return out}

/* libsodium crypto_box_seal, so wie GitHub es für Secrets verlangt */
function jvSeal(msg,pk){const e=nacl.box.keyPair(),n=new Uint8Array(64);n.set(e.publicKey);n.set(pk,32);
const c=nacl.box(msg,b2b(n,24),pk,e.secretKey),o=new Uint8Array(32+c.length);o.set(e.publicKey);o.set(c,32);return o}
const jvB64=u=>{let s='';u.forEach(c=>s+=String.fromCharCode(c));return btoa(s)};
const jvUnB64=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
function jvNacl(){return window.nacl?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/vendor/nacl-fast.min.js';s.onload=ok;s.onerror=()=>no(new Error('Verschlüsselung konnte nicht geladen werden'));document.head.appendChild(s)})}
const jvApi=(path,opt={})=>{const g=GH();return fetch('https://api.github.com/repos/'+g.repo+path,Object.assign({cache:'no-store'},opt,{headers:{Authorization:'Bearer '+g.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'}}))};
const jvErr=(r,was)=>r.status==403||r.status==404?was+': Dem GitHub-Schlüssel fehlt eine Berechtigung (siehe Hinweis unten)':was+': GitHub-Fehler '+r.status;

async function jvSave(){if(!GH().token)return toast('Zuerst oben den GitHub-Schlüssel speichern');
const w=JVF.map(([k])=>[k,($('#jv_'+k).value||'').trim()]).filter(x=>x[1]);if(!w.length)return toast('Mindestens ein Feld ausfüllen');
for(const [k,v] of w){if(/^TWILIO_(FROM|TO)$/.test(k)&&!/^\+\d{6,15}$/.test(v.replace(/[\s/-]/g,'')))return toast('Telefonnummer im Format +49… eintragen');if(/\s/.test(v)&&!/^TWILIO_(FROM|TO)$/.test(k))return toast('Schlüssel enthält Leerzeichen')}
JVS='speichere …';R();
try{await jvNacl();const r=await jvApi('/actions/secrets/public-key');if(!r.ok){JVS=jvErr(r,'Speichern');return R()}
const pk=await r.json(),key=jvUnB64(pk.key);
for(const [k,v0] of w){const v=/^TWILIO_(FROM|TO)$/.test(k)?v0.replace(/[\s/-]/g,''):v0;
const p=await jvApi('/actions/secrets/'+k,{method:'PUT',body:JSON.stringify({encrypted_value:jvB64(jvSeal(new TextEncoder().encode(v),key)),key_id:pk.key_id})});
if(!p.ok){JVS=jvErr(p,'Speichern');return R()}}
const j=JV();j.at=new Date().toLocaleString('de-DE');j.set=Array.from(new Set((j.set||[]).concat(w.map(x=>x[0]))));try{localStorage.setItem(JVK,JSON.stringify(j))}catch(e){}
JVF.forEach(([k])=>{const e=$('#jv_'+k);if(e)e.value=''});JVS='● In GitHub-Secrets gespeichert';toast('Jarvis-Schlüssel gespeichert')}
catch(e){JVS=e.message||'Keine Verbindung'}R()}

async function jvCall(){if(!GH().token)return toast('Zuerst oben den GitHub-Schlüssel speichern');JVS='starte Anruf …';R();
try{const rp=await jvApi('');const br=rp.ok?(await rp.json()).default_branch:'main';
const r=await jvApi('/actions/workflows/'+JVWF+'/dispatches',{method:'POST',body:JSON.stringify({ref:br})});
JVS=r.ok?'● Anruf gestartet – dauert 1 bis 3 Minuten':jvErr(r,'Anruf')}catch(e){JVS='Keine Verbindung'}R()}

const jvCard=()=>{const j=JV(),has=!!(j.set&&j.set.length),gh=!!GH().token;
return `<div class="lc"><h5>Jarvis-Anruf (Fish Audio + Twilio)</h5><div class="ln"><span class="mu">Status</span><b class="${has?'cu':'mu'}" style="text-align:right">${esc(JVS||(has?'● Gespeichert am '+j.at:'○ Noch keine Schlüssel'))}</b></div>
${JVF.map(([k,l,pw])=>`<small>${esc(l)}${j.set&&j.set.includes(k)?' (gespeichert – leer lassen zum Behalten)':''}</small><input id="jv_${k}" class="lf2" ${pw?'type="password"':'inputmode="tel"'} autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="${j.set&&j.set.includes(k)?'••••••••••••••••':''}" style="font-size:15px">`).join('')}
<button class="b bu" onclick="jvSave()"${gh?'':' disabled'}>In GitHub-Secrets speichern</button>${has?'<button class="b" style="background:var(--l2)" onclick="jvCall()">Testanruf starten</button>':''}
<small style="font-weight:400;line-height:1.5">Die Schlüssel werden verschlüsselt als GitHub-Secret gespeichert. Danach kann sie niemand mehr lesen, auch nicht diese Seite. Der GitHub-Schlüssel oben braucht dafür zusätzlich „Secrets: Read and write“ und „Actions: Read and write“. Der Anruf läuft in der Cloud, dein Gerät kann aus sein.</small></div>`};
