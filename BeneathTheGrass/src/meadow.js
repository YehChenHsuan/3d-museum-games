import * as T from 'three';
import {V,joint,put,paint,taper,geometry,mergeStatic,textured,grain} from './art.js';
import {height,random} from './world.js';
import {meadowSites,meadowPools} from './meadow-catalog.js';
const sp=new T.SphereGeometry(1,16,11),black='#33332b',green='#789650',bark='#766044';
function oval(p,m,x,y,z,a,b,c){const o=put(p,sp,m,x,y,z);o.scale.set(a,b,c);return o;}
function line(p,m,pts,rs){return taper(p,m,pts,rs,7);}
function both(fn){for(const s of [-1,1])fn(s);}
function eyes(p,m,x,y,z,r){both(s=>oval(p,m,s*x,y,z,r,r,r*.89));}
function antenna(p,x,y,z,len){
 const gs=[];both(s=>{const g=joint(p,s*x,y,z);line(g,black,[[0,0,0],[s*.07,.11,len*.35],[s*.18,.18,len*.72],[s*.21,.15,len]],[.02,.016,.011,.005]);gs.push(g);});
 return t=>gs.forEach((g,i)=>g.rotation.y=.17*Math.sin(t*2.3+i*Math.PI));
}
function walkers(p,n,x,y,z0,z1,len,mat){
 const gs=[];both(s=>{for(let k=0;k<n;k++){
  const z=z0+(z1-z0)*k/Math.max(1,n-1),g=joint(p,s*x,y,z),sweep=(k/(n-1)-.5)*.37;
  line(g,mat,[[0,0,0],[s*len*.53,.12,sweep*.45],[s*len,-y+.03,sweep],[s*(len+.06),-y+.01,sweep+.075]],[.029,.022,.014,.006]);gs.push({g,s,k});
 }});
 return t=>gs.forEach(({g,s,k})=>{const a=t*5+(k+(s>0?1:0))*Math.PI;g.rotation.y=s*.24*Math.sin(a);g.rotation.z=s*.12*Math.max(0,Math.cos(a));});
}
const translucent=new T.MeshStandardMaterial({color:'#b8d9ba',roughness:.35,transparent:true,opacity:.44,depthWrite:false,side:T.DoubleSide});
function blade(p,mat,points){
 const pos=[],uv=[],ix=[];for(const [x,y,z] of points){pos.push(x,y,z);uv.push(x,z);if(pos.length>6){const j=pos.length/3-1;ix.push(0,j-1,j);}}
 return put(p,geometry(pos,uv,ix),mat);
}
function flyers(p,id){
 const moth=id==='hawkmoth',hover=id==='hoverfly',lace=id==='lacewing',damsel=id==='damselfly',m=moth?'#918458':hover?'#bc9d60':lace?'#9aba72':'#518d87';
 oval(p,m,0,.245,-.16,hover?.185:.105,hover?.157:.089,damsel?.71:.39);oval(p,m,0,.25,.17,.17,.15,.21);
 if(hover)for(const s of [-1,1])for(let i=0;i<3;i++)oval(p,'#523d2c',s*.112,.29,-.35+i*.13,.075,.095,.040);
 eyes(p,lace?'#caad59':hover?'#735944':'#47574a',.11,.28,.35,hover?.11:.085);
 if(!damsel)antenna(p,.043,.31,.36,lace?.58:.15);
 walkers(p,3,.083,.19,-.02,.27,.155,black);
 const wings=[],mothMat=new T.MeshStandardMaterial({color:'#aa986c',roughness:.93,side:T.DoubleSide});
 both(s=>{for(let k=0;k<(hover?1:2);k++){
  const g=joint(p,s*.10,.31,.12-k*.21),span=moth?.80:lace?.68:damsel?.75:.64;
  const pts=[[0,0,0],[s*.27,.026,.089],[s*span,.047,moth?-.19:.10],[s*(span-.04),.043,moth?-.30:.014],[s*.30,.023,-.143]];
  blade(g,moth?mothMat:translucent,pts);
  for(let j=1;j<pts.length;j++){line(g,moth?'#b66f83':'#809279',[[0,.004,0],pts[j]],[moth?.022:.009,.004]);line(g,moth?'#8f7865':'#869780',[pts[j-1],pts[j]],[.011,.007]);}
  if(lace)for(let j=1;j<6;j++){const u=j/7;line(g,'#8aab84',[[s*span*u,.035*u,-.10],[s*(span*u+.04),.045*u,.07]],[.006,.006]);}
  wings.push({g,s,k});
 }});
 return t=>wings.forEach(({g,s,k})=>{g.rotation.z=s*(damsel?.75+.43*Math.sin(t*2):lace?.56+.10*Math.sin(t*2.1):.1+.46*Math.sin(t*(moth?14:22)+k*.47));g.rotation.y=s*(lace?.94:damsel?.55:.03);});
}
function longInsect(p,id){
 const mantis=id==='mantis',m=mantis?'#91a760':'#a18e61';
 oval(p,m,0,.31,-.24,mantis?.114:.052,mantis?.12:.051,mantis?.45:.59);
 line(p,m,[[0,.31,.03],[0,.40,.28],[0,mantis?.68:.39,.50]],[.071,.055,.052]);
 const head=joint(p,0,mantis?.68:.39,.50);
 oval(head,m,0,0,0,mantis?.157:.073,.086,.099);eyes(head,'#65754c',mantis?.131:.058,.038,.029,mantis?.061:.034);
 const feel=antenna(head,.042,.061,.055,.47),gait=walkers(p,mantis?2:3,.047,.31,-.43,.16,mantis?.46:.59,m),arms=[];
 if(mantis)both(s=>{const g=joint(p,s*.045,.51,.35);line(g,m,[[0,0,0],[s*.13,.13,.16],[s*.18,.27,.32],[s*.19,.073,.25],[s*.22,.11,.39]],[.040,.056,.057,.030,.009]);for(let i=0;i<4;i++)line(g,'#657b47',[[s*.17,.17+i*.024,.25+i*.018],[s*.19,.14+i*.024,.29+i*.018]],[.011,.003]);arms.push(g);});
 return t=>{head.rotation.y=.34*Math.sin(t*1.6);feel(t);gait(t*.51);arms.forEach((g,i)=>g.rotation.x=.23*Math.sin(t*2.3+i));};
}
function beetle(p,id){
 const stag=id==='stag',rhino=id==='rhinoBeetle',shield=id==='shield',ear=id==='earwig',fire=id==='firefly';
 const m=rhino?'#644637':stag?'#69483a':shield?'#7e9c54':fire?'#544c3e':'#81604a',w=ear?.106:shield?.27:fire?.137:.215;
 if(shield){
  const a=[[0,.21,-.44],[-.23,.21,-.19],[-.29,.22,.09],[-.17,.25,.24],[0,.26,.27],[.17,.25,.24],[.29,.22,.09],[.23,.21,-.19]];
  blade(p,new T.MeshStandardMaterial({color:m,side:T.DoubleSide,roughness:.85}),a);oval(p,m,0,.189,-.055,.25,.105,.29);
  blade(p,new T.MeshStandardMaterial({color:'#9da96b',side:T.DoubleSide}),[[-.13,.29,.10],[.13,.29,.10],[0,.275,-.22]]);
 }else oval(p,paint(m,rhino?.32:.57),0,.18,-.14,w,w*.78,ear?.44:.36);
 const head=joint(p,0,0,0);oval(head,m,0,.20,.16,w*.84,w*.66,.18);oval(head,black,0,.18,.32,w*.65,.092,.12);
 eyes(head,black,w*.52,.209,.37,.031);const feel=antenna(head,w*.39,.22,.37,ear?.48:.23);
 const legs=walkers(p,3,w*.58,.17,-.26,.21,ear?.19:.25,black),jaws=[];
 if(stag||ear)both(s=>{const g=joint(p,s*(stag?.085:.054),.18,stag?.38:-.50),d=stag?1:-1;
  line(g,m,[[0,0,0],[s*.14,.05,d*.13],[s*.19,.07,d*.32],[s*.06,.075,d*.45]],[.054,.045,.034,.007]);
  if(stag)line(g,m,[[s*.16,.07,.24],[s*.05,.08,.28]],[.03,.007]);jaws.push(g);});
 if(rhino){line(head,m,[[0,.22,.35],[0,.33,.49],[0,.56,.53]],[.073,.051,.038]);both(s=>line(head,m,[[0,.53,.53],[s*.075,.65,.55]],[.038,.011]));}
 let glow;if(fire){glow=new T.MeshStandardMaterial({color:'#e5d96e',emissive:'#d3dd65',emissiveIntensity:.5});oval(p,glow,0,.16,-.431,.106,.067,.134);}
 return t=>{legs(t);feel(t);head.rotation.x=rhino?-.15*Math.max(0,Math.sin(t*2)):0;jaws.forEach((g,i)=>g.rotation.y=(i?1:-1)*.23*Math.sin(t*2));if(glow)glow.emissiveIntensity=.12+2.2*Math.max(0,Math.sin(t*2.3))**3;};
}
function centipede(p){
 const seg=[];for(let i=0;i<18;i++){
  const g=joint(p,0,.10,(i-8.5)*.104);oval(g,i===17?'#934f30':'#67523e',0,0,0,.124,.065,.083);
  both(s=>line(g,'#c39856',[[s*.08,0,0],[s*.19,-.015,-.058],[s*.28,-.084,-.109]],[.019,.014,.006]));seg.push(g);
 }
 const feel=antenna(seg.at(-1),.071,.026,.05,.34);
 return t=>{seg.forEach((g,i)=>{g.position.x=.125*Math.sin(t*2.2-i*.30);g.rotation.y=.19*Math.sin(t*3-i*.37);});feel(t);};
}
function vertebrate(p,id){
 const frog=id==='treefrog',shrew=id==='shrew',m=frog?'#8caa68':shrew?'#8c7863':'#4a4740';
 const body=joint(p);oval(body,m,0,.22,-.10,frog?.31:shrew?.245:.166,frog?.20:shrew?.225:.119,frog?.37:.54);
 const head=joint(body,0,.23,frog?.19:.34);
 oval(head,m,0,0,.10,frog?.295:.174,frog?.16:.129,frog?.25:.23);
 if(shrew){line(head,m,[[0,.015,.19],[0,-.014,.36],[0,-.034,.50]],[.118,.073,.032]);both(s=>{oval(head,'#9e8d78',s*.14,.09,-.03,.068,.077,.036);for(let i=0;i<3;i++)line(head,'#c3b399',[[s*.065,-.009,.33],[s*.27,.04+i*.015,.29+i*.06]],[.007,.002]);});}
 eyes(head,black,frog?.191:.13,.087,.20,frog?.072:.035);
 const throat=joint(head,0,-.079,.153);
 oval(throat,frog?'#d3caa1':m,0,0,0,frog?.20:.11,.084,.13);
 const feet=[];both(s=>{for(const rear of [false,true]){
  const g=joint(body,s*(frog?.17:.11),.17,rear?-.34:.18);const len=frog&&rear?.30:.17;
  line(g,m,[[0,0,0],[s*len,.069,rear?-.16:.04],[s*(len+.08),-.14,.11]],[rear&&frog?.09:.046,.041,.025]);
  for(let k=0;k<3;k++){const x=s*(len+.06+k*.036);line(g,m,[[s*(len+.08),-.14,.11],[x,-.15,.19+k*.018]],[.016,.009]);if(frog)oval(g,'#a5b777',x,-.15,.19+k*.018,.022,.013,.024);}feet.push(g);
 }});
 const tail=joint(body,0,.18,-.47);
 if(!frog)line(tail,m,[[0,0,0],[.02,-.028,-.26],[.065,-.070,-.53],[.15,-.077,-.81]],[shrew?.045:.122,.052,.029,.008]);
 return t=>{throat.scale.y=1+.27*Math.sin(t*3);head.rotation.y=.19*Math.sin(t*1.8);feet.forEach((g,i)=>g.rotation.y=.23*Math.sin(t*(shrew?6:2.3)+i*2));tail.rotation.y=.40*Math.sin(t*2.7);};
}
const leaflet=new T.SphereGeometry(1,7,4);
function fern(p,x,z,scale,rng){
 const y=height(x,z);for(let k=0;k<5;k++){const a=k*1.256+rng()*.24,len=scale*(.78+.24*rng()),c=Math.cos(a),s=Math.sin(a);
  const at=t=>[x+c*t*len,y+len*(.22*t+.64*Math.sin(t*1.9)),z+s*t*len];
  line(p,'#768653',[at(0),at(.32),at(.64),at(1)],[.043,.035,.026,.009]);
  for(let i=1;i<=6;i++)for(const d of [-1,1]){const t=i/7,q=at(t),w=len*.27*Math.sin(t*Math.PI);
   const leaf=put(p,leaflet,i%2?'#82975d':'#728c58',q[0]-d*s*w*.44,q[1]+.018,q[2]+d*c*w*.44);leaf.scale.set(w*.29,.032,w*.64);leaf.rotation.y=-a+d*.46;}
 }
}
function scenery(scene){
 const p=joint(scene),rng=random(22637);
 for(let i=0;i<58;i++){const z=-34-i*.87,x=(i%2?1:-1)*(4.4+rng()*9.5);
  if(z> -53||i%3===0)fern(p,x,z,1.5+rng()*2.2,rng);
  else if(z< -65){const y=height(x,z);for(let k=0;k<6;k++){const xx=x+rng()*.6,zz=z+rng()*.6,len=1.2+rng()*2;line(p,'#899956',[[xx,y,zz],[xx+.10,y+len,zz+.06]],[.035,.015]);if(k%3===0)oval(p,'#8d6b45',xx+.10,y+len,zz+.06,.072,.22,.072);}}
 }
 for(const w of meadowPools)oval(p,paint('#668f88',.18),w.x,-.128,w.z,w.rx,.025,w.rz);
 const barkMap=textured('bark'),wood=new T.MeshStandardMaterial({map:barkMap,bumpMap:barkMap,bumpScale:.05,roughness:.9});
 for(let j=0;j<13;j++){
  const z=-52.1-j*.79,pts=[];for(let k=0;k<=14;k++){const a=Math.PI*k/14;pts.push([3.36*Math.cos(a),height(0,z)+.10+2.30*Math.sin(a)+.08*Math.cos(a*5+j),z]);}
  line(p,j%3?wood:'#856648',pts,pts.map(()=>.42+.043*Math.sin(j)),8);
 }
 for(let i=0;i<52;i++){const z=-34.9-i*.88,x=(i%2?1:-1)*(.86+rng()*.33);grain(p,'#b8a074',x,height(x,z)+.044,z,.042,.037,.13);}
 for(let i=0;i<330;i++){
  const x=(rng()-.5)*31,z=-34.8-rng()*48,r=.06+rng()*.19;grain(p,i%3?'#77674c':'#9a8868',x,height(x,z)+.03,z,r,.52*r,r*.75);
 }
 const bladeMat=new T.MeshStandardMaterial({color:'#81944d',side:T.DoubleSide,roughness:.86});
 for(let k=0;k<140;k++){
  const z=-38-rng()*54,x=(k%2?1:-1)*(5.2+rng()*17),y=height(x,z),h=3+rng()*5.5,bend=(rng()-.5)*4;
  blade(p,bladeMat,[[x-.19,y,z],[x+.19,y,z],[x+.27+bend*.2,y+h*.56,z+.20],[x+bend,y+h,z+.70],[x-.20+bend*.20,y+h*.56,z+.15]]);
 }
 for(const s of meadowSites.filter(s=>['lacewing','hoverfly','hawkmoth'].includes(s.id))){const x=s.x+.32,z=s.z-.15,y=height(x,z);line(p,'#81975c',[[x,y,z],[x,y+1.02,z]],[.045,.024]);for(let i=0;i<8;i++){const a=i*.785;const petal=oval(p,i%2?'#dbb3bf':'#e5cbd1',x+.18*Math.sin(a),y+1.04,z+.18*Math.cos(a),.096,.039,.18);petal.rotation.y=a;}oval(p,'#cfaa53',x,y+1.07,z,.11,.09,.11);}
 mergeStatic(p,22);
}
export function meadow(scene){
 scenery(scene);
 const tracks=meadowSites.map(s=>{
  const root=joint(scene),body=joint(root),id=s.id,fly=['lacewing','hoverfly','hawkmoth','damselfly'].includes(id),jump=id==='treefrog';
  const pose=fly?flyers(body,id):id==='mantis'||id==='stick'?longInsect(body,id):id==='centipede'?centipede(body):jump||id==='shrew'||id==='newt'?vertebrate(body,id):beetle(body,id);
  const gs=[];body.traverse(g=>{if(g.isGroup)gs.push(g);});gs.forEach(mergeStatic);
  const target=V(0,0,0);
  return(t,viewer,targets)=>{
   root.visible=Math.hypot(s.x-viewer.x,s.z-viewer.z)<16.5;if(!root.visible)return;
   const a=t*(id==='shrew'?1.24:fly?.87:.47),x=s.x+.31*Math.sin(a),z=s.z+.32*Math.cos(a);
   let y=height(x,z)+.02;if(fly)y+=id==='damselfly'?.74:1.2+.15*Math.sin(t*1.7);if(jump)y+=.25*Math.max(0,Math.sin(t*2))**4;
   root.position.set(x,y,z);root.rotation.y=Math.atan2(.31*Math.cos(a),-.32*Math.sin(a));pose(t);
   targets[id]=target.set(x,y+(id==='mantis'?.43:.22),z);
  };
 });return (t,viewer,targets)=>tracks.forEach(f=>f(t,viewer,targets));
}
