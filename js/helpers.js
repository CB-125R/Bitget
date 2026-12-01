/* Hilfsfunktionen: PnL, Liquidation, Equity, Datum, Toast */
const chg=s=>(P[s].p/P[s].o-1)*100,col=v=>v<0?'cr':'cu',pill=d=>`<span class="pl" style="background:var(--${d<0?'dnb':'upb'})">${d>0?'+':''}${f(d)}%</span>`;
var upl=q=>(q.side=='L'?P[q.s].p-q.e:q.e-P[q.s].p)*q.q,liq=q=>q.side=='L'?q.e*(1-1/q.lev+.005):q.e*(1+1/q.lev-.005);
const fE=()=>S.fb+S.pos.reduce((a,q)=>a+q.m+upl(q),0)+S.ord.reduce((a,o)=>a+o.m,0),sE=()=>S.su+Object.entries(S.sh).reduce((a,[s,h])=>a+h.q*P[s].p,0),tot=()=>fE()+sE();
const dt=t=>new Date(t).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'});
const toast=m=>{hap2();const e=$('#ts');e.textContent=m;e.style.opacity=1;setTimeout(()=>e.style.opacity=0,1800)};
var RPN=null;
const NOWT=()=>RPN?RPN():Date.now();
const FUND_R=.0001,FUND_MS=288e5;
const fundN=(a,b)=>Math.max(0,Math.floor(b/FUND_MS)-Math.floor(a/FUND_MS));
const fundAmt=(side,q,e,a,b)=>(side=='L'?-1:1)*q*e*FUND_R*fundN(a,b);
const fundLive=q=>q.f&&q.t?fundAmt(q.side,q.q,q.e,q.t,RPN?RPN():Date.now()):0;
const fAv=()=>Math.max(0,S.fb+S.pos.reduce((a,q)=>a+upl(q)+fundLive(q),0));
