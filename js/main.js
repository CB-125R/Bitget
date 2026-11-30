/* Start: Verlauf anlegen, Timer, erster Render */
S.pos.forEach(q=>{if(!S.ol.some(x=>x.k=='open'&&x.s==q.s&&x.t==q.t))lg(q,'open')});S.sth.forEach(x=>{if(!S.ol.some(y=>y.s==x.s&&y.t==x.t&&y.k.length==2))lg({s:x.s,side:x.side,q:x.q,px:x.px,t:x.t},x.side=='B'?'sb':'ss')});
window.addEventListener('offline',()=>{NS.bad=true;if(U.tab=='trade')R()});window.addEventListener('online',()=>lv());
if(!S.fmode){FS.txt=lget()||'';const p0=parseTrades(FS.txt);FS.p=p0;FS.err=p0.err;applyFile(p0)}S.fmode=1;
R();syncF();lv();lo();lk();setInterval(tick,1000);setInterval(lv,2000);setInterval(lo,2000);setInterval(lk,60000);
