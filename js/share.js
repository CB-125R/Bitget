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
sheet(`${fxGrab}<div class="shcv"><canvas id="shc"></canvas></div><div class="shcks">${ck('lev','Hebelwirkung')}${ck('pnl','P&amp;L-Betrag')}${ck('px','Preis')}</div>
<div class="shbts">${bt('<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6" stroke-linejoin="round"/><circle cx="16" cy="9" r="1.6" fill="#fff" stroke="none"/></svg>','Speichern','shSave()')}${bt('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>','Kopieren','shCopy()')}${bt('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>','Teilen','shShare()')}${bt('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="M3 15l4-4 4 4M20 4v6M17 7h6"/></svg>','Hintergrund','shPickBg()')}</div><div style="text-align:center;margin-top:4px"><small onclick="shBgDel()" style="color:var(--mu);font-size:12.5px">Standard-Hintergrund verwenden</small></div>`);
requestAnimationFrame(shDraw)}
function shRR(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function shDraw(){const cv=document.getElementById('shc'),q=S.pos.find(x=>x.id==SHQ);if(!cv||!q)return;
const W=310,H=330,D=3;cv.width=W*D;cv.height=H*D;cv.style.width=W+'px';cv.style.height=H+'px';const c=cv.getContext('2d');c.scale(D,D);
const F=(s,w)=>`${w||400} ${s}px -apple-system,BlinkMacSystemFont,"SF Pro Text",Roboto,sans-serif`,L=fxL(q),k=fxK(q.s),p=P[q.s].p,u=fxUp(q),roe=u/fxIM(q)*100,up=u>=0,acc=L?'#4fb4d6':'#ea4579';
const BG=SHBGI;c.fillStyle='#07080a';shRR(c,.5,.5,W-1,H-1,16);c.fill();
if(BG){c.save();shRR(c,0,0,W,H,16);c.clip();const s=Math.max(W/BG.width,H/BG.height),iw=BG.width*s,ih=BG.height*s;c.drawImage(BG,(W-iw)/2,(H-ih)/2,iw,ih);c.restore()}
c.strokeStyle='#24262b';c.lineWidth=1;shRR(c,.5,.5,W-1,H-1,16);c.stroke();
/* Kopf */
if(!BG){const g0=c.createLinearGradient(20,20,44,44);g0.addColorStop(0,'#3a3d44');g0.addColorStop(1,'#1b1d21');c.fillStyle=g0;shRR(c,18,18,26,26,6);c.fill();
c.fillStyle='#d9dbe0';c.font=F(13,600);c.fillText('P',26.5,36);
c.fillStyle='#e9eaee';c.font=F(13,600);c.fillText('Paper-Trading',52,29)}
const d=new Date(),z=n=>String(n).padStart(2,'0'),off=-d.getTimezoneOffset()/60;c.fillStyle='#8d9097';c.font=F(11.5);c.fillText(`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}  (UTC${off>=0?'+':''}${off})`,52,44);
c.font=F(10,700);const tg='SIMULATION',tw=c.measureText(tg).width+14;if(BG){c.fillStyle='rgba(0,0,0,.7)';shRR(c,W-18-tw,20,tw,18,4);c.fill()}c.strokeStyle='#3a3d44';shRR(c,W-18-tw,20,tw,18,4);c.stroke();c.fillStyle='#a6a8ad';c.fillText(tg,W-18-tw+7,33);
/* Coin */
if(!BG){c.fillStyle='#f39b1d';c.beginPath();c.arc(31,92,13,0,7);c.fill();c.fillStyle='#fff';c.font=F(14,800);c.textAlign='center';c.fillText(q.s[0],31,97);c.textAlign='left'}
c.fillStyle='#f2f3f5';c.font=F(17,700);c.fillText(q.s+'USDT',52,88);
let x=52;c.font=F(12.5);c.fillStyle='#8d9097';c.fillText('Perpetual',x,106);x+=c.measureText('Perpetual').width+8;
const sep=()=>{c.fillStyle='#3a3d44';c.fillRect(x,97,1,11);x+=9};sep();c.fillStyle=acc;c.font=F(12.5,600);const sd=L?'Long':'Short';c.fillText(sd,x,106);x+=c.measureText(sd).width+8;
if(SHO.lev){sep();c.fillStyle=acc;c.fillText(q.lev+'x',x,106)}
/* ROE */
c.fillStyle='#ffffff';c.font=F(40,800);c.fillText(`${up?'':'-'}${f(Math.abs(roe))}%`,18,160);let y=160;
if(SHO.pnl){y+=24;c.font=F(14,500);c.fillStyle='#e9eaee';c.fillText(`${up?'+':'-'}${f(Math.abs(u),4)} USDT`,18,y)}
if(SHO.px){y+=34;c.font=F(11.5);c.fillStyle='#8d9097';c.fillText('Einstiegspreis',18,y);c.fillText('Richtpreis',118,y);c.font=F(13.5,600);c.fillStyle='#e9eaee';c.fillText(f(q.e,k),18,y+18);c.fillText(f(p,k),118,y+18)}
/* eigene Grafik: weicher Lichtkegel + Pfeil */
if(!BG){const cx=W-62,cy=200,rg=c.createRadialGradient(cx,cy,4,cx,cy,70);rg.addColorStop(0,up?'rgba(79,180,214,.28)':'rgba(234,69,121,.26)');rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.fillRect(cx-80,cy-80,160,160);
c.save();c.translate(cx,cy);if(!up)c.scale(1,-1);const ag=c.createLinearGradient(-30,30,30,-30);ag.addColorStop(0,'#5a6068');ag.addColorStop(.5,'#e8ecf1');ag.addColorStop(1,up?'#8fd6ea':'#f08aac');
c.lineCap='round';c.lineJoin='round';c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=15;c.beginPath();c.moveTo(-24,28);c.lineTo(22,-18);c.stroke();
c.strokeStyle=ag;c.lineWidth=11;c.beginPath();c.moveTo(-26,26);c.lineTo(20,-20);c.stroke();c.beginPath();c.moveTo(-6,-22);c.lineTo(22,-22);c.lineTo(22,6);c.stroke();c.restore()}
/* Fuß (Hinweis bleibt immer, auch mit eigenem Hintergrund) */
if(BG){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(0,H-46,W,46)}else{c.strokeStyle='#1d1f23';c.beginPath();c.moveTo(18,H-52);c.lineTo(W-18,H-52);c.stroke()}
c.fillStyle='#a6a8ad';c.font=F(11.5,600);c.fillText('Simulierter Trade · kein echtes Konto',18,H-30);c.fillStyle='#6d7078';c.font=F(10.5);c.fillText('Spielgeld-Ergebnis, keine Anlageberatung',18,H-15)}
function shBlob(){return new Promise(r=>{const cv=document.getElementById('shc');if(!cv)return r(null);cv.toBlob(b=>r(b),'image/png')})}
async function shSave(){const b=await shBlob();if(!b)return;const fl=new File([b],'trade.png',{type:'image/png'});
try{if(navigator.canShare&&navigator.canShare({files:[fl]})){await navigator.share({files:[fl]});return}}catch(e){if(e&&e.name=='AbortError')return}
const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='trade.png';document.body.appendChild(a);a.click();a.remove();toast('Bild gespeichert')}
async function shCopy(){try{const b=await shBlob();await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('Bild kopiert')}catch(e){toast('Kopieren wird hier nicht unterstützt – nutze „Speichern“')}}
async function shShare(){const b=await shBlob();if(!b)return;const fl=new File([b],'trade.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[fl]}))await navigator.share({files:[fl]});else toast('Teilen wird hier nicht unterstützt')}catch(e){}}
(function(){const s=document.createElement('style');s.textContent=`.shcv{display:flex;justify-content:center;margin:2px 0 14px}.shcv canvas{border-radius:16px}
.shcks{display:flex;justify-content:center;gap:22px;margin:2px 0 22px;font-size:14.5px}.shck{display:flex;align-items:center;gap:7px}.shck input{display:none}.shck i{width:17px;height:17px;border:1.5px solid #5a5d64;border-radius:4px;display:inline-flex;align-items:center;justify-content:center}.shck input:checked+i{background:#fff;border-color:#fff}.shck input:checked+i::after{content:'';width:8px;height:4px;border:2px solid #000;border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}
.shbts{display:flex;justify-content:space-around;padding:0 2px 6px}.shbt{display:flex;flex-direction:column;align-items:center;gap:8px}.shbt span{width:58px;height:58px;border-radius:16px;background:#26282d;border:1px solid #33363c;display:flex;align-items:center;justify-content:center}.shbt small{font-size:13px;color:#e9eaee}`;document.head.appendChild(s)})();
