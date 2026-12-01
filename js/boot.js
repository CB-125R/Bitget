const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),ub64=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
async function faceId(){if(!(window.PublicKeyCredential&&window.isSecureContext))return 1;
try{const ch=crypto.getRandomValues(new Uint8Array(32));let cid=null;try{cid=localStorage.getItem('pt_cred2')}catch(e){}
if(cid){await navigator.credentials.get({publicKey:{challenge:ch,allowCredentials:[{type:'public-key',id:ub64(cid)}],userVerification:'required',timeout:60000}})}
else{const c=await navigator.credentials.create({publicKey:{challenge:ch,rp:{name:'Bitget'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'Bitget',displayName:'Bitget'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000}});try{localStorage.setItem('pt_cred2',b64(c.rawId))}catch(e){}}
return 1}catch(e){return 0}}
async function boot(){const b=$('#lkb');b.style.display='none';let nl=0;try{nl=localStorage.getItem('pt_nolock')=='1'}catch(e){}if(nl){$('#lk').remove();BOOT=Date.now();R();if(window.navIntro)navIntro();return}if(!(await faceId())){b.style.display='block';return}
hap();$('#lgo').classList.add('v');setTimeout(()=>{$('#lk').remove();BOOT=Date.now();R();if(window.navIntro)navIntro()},1000)}
boot();
