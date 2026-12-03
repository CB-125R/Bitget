/* Bildschirm bleibt an, solange die App offen ist (Screen Wake Lock). Abschaltbar in Datei-Sync → Sicherheit. */
(function(){let wl=null;const on=()=>{try{return localStorage.getItem('pt_wake')!='0'}catch(e){return true}};
async function req(){if(!on()||wl||document.visibilityState!='visible'||!('wakeLock' in navigator))return;try{wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}catch(e){wl=null}}
window.wakeSet=v=>{try{localStorage.setItem('pt_wake',v?'1':'0')}catch(e){}if(v)req();else if(wl){wl.release();wl=null}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')req()});
['touchend','click'].forEach(n=>addEventListener(n,req,{passive:true}));req();setInterval(req,15000)})();
