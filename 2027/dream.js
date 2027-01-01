{
const $=i=>document.getElementById(i),cv=$('c'),gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const NOISE=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return .5*n(p)+.3*n(p*2.1+7.)+.2*n(p*4.3+3.);}`;
// One scrap, coming out of the dark: bright parts arrive first and leave last.
const LAYER=`precision highp float;varying vec2 v;uniform sampler2D x;uniform vec2 res,isz,c,o;uniform float z,r,a,w,t,m,g;uniform vec3 k;uniform vec3 G;uniform vec2 fr;${NOISE}
vec3 cell(vec2 u,float i){vec2 g=G.xy;u=clamp(u,.004,.996);return texture2D(x,(vec2(mod(i,g.x),floor(i/g.x))+u)/g).rgb;}
void main(){vec2 q=(v-.5)*vec2(res.x/res.y,1.)-o;float d=length(q);
vec2 f=vec2(fb(q*2.2+t*.07),fb(q*2.2+9.-t*.06))-.5;q+=f*w;
float cr=cos(r),sr=sin(r);q=mat2(cr,-sr,sr,cr)*q;
vec2 u=c+vec2(q.x*isz.y/isz.x,-q.y)/z;
vec2 e=smoothstep(vec2(0.),vec2(.06),u)*smoothstep(vec2(0.),vec2(.06),1.-u);
vec3 s=mix(cell(u,fr.x),cell(u,fr.y),G.z);float l=dot(s,vec3(.3,.59,.11));
s=mix(s,vec3(l),g)*k;
float th=1.-a;float b=smoothstep(th*1.25-.25,th*1.25+.05,l*.75+.25*fb(q*3.+t*.03));
float mk=1.-smoothstep(m*.45,m,d+f.x*.25);
gl_FragColor=vec4(s*b*e.x*e.y*mk*min(1.,a*2.),1.);}`;
// Afterimage: each frame keeps some of the one before it.
const KEEP=`precision highp float;varying vec2 v;uniform sampler2D x,y;uniform float t,k,zo,ro;${NOISE}
void main(){vec2 u=v-.5;u*=zo;u=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*u;u+=(vec2(fb(v*3.+t*.05),fb(v*3.+5.-t*.05))-.5)*.0025;
vec3 b=texture2D(y,u+.5).rgb*k,a=texture2D(x,v).rgb;gl_FragColor=vec4(max(a,b-.003),1.);}`;
const SHOW=`precision highp float;varying vec2 v;uniform sampler2D x;uniform float t,fold,pn,lean,ex;uniform sampler2D ym;uniform vec4 Y;uniform vec3 yz;uniform vec2 res;${NOISE}
float num(vec2 q){vec2 u=vec2(q.x,-q.y)/(yz.xy*Y.z)+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;float a=texture2D(ym,vec2(u.x*.5,u.y)).r,b=texture2D(ym,vec2(u.x*.5+.5,u.y)).r;
return mix(a,b,smoothstep(-.12,.12,Y.y*1.4-.2-fb(u*9.)));}
void main(){vec2 as=vec2(res.x/res.y,1.),c=(v-.5)*as;float R=length(c),A=atan(c.y,c.x)-lean,w=3.14159265/pn;A=abs(mod(A+w,2.*w)-w)+lean*.6;
float m=max(as.x,1.)*.5;vec2 k=vec2(cos(A),sin(A))*(m-abs(mod(R,2.*m)-m));vec2 u=mix(v,k/as+.5,fold);
vec3 s=texture2D(x,u).rgb*ex;s=s/(1.+max(vec3(0.),s-.8)*.55);
if(Y.x>.003){vec2 wob=(vec2(fb(v*3.+t*.2),fb(v*3.+9.-t*.2))-.5)*(.012+.05*exp(-abs(Y.y*1.5-.35)*7.)*step(.001,Y.y));float m1=num(c+wob),rays=0.,g1=1.;vec2 e1=c+wob;float j1=h(v*res)*.7;
for(int i=0;i<26;i++){e1=(c+wob)*(1.-(float(i)+j1)*.0215);rays+=num(e1)*g1;g1*=.905;}rays*=.1*Y.w;
vec3 gold=vec3(1.,.8,.5);s*=1.-yz.z*Y.x*(1.-m1*.55);vec3 fire=texture2D(x,mix(v,vec2(.5),.12)).rgb;s+=Y.x*(m1*(gold*(.3+.26*Y.w)+fire*1.15)+rays*gold*.62);s=s/(1.+max(vec3(0.),s-.85)*.5);}
float q=length((v-.5)*vec2(1.,.9));s*=1.-smoothstep(.42,.78,q);
s+=(h(v*res+fract(t)*91.)-.5)*.045*(.25+s);gl_FragColor=vec4(s,1.);}`;
const mk=(f)=>{const P=gl.createProgram();for(const[T,S]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(T);gl.shaderSource(s,S);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(s));gl.attachShader(P,s)}
 gl.bindAttribLocation(P,0,'p');gl.linkProgram(P);const U={};return{P,u:n=>n in U?U[n]:U[n]=gl.getUniformLocation(P,n)}};
const L=mk(LAYER),K=mk(KEEP),S=mk(SHOW);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const tex=()=>{const T=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,T);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return T};
let W=0,H=0,F=[],flip=0;
const size=()=>{const s=Math.min(devicePixelRatio||1,1.5,1700/Math.max(innerWidth,innerHeight)*1);W=Math.round(innerWidth*s);H=Math.round(innerHeight*s);cv.width=W;cv.height=H;
 F.forEach(f=>{gl.deleteTexture(f.T);gl.deleteFramebuffer(f.B)});F=[0,1,2].map(()=>{const T=tex(),B=gl.createFramebuffer();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,B);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return{T,B}})};
const IM={},SC=window.DREAM_DATA,D=composeDream(SC);
const lerp=(a,b,x)=>a+(b-a)*x,cl=x=>Math.max(0,Math.min(1,x)),ss=x=>(x=cl(x))*x*(3-2*x);
const env=(s,t)=>Math.min(ss((t-s.t)/s.i),ss((s.e-t)/s.x));
const bind=(p,n,T,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,T);gl.uniform1i(p.u(n),i)};
const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
function frame(t){
 if(!F.length||!D.shots)return;const wide=W>H;
 gl.bindFramebuffer(gl.FRAMEBUFFER,F[2].B);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);gl.useProgram(L.P);gl.uniform2f(L.u('res'),W,H);gl.uniform1f(L.u('t'),t);
 for(const s of D.shots){if(t<s.t||t>s.e)continue;const I=IM[s.im];if(!I)continue;const A=s.A,B=s.B||A,x=(s.lin?cl:ss)((t-s.t)/(s.e-s.t)),pu=s.pull?ss((t-s.pull[0])/(s.pull[1]-s.pull[0])):0;
  bind(L,'x',I.T,0);const g=I.g,N=g[2];let p=0,f0=0,f1=0;if(s.cellAt){p=s.cellAt(t);f1=1}else if(N>1){const M=2*(N-1);p=(((s.from||0)*M+(calm?0:(s.pace||1)*g[3]*(t-s.t)))%M+M)%M;const at=q=>{q%=M;return q>N-1?M-q:q};f0=at(Math.floor(p));f1=at(Math.floor(p)+1);p-=Math.floor(p)}
  gl.uniform3f(L.u('G'),g[0],g[1],p);gl.uniform2f(L.u('fr'),f0,f1);gl.uniform2f(L.u('isz'),I.w/g[0],I.h/g[1]);
  let cx=lerp(A[0],B[0],x);if(!wide&&s.px)cx=s.px+(cx-s.wx)*.25; // a phone keeps the subject in view
  gl.uniform2f(L.u('c'),cx,lerp(A[1],B[1],x));
  let z=Math.exp(lerp(Math.log(A[2]),Math.log(B[2]),x));
  // a narrow phone screen sees less of a wide picture, so sit further back
  if(!wide&&!s.fit)z*=s.ph||.86;if(pu)z=lerp(z,z*(wide?.62:.42),pu);
  if(s.fit)z*=Math.min(.46,W/H*.74*g[0]*I.h/(I.w*g[1]));
  gl.uniform1f(L.u('z'),z);gl.uniform1f(L.u('r'),calm?0:lerp(s.r?.[0]||0,s.r?.[1]||0,s.lin?cl((t-s.t)/(s.e-s.t)):x)*(1-pu*0));
  const o=s.pull?(wide?[s.side*.42*Math.min(1,W/H/1.5),.06]:[0,s.side*-.235+.03]):[0,0];
  gl.uniform2f(L.u('o'),o[0]*pu,o[1]*pu);
  gl.uniform1f(L.u('m'),s.pull?lerp(1.5,wide?.42:.26,pu):(s.m||1.5));
  gl.uniform1f(L.u('w'),calm?0:(s.w??.12)*(1-pu));gl.uniform1f(L.u('a'),env(s,t)*(s.a||1));gl.uniform1f(L.u('g'),lerp(s.g??.35,0,pu));gl.uniform3fv(L.u('k'),(s.k||[1,1,1]).map(q=>lerp(q,1,pu)));tri();}
 gl.disable(gl.BLEND);
 const a=F[flip],b=F[flip^=1];gl.bindFramebuffer(gl.FRAMEBUFFER,b.B);gl.useProgram(K.P);bind(K,'x',F[2].T,0);bind(K,'y',a.T,1);gl.uniform1f(K.u('t'),t);const X=D.fx(t);gl.uniform1f(K.u('k'),calm?0:X.keep);gl.uniform1f(K.u('zo'),X.zo);gl.uniform1f(K.u('ro'),X.ro);tri();
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(S.P);bind(S,'x',b.T,0);gl.uniform1f(S.u('t'),calm?0:t);gl.uniform1f(S.u('fold'),calm?0:X.fold);gl.uniform1f(S.u('pn'),X.n);gl.uniform1f(S.u('lean'),X.lean);gl.uniform1f(S.u('ex'),calm?1:X.ex);{const y=IM.year&&D.year(t),I=IM.year&&IM.year[wide?0:1];if(I)bind(S,'ym',I.T,1);gl.uniform4f(S.u('Y'),y?y.on:0,y?y.turn:0,y?y.size:1,y?(calm?.2:y.ray):0);const w=Math.min(W/H*.96,I?I.a*.92:1);gl.uniform3f(S.u('yz'),w,I?w/I.a:1,y?y.dark:0)}gl.uniform2f(S.u('res'),W,H);tri();
}
const au=new Audio();const heard=dreamSound(SC.sounds,D).then(b=>{au.src=URL.createObjectURL(b);au.preload='auto'}).catch(e=>console.log('no sound',e));
let T0=0,run=0,done=0;
const now=()=>performance.now()/1000-T0;
function over(){if(done)return;done=1;document.body.classList.add('over');$('end').classList.add('on');$('ui').hidden=true}
function loop(){if(!run)return;let t=now();
 if(t>D.end)over();
 if(t<D.end+10){frame(t);requestAnimationFrame(loop)}}
function begin(){$('begin').style.opacity=0;setTimeout(()=>$('begin').hidden=true,1500);$('begin').style.pointerEvents='none';$('ui').classList.add('on');T0=performance.now()/1000;run=1;au.currentTime=0;au.play().catch(()=>{});requestAnimationFrame(loop)}
$('begin').onclick=begin;
$('snd').onclick=()=>{au.muted=!au.muted;$('snd').textContent=au.muted?'Sound on':'Sound off'};
$('wake').onclick=()=>{const t=now();if(t<D.wake-1){T0-=D.wake-1-t;au.currentTime=D.wake-1}else T0-=Math.max(0,D.end-t)};
$('again').onclick=()=>location.reload();
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{size()},120)});
window.DREAM={at(t,n=45){for(let i=n;i>=0;i--)frame(t-i/30)},over,D,au};
// The two numbers, side by side in one picture; a tall screen gets them in two lines.
const year=()=>(document.fonts?document.fonts.load("500 200px 'EB Garamond'").catch(()=>0):Promise.resolve()).then(()=>{IM.year=[0,1].map(tall=>{const w=1024,h=tall?1160:470,c=document.createElement('canvas');c.width=w*2;c.height=h;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w*2,h);x.fillStyle='#fff';x.textAlign='center';x.shadowColor='#fff';
 const px=tall?760:470;x.font=`500 ${px}px 'EB Garamond',Georgia,serif`;const fit=Math.min(1,w*.95/Math.max(...(tall?['20','26','27']:['2026','2027']).map(s=>x.measureText(s).width)));x.font=`500 ${px*fit}px 'EB Garamond',Georgia,serif`;const cap=px*fit*.65;
 ['2026','2027'].forEach((s,i)=>{const L=tall?[s.slice(0,2),s.slice(2)]:[s];L.forEach((l,j)=>{const y=tall?h*(j?.75:.27)+cap/2-(j?10:-10):h/2+cap/2;x.save();x.beginPath();x.rect(i*w,0,w,h);x.clip();for(const[b,a]of[[26,.25],[2,1]]){x.shadowBlur=b;x.globalAlpha=a;x.fillText(l,i*w+w/2,y)}x.restore()})});
 const T=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);return{T,a:w/h}})});
const pics=Object.entries(SC.scraps).map(([k,{src:u,grid}])=>new Promise(r=>{const i=new Image();i.onload=()=>{const T=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);IM[k]={T,img:i,w:i.width,h:i.height,g:grid||[1,1,1,0]};r()};i.onerror=r;fetch(u).then(q=>q.blob()).then(b=>i.src=URL.createObjectURL(b)).catch(()=>i.src=u)}));
Promise.all([heard,...pics]).then(year).then(()=>{size();if(Object.keys(IM).length<4){$('begin').textContent='The pictures did not load. Reload the page to try again.';return}$('begin').textContent='Begin';$('begin').disabled=false;window.READY=1});
}
