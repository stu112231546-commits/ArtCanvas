function render(){const r=document.body.dataset.page;$('#app').innerHTML=(V[r]||V.home)();$('#cb').textContent=Object.values(DB.cart).reduce((a,b)=>a+b,0)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&act[t.dataset.a])act[t.dataset.a](t.dataset.i,t)});
