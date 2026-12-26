{
const $=i=>document.getElementById(i),LIME='#c6ff3d',RED='#ff6b6b',P={trend:200,look:10,flush:1,stop:2,trail:6,time:150,fee:.1};
const fmt=(n,d=0)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),pc=(n,d=1)=>(n<0?'−':'+')+fmt(Math.abs(n),d)+'%',esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),price=v=>fmt(v,v<1e3?2:0);
const day=t=>new Date(t*1e3).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const J=f=>fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()});

/* signal */
const SY=['BTC','ETH','SOL','BNB'],ok='<path d="M4 13l5 5L20 7"/>',no='<path d="M6 6l12 12M18 6L6 18"/>';
async function bars(s){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),8e3),r=await fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${s}USDT&interval=4h&limit=1000`,{signal:c.signal});clearTimeout(t);if(!r.ok)throw 0;const k=(await r.json()).filter(x=>x[6]<Date.now()),f=i=>k.map(x=>+x[i]);if(k.length<300)throw 0;return{o:f(1),h:f(2),l:f(3),c:f(4),end:k[k.length-1][6]/1e3,live:true}}catch{const d=await J(`data/${s}.json`),T=Sim.times(d);return{...d,end:T[T.length-1]+d.step,live:false}}}
let left=null;
function clock(){if(!left)return;const m=Math.floor(Date.now()/6e4),n=240-m%240;$('sigt').textContent=`${left} Next bar closes in ${Math.floor(n/60)} h ${n%60} min.`}
async function signal(){const all=await Promise.all(SY.map(bars)),live=all.every(x=>x.live);
 $('sig').innerHTML=all.map((d,j)=>{const k=Sim.prep(d,P),i=d.c.length-1,fall=(d.c[i-P.look]-d.c[i-1])/k.A[i],r=[[d.c[i]>k.M[i],`Above the 200-bar average (${price(k.M[i])})`],[fall>=1,fall>0?`Fell ${fmt(fall,1)} ATR, needs 1.0`:'No fall over the last ten bars'],[d.c[i]>d.h[i-1],`Closed above ${price(d.h[i-1])}, the previous high`]],y=r.every(x=>x[0]);
 return`<div><h2 style="font-size:30px">${SY[j]}</h2><div class="pr">${price(d.c[i])}</div><p style="color:${y?LIME:'#c9d0da'};font-weight:600;margin-top:8px">${y?'All three rules are met':r.filter(x=>x[0]).length+' of 3 rules met'}</p><ul>${r.map(([v,t])=>`<li><svg viewBox="0 0 24 24" fill="none" stroke="${v?LIME:RED}" stroke-width="3.5" stroke-linecap="round" role="img" aria-label="${v?'Met':'Not met'}">${v?ok:no}</svg><span>${t}</span></li>`).join('')}</ul></div>`}).join('');
 const e=Math.min(...all.map(x=>x.end)),t=new Date(e*1e3).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'UTC'})+' UTC';
 if(live){left=`Bar closed ${t}, prices from Binance.`;clock()}else{left=null;$('sigt').textContent=`Live prices are not reachable from here. Showing the last stored bar, ${t}.`}}
signal().catch(()=>$('sigt').textContent='Prices could not be loaded. Reload the page to try again.');setInterval(clock,2e4);
let seenBar=Math.floor(Date.now()/144e5);setInterval(()=>{const b=Math.floor((Date.now()-15e3)/144e5);if(b!==seenBar&&!document.hidden){seenBar=b;signal().catch(()=>{})}},3e4);

/* position size */
const S=['sb','sr','se','ss','sf','sm'];
function size(){const[b,r,e,s,f,m]=S.map(i=>+$(i).value),bad=S.some(i=>$(i).value==='')||!(b>0&&r>0&&e>0&&s>0&&f>=0&&m>0);if(bad||s>=e){$('sq').textContent='';$('sn').textContent=bad?'Fill in every box with a number above zero.':'For a buy, the stop has to sit below the entry price.';return}
 const per=e-s+(e+s)*f/100,want=b*r/100/per,cap=b*m/100/e,q=Math.min(want,cap),v=q*e;$('sq').textContent=fmt(q,q<1?4:q<100?2:0);$('sn').innerHTML=`coins, worth <b>${fmt(v,2)} USDT</b>. If the stop fills at its price, the loss with fees is <b>${fmt(q*per,2)} USDT</b>, or ${fmt(q*per/b*100,2)}% of the account.${want>cap?' The size limit is what holds this back, not the risk.':''} In a fast fall the fill can be worse.`}
S.forEach(i=>$(i).oninput=size);size();

/* fees */
function fees(){const f=+$('ff').value/100,s=+$('fs').value/100,n=+$('fn').value,be=((1+s)*(1+f)/((1-s)*(1-f))-1)*100,y=(1-Math.pow((1-s)*(1-f)/((1+s)*(1+f)),n))*100;$('o-ff').textContent=fmt(f*100,2)+' %';$('o-fs').textContent=fmt(s*100,2)+' %';$('o-fn').textContent=n;$('fb').textContent=pc(be,2);$('fx').textContent=`Price has to rise this much before a trade makes anything. With the whole account in every trade, ${n} ${n===1?'trade':'trades'} a year would cost ${fmt(y,1)}% of it, even if every guess came out flat.`}
['ff','fs','fn'].forEach(i=>$(i).oninput=fees);fees();

/* streaks: exact chance of at least one run of k losses in n trades */
function run(n,k,q){const s=Array(k).fill(0);s[0]=1;let hit=0;for(let i=0;i<n;i++){let win=0;for(const x of s)win+=x*(1-q);hit+=s[k-1]*q;for(let j=k-1;j>0;j--)s[j]=s[j-1]*q;s[0]=win}return hit}
function streak(){const w=+$('kw').value/100,n=+$('kn').value,r=+$('kr').value;$('o-kw').textContent=fmt(w*100)+' %';$('o-kn').textContent=n;$('o-kr').textContent=r+' %';const v=[];for(let k=2;k<=60;k++)v.push(run(n,k,1-w));let a=0;while(a<v.length-1&&v[a+1]>=.5)a++;let e=v.findIndex(x=>x<.02);e=Math.min(v.length,Math.max(9,e<0?v.length:e+1));const from=Math.max(0,e-16),V=v.slice(from,e);
 const c=$('kc'),d=Math.min(devicePixelRatio||1,2),W=c.clientWidth,H=c.clientHeight;c.width=W*d;c.height=H*d;const g=c.getContext('2d');g.scale(d,d);const bw=W/V.length;g.textAlign='center';V.forEach((x,i)=>{const k=i+from+2,h=x*(H-64),y=H-30-h;g.fillStyle=x>=.5?'#0b0d10':'#9aa4b2';g.fillRect(i*bw+3,y,bw-6,Math.max(h,1.5));g.fillStyle='#0b0d10';g.font=`600 ${bw<34?11:14}px "Space Grotesk",sans-serif`;g.fillText(bw<30&&i%2?'':fmt(x*100)+(bw<44?'':'%'),i*bw+bw/2,y-8);g.font='14px "Space Grotesk",sans-serif';g.fillText(bw<24&&i%2?'':k,i*bw+bw/2,H-9)});
 const k=a+2,L=(1-Math.pow(1-r/100,k))*100;$('kt').textContent=v[0]<.5?`Fewer than half of such runs see even two losses in a row. Bars show the chance in percent for each streak length.`:`More likely than not, you will lose ${k}${k===60?' or more':''} times in a row at some point, which takes ${fmt(L,1)}% off the account. Bars show the chance in percent for each streak length.`}
['kw','kn','kr'].forEach(i=>$(i).oninput=streak);new ResizeObserver(streak).observe($('kc'));

/* crash days */
J('data/BTC.json').then(d=>{const T=Sim.times(d),k=Sim.prep(d,P),r=Sim.run(d,T,P,k),D=new Map();for(let i=0;i<T.length;i++){const x=Math.floor(T[i]/86400);D.has(x)?D.get(x)[1]=i:D.set(x,[i,i])}
 const pos=Array(T.length).fill(0),val=new Float64Array(T.length);let cash=1e5,j=0;for(let i=0;i<T.length;i++){const t=r.trades[j];if(t&&i>=t.i0&&i<t.i1){pos[i]=1;const q=t.pnl/(t.out*(1-P.fee/100)-t.in*(1+P.fee/100));val[i]=cash-q*t.in*(1+P.fee/100)+q*d.c[i]}else{if(t&&i===t.i1){cash+=t.pnl;j++}val[i]=cash;const n=r.trades[j];if(n&&n.i0===i){i--;continue}}}
 const A=[...D].filter(([,[a]])=>a>0).map(([x,[a,b]])=>({x,ch:(d.c[b]/d.c[a-1]-1)*100,ac:(val[b]/val[a-1]-1)*100,was:pos[a-1],end:pos[b]})).sort((a,b)=>a.ch-b.ch).slice(0,10);
 $('cr').innerHTML=A.map(a=>`<tr><td class="nw">${day(a.x*86400)}</td><td style="color:${RED}">${pc(a.ch)}</td><td>${Math.abs(a.ac)<.05?'0.0%':pc(a.ac)}</td><td>${a.was?(a.end?'Held through':'Stopped out'):a.end?'Bought that day':'Out of the market'}</td></tr>`).join('');const n=A.filter(a=>!a.was&&!a.end).length;$('crn').textContent=`On ${n} of these 10 days the rules held nothing. Numbers come from the browser copy of the strategy, which follows the engine to within about 3 points of total return.`});

/* strategy map */
const KIND={data:'#7cc4ff',ind:'#c9d0da',level:'#c9d0da',cond:'#ffd166',act:LIME,risk:RED};
function map(j){if(!j||!Array.isArray(j.nodes)||!Array.isArray(j.edges)||!j.nodes.length||j.nodes.length>400)throw 0;const N=new Map(j.nodes.map(n=>[String(n.id),{n,d:0}])),E=j.edges.map(e=>[String(e.from).split(':'),String(e.to).split(':')]).filter(([a,b])=>N.has(a[0])&&N.has(b[0]));for(let i=0,ch=1;ch&&i<N.size;i++){ch=0;for(const[a,b]of E){const x=N.get(a[0]).d+1,q=N.get(b[0]);if(x>q.d&&x<N.size){q.d=x;ch=1}}}
 const pv=new Map((j.parameters||[]).map(p=>[p.name,p.value])),val=v=>v&&typeof v==='object'?('$param'in v?pv.get(v.$param)??v.$param:null):v,C=[];for(const x of N.values())(C[x.d]=C[x.d]||[]).push(x);const cols=C.filter(Boolean),bw=176,bh=64,gx=64,gy=22,H=Math.max(...cols.map(c=>c.length))*(bh+gy)+40,Wd=cols.length*(bw+gx)-gx+48;
 cols.forEach((c,i)=>{if(i)c.sort((a,b)=>avg(a)-avg(b));const o=(H-c.length*(bh+gy)+gy)/2;c.forEach((x,k)=>{x.x=24+i*(bw+gx);x.y=o+k*(bh+gy)})});function avg(q){const y=E.filter(([,b])=>N.get(b[0])===q).map(([a])=>N.get(a[0]).y||0);return y.length?y.reduce((a,b)=>a+b)/y.length:0}
 let o=E.map(([a,b])=>{const p=N.get(a[0]),q=N.get(b[0]),x=p.x+bw,y=p.y+bh/2,z=q.x,w=q.y+bh/2;return`<path d="M${x} ${y}C${x+34} ${y} ${z-34} ${w} ${z} ${w}" fill="none" stroke="#4a5566" stroke-width="1.8"/>`}).join('');
 for(const{n,x,y}of N.values()){const k=KIND[String(n.type).split('.')[0]]||'#c9d0da',t=Object.entries(n.params||{}).map(([a,b])=>[a,val(b)]).filter(([,b])=>b!=null&&typeof b!=='object').map(([a,b])=>`${a} ${b}`).join(', '),cutx=(s,l)=>s.length>l?s.slice(0,l-1)+'…':s;o+=`<g><title>${esc(n.type+(t?': '+t:''))}</title><rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="12" fill="#161b22" stroke="${k}" stroke-width="1.8"/><text x="${x+14}" y="${y+27}" fill="${k}" font-size="16" font-weight="600">${esc(cutx(String(n.id),17))}</text><text x="${x+14}" y="${y+47}" fill="#aab4c2" font-size="13">${esc(cutx(t||String(n.type),23))}</text></g>`}
 $('gv').innerHTML=`<svg style="width:100%;min-width:${Math.round(Wd*.72)}px;max-width:${Wd}px;height:auto" viewBox="0 0 ${Wd} ${H}" font-family="Space Grotesk,sans-serif" role="img" aria-label="Strategy map">${o}</svg>`;$('gn').textContent=`${j.name||j.id||'Strategy'}: ${N.size} blocks, ${E.length} links. Data flows left to right.`}
J('data/strategy.json').then(map);$('gp').onclick=()=>$('gf').click();$('gf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)try{map(JSON.parse(await f.text()))}catch{$('gn').textContent='That file has no nodes and edges, so it is not a Bytex strategy document.'}};

/* compare */
const F=[null,null];let slot=1;
function row(j){const c=(j.currencies||[]).filter(c=>c.startingBalance>0).sort((a,b)=>Math.abs(b.totalPnl||0)-Math.abs(a.totalPnl||0))[0];if(!c||!j.trades)throw 0;const t=j.trades,y=(j.backtestEnd-j.backtestStart)/864e11/365.25;return[(c.totalPnl||0)/c.startingBalance*100,c.maxDrawdownPercent||0,t.closedPositions||0,(t.winRate||0)*100,t.averageLoser?Math.abs(t.averageWinner/t.averageLoser):null,(c.totalCommissions||0)/c.startingBalance*100,y]}
const L=[['Return after fees',v=>pc(v),1],['Worst drop',v=>'−'+fmt(v,1)+'%',-1],['Closed trades',v=>fmt(v)],['Winning trades',v=>fmt(v)+'%'],['Average win against average loss',v=>fmt(v,2)+'×',1],['Fees, share of starting balance',v=>fmt(v,1)+'%',-1],['Length',v=>fmt(v,1)+' years']];
function comp(){const[a,b]=F;$('cb').innerHTML=L.map(([n,f,s],i)=>{const c=(x,o)=>x&&x[i]!=null?`<td class="${s&&o&&o[i]!=null&&(x[i]-o[i])*s>0?'win':''}">${f(x[i])}</td>`:'<td>–</td>';return`<tr><td>${n}</td>${c(a,b)}${c(b,a)}</tr>`}).join('');$('cm').textContent=a&&b&&Math.abs(a[6]-b[6])>.1?'The two runs cover different lengths of time, so the returns are not directly comparable.':a&&b?'Green marks the better number.':''}
J('data/btc-result.json').then(j=>{F[0]=F[0]||row(j);comp()});document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{slot=+b.dataset.f;$('cf').click()});$('cf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)try{F[slot]=row(JSON.parse(await f.text()));$(slot?'nb':'na').textContent=f.name;comp()}catch{$('cm').textContent='That is not a Bytex result.json. Try the file in reports/<run-id>/.'}};
}
