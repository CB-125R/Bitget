/* Positions-Karte teilen (Teilen-Symbol neben dem Kerzen-Symbol in der Positionskarte).
   Quadratische Karte (Maße wie die Vorlage aus der App), Hintergrund = eigene Vorlage share-bg.png aus dem Repository.
   Schalter Hebelwirkung / P&L-Betrag / Preis; Leiste: Speichern, Kopieren, Teilen + zwei Platzhalter. Kleiner Vermerk „Simulation“. */
const SHO={lev:1,pnl:1,px:1};let SHQ=null;
function fxShare(id){const q=S.pos.find(x=>x.id==id);if(!q)return;SHQ=id;
const ck=(k,l)=>`<label class="shck"><input type="checkbox" ${SHO[k]?'checked':''} onchange="SHO['${k}']=this.checked?1:0;shDraw()"><i></i>${l}</label>`;
const bt=(ic,l,fn,cls)=>`<div class="shbt" onclick="${fn}"><span class="${cls||''}">${ic}</span><small>${l}</small></div>`;
const I={sv:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6" stroke-linejoin="round"/><circle cx="16" cy="9" r="1.6" fill="#fff" stroke="none"/></svg>',
cp:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>',
sh:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>',
st:'<svg width="26" height="26" viewBox="0 0 24 24" fill="#0b0c0e"><path d="M12 2.5l2.6 6.2 6.7.6-5.1 4.4 1.6 6.6L12 16.8 6.2 20.3l1.6-6.6L2.7 9.3l6.7-.6z"/></svg>',
mr:'<svg width="28" height="8" viewBox="0 0 28 8" fill="#fff"><circle cx="4" cy="4" r="3"/><circle cx="14" cy="4" r="3"/><circle cx="24" cy="4" r="3"/></svg>'};
sheet(`${fxGrab}<div class="shcv"><canvas id="shc"></canvas></div><p id="shh" style="display:none;text-align:center;color:var(--mu);font-size:12.5px;line-height:1.5;margin:-6px 16px 10px">Vorlage fehlt noch: <b>share-bg-long.png</b> bzw. <b>share-bg-short.png</b> ins Repository legen.</p>
<div class="shcks">${ck('lev','Hebelwirkung')}${ck('pnl','P&amp;L-Betrag')}${ck('px','Preis')}</div>
<div class="shbts">${bt(I.sv,'Speichern','shSave()')}${bt(I.cp,'Kopieren','shCopy()')}${bt(I.sh,'Teilen','shShare()')}${bt(I.st,'Platzhalter',"toast('Platzhalter')",'cy')}${bt(I.mr,'Mehr',"toast('Platzhalter')")}</div>`);
requestAnimationFrame(shDraw)}
function shRR(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
/* Vorlagen je Richtung aus dem Repository: share-bg-long.* für Long, share-bg-short.* für Short */
const SHTS={L:null,S:null};(function(){const ld=(sd,names)=>{const ex=['png','jpg','jpeg'],tr=[];names.forEach(n=>ex.forEach(e=>tr.push(n+'.'+e)));let i=0;const nx=()=>{if(i>=tr.length)return;const im=new Image();im.onload=()=>{SHTS[sd]=im;shDraw()};im.onerror=()=>{i++;nx()};im.src=tr[i]+'?v='+Date.now()};nx()};
ld('L',['share-bg-long','Share-bg-Long','share-bg-Long','Share-bg-long']);ld('S',['share-bg-short','Share-bg-Short','share-bg-Short','Share-bg-short'])})();
function shDraw(){const cv=document.getElementById('shc');if(!cv)return;const W=308,H=308,D=3;
cv.width=W*D;cv.height=H*D;cv.style.width=W+'px';cv.style.height=H+'px';const c=cv.getContext('2d');c.scale(D,D);
c.fillStyle='#07080a';shRR(c,0,0,W,H,14);c.fill();
const q0=S.pos.find(x=>x.id==SHQ),SHT=q0?SHTS[fxL(q0)?'L':'S']:null;
if(SHT){c.save();shRR(c,0,0,W,H,14);c.clip();const s=Math.max(W/SHT.width,H/SHT.height),iw=SHT.width*s,ih=SHT.height*s;c.drawImage(SHT,(W-iw)/2,(H-ih)/2,iw,ih);c.restore()}
c.strokeStyle='#24262b';c.lineWidth=1;shRR(c,.5,.5,W-1,H-1,14);c.stroke();
const h=document.getElementById('shh');if(h)h.style.display=SHT?'none':'block';
const q=S.pos.find(x=>x.id==SHQ);if(!q)return;
const F=(z,w)=>`${w||400} ${z}px -apple-system,BlinkMacSystemFont,"SF Pro Text",Roboto,sans-serif`,L=fxL(q),k=fxK(q.s),p=P[q.s].p,u=fxUp(q),roe=u/fxIM(q)*100,acc=L?'#4fb4d6':'#ea4579';
const bh=110+(SHO.pnl?28:0)+(SHO.px?62:0),sc=.62,y0=0;c.save();c.translate(16*(1-sc),(H-bh*sc)/2);c.scale(sc,sc);
c.fillStyle='#f39b1d';c.beginPath();c.arc(37,22,19,0,7);c.fill();c.fillStyle='#fff';c.font=F(21,800);c.textAlign='center';c.fillText('₿',37,30);c.textAlign='left';
c.fillStyle='#f2f3f5';c.font=F(20,700);c.fillText(q.s+'USDT',68,16);
let x=68;c.font=F(15);c.fillStyle='#8d9097';c.fillText('Perpetual',x,40);x+=c.measureText('Perpetual').width+12;
const sep=()=>{c.fillStyle='#3a3d44';c.fillRect(x,28,1,13);x+=13};sep();c.fillStyle=acc;c.font=F(15,600);const sd=L?'Long':'Short';c.fillText(sd,x,40);x+=c.measureText(sd).width+12;
if(SHO.lev){sep();c.fillStyle=acc;c.fillText(q.lev+'x',x,40)}
c.fillStyle='#fff';c.font=F(46,800);c.fillText(`${u<0?'-':''}${f(Math.abs(roe))}%`,16,104);let y=104;
if(SHO.pnl){y+=28;c.font=F(15,500);c.fillStyle='#e9eaee';c.fillText(`${u>=0?'+':'-'}${f(Math.abs(u),4)} USDT`,16,y)}
if(SHO.px){y+=40;c.font=F(13.5);c.fillStyle='#8d9097';c.fillText('Einstiegspreis',16,y);c.fillText('Richtpreis',172,y);c.font=F(14.5,600);c.fillStyle='#e9eaee';c.fillText(f(q.e,k),16,y+20);c.fillText(f(p,k),172,y+20)}
c.restore();{const d=new Date(),z=n=>String(n).padStart(2,'0'),o=-d.getTimezoneOffset()/60;c.font=F(12);c.fillStyle='#a3a6ad';c.fillText(`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}  (UTC${o>=0?'+':''}${o})`,47,36)}c.font=F(9);c.fillStyle='rgba(160,163,170,.55)';c.textAlign='right';c.fillText('Simulation',W-12,H-10);c.textAlign='left'}
function shBlob(){return new Promise(r=>{const cv=document.getElementById('shc');if(!cv)return r(null);cv.toBlob(b=>r(b),'image/png')})}
async function shSave(){const b=await shBlob();if(!b)return;const fl=new File([b],'trade.png',{type:'image/png'});
try{if(navigator.canShare&&navigator.canShare({files:[fl]})){await navigator.share({files:[fl]});return}}catch(e){if(e&&e.name=='AbortError')return}
const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='trade.png';document.body.appendChild(a);a.click();a.remove();toast('Bild gespeichert')}
async function shCopy(){try{const b=await shBlob();await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('Bild kopiert')}catch(e){toast('Kopieren wird hier nicht unterstützt – nutze „Speichern“')}}
async function shShare(){const b=await shBlob();if(!b)return;const fl=new File([b],'trade.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[fl]}))await navigator.share({files:[fl]});else toast('Teilen wird hier nicht unterstützt')}catch(e){}}
(function(){const s=document.createElement('style');s.textContent=`.shcv{display:flex;justify-content:center;margin:2px 0 14px}.shcv canvas{border-radius:16px}
.shcks{display:flex;justify-content:center;gap:22px;margin:2px 0 22px;font-size:14.5px}.shck{display:flex;align-items:center;gap:7px}.shck input{display:none}.shck i{width:17px;height:17px;border:1.5px solid #5a5d64;border-radius:4px;display:inline-flex;align-items:center;justify-content:center}.shck input:checked+i{background:#fff;border-color:#fff}.shck input:checked+i::after{content:'';width:8px;height:4px;border:2px solid #000;border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}
.shbts{display:flex;gap:22px;overflow-x:auto;scrollbar-width:none;padding:0 0 6px 4px;margin-right:-15px}.shbts::-webkit-scrollbar{display:none}.shbt{flex:none}.shbt span.cy{background:#00e5ff;border-color:#00e5ff}.shbt{display:flex;flex-direction:column;align-items:center;gap:8px}.shbt span{width:58px;height:58px;border-radius:16px;background:#26282d;border:1px solid #33363c;display:flex;align-items:center;justify-content:center}.shbt small{font-size:13px;color:#e9eaee}`;document.head.appendChild(s)})();
