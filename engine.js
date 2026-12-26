// Small in-browser copy of the strategy rules. It follows the Bytex engine closely
// (same trades on BTC), but the engine's own result.json is the reference.
const Sim = {
  times(d){const t=new Float64Array(d.c.length);t[0]=d.t0;const g=new Map(d.gap);for(let i=1;i<t.length;i++)t[i]=t[i-1]+(g.get(i)||d.step);return t},
  sma(x,n){const o=new Float64Array(x.length).fill(Infinity);let s=0;for(let i=0;i<x.length;i++){s+=x[i];if(i>=n)s-=x[i-n];if(i>=n-1)o[i]=s/n}return o},
  atr(d,n){const {h,l,c}=d,o=new Float64Array(c.length);o[0]=h[0]-l[0];for(let i=1;i<c.length;i++){const t=Math.max(h[i]-l[i],Math.abs(h[i]-c[i-1]),Math.abs(l[i]-c[i-1]));o[i]=o[i-1]+(t-o[i-1])/Math.min(n,i+1)}return o},
  prep(d,p){return{A:this.atr(d,14),M:p.trend?this.sma(d.c,p.trend):new Float64Array(d.c.length)}},
  run(d,T,p,k,from=0,to=Infinity){
    const {o,h,l,c}=d,{A,M}=k,f=p.fee/100,sl=(p.slip||0)/100,rk=(p.risk||1)/100;let cash=1e5,q=0,st=0,ent=0,bi=0,pk=1e5,dd=0,gp=0,gl=0,w=0,eb=1e5;const trades=[],eq=[];
    for(let i=Math.max(p.look+2,p.trend+1,20);i<c.length;i++){
      if(T[i]<from||T[i]>=to)continue;
      if(q>0){let x=0,why='';if(l[i]<=st){x=Math.min(st,o[i]);why='stop'}else if(i-bi>=p.time-1){x=(c[i]+l[i])/2;why='time'}
        if(x){x*=1-sl;const b=q*x*(1-f),g=b-ent;cash+=b;trades.push({i0:bi,i1:i,in:ent/q/(1+f),out:x,pnl:g,why});g>0?(gp+=g,w++):gl-=g;trades[trades.length-1].r=g/eb;q=0}
        else st=Math.max(st,c[i]-p.trail*A[i])}
      if(q===0&&c[i]>M[i]&&c[i-p.look]-c[i-1]>=p.flush*A[i]&&c[i]>h[i-1]&&i<c.length-1){
        const s=l[i]-p.stop*A[i],px=(c[i]+h[i])/2*(1+sl);if(c[i]>s){eb=cash;q=Math.min(cash*rk/(c[i]-s),cash*.5/c[i]);ent=q*px*(1+f);cash-=ent;st=s;bi=i}}
      const e=cash+q*c[i];pk=Math.max(pk,e);dd=Math.max(dd,1-e/pk);if(i%12===0||i===c.length-1)eq.push([T[i],e])}
    const e=eq.length?eq[eq.length-1][1]:1e5;
    let hw=0,b0=0;for(let i=0;i<c.length;i++)if(T[i]>=from&&T[i]<to&&i>=Math.max(p.look+2,p.trend+1,20)){b0=c[i];break}for(const q of eq)q.push(0);for(let i=0,j=0;j<eq.length&&i<c.length;i++)if(T[i]===eq[j][0]){eq[j][2]=1e5*c[i]/b0;j++}for(const q of eq){hw=Math.max(hw,q[1]);q.push(1-q[1]/hw)}
    return{ret:e/1e3-100,dd:dd*100,n:trades.length,wr:trades.length?w/trades.length*100:0,pf:gl?gp/gl:0,trades,eq}}
};
if(typeof module!=='undefined')module.exports=Sim;
