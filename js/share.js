/* Positions-Karte teilen (Teilen-Symbol neben dem Kerzen-Symbol in der Positionskarte).
   Eigenes Design, als Bild gezeichnet; Schalter Hebelwirkung / P&L-Betrag / Preis; Speichern, Kopieren, Teilen.
   Bewusst ohne fremde Logos, Werbe-/Empfehlungscodes – mit Hinweis „Simulation“. */
const SHO={lev:0,pnl:0,px:0};let SHQ=null,SHBGI=null;
/* eigenes Hintergrundbild (nur auf diesem Gerät gespeichert) */
function shBgLoad(){let d=null;try{d=localStorage.getItem('pt_shbg')}catch(e){}if(!d){SHBGI=null;return}const im=new Image();im.onload=()=>{SHBGI=im;shDraw()};im.src=d}shBgLoad();
function shPickBg(){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const fl=i.files&&i.files[0];if(!fl)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const M=1080,sc=Math.min(1,M/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);const d=cv.toDataURL('image/jpeg',.9);try{localStorage.setItem('pt_shbg',d)}catch(e){toast('Bild zu groß zum Speichern');return}shBgLoad();toast('Hintergrund gespeichert')};im.src=r.result};r.readAsDataURL(fl)};i.click()}
function shBgDel(){try{localStorage.removeItem('pt_shbg')}catch(e){}SHBGI=null;shDraw();toast('Standard-Hintergrund')}
function fxShare(id){const q=S.pos.find(x=>x.id==id);if(!q)return;SHQ=id;
const ck=(k,l)=>`<label class="shck"><input type="checkbox" ${SHO[k]?'checked':''} onchange="SHO['${k}']=this.checked?1:0;shDraw()"><i></i>${l}</label>`;
const bt=(ic,l,fn)=>`<div class="shbt" onclick="${fn}"><span>${ic}</span><small>${l}</small></div>`;
sheet(`${fxGrab}<div class="shcv"><canvas id="shc"></canvas></div><p id="shh" style="display:none;text-align:center;color:var(--mu);font-size:13px;line-height:1.5;margin:-4px 16px 16px">Noch keine Vorlage gefunden. Lege sie als <b>share-bg.png</b> ins Repository (neben apple-touch-icon.png).</p>
<div class="shbts">${bt('<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6" stroke-linejoin="round"/><circle cx="16" cy="9" r="1.6" fill="#fff" stroke="none"/></svg>','Speichern','shSave()')}${bt('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>','Kopieren','shCopy()')}${bt('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>','Teilen','shShare()')}</div>`);
requestAnimationFrame(shDraw)}
function shRR(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
/* Vorlage aus dem Repository (share-bg.png oder share-bg.jpg) – vorerst ohne jegliche Beschriftung */
let SHT=null,SHTE=0;(function(){const tr=['share-bg.png','share-bg.jpg','share-bg.jpeg'];let i=0;const nx=()=>{if(i>=tr.length){SHTE=1;shDraw();return}const im=new Image();im.onload=()=>{SHT=im;shDraw()};im.onerror=()=>{i++;nx()};im.src=tr[i]+'?v='+Date.now()};nx()})();
function shDraw(){const cv=document.getElementById('shc');if(!cv)return;const W=310,D=3,H=SHT?Math.round(W*SHT.height/SHT.width):330;
cv.width=W*D;cv.height=H*D;cv.style.width=W+'px';cv.style.height=H+'px';const c=cv.getContext('2d');c.scale(D,D);
c.fillStyle='#07080a';shRR(c,0,0,W,H,16);c.fill();if(SHT){c.save();shRR(c,0,0,W,H,16);c.clip();c.drawImage(SHT,0,0,W,H);c.restore()}
/* Werte der Position als Text, senkrecht mittig */
const q=S.pos.find(x=>x.id==SHQ);if(q){const F=(z,w)=>`${w||400} ${z}px -apple-system,BlinkMacSystemFont,"SF Pro Text",Roboto,sans-serif`,L=fxL(q),k=fxK(q.s),p=P[q.s].p,u=fxUp(q),roe=u/fxIM(q)*100,acc=L?'#4fb4d6':'#ea4579',bh=196,y0=Math.round((H-bh)/2),sc=.62;c.save();c.translate(16*(1-sc),(H-bh*sc)/2-y0*sc);c.scale(sc,sc);
c.fillStyle='#f39b1d';c.beginPath();c.arc(37,y0+22,19,0,7);c.fill();c.fillStyle='#fff';c.font=F(21,800);c.textAlign='center';c.fillText('₿',37,y0+30);c.textAlign='left';
c.fillStyle='#f2f3f5';c.font=F(20,700);c.fillText(q.s+'USDT',68,y0+16);
let x=68;c.font=F(15);c.fillStyle='#8d9097';c.fillText('Perpetual',x,y0+40);x+=c.measureText('Perpetual').width+12;
const sep=()=>{c.fillStyle='#3a3d44';c.fillRect(x,y0+28,1,13);x+=13};sep();c.fillStyle=acc;c.font=F(15,600);const sd=L?'Long':'Short';c.fillText(sd,x,y0+40);x+=c.measureText(sd).width+12;sep();c.fillStyle=acc;c.fillText(q.lev+'x',x,y0+40);
c.fillStyle='#fff';c.font=F(46,800);c.fillText(`${u<0?'-':''}${f(Math.abs(roe))}%`,16,y0+104);
c.font=F(15,500);c.fillStyle='#e9eaee';c.fillText(`${u>=0?'+':'-'}${f(Math.abs(u),4)} USDT`,16,y0+132);
c.font=F(13.5);c.fillStyle='#8d9097';c.fillText('Einstiegspreis',16,y0+172);c.fillText('Richtpreis',172,y0+172);c.font=F(14.5,600);c.fillStyle='#e9eaee';c.fillText(f(q.e,k),16,y0+192);c.fillText(f(p,k),172,y0+192);
c.restore();c.font=F(9);c.fillStyle='rgba(160,163,170,.55)';c.textAlign='right';c.fillText('Simulation',W-12,H-10);c.textAlign='left'}
const h=document.getElementById('shh');if(h)h.style.display=SHT?'none':'block'}
function shBlob(){return new Promise(r=>{const cv=document.getElementById('shc');if(!cv)return r(null);cv.toBlob(b=>r(b),'image/png')})}
async function shSave(){const b=await shBlob();if(!b)return;const fl=new File([b],'trade.png',{type:'image/png'});
try{if(navigator.canShare&&navigator.canShare({files:[fl]})){await navigator.share({files:[fl]});return}}catch(e){if(e&&e.name=='AbortError')return}
const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='trade.png';document.body.appendChild(a);a.click();a.remove();toast('Bild gespeichert')}
async function shCopy(){try{const b=await shBlob();await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('Bild kopiert')}catch(e){toast('Kopieren wird hier nicht unterstützt – nutze „Speichern“')}}
async function shShare(){const b=await shBlob();if(!b)return;const fl=new File([b],'trade.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[fl]}))await navigator.share({files:[fl]});else toast('Teilen wird hier nicht unterstützt')}catch(e){}}
(function(){const s=document.createElement('style');s.textContent=`.shcv{display:flex;justify-content:center;margin:2px 0 14px}.shcv canvas{border-radius:16px}
.shcks{display:flex;justify-content:center;gap:22px;margin:2px 0 22px;font-size:14.5px}.shck{display:flex;align-items:center;gap:7px}.shck input{display:none}.shck i{width:17px;height:17px;border:1.5px solid #5a5d64;border-radius:4px;display:inline-flex;align-items:center;justify-content:center}.shck input:checked+i{background:#fff;border-color:#fff}.shck input:checked+i::after{content:'';width:8px;height:4px;border:2px solid #000;border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}
.shbts{display:flex;justify-content:space-around;padding:0 2px 6px}.shbt{display:flex;flex-direction:column;align-items:center;gap:8px}.shbt span{width:58px;height:58px;border-radius:16px;background:#26282d;border:1px solid #33363c;display:flex;align-items:center;justify-content:center}.shbt small{font-size:13px;color:#e9eaee}`;document.head.appendChild(s)})();
