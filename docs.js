// Docs page: chapter candles, contents, and the pictures on the right half.
{
const $=i=>document.getElementById(i),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,LIME='#c6ff3d',RED='#ff6b6b',P0={trend:200,look:10,flush:1,stop:2,trail:6,time:150,fee:.1,slip:0,risk:1};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=s=>fetch('data/'+s+'.json').then(r=>r.json()).then(d=>({d,T:Sim.times(d)}));
function fit(c){const r=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);return[g,w,h]}
const seen=(el,f)=>new IntersectionObserver(e=>f(e[e.length-1].isIntersecting),{threshold:.05}).observe(el);
const N=(n,d=1)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),sg=n=>(n<0?'−':'+')+N(Math.abs(n))+'%',phone=()=>innerWidth<=900;
const secs=[...document.querySelectorAll('section.ch')],cs=[...document.querySelectorAll('#candles a')],where=$('where'),toc=$('toc'),tb=$('tocb');
// One candle per chapter. The body is as tall as the chapter is long.
{const len=cs.map(a=>+a.dataset.n),mx=Math.max(...len),up=[1,-1,1,1,-1,1,1,-1,1,1,-1,1,-1,1,1,-1,1];let y=58;cs.forEach((a,i)=>{const h=16+44*len[i]/mx;y=Math.min(88-h,Math.max(12,up[i]>0?y-h*.45:y+h*.3));const w=document.createElement('i'),b=document.createElement('i');w.style.cssText=`top:${y-11}%;height:${h+22}%`;b.style.cssText=`top:${y}%;height:${h}%`;a.append(w,b)})}
const open=v=>{toc.hidden=!v;tb.setAttribute('aria-expanded',v);if(v&&!phone())$('find').focus()};
tb.onclick=()=>open(toc.hidden);toc.addEventListener('click',e=>{if(e.target.closest('a'))setTimeout(()=>open(false))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!toc.hidden){open(false);tb.focus()}else if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();open(true);$('find').focus()}});
document.addEventListener('click',e=>{if(!toc.hidden&&!e.target.closest('.strip'))open(false)});
let tick=0;const onScroll=()=>{tick=0;const line=innerHeight*.4;let now=0;const R=secs.map(s=>s.getBoundingClientRect());R.forEach((r,i)=>{if(r.top<=line)now=i;secs[i].style.setProperty('--p',Math.min(1,Math.max(0,(line-r.top-96)/Math.max(1,r.height-192))).toFixed(3))});cs.forEach((a,i)=>{a.className=i<now?'done':i===now?'now':'';i===now?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});where.textContent=cs[now].title};
addEventListener('scroll',()=>tick||(tick=requestAnimationFrame(onScroll)),{passive:true});addEventListener('resize',onScroll);onScroll();
document.querySelectorAll('.tabs a')[4].setAttribute('aria-current',true);
const pick=(id,f)=>{const B=[...$(id).querySelectorAll('button')],go=v=>{B.forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));f(v)};B.forEach(b=>b.onclick=()=>{go(b.dataset.v);if(id==='bSet'&&phone())$('cSet').scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})});return go};

// Results, from the engine's own numbers, so the page and the data cannot drift apart.
fetch('data/engine.json').then(r=>r.json()).then(E=>{const K=['btcusdt','ethusdt','solusdt','bnbusdt','portfolio'];
  K.forEach((k,i)=>{const e=E[k],c=document.querySelector('#results tbody').rows[i].cells;[sg(e.ret),sg(e.hold),'−'+N(e.dd)+'%',String(e.pos)].forEach((v,j)=>c[j+1].textContent=v)});
  pick('bYr',k=>{const Y=E[k].years,V=Object.values(Y),hi=Math.max(...V),lo=Math.min(0,...V),z=-lo/(hi-lo)*100;let h='';for(const y in Y){if(y==='2024')h+='<div class="cut">Below this line the settings were already frozen</div>';const v=Y[y],w=Math.abs(v)/(hi-lo)*100;h+=`<div><span>${y}</span><span class="t"><i class="${v<0?'n':''}" style="left:${v<0?z-w:z}%;width:${Math.max(w,.6)}%"></i></span><em>${sg(v)}</em></div>`}$('yrs').innerHTML=h;$('yrsc').textContent=`2020 to 2023 ${sg(E[k].design)}, 2024 on ${sg(E[k].hold)}. Profit factor ${N(E[k].pf,2)}.`})('btcusdt')}).catch(()=>{$('yrsc').textContent='The result file did not load. Reload the page to try again.'});
pick('bNode',v=>document.querySelectorAll('[data-node]').forEach(d=>d.hidden=d.dataset.node!==v));

// A canvas that redraws on resize and animates only while it is on screen.
function stage(id,draw,secsLong){const c=$(id);let t0=0,on=false,vis=false;const paint=q=>{const[g,w,h]=fit(c);if(w)draw(g,w,h,q)};
  const loop=t=>{if(!vis){on=false;return}t0=t0||t;const q=Math.min(1,(t-t0)/secsLong/1e3);paint(q);if(q<1)requestAnimationFrame(loop);else on=false};
  const play=()=>{t0=0;if(RM){paint(1);return}if(!on&&vis){on=true;requestAnimationFrame(loop)}};let done=0;
  new ResizeObserver(()=>paint(RM||done?1:0)).observe(c);seen(c,v=>{vis=v;if(v&&!done){done=1;play()}else if(v)paint(1)});return play}
const F=(g,s,w=500)=>g.font=`${w} ${s}px "Space Grotesk",sans-serif`,PALE='#c9d0da',DIM='#566070';
const label=(g,t,x,y,col,W,al='left')=>{F(g,W<480?14:16,600);const w=g.measureText(t).width;x=al==='center'?x-w/2:al==='right'?x-w:x;x=Math.max(4,Math.min(W-w-4,x));g.fillStyle='rgba(11,13,16,.88)';g.fillRect(x-5,y-16,w+10,22);g.fillStyle=col;g.textAlign='left';g.fillText(t,x,y)};

get('BTC').then(({d,T})=>{
 // The same real trade is used in every picture: bought 19 March 2024, in the unseen years.
 const k=Sim.prep(d,P0),r=Sim.run(d,T,P0,k),t=r.trades.find(t=>T[t.i0]===Date.UTC(2024,2,19,16)/1e3),a=t.i0-34,b=t.i1+5,L=P0.look,st=[];
 {let s=d.l[t.i0]-P0.stop*k.A[t.i0];for(let i=t.i0;i<=t.i1;i++){st.push(s);s=Math.max(s,d.c[i]-P0.trail*k.A[i])}}
 const money=v=>N(v,0),R1=t.in-st[0];
 function base(g,w,h,upto,o={}){const from=o.from??a,to=o.to??b;let lo=1/0,hi=0;for(let i=from;i<=to;i++){lo=Math.min(lo,d.l[i]);hi=Math.max(hi,d.h[i])}lo=Math.min(lo,o.lo??lo);hi=Math.max(hi,o.hi??hi);const p=(hi-lo)*.09;lo-=p;hi+=p;
  const X=i=>10+(i-from+.5)/(to-from+1)*(w-20),Y=v=>12+(hi-v)/(hi-lo)*(h-24),bw=Math.max(2,(w-20)/(to-from+1)*.64);
  g.strokeStyle='#1b2028';g.lineWidth=1;for(let j=0;j<6;j++){const y=12+j*(h-24)/5;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
  for(let i=from;i<=Math.min(to,Math.floor(upto));i++){const up=d.c[i]>=d.o[i],inn=i>=t.i0&&i<=t.i1,fall=i>=t.i0-L&&i<t.i0;g.globalAlpha=o.dim&&!o.dim(i)?.28:1;g.fillStyle=g.strokeStyle=fall&&!up?RED:inn&&up?LIME:up?PALE:DIM;g.lineWidth=1.5;g.beginPath();g.moveTo(X(i),Y(d.h[i]));g.lineTo(X(i),Y(d.l[i]));g.stroke();const y=Y(Math.max(d.o[i],d.c[i]));g.fillRect(X(i)-bw/2,y,bw,Math.max(1.5,Y(Math.min(d.o[i],d.c[i]))-y))}g.globalAlpha=1;return{X,Y,bw}}
 const line=(g,x0,y0,x1,y1,c,dash=[],w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([])};
 const vb=(g,x,y0,y1,c)=>{line(g,x,y0,x,y1,c,[],2.5);line(g,x-6,y0,x+6,y0,c,[],2.5);line(g,x-6,y1,x+6,y1,c,[],2.5)},hb=(g,y,x0,x1,c)=>{line(g,x0,y,x1,y,c,[],2.5);line(g,x0,y-6,x0,y+6,c,[],2.5);line(g,x1,y-6,x1,y+6,c,[],2.5)};
 const dot=(g,x,y,c)=>{g.fillStyle='#0b0d10';g.beginPath();g.arc(x,y,8,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,5.5,0,7);g.fill()};
 const stops=(g,X,Y,upto,c=LIME)=>{g.strokeStyle=c;g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();for(let i=t.i0;i<=Math.min(t.i1,upto);i++){const s=Y(st[i-t.i0]);g.lineTo(X(i-.5),s);g.lineTo(X(i+.5),s)}g.stroke();g.setLineDash([])};
 const avg=(g,X,Y,from,to)=>{g.strokeStyle='#8fd3ff';g.lineWidth=2.5;g.beginPath();for(let i=from;i<=to;i++)g.lineTo(X(i),Y(k.M[i]));g.stroke()};
 const E=t.i0,near={from:E-22,to:E+6};
 stage('cStart',(g,w,h,q)=>{const u=a+(b-a)*q,{X,Y}=base(g,w,h,u);if(u>=E){stops(g,X,Y,u);dot(g,X(E),Y(t.in),LIME);label(g,'Buy '+money(t.in),X(E)+14,Y(t.in)+34,LIME,w)}if(u>=t.i1){dot(g,X(t.i1),Y(t.out),RED);label(g,'Stop hit '+money(t.out),X(t.i1)-12,Y(t.out)+34,PALE,w,'right')}},9);
 // rules
 {let m='trend';const say={trend:`Trend. The close, ${money(d.c[E])}, is above the 200-bar average, ${money(k.M[E])} (blue line).`,fall:`Fall. The close went from ${money(d.c[E-L])} to ${money(d.c[E-1])}. That is ${N((d.c[E-L]-d.c[E-1])/k.A[E])} ATR, and the rule needs 1.`,snap:`Snapback. The bar closed at ${money(d.c[E])}, above the previous high of ${money(d.h[E-1])}.`,buy:`Buy. The order filled at ${money(t.in)} with the stop at ${money(st[0])}, two ATR under the bar's low.`,exit:`Exit. The stop followed price up and was hit at ${money(t.out)}, ${t.i1-E} bars later. After fees the trade made ${N(t.r*100,2)}% of the account.`};
 const play=stage('cRules',(g,w,h,q)=>{const e=m==='exit',o=e?{}:{...near,lo:Math.min(st[0],k.M[E])};const u=e?E+(b-E)*q:E,{X,Y,bw}=base(g,w,h,u,o),f=o.from??a;
  if(m==='trend'){avg(g,X,Y,f,f+Math.round((E-f)*q));label(g,'200-bar average',X(f)+8,Y(k.M[f])-12,'#8fd3ff',w)}
  if(m==='fall'){const y0=Y(d.c[E-L]),y1=y0+(Y(d.c[E-1])-y0)*q,x=X(E-L)-bw-8;line(g,X(E-L),y0,X(E),y0,RED,[4,4]);vb(g,x,y0,y1,RED);label(g,N((d.c[E-L]-d.c[E-1])/k.A[E])+' ATR',x-14,(y0+y1)/2,RED,w,'right')}
  if(m==='snap'){const y=Y(d.h[E-1]);line(g,X(E-1)-20,y,X(E-1)-20+(X(E+5)-X(E-1)+20)*q,y,PALE,[4,4]);g.strokeStyle=LIME;g.lineWidth=2.5;g.strokeRect(X(E)-bw,Y(d.h[E])-6,bw*2,Y(d.l[E])-Y(d.h[E])+12);label(g,'previous high',X(E-1)-26,y+5,PALE,w,'right')}
  if(m==='buy'){dot(g,X(E),Y(t.in),LIME);const y=Y(t.in)+(Y(st[0])-Y(t.in))*q;vb(g,X(E)+bw+14,Y(t.in),y,RED);label(g,'buy '+money(t.in),X(E)-bw-10,Y(t.in)+5,LIME,w,'right');label(g,'stop '+money(st[0]),X(E)-bw-10,Y(st[0])+5,RED,w,'right')}
  if(e){stops(g,X,Y,u);dot(g,X(E),Y(t.in),LIME);if(u>=t.i1){dot(g,X(t.i1),Y(t.out),RED);label(g,'stop '+money(t.out),X(t.i1)-12,Y(t.out)+34,PALE,w,'right')}}},1.1);
 pick('bRules',v=>{m=v;$('cRulesc').textContent=say[v];play()})('trend')}
 // settings
 {let m='atrPeriod';const say={atrPeriod:'ATR is the average height of a bar, gaps included. This one looks at the last 14 bars.',lookback:'The fall is measured from the close ten bars back to the close before the buy.',flushAtr:`The fall must be at least this many ATR. The marker shows 1 ATR, ${money(k.A[E])} USDT at this moment.`,stopAtr:'The first stop sits two ATR under the low of the snapback bar.',timeStopBars:`A trade may last 150 bars, which is 25 days. This one was stopped out after ${t.i1-E}.`,trendPeriod:'The blue line is the average of the last 200 closes. Price has to be above it.',trailAtr:'The stop follows six ATR behind the close, and only ever moves up.',riskPct:'If the first stop is hit, the loss is about 1% of the account. The red area is the distance at risk.',maxPct:'However close the stop is, one position never uses more than half of the account.'};
 let P=null;fetch('data/strategy.json').then(r=>r.json()).then(j=>{P=j.parameters;show()}).catch(()=>{});
 const show=()=>{const p=P&&P.find(p=>p.name===m);if(!p)return;const{label:_,...x}=p;$('setc').innerHTML=esc(JSON.stringify(x,null,2)).replace(/&#34;(.*?)&#34;(:?)/g,(_,s,c)=>c?`<span class="p">"${s}"</span>:`:`<span class="n">"${s}"</span>`)};
 const play=stage('cSet',(g,w,h,q)=>{
  if(m==='maxPct'){const x=w*.16,W=w*.68,y=h*.2,H=h*.6;g.fillStyle='#1d232c';g.fillRect(x,y,W,H);g.fillStyle=LIME;g.fillRect(x,y+H-H*.5*q,W,H*.5*q);F(g,w<480?17:21,600);g.fillStyle=PALE;g.fillText('Kept in cash, always',x+20,y+38);g.fillStyle='#0b0d10';if(q>.6)g.fillText('Largest position, 50%',x+20,y+H*.5+38);return}
  const wide=m==='timeStopBars'||m==='trailAtr'||m==='trendPeriod',o=wide?{to:m==='timeStopBars'?E+152:b,lo:m==='trendPeriod'?k.M[a]:undefined}:{...near,lo:st[0]};if(m==='atrPeriod')o.dim=i=>i>E-14&&i<=E;
  const{X,Y,bw}=base(g,w,h,wide?o.to:E,o);
  if(m==='atrPeriod')hb(g,Y(d.l[E-1])+Math.min(40,h-20-Y(d.l[E-1])),X(E-13),X(E-13)+(X(E)-X(E-13))*q,LIME),label(g,'14 bars',(X(E-13)+X(E))/2,Y(d.l[E-1])+26,LIME,w,'center');
  if(m==='lookback'){const y=Y(d.c[E-L])-34;hb(g,Math.max(24,y),X(E-L),X(E-L)+(X(E)-X(E-L))*q,RED);label(g,'10 bars',(X(E-L)+X(E))/2,Math.max(24,y)-10+30,RED,w,'center')}
  if(m==='flushAtr'){const y=Y(d.c[E-L]);vb(g,X(E-L)-bw-8,y,y+(Y(d.c[E-L]-k.A[E])-y)*q,RED);line(g,X(E-L),y,X(E),y,DIM,[4,4]);label(g,'1 ATR',X(E-L)-bw-20,y+20,RED,w,'right')}
  if(m==='stopAtr'){vb(g,X(E)+bw+10,Y(d.l[E]),Y(d.l[E])+(Y(st[0])-Y(d.l[E]))*q,RED);label(g,'2 ATR',X(E)-14,(Y(d.l[E])+Y(st[0]))/2+5,RED,w,'right')}
  if(m==='timeStopBars'){hb(g,h-34,X(E),X(E)+(X(E+150)-X(E))*q,LIME);label(g,'150 bars',(X(E)+X(E+150))/2,h-46,LIME,w,'center')}
  if(m==='trendPeriod'){avg(g,X,Y,a,a+Math.round((b-a)*q))}
  if(m==='trailAtr'){stops(g,X,Y,E+(t.i1-E)*q);const i=E+48;if(q>.7){vb(g,X(i),Y(d.c[i]),Y(st[i-E]),LIME);label(g,'at most 6 ATR',X(i)+14,(Y(d.c[i])+Y(st[i-E]))/2,LIME,w)}}
  if(m==='riskPct'){g.fillStyle='rgba(255,107,107,.3)';g.fillRect(X(E)-bw/2,Y(t.in),(w-X(E))*q,Y(st[0])-Y(t.in));line(g,X(E)-bw/2,Y(st[0]),w,Y(st[0]),RED);label(g,'1% of the account',X(E)-bw-8,(Y(t.in)+Y(st[0]))/2+5,RED,w,'right')}},.9);
 pick('bSet',v=>{m=v;$('cSetc').textContent=say[v];show();play()})('atrPeriod')}
 // versions
 {let m='v2',tg=t.in+2*R1,hit=-1;for(let i=E+1;i<=t.i1;i++)if(d.h[i]>=tg){hit=i;break}
 const play=stage('cVer',(g,w,h,q)=>{const u=E+(b-E)*q,{X,Y}=base(g,w,h,u,{hi:tg});dot(g,X(E),Y(t.in),LIME);
  if(m==='v2'){stops(g,X,Y,u);if(u>=t.i1)dot(g,X(t.i1),Y(t.out),RED),label(g,'trailing stop '+money(t.out),X(t.i1)-12,Y(t.out)+34,PALE,w,'right')}
  else{line(g,X(E),Y(tg),X(E)+(w-X(E))*Math.min(1,q*2),Y(tg),LIME,[5,4]);line(g,X(E),Y(st[0]),X(E)+(w-X(E))*Math.min(1,q*2),Y(st[0]),RED,[5,4]);label(g,'target, twice the risk',X(E)+10,Y(tg)+24,LIME,w);label(g,'fixed stop',X(E)+10,Y(st[0])-10,RED,w)}},4);
 pick('bVer',v=>{m=v;$('cVerc').textContent=v==='v2'?'Version 2 lets the stop climb behind price, so a long rise is not cut short.':hit<0?`Version 1's rule, drawn on the same trade. Price never reached the target of ${money(tg)}, and the stop would not have moved to protect the gain.`:`Version 1's rule, drawn on the same trade. It would have sold at ${money(tg)} after ${hit-E} bars and kept nothing of any later rise.`;play()})('v2')}
}).catch(()=>document.querySelectorAll('#cStartc,#cRulesc,#cSetc,#cVerc').forEach(e=>e.textContent='The price file did not load. Reload the page to try again.'));

// How the engine walks through one bar
{const O=98,H=110,Lw=96,C=100,W={ohlcPath:[['open',O],['nearer extreme, the low',Lw],['farther extreme, the high',H],['close',C]],highFirst:[['open',O],['high',H],['low',Lw],['close',C]],lowFirst:[['open',O],['low',Lw],['high',H],['close',C]]};let m='ohlcPath';
const play=stage('cWalk',(g,w,h,q)=>{const Y=v=>34+(112-v)/18*(h-60),P=W[m],x=j=>w*.3+j*w*.2,bx=w*.12;g.strokeStyle='#1b2028';g.lineWidth=1;for(const v of[96,98,100,105,110]){g.beginPath();g.moveTo(0,Y(v));g.lineTo(w,Y(v));g.stroke();F(g,14);g.fillStyle='#98a2b0';g.fillText(v,2,Y(v)-5)}
 g.strokeStyle=PALE;g.lineWidth=3;g.beginPath();g.moveTo(bx,Y(H));g.lineTo(bx,Y(Lw));g.stroke();g.fillStyle=LIME;g.fillRect(bx-w*.035,Y(C),w*.07,Y(O)-Y(C));
 const s=Math.min(3,q*3.6),n=Math.floor(s);g.strokeStyle=LIME;g.lineWidth=3;g.beginPath();g.moveTo(x(0),Y(P[0][1]));for(let j=1;j<=n;j++)g.lineTo(x(j),Y(P[j][1]));let cx=x(n),cy=Y(P[n][1]);if(n<3){const f=s-n;cx+=(x(n+1)-cx)*f;cy+=(Y(P[n+1][1])-cy)*f;g.lineTo(cx,cy)}g.stroke();
 for(let j=0;j<=n;j++){const v=P[j][1],y=Y(v)+(v===H?-14:v===C?-16:24);label(g,(j+1)+' '+P[j][0].split(',')[0],x(j),y,PALE,w,'center')}
 g.fillStyle=LIME;g.beginPath();g.arc(cx,cy,8,0,7);g.fill();if(q>.9){g.strokeStyle=LIME;g.setLineDash([4,4]);g.lineWidth=2;g.beginPath();g.moveTo(x(3),Y(C));g.lineTo(x(3),Y(105));g.stroke();g.setLineDash([]);g.beginPath();g.arc(x(3),Y(105),7,0,7);g.fill();label(g,'buy fills at 105',w-6,Y(105)-14,LIME,w,'right')}},4);
pick('bWalk',v=>{m=v;$('cWalkc').textContent=v==='ohlcPath'?'The default. The open at 98 is nearer to the low, so the low comes first.':v==='highFirst'?'Always the high before the low.':'Always the low before the high.';play()})('ohlcPath')}

// Issue 5523: the last minute goes missing
{const M=[[100,103,99,102],[102,104,101,103],[103,105,102,104],null,[104,109,103,108]];
stage('cGap',(g,w,h,q)=>{const Y=v=>40+(110-v)/12*(h*.78-40),bw=w*.075,X=j=>w*.09+j*w*.125;const bar=(x,b,col,a,W=bw)=>{g.globalAlpha=a;g.strokeStyle=g.fillStyle=col;g.lineWidth=2.5;g.beginPath();g.moveTo(x,Y(b[1]));g.lineTo(x,Y(b[2]));g.stroke();g.fillRect(x-W/2,Y(b[3]),W,Y(b[0])-Y(b[3]));g.globalAlpha=1};
 const n=q*6.5;M.forEach((b,j)=>{if(n<j)return;if(b)bar(X(j),b,j===4&&n>5.6?RED:PALE,Math.min(1,n-j));else{g.strokeStyle=DIM;g.setLineDash([4,4]);g.lineWidth=2;g.strokeRect(X(j)-bw/2,Y(105),bw,Y(102)-Y(105));g.setLineDash([])}F(g,w<480?14:16);g.fillStyle='#98a2b0';g.textAlign='center';g.fillText(j+1,X(j),h*.9);g.textAlign='left'});
 F(g,w<480?14:16);g.fillStyle='#98a2b0';g.fillText('minutes',X(0)-bw/2,h*.97);if(n>5){const a=Math.min(1,n-5);bar(w*.84,[100,105,99,104],LIME,a,bw*1.5);g.fillStyle='#98a2b0';g.textAlign='center';g.fillText('5-minute bar',w*.84,h*.9);g.textAlign='left'}
 if(n>5.6){label(g,'lost',X(4),Y(109)-12,RED,w,'center');g.strokeStyle=RED;g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();g.moveTo(X(4)+bw/2+6,Y(108));g.lineTo(w*.97,Y(108));g.stroke();g.setLineDash([]);label(g,'real close',w*.97,Y(108)+22,RED,w,'right')}},5)}

// Recordings play only while they are on screen.
document.querySelectorAll('.see video').forEach(v=>{if(RM){v.controls=true;return}seen(v,x=>x?v.play().catch(()=>v.controls=true):v.pause())});
if(RM)document.querySelectorAll('svg').forEach(s=>s.pauseAnimations&&(s.setCurrentTime(0),s.pauseAnimations()));
}
