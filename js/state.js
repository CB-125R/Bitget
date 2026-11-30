/* Grundzustand: Kurse P, Verlauf H, UI-Zustand U, Konto S (localStorage), Zeitrahmen, Kerzen-Generator */
const $=s=>document.querySelector(s),f=(n,d=2)=>(+n||0).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),EUR=.9107;
const Q={BTC:4,ETH:3,SOL:2,XRP:1,DOGE:0},P={},H={},T={XAUUSD:['Gold',4140.42,-.12],CL:['West Texas Intermediate',89.502,1.16],BZ:['Brent crude',100.71,.98]};
const U={dp:3,tf:'1D',cp:0,tab:'home',sym:'BTC',mkt:'Entdecken',sub:'Spot',as:'Überblick',mt:'Limit',oc:'Öffnen',ft:'Futures',pt:'Größe',sd:'B',pct:0,qty:'',px:'',tp:'',sl:'',tpon:0,ho:'Favoriten'};
let S;try{S=JSON.parse(localStorage.getItem('pt1'))}catch(e){}
S=S||{fb:10000,su:1000,sh:{},sth:[],pos:[],ord:[],fh:[],fav:['BTC','ETH'],lev:10,mode:'Isolated'};
S.ol=S.ol||[];S.th=S.th||'dark';const ap=()=>{document.documentElement.dataset.theme=S.th};ap();const num=v=>parseFloat(String(v).replace(/\s/g,'').replace(',','.'))||0;
const save=()=>{try{localStorage.setItem('pt1',JSON.stringify(S))}catch(e){}};
const TF={'1s':[null,1e3,1],'1m':['1min',6e4,1],'2m':['1min',12e4,2],'3m':['1min',18e4,3],'5m':['5min',3e5,1],'15m':['15min',9e5,1],'30m':['30min',18e5,1],'1h':['1h',36e5,1],'2h':['1h',72e5,2],'4h':['4h',144e5,1],'6h':['6h',216e5,1],'8h':['4h',288e5,2],'12h':['12h',432e5,1],'1D':['1day',864e5,1],'2D':['1day',1728e5,2],'3D':['3day',2592e5,1],'5D':['1day',432e6,5],'1W':['1week',6048e5,1],'1M':['1M',2592e6,1],'3M':['1M',7776e6,3]};
function genC(s){const o=P[s],iv=TF[U.tf][1],a=[],now=Date.now(),vol=Math.max(.0003,.03*Math.sqrt(iv/864e5));let x=o.p*(1+vol*2.5);for(let i=0;i<300;i++){const c0=x;x*=1+(Math.random()-.5)*vol*2;a.push({t:now-(299-i)*iv,o:c0,c:x,h:Math.max(c0,x)*(1+vol*.25*Math.random()),l:Math.min(c0,x)*(1-vol*.25*Math.random())})}const r=o.p/x;a.forEach(c=>{c.o*=r;c.c*=r;c.h*=r;c.l*=r});H[s]=a}
