/* Start-Animation in der Taskleiste (nach jedem Entsperren): Symbol „Traden“ färbt sich cyan,
   Beschriftung tippt „Futures“ Buchstabe für Buchstabe (neuer Buchstabe cyan), dann läuft ein heller Schimmer
   über das Wort; danach gleitet alles zurück zu „Traden“. */
(function(){const st=document.createElement('style');st.textContent=`.nav .nt svg{transition:color .5s,fill .5s,stroke .5s}html.nvi .nav .nt svg{color:#00d3dc;fill:#00d3dc;stroke:#00d3dc}html.nvi .nav .nt .nl{transition:opacity .3s}.nl i{font-style:normal}.nl .nc{color:#00c2e0}.nl .nw{color:#fff}`;document.head.appendChild(st);
let RUN=0;const W='Futures',set=(h,r)=>{if(r!==undefined&&r!==RUN)return;window.NVL=h;const e=document.querySelector('.nav .nt .nl');if(e)e.innerHTML=h};
window.navIntro=function(){const my=++RUN,ok=()=>my===RUN,H=document.documentElement;H.classList.add('nvi');set('');let i=0;
const typ=setInterval(()=>{if(!ok())return clearInterval(typ);i++;set(W.slice(0,i-1)+`<i class="nc">${W[i-1]}</i>`);if(i>=W.length){clearInterval(typ);setTimeout(()=>{if(!ok())return;set(W);let j=0;const sh=setInterval(()=>{if(!ok())return clearInterval(sh);set(W.split('').map((c,k)=>Math.abs(k-j)<=1?`<i class="nw">${c}</i>`:c).join(''));j++;if(j>W.length+1){clearInterval(sh);set(W);
setTimeout(()=>{if(!ok())return;const e=document.querySelector('.nav .nt .nl');if(e)e.style.opacity='0';setTimeout(()=>{if(!ok())return;window.NVL=null;H.classList.remove('nvi');const e2=document.querySelector('.nav .nt .nl');if(e2){e2.textContent='Traden';e2.style.opacity='1'}},300)},1800)}},90)},700)}},170)}})();
