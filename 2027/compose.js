// Makes one dream out of the scraps. Nothing is stored and there is no seed, so a dream can't be asked for twice.
window.composeDream=S=>{
const buf=new Uint32Array(2),R=()=>{crypto.getRandomValues(buf);return(buf[0]*2097152+(buf[1]>>>11))/9007199254740992};
const U=(a,b)=>a+(b-a)*R(),P=a=>a[Math.floor(R()*a.length)],C=p=>R()<p,mixed=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cl=x=>Math.max(0,Math.min(1,x)),ss=x=>(x=cl(x))*x*(3-2*x);
const X=S.scraps,names=Object.keys(X),of=p=>names.filter(k=>X[k].part.includes(p));
// First the year that is ending. Then what has been foretold, on eleven strokes that come closer and closer. The twelfth is midnight.
// Every picture has one place in the dream, so nothing outstays its welcome. The bright ones may flare again at midnight.
const part={old:[],said:[],after:[],end:[]},last=[P(names.filter(k=>X[k].part.includes('crown'))),P(names.filter(k=>X[k].part.includes('last')))];
for(const k of names)if(!last.includes(k)&&!X[k].part.includes('sky'))part[P(X[k].part.filter(p=>part[p]))].push(k);
// The Moon keeps to one side of midnight, the eclipse to the other.
for(const[p,k,q]of[['said','months','after'],['after','eclipse','said']])if(part[p].includes('months')&&part[p].includes('eclipse')){part[p]=part[p].filter(x=>x!==k);part[q].push(k)}
const old=mixed(part.old),said=mixed(part.said),after=mixed(part.after);
const T0=[1.2];for(let i=1;i<=old.length;i++)T0.push(T0[i-1]+U(8,9.6));
const T=[T0[old.length]];let gap=U(6.6,7.2);const quick=U(.87,.89);
for(let i=1;i<11;i++){T.push(T[i-1]+gap*U(.96,1.04));gap=Math.max(2.4,gap*quick)}
T.push(T[10]+U(3.8,4.4));const open=T[11];
// Afterwards, slowly, the year itself.
const A=[open+U(12,13.5)];for(let i=1;i<=after.length;i++)A.push(A[i-1]+U(9,10.5));
const settle=A[after.length],wake=settle+U(16,19),end=wake+7;
const seq=said,pair=last;
// One moment is a collage: the chart, then the robot under it, then the sparkler over both. It always has something after it.
const trio=['horizon','robot','spark'],rest=seq.filter(k=>!trio.includes(k));seq.splice(0,seq.length,...rest);seq.splice(Math.floor(R()*rest.length),0,'horizon','spark');
const jit=(p,d)=>[p[0]+U(-d,d),p[1]+U(-d,d),p[2]*U(.93,1.08)],shots=[];
const shot=(k,t,e,i,x,o={})=>{const s=X[k],wide=jit(s.wide,.012),near=jit(P(s.at),.01),go=U(.4,.55),part=(p,q)=>[p[0]+(q[0]-p[0])*go,p[1]+(q[1]-p[1])*go,p[2]*(q[2]/p[2])**go],whole=C(o.whole??.5),far=whole?wide:part(near,wide),close=whole?part(wide,near):near,into=C(.7);
 const turn=s.round?U(-1.2,1.2):U(-.05,.05),up=s.flip&&C(.25)?Math.PI:0,spin=(s.round?U(.12,.32):U(.02,.055))*(C(.5)?1:-1);
 shots.push({im:k,t,e,i,x,A:into?far:close,B:into?close:far,r:[up+turn,up+turn+spin],a:U(.9,1),g:s.flat?0:U(.05,o.grey??.7),k:P(s.tints).map(v=>v*U(.94,1.06)),w:U(.05,.1),ph:s.ph,px:s.px,wx:s.wide[0],from:s.from??R(),pace:s.from==null?U(.85,1.15)*(C(.5)?1:-1):1})};
old.forEach((k,i)=>shot(k,T0[i]-(i?U(.4,1):0),T0[i+1]+U(3.4,4.6),i?U(2.6,3.6):3.4,U(3.4,4.6),{grey:.95}));
{const n=seq.length,at=i=>{const p=i*11/n,j=Math.min(10,p|0);return(T[j]+(T[j+1]-T[j])*(p-j)+T[0]+(T[11]-T[0])*p/11)/2};
 const r=at(seq.indexOf('spark'))-U(2.7,3.1); // when the robot begins to show
 seq.forEach((k,i)=>{const late=i/n>.55,end=i===n-1,x=end?U(1.4,1.8):U(2.4,3.4),spark=k==='spark',chart=k==='horizon';
  shot(k,at(i)-(spark?0:.25),end?open-.6:chart?r+U(8.2,8.8):at(i+1)+x*(late?1.3:1),spark?U(2.4,2.9):U(1.2,2)*(late?.75:1),chart?U(3.6,4.2):x,{grey:.6});
  if(chart)shot('robot',r,r+U(8.3,8.9),U(2.4,2.9),U(3.4,4),{grey:.4})})}
// Midnight: two at once, under the turning pattern.
const burst=([P(of('sky')),P(names.filter(k=>X[k].burst&&!X[k].part.includes('sky')))]);burst.forEach((k,i)=>shot(k,open-.05+i*U(2,4),A[0]+(i?U(1.5,3):U(-1,1)),i?U(3,5):.4,U(6,7),{grey:.2,whole:.8}));
after.forEach((k,i)=>shot(k,A[i]+(i?-U(1,2):U(2,3)),A[i+1]+U(3.4,4.6),U(3.4,4.4),U(3.6,4.8),{grey:.3,whole:.75}));
// Two pictures are left at the end, one lying over the other.
pair.forEach((k,i)=>{const x=X[k],r=x.round?U(-3,3):0,z=x.fuse,t=settle-U(.6,1.6)+i*U(1.5,3);shots.push({im:k,t,e:end+400,i:U(3.6,5),x:1,A:z,B:[z[0],z[1],z[2]*Math.exp(.005*(end+400-t))],r:[r,r+(x.round?U(2.5,4.5)*(C(.5)?1:-1):0)],lin:1,g:U(.05,.4),k:x.fused||[1,1,1],w:.06,ph:x.ph,px:x.px,wx:x.fuse[0],from:x.from??R(),pace:x.from==null?U(.7,1):.6})});
// The year. The old number gathers through the last seconds. On the twelfth stroke it breaks and the new one blazes through.
const from=T[8],gone=open+U(8.5,9.5),grow=U(.03,.05),year=t=>{if(t<from||t>gone+3)return null;const near=cl((t-from)/(open-from)),late=t-open;let beat=0;for(const s of T)if(t>=s)beat=Math.max(beat,Math.exp(-(t-s)/.5));
 if(late<0)return{on:ss(near*1.5)*(.62+.2*beat)*(1-.75*ss((late+.5)/.45)),turn:0,size:.7+.16*near+.012*beat,ray:.25+.5*near*near,dark:.35+.4*near};
 return{on:1-ss((t-gone)/3),turn:cl((late+.05)/2.4),size:.9+.16*(1-Math.exp(-late/.35))-.1*(1-Math.exp(-late/2.5))+grow*late/9,ray:.7+.9*Math.exp(-late/1.8),dark:.52*(1-Math.exp(-late/.5))}};
const n=P([3,4,5,6,8]),way=C(.5)?1:-1,first=T[7],bend=U(.25,.42),slow=U(4.5,5.5),lean=U(-Math.PI,Math.PI);
// The dream's weather: how much each frame clings to the last, flows outward, and folds into a pattern that turns.
const fx=t=>{const rise=ss((t-first)/(T[10]-first)),late=t-open;let beat=0;for(const s of T)if(t>=s)beat=Math.max(beat,Math.exp(-(t-s)/1.1));
 if(late<0)return{keep:.95+.018*rise,zo:.9985-.006*rise,ro:.0016*rise*way,fold:bend*rise*(1-ss((t-T[8])/1.6)),n,lean:lean+t*.02*way,ex:1+.1*beat};
 const q=Math.exp(-late/5);return{keep:.95+.028*q,zo:.9985-.0125*q,ro:.0035*q*way,fold:1-ss((late-2)/slow),n,lean:lean+(t*.02+(1-Math.exp(-late/7))*.5)*way,ex:1+.4*Math.exp(-late/2.4)}};
const root=P([.125,.125,.09375]),steps=mixed([1,9/8,5/4,4/3,3/2,5/3]).slice(0,4).sort((a,b)=>a-b);
return{part,shots,T0,T,A,open,settle,wake,end,pair,seq,old,after,burst,fx,year,cut:0,snd:{root,strokes:T.map((t,i)=>({t,p:root*2*(i===11?1:steps[i%steps.length]*(i>7?2:1)*(i%4===3?.5:1)),pan:U(.25,.75)})),start:[R(),R(),R()],walk:[U(.6,2.4),U(.6,2.4),U(.6,2.4)],sway:U(7,15),fifth:P([1.5,4/3,1.25]),bed:R(),r:Array.from({length:40},R)}}};
