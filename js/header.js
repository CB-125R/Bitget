(function(){let q=0;function u(){q=0;const h=document.querySelector('.hfix'),a=document.getElementById('app');if(!h||!a)return;h.classList.toggle('hst',h.getBoundingClientRect().top<=a.getBoundingClientRect().top+1&&a.scrollTop>0)}
document.addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(u)},true);setInterval(u,250)})()
