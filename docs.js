// Fills the results table from the engine's own numbers, so the page and the data cannot drift apart.
{
const f=(n,d=1)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),pc=n=>(n<0?'−':'+')+f(Math.abs(n))+'%';
fetch('data/engine.json').then(r=>r.json()).then(E=>['btcusdt','ethusdt','solusdt','bnbusdt','portfolio'].forEach((k,i)=>{const e=E[k],c=document.querySelector('#results tbody').rows[i].cells;[pc(e.ret),pc(e.design),pc(e.hold),'−'+f(e.dd)+'%',f(e.pf,2),String(e.pos)].forEach((v,j)=>c[j+1].textContent=v)})).catch(()=>{});
if(matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelectorAll('svg').forEach(s=>s.pauseAnimations&&(s.setCurrentTime(0),s.pauseAnimations()));
}
