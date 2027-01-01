// Every sound is made in the browser from five short recordings, stretched, struck and scattered anew for each dream.
window.dreamSound=async(urls,D)=>{
const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,ctx=new OC(1,1,32000),SR=32000;
const read=async u=>{const b=await(await fetch(u)).arrayBuffer();return(await new Promise((ok,no)=>{const p=ctx.decodeAudioData(b,ok,no);p&&p.catch&&p.catch(no)})).getChannelData(0)};
const[one,two,crowd,horns,sky]=await Promise.all(['blade','morning','crowd','horns','fireworks'].map(k=>read(urls[k]))),V=D.snd,N=Math.floor(SR*(D.end+14));
const nap=()=>new Promise(r=>setTimeout(r)),lerp=(p,t)=>{if(t<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(t<p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];return x+(y-x)*(t-a)/(b-a)}return p[p.length-1][1]};
const pit=(x,r)=>{const y=new Float32Array(Math.floor((x.length-1)/r));for(let i=0;i<y.length;i++){const p=i*r,j=p|0;y[i]=x[j]+(x[j+1]-x[j])*(p-j)}return y};
const nm=x=>{let m=1e-9;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<x.length;i++)x[i]/=m;return x};
const lp=(x,fc)=>{const k=1-Math.exp(-2*Math.PI*fc/SR);let a=0,b=0;for(let i=0;i<x.length;i++){a+=k*(x[i]-a);b+=k*(a-b);x[i]=b}return x};
const W=32768,hop=W/2,co=new Float32Array(W/2),si=new Float32Array(W/2),win=new Float32Array(W),rev=new Uint32Array(W);
for(let i=0;i<W/2;i++){co[i]=Math.cos(2*Math.PI*i/W);si[i]=Math.sin(2*Math.PI*i/W)}
for(let i=0;i<W;i++){win[i]=(1-(2*i/(W-1)-1)**2)**1.25;rev[i]=(rev[i>>1]>>1)|(i&1?W/2:0)}
const fft=(re,im)=>{for(let i=0;i<W;i++){const j=rev[i];if(j>i){let q=re[i];re[i]=re[j];re[j]=q;q=im[i];im[i]=im[j];im[j]=q}}
 for(let s=2;s<=W;s*=2){const h=s/2,st=W/s;for(let i=0;i<W;i+=s)for(let j=0,k=0;j<h;j++,k+=st){const a=i+j,b=a+h,x=re[b]*co[k]+im[b]*si[k],y=im[b]*co[k]-re[b]*si[k];re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}};
const mix=[new Float32Array(N),new Float32Array(N)];
// One stretched layer: each slice keeps its colour and loses its order. Real and imaginary parts serve as two unrelated ears.
const layer=async(x,fc,gain,walk,start,dead)=>{const p=new Float32Array(x.length+W*1.5);p.set(x,hop);const re=new Float32Array(W),im=new Float32Array(W),n=Math.ceil(Math.min(N,dead*SR)/hop)+1,mute=i=>[-1,-.5,0,.5,1].every(q=>gain((i+q)*hop/SR)<1e-4);let clock=performance.now(),ref=0;const kept={};for(const v of x)ref+=v*v;ref=Math.sqrt(ref/x.length);
 for(let i=0;i<n;i++){if(mute(i))continue;const at=Math.floor(Math.max(1,x.length*.45)*Math.round(40*(.5-.5*Math.cos((i/n*walk+start)*2*Math.PI)))/40);
  if(!kept[at]){let own=0;for(let j=0;j<W;j++){re[j]=p[at+j]*win[j];im[j]=0;own+=re[j]*re[j]}fft(re,im);let e=0;const mag=new Float32Array(W/2);
   for(let j=1;j<W/2;j++){const f=j*SR/W,m=Math.sqrt(re[j]*re[j]+im[j]*im[j]);e+=m*m;mag[j]=m/(1+(f/fc)**4)}
   e=Math.sqrt(e/(W/2))+1e-6;for(let j=1;j<W/2;j++)mag[j]=mag[j]/e<1e-4?0:mag[j]/e;kept[at]={mag,own:Math.min(1,Math.sqrt(own/W)/(ref*.4))}} // near-silence stays quiet
  const{mag,own}=kept[at];re.fill(0);im.fill(0);
  for(let j=1;j<W/2;j++){const m=mag[j];if(!m)continue;const a=Math.random()*6.2831853,b=Math.random()*6.2831853,ca=m*Math.cos(a),sa=m*Math.sin(a),cb=m*Math.cos(b),sb=m*Math.sin(b);re[j]=ca-sb;im[j]=sa+cb;re[W-j]=ca+sb;im[W-j]=cb-sa}
  fft(re,im);let q=0;for(let j=0;j<W;j+=16)q+=re[j]*re[j]+im[j]*im[j];q=.16/(Math.sqrt(q/(W/8))+1e-6);
  const z=(i-1)*hop;let vol=0,side=1;for(let j=0;j<W;j++){const k=z+j;if(k<0||k>=N)continue;if(!(j&255)){vol=gain(k/SR);side=gain.l?gain.l(k/SR):1}const g=win[j]*q*own*vol;mix[0][k]+=re[j]*g*side;mix[1][k]+=im[j]*g*(2-side)}
  if(performance.now()-clock>14){await nap();clock=performance.now()}}};
const put=(x,at,g,pan=.5)=>{const s=Math.floor(at*SR);for(let i=Math.max(0,-s);i<x.length&&s+i<N;i++){mix[0][s+i]+=x[i]*g*(1-pan)*1.4;mix[1][s+i]+=x[i]*g*pan*1.4}};
const far=(x,fc,n,dt)=>{const d=Math.floor(dt*SR),y=new Float32Array(x.length+n*d);for(let i=0;i<n;i++){const g=.62**i;for(let j=0;j<x.length;j++)y[i*d+j]+=x[j]*g}return nm(lp(y,fc))};
const k=nm(one),dawn=nm(two);nm(crowd);nm(horns);nm(sky);const open=D.open,w=D.wake,T=D.T,root=V.root;
// Find what the scrape is made of, at one moment of it, and let those tones ring like a bell.
const bell=(from,secs,many)=>{const re=new Float32Array(W),im=new Float32Array(W),at=Math.floor(from*(k.length-W));for(let j=0;j<W;j++)re[j]=k[at+j]*win[j];fft(re,im);
 const m=new Float32Array(W/2);for(let j=1;j<W/2;j++)m[j]=Math.hypot(re[j],im[j]);const tones=[];
 for(let q=0;q<many;q++){let b=0,g=0;for(let j=Math.floor(500*W/SR);j<7000*W/SR;j++)if(m[j]>g){g=m[j];b=j}if(!g)break;tones.push([b*SR/W,g]);const r=Math.floor(b*.045)+3;for(let j=Math.max(0,b-r);j<b+r;j++)m[j]=0}
 const tune=1014/tones[0][0];for(const t of tones)t[0]*=tune; // in the key of the ships' horns
 const y=new Float32Array(Math.floor(SR*secs)),top=tones[0][1],low=Math.min(...tones.map(t=>t[0]));
 for(const[f,g]of tones){const a=Math.pow(g/top,.7),d=secs/5.2*Math.pow(low/f,.55),h=2*Math.PI*f/SR,c=Math.random()*6.28,c2=h*(1+.0009*(Math.random()-.5));for(let i=0;i<y.length;i++){const t=i/SR;y[i]+=a*Math.exp(-t/d)*(Math.sin(h*i+c)+.5*Math.sin(c2*i))}}
 for(let i=0;i<200;i++)y[i]*=i/200;for(let i=0;i<4000;i++)y[y.length-1-i]*=i/4000;return nm(y)};
const CHEER=10.8,calls=[bell(V.start[0],1.7,16),bell(V.start[1],1.7,16),bell(V.bed,1.7,12)];await nap();
// The beds: low, middle, high. They thicken with the strokes, stop for a breath, then open. The horns, stretched, hold up everything after midnight.
const S0=D.settle,thick=(a,top,tail)=>{const p=[[0,0],[4,a*.42],[T[0],a*.4],[T[4],a*.62],[T[7],a*.85],[T[10],a*1.15],[T[10]+1.5,a*1.1],[open-.35,.015],[open+.05,.02],[open+.5,top],[open+5,top*.85],[open+13,top*.35],[D.A[0]+8,top*.16],[S0,top*.2],[w-3,tail*1.6],[w+2,tail],[w+9,tail*.4],[D.end+13,0]];return t=>lerp(p,t)};
const g1=thick(.5,.9,.07),g2=thick(.42,.7,.05),g3=thick(.17,.45,.05);g3.l=t=>1+Math.sin(2*Math.PI*t/V.sway)*.8;g2.l=t=>1+Math.sin(2*Math.PI*t/V.sway*.7+2)*.4;
const g4=t=>lerp([[T0[1]-1,0],[T0[2],.1],[T[0],0],[T[6],0],[T[9],.16],[open-.4,.02],[open+.6,.55],[open+9,.5],[D.A[0]+3,.34],[S0,.42],[w-6,.3],[w+1,.06],[w+8,0]],t),T0=D.T0;g4.l=t=>1+Math.sin(2*Math.PI*t/V.sway*.6+1)*.5;
const g5=t=>lerp([[D.A[0]-4,0],[D.A[0]+4,.15],[S0,.2],[w-5,.1],[w,0]],t);g5.l=t=>1-Math.sin(2*Math.PI*t/V.sway*.8)*.7;
await layer(pit(k,root*.5),420,g1,V.walk[0],V.start[0],D.end+13);await layer(pit(k,root*V.fifth*1.5),1300,g2,V.walk[1],V.start[1],D.end+13);await layer(pit(k,root*5.5),3800,g3,V.walk[2],V.start[2],D.end+13);
await layer(horns,900,g4,V.walk[1]*.7,V.start[2],D.end+13);await layer(pit(horns,2),2600,g5,V.walk[0]*.7,V.start[1],D.end+13);
// Eleven strokes, each with a darker one under it.
for(let i=0;i<11;i++){const s=V.strokes[i],y=pit(calls[i%3],s.p),g=.3+.035*i;put(y,s.t,g,s.pan);put(lp(pit(calls[2],root*.5),500),s.t,g*.7);put(y,s.t+.37,g*.28,1-s.pan);put(y,s.t+.74,g*.14,s.pan);await nap()}
// As they gather, a pulse comes in between them.
for(let i=6;i<11;i++){const a=T[i],b=T[i+1],n=i<8?2:4,stop=i===10?2.2:9;for(let j=1;j<n;j++){const t=a+(b-a)*j/n;if(t-a<stop)put(lp(pit(calls[2],root),700).slice(0,SR*2),t,.1+.03*(i-6))}}
// The breath in, and the twelfth.
{const n=Math.floor(SR*2.6),y=pit(k,root*3).slice(0,n),z=pit(calls[0],root*2).slice(0,n).reverse();for(let i=0;i<n;i++)y[i]=((y[i]||0)*.35+(z[i]||0))*Math.pow(i/n,2.2);put(nm(y),open-n/SR,.55)}
for(const[r,g,p]of[[.25,.95,.5],[.5,.8,.4],[1,.75,.6],[V.fifth,.5,.25],[2,.42,.75],[2*V.fifth,.25,.3],[4,.16,.6]]){const y=pit(calls[Math.floor(Math.random()*3)],root*r);put(y,open,g,p);put(y,open+.43,g*.3,1-p);put(y,open+.86,g*.15,p);await nap()}
{const n=calls.length;for(let i=0;i<9;i++)put(pit(calls[i%n],root*[2,3,4,5,6][Math.floor(Math.random()*5)]),open+1.5+i*1.25+Math.random(),.13*(1-i/14),.1+.8*Math.random())}
// The countdown: heard first as a murmur, backwards and slow, then as itself. Then the shouting, the horns and the sky.
const fade=(x,i,o)=>{const y=x.slice(),a=Math.floor(i*SR),b=Math.floor(o*SR);for(let j=0;j<a&&j<y.length;j++)y[j]*=(j/a)**1.5;for(let j=0;j<b&&j<y.length;j++)y[y.length-1-j]*=j/b;return y},cut=(x,a,b)=>x.slice(Math.floor(a*SR),Math.floor(b*SR)),q=V.r;
{const tell=cut(crowd,1,10);for(let i=0;i<4;i++){const c=cut(tell,q[i]*4,q[i]*4+4.5),y=far(fade(pit(i%2?c:c.reverse(),[.42,.5,.56,.63][Math.floor(q[i+4]*4)]),1.5,2),900,4,.41);put(y,T[1+i*2]+q[i+8]*2.5,.1+.02*i,.2+.6*q[i+12]);await nap()}}
{const c=fade(cut(crowd,.3,crowd.length/SR),3.5,6),at=open-CHEER+.3;put(lp(c.slice(),1700),at,.2,.42);put(far(cut(c,0,CHEER-.4),1000,5,.29),at+.12,.15,.64);await nap();put(far(fade(pit(cut(crowd,CHEER,CHEER+7),.5),1,5),1500,3,.5),open+6,.16,.35)}
{const c=fade(horns,1.2,3);put(c,open+1.2,.34,.34);put(fade(pit(horns,.75),2,4),open+8+q[20]*2,.2,.7);put(lp(fade(pit(horns,.5),4,6),500),D.A[0]+1,.2,.45);await nap()}
{const c=fade(sky,.05,9);put(lp(c.slice(),2400),open,.27,.4);put(lp(fade(sky,5,10),900),open+9,.2,.68);put(lp(fade(sky,5,8),420),T0[0]+3+q[21]*6,.13,.3);await nap()}
// The year ahead: small bells, far apart, one for each month.
{let t=D.A[0]+3+q[22]*2;const to=w-7,step=(to-t)/12;for(let i=0;i<12;i++){const y=pit(calls[i%3],root*[4,4.5,5,6,6.75,8][Math.floor(q[24+i]*6)]),g=.13+.09*q[(i*7+3)%40];put(y,t,g,.15+.7*q[(i*5+1)%40]);put(y,t+.61,g*.35,.85-.7*q[(i*5+1)%40]);put(lp(y.slice(),900),t+1.22,g*.3,.5);t+=step*(.7+.6*q[(i*3+11)%40])}await nap()}
// Morning, as it was recorded.
{const L=dawn.length,y=new Float32Array(L);for(let i=0;i<L;i++)y[i]=dawn[i]*Math.min(1,i/(SR*4))*Math.min(1,(L-i)/(SR*3.5));put(y,w-6,.5)}
await nap();let m=0;for(const ch of mix)for(let i=0;i<N;i++){ch[i]=Math.tanh(ch[i]*.8);m=Math.max(m,Math.abs(ch[i]))}
const out=new DataView(new ArrayBuffer(44+N*4)),s=(p,q)=>[...q].forEach((x,i)=>out.setUint8(p+i,x.charCodeAt(0)));
s(0,'RIFF');out.setUint32(4,36+N*4,true);s(8,'WAVEfmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,2,true);out.setUint32(24,SR,true);out.setUint32(28,SR*4,true);out.setUint16(32,4,true);out.setUint16(34,16,true);s(36,'data');out.setUint32(40,N*4,true);
const a=new Int16Array(out.buffer,44);for(let i=0;i<N;i++){a[i*2]=mix[0][i]/m*27800;a[i*2+1]=mix[1][i]/m*27800}
return new Blob([out],{type:'audio/wav'})};
