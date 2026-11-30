(function(){let ly=0,lx=0;
document.addEventListener('touchstart',e=>{ly=e.touches[0].clientY;lx=e.touches[0].clientX},{passive:true,capture:true});
document.addEventListener('touchmove',e=>{if(e.touches.length>1){ly=e.touches[0].clientY;return}const t=e.touches[0],dy=t.clientY-ly,dx=t.clientX-lx;ly=t.clientY;lx=t.clientX;if(Math.abs(dx)>Math.abs(dy)||dy==0)return;
let el=e.target;while(el&&el.nodeType==1&&el!==document.body&&el!==document.documentElement){const oy=getComputedStyle(el).overflowY;if((oy=='auto'||oy=='scroll')&&el.scrollHeight>el.clientHeight+1){if((dy>0&&el.scrollTop<=0)||(dy<0&&el.scrollTop+el.clientHeight>=el.scrollHeight-1)){if(e.cancelable)e.preventDefault()}return}el=el.parentElement}
if(e.cancelable)e.preventDefault()},{passive:false})})()
