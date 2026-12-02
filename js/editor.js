/* Dateien direkt in der Seite bearbeiten: trades.txt und die Jarvis-Ansage (jarvis/ansage.txt). */
const EDF={trades:{name:'Trades',path:'trades.txt'},ansage:{name:'Jarvis-Ansage',path:'jarvis/ansage.txt'}};
const ED={f:'',text:'',orig:'',sha:null,busy:0,msg:''};
const edApi=(path,opt={})=>{const g=GH();return fetch('https://api.github.com/repos/'+g.repo+'/contents/'+path,Object.assign({cache:'no-store'},opt,{headers:{Authorization:'Bearer '+g.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'}}))};

async function edOpen(f){if(ED.busy)return;if(ED.f&&ED.text!==ED.orig&&!confirm('Ungespeicherte Änderungen verwerfen?'))return;
if(ED.f==f&&ED.text===ED.orig){ED.f='';R();return}
const tk=!!GH().token;if(f=='ansage'&&!tk)return toast('Zuerst oben den GitHub-Schlüssel speichern');
ED.busy=1;ED.f=f;ED.msg='lade …';R();
try{if(f=='trades'&&!tk){const l=lget();ED.text=ED.orig=l!=null?l:(FS.txt!=null?FS.txt:'');ED.sha=null}
else{const r=await edApi(EDF[f].path);if(r.status==404){ED.text=ED.orig='';ED.sha=null}else if(!r.ok)throw new Error(r.status==401?'Schlüssel ungültig oder abgelaufen':'GitHub-Fehler '+r.status);else{const j=await r.json();ED.text=ED.orig=b64d(j.content||'');ED.sha=j.sha}}
ED.msg=''}catch(e){ED.f='';toast(e.message||'Keine Verbindung')}finally{ED.busy=0;R()}}

async function edSave(){if(ED.busy||!ED.f)return;const f=ED.f,nt=ED.text;
if(nt===ED.orig)return toast('Keine Änderungen');
if(f=='ansage'&&!nt.trim())return toast('Die Ansage darf nicht leer sein');
ED.busy=1;ED.msg='speichere …';R();
try{if(f=='trades'){const ok=await ghOp(cur=>{if(cur!==ED.orig)throw new Error('trades.txt wurde inzwischen geändert – bitte neu öffnen');return nt},'trades.txt bearbeitet');
if(ok){ED.orig=nt;toast('trades.txt gespeichert')}}
else{const r=await edApi(EDF[f].path,{method:'PUT',body:JSON.stringify(Object.assign({message:'Jarvis: Ansage bearbeitet',content:b64e(nt)},ED.sha?{sha:ED.sha}:{}))});
if(r.ok){const j=await r.json();ED.sha=j.content&&j.content.sha;ED.orig=nt;toast('Ansage gespeichert')}
else toast(r.status==409||r.status==422?'Datei wurde inzwischen geändert – bitte neu öffnen':r.status==401||r.status==403?'Schlüssel ungültig oder ohne Schreibrecht':'GitHub-Fehler '+r.status)}}
catch(e){toast('Keine Verbindung')}finally{ED.busy=0;ED.msg='';R()}}

function edClose(){if(ED.text!==ED.orig&&!confirm('Ungespeicherte Änderungen verwerfen?'))return;ED.f='';ED.text=ED.orig='';R()}

const edCard=()=>{const f=ED.f,ch=f&&ED.text!==ED.orig,tab=k=>`<button class="b ${f==k?'bu':''}" style="flex:1;margin:0;${f==k?'':'background:var(--l2)'}" onclick="edOpen('${k}')">${EDF[k].name}</button>`;
return `<div class="lc"><h5>Dateien bearbeiten</h5><div style="display:flex;gap:10px">${tab('trades')}${tab('ansage')}</div>
${f?`<div class="ln"><span class="mu">${esc(EDF[f].path)}</span><b class="${ch?'cr':'mu'}" style="text-align:right">${esc(ED.msg||(ch?'● Nicht gespeichert':'Gespeichert'))}</b></div>
<textarea id="edt" class="lf2" spellcheck="${f=='ansage'}" autocapitalize="${f=='ansage'?'sentences':'off'}" autocorrect="${f=='ansage'?'on':'off'}" oninput="ED.text=this.value;const s=this.closest('.lc').querySelector('.ln b');if(s){s.textContent='● Nicht gespeichert';s.className='cr'}" style="height:${f=='ansage'?150:280}px;padding:10px 13px;${f=='ansage'?'font-size:15px;line-height:1.5':'font:12px/1.5 ui-monospace,Menlo,monospace'};resize:vertical;white-space:${f=='ansage'?'pre-wrap':'pre'}"${ED.busy?' disabled':''}>${esc(ED.text)}</textarea>
<button class="b bu" onclick="edSave()"${ED.busy?' disabled':''}>Speichern</button><button class="b" style="background:var(--l2)" onclick="edClose()">Schließen</button>
<small style="font-weight:400;line-height:1.5">${f=='ansage'?'Das sagt Jarvis beim nächsten Anruf. Die Ansage ist über die Seite öffentlich, also nichts Privates hineinschreiben.':'Änderungen gehen direkt in trades.txt. Falsche Zeilen erscheinen danach unter „Hinweise zur Datei“.'}</small>`:'<small style="font-weight:400;line-height:1.5">Tippe auf eine Datei, um sie hier zu öffnen und zu ändern.</small>'}</div>`};
