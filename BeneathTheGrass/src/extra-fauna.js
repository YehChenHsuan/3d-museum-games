import * as T from 'three';
import {V,joint,put,paint,taper,geometry,mergeStatic} from './art.js';
import {height} from './world.js';
import {neighbors} from './neighbors.js';
const sphere=new T.SphereGeometry(1,13,9);
function blob(parent,mat,x,y,z,a,b,c){
 const m=put(parent,sphere,mat,x,y,z);m.scale.set(a,b,c);return m;
}
const ink='#302c24',jade='#71874a',clay='#80604a';
const membrane=new T.MeshPhysicalMaterial({color:'#c0e4db',transparent:true,opacity:.56,roughness:.27,side:T.DoubleSide,depthWrite:false});
function limbs(p,pairs,width,y,length,mat,legLength){
 const joints=[];
 for(const side of [-1,1])for(let k=0;k<pairs;k++){
  const z=(k-(pairs-1)/2)*length/Math.max(1,pairs-1),g=joint(p,side*width,y,z);
  const sweep=(k/(pairs-1)-.5)*.36;
  taper(g,mat,[[0,0,0],[side*legLength*.52,.09,sweep*.48],[side*legLength,-y+.018,sweep],[side*(legLength+.04),-y+.016,sweep+.055]],[.029,.024,.014,.005],6);
  mergeStatic(g);joints.push({g,side,k});
 }
 return t=>{for(const {g,side,k} of joints){const phase=t+(k+(side>0?1:0))*Math.PI;g.rotation.y=.24*Math.sin(phase)*side;g.rotation.z=.095*Math.max(0,Math.cos(phase))*side;}};
}
function eyes(p,x,y,z,r){for(const s of [-1,1])blob(p,paint('#151a19',.23),s*x,y,z,r,r*.94,r*.90);}
function antenna(p,width,y,z,length,mat){
 const pair=[];
 for(const s of [-1,1]){
  const g=joint(p,s*width,y,z);
  taper(g,mat,[[0,0,0],[s*.11,.14,length*.34],[s*.21,.22,length*.64],[s*.30,.12,length]],[.025,.019,.014,.005],6);mergeStatic(g);pair.push(g);
 }
 return t=>pair.forEach((g,i)=>g.rotation.y=.19*Math.sin(t*2.6+i*2.2));
}
function stripes(p,mat,y,z,r,span){
 for(let i=0;i<4;i++){const offset=(i-1.5)*span*.20,frac=offset/(span*.56);blob(p,mat,0,y,z+offset,r*Math.sqrt(1-frac*frac),r*.88*Math.sqrt(1-frac*frac),.029);}
}
function wings(p,kind){
 const parts=[];
 for(const side of [-1,1])for(const rear of [false,true]){
  const g=joint(p,side*.12,.30,rear?-.12:.12);
  const span=kind==='butterfly'?(rear?.65:.92):kind==='dragonfly'?(rear?.96:1.04):rear?.34:.52;
  const outline=kind==='butterfly'?(rear?[[0,0],[.60,.06],[.94,-.17],[.78,-.35],[.73,-.56],[.58,-.35],[.3,-.37]]:[[0,0],[.51,.42],[1,.57],[.94,.19],[.73,-.03],[.32,-.13]]):
   [[0,0],[.34,.09],[.86,.13],[1,.075],[.97,.004],[.71,-.085],[.29,-.085]];
  const pts=[],uv=[],ix=[];
  for(const [x,z] of outline){pts.push(side*x*span,x*.06,z*span+(rear?-.11*x:.13*x));uv.push(x,z+.5);}
  for(let j=2;j<outline.length;j++)ix.push(0,j-1,j);
  const material=kind==='butterfly'?new T.MeshStandardMaterial({color:'#e7c96b',side:T.DoubleSide,roughness:.78}):membrane;
  put(g,geometry(pts,uv,ix),material);
  const mat=kind==='butterfly'?'#454034':'#6e8880';
  const point=(j)=>[pts[j*3],pts[j*3+1]+.004,pts[j*3+2]];
  for(let j=1;j<outline.length;j++){
   taper(g,mat,[[0,.009,0],point(j)],[kind==='butterfly'?.018:.008,.003],5);
   if(kind==='butterfly'){taper(g,mat,[point(j-1),point(j)],[.020,.021],5);
    if(j>1){const q=point(j);blob(g,'#37372b',q[0]*.79,q[1]+.01,q[2]*.79,.042,.009,.060);}}
  }
  mergeStatic(g);parts.push({g,side,rear});
 }
 return t=>{for(const {g,side,rear} of parts)g.rotation.z=side*(kind==='butterfly'?.56+.53*Math.sin(t*5.8):.12+.24*Math.sin(t*(kind==='bee'?27:21)+(rear?.5:0)));};
}
function jumper(p){
 const m='#494540';blob(p,m,0,.23,-.15,.228,.19,.30);blob(p,'#464540',0,.26,.19,.224,.187,.22);
 for(let i=0;i<3;i++)blob(p,'#d6d0ba',0,.367,-.29+i*.12,.165,.055,.028);
 eyes(p,.092,.307,.365,.077);eyes(p,.181,.32,.305,.039);
 const legs=limbs(p,4,.13,.23,.38,ink,.25);
 return(t)=>legs(t*4);
}
function orthopteran(p,hopper){
 const mat=hopper?jade:'#493a2a',back=hopper?'#91a854':'#665039';
 blob(p,mat,0,.245,-.17,.154,.158,.46);
 const head=blob(p,mat,0,.31,.30,.16,hopper?.22:.15,.174);head.rotation.x=hopper?.49:0;
 eyes(p,.133,.34,.367,.047);
 const feel=antenna(p,.075,.38,.37,hopper?.28:.89,mat),legs=limbs(p,2,.085,.22,.31,mat,.23),hind=[],covers=[];
 for(const s of [-1,1]){
  const g=joint(p,s*.12,.27,-.20);hind.push(g);
  taper(g,mat,[[0,0,0],[s*.11,.17,-.32],[s*.21,-.23,-.04],[s*.24,-.25,.13]],[.070,.065,.020,.009]);
  const wing=blob(p,back,s*.081,.35,-.22,.089,.044,.416);covers.push(wing);
  if(!hopper)blob(p,'#c0a66e',s*.08,.39,-.015,.049,.018,.062);
 }
 return t=>{feel(t);legs(t*5);hind.forEach((g,i)=>g.rotation.x=hopper?.36*Math.sin(t*3.0):.12*Math.sin(t*3.0+i));if(!hopper)covers.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.15+.25*Math.sin(t*19)));};
}
function flier(p,id){
 if(id==='bee'){
  blob(p,'#bd924d',0,.22,-.18,.183,.17,.34);stripes(p,ink,.22,-.18,.184,.58);
  blob(p,'#ae884a',0,.255,.113,.18,.181,.20);blob(p,ink,0,.28,.34,.13,.13,.14);
 }else if(id==='dragonfly'){
  taper(p,'#678066',[[0,.23,.17],[0,.23,-.34],[0,.22,-.87],[0,.23,-1.04]],[.123,.082,.040,.027]);
  for(let i=0;i<7;i++)blob(p,'#444d3c',0,.23,-.17-i*.11,.094-i*.008,.083-i*.007,.024);
  blob(p,'#708454',0,.245,.17,.18,.16,.22);
  for(const s of [-1,1])blob(p,paint('#496a56',.28),s*.105,.293,.408,.106,.105,.097);
 }else{
  blob(p,'#38362c',0,.24,-.04,.088,.095,.38);blob(p,ink,0,.26,.27,.093,.10,.10);
 }
 if(id!=='dragonfly'){eyes(p,.087,.29,.391,.040);antenna(p,.035,.32,.36,id==='bee'?.17:.30,ink);}
 const flap=wings(p,id);limbs(p,3,.083,.20,.23,ink,.15);return flap;
}
function crawler(p,id){
 if(id==='woodlouse'){
  for(let i=0;i<10;i++){const w=.09+.145*Math.sin(Math.PI*(i+.4)/10);blob(p,i%3?'#697077':'#7d8080',0,.132,(i-4.5)*.086,w,w*.78,.098);}
 }else if(id==='springtail'){
  blob(p,'#c8b78f',0,.12,-.11,.105,.097,.26);stripes(p,'#584638',.12,-.12,.106,.44);blob(p,'#81715b',0,.15,.16,.122,.112,.127);
 }else{
  blob(p,paint('#656749',.32),0,.20,-.16,.219,.16,.371);
  for(let i=-3;i<=3;i++)blob(p,'#41493b',i*.046,.20+.16*Math.sqrt(1-(i*.046/.22)**2),-.17,.012,.013,.28-Math.abs(i)*.028);
  blob(p,'#515740',0,.22,.18,.176,.126,.18);blob(p,ink,0,.185,.37,.132,.109,.13);
  for(const s of [-1,1])taper(p,ink,[[s*.064,.17,.43],[s*.11,.16,.58],[s*.027,.17,.60]],[.037,.024,.008],6);
 }
 const small=id==='springtail',fore=id==='woodlouse'?.39:small?.23:.43;
 const feel=antenna(p,small?.054:.08,small?.16:.18,fore,small?.28:.35,ink);
 const gait=limbs(p,id==='woodlouse'?7:3,small?.07:.13,small?.12:.155,id==='woodlouse'?.59:.31,ink,small?.125:.18);
 const fork=id==='springtail'?joint(p,0,.10,-.12):null;
 if(fork)for(const s of [-1,1])taper(fork,'#b5a379',[[0,0,0],[s*.035,-.032,-.095],[s*.070,-.038,-.23]],[.018,.014,.008],6);
 return t=>{gait(t*(small?7:5));feel(t);if(fork)fork.rotation.x=.75*Math.max(0,Math.sin(t*3));};
}
function slug(p){
 const skin=paint('#a28e72',.47),torso=joint(p);
 blob(torso,skin,0,.137,-.12,.193,.147,.63);blob(torso,'#b6a187',0,.065,-.02,.214,.064,.66);
 blob(torso,'#927e60',0,.21,.12,.199,.148,.31);blob(torso,skin,0,.18,.43,.146,.14,.215);
 const stalks=[];
 for(const s of [-1,1]){const g=joint(torso,s*.075,.25,.50);stalks.push(g);taper(g,skin,[[0,0,0],[s*.042,.13,.07],[s*.085,.23,.15]],[.031,.022,.016]);blob(g,ink,s*.085,.23,.15,.026,.025,.026);}
 return t=>{torso.scale.z=1+.05*Math.sin(t*2);stalks.forEach((g,i)=>g.rotation.z=.17*Math.sin(t*1.5+i));};
}
function millipede(p){
 const rings=[];
 for(let i=0;i<19;i++){
  const g=joint(p,0,.125,(i-9)*.082),r=.139-(Math.abs(i-9)/9)**3*.064;
  blob(g,i%3?'#784b37':'#946645',0,0,0,r,r,.097);
  for(const s of [-1,1])taper(g,'#af8960',[[s*r*.69,0,0],[s*r*1.19,-.047,-.035],[s*r*1.46,-.112,.021]],[.019,.015,.008],5);
  mergeStatic(g);rings.push(g);
 }
 const feel=antenna(rings.at(-1),.057,.023,.07,.16,clay);
 return t=>{rings.forEach((g,i)=>{g.position.x=.12*Math.sin(t*2-i*.25);g.rotation.z=.095*Math.sin(t*5+i*.54);});feel(t);};
}
function flower(scene,s){
 const p=joint(scene,s.x,height(s.x,s.z),s.z+.49);
 taper(p,'#758745',[[0,0,0],[.07,.56,0],[0,1.07,0]],[.046,.035,.027]);
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9,b=blob(p,s.id==='bee'?'#efe6c2':'#d2a5bc',.19*Math.sin(a),1.08,.19*Math.cos(a),.092,.037,.173);b.rotation.y=a;}
 blob(p,'#cba450',0,1.11,0,.118,.071,.118);mergeStatic(p);
}
export function newNeighbors(scene){
 const tracks=neighbors.map(s=>{
  const root=joint(scene),body=joint(root),id=s.id;
  const flying=['bee','butterfly','dragonfly'].includes(id),jumping=['spider','hopper','springtail'].includes(id);
  const pose=flying?flier(body,id):id==='spider'?jumper(body):id==='hopper'||id==='cricket'?orthopteran(body,id==='hopper'):id==='slug'?slug(body):id==='millipede'?millipede(body):crawler(body,id);
  if(id==='bee'||id==='butterfly')flower(scene,s);
  // Batch only static children; moving wing covers and joints stay independent.
  if(id!=='cricket'&&id!=='hopper')mergeStatic(body);
  const position=V(0,0,0);let placed=false;
  return (t,targets,viewer)=>{
   // 離太遠（被霧遮住、也點不到）就不畫、不算動作
   if(viewer){root.visible=Math.hypot(s.x-viewer.x,s.z-viewer.z)<22;if(!root.visible&&placed){targets[id]=position;return;}}
   const a=t*(id==='slug'?.16:flying?.86:.55);
   const x=s.x+Math.sin(a)*.25,z=s.z+Math.cos(a)*.24;
   let y=height(x,z);
   if(flying)y=(id==='dragonfly'?.81:height(s.x,s.z)+1.34)+.16*Math.sin(t*1.71);
   if(jumping){const phase=t*(id==='hopper'?.54:.69)%1;y+=phase<.30?Math.sin(Math.PI*phase/.30)*(id==='hopper'?.62:id==='springtail'?.47:.34):0;}
   root.position.set(x,y+.018,z);root.rotation.y=Math.atan2(Math.cos(a)*.25,-Math.sin(a)*.24);
   pose(t);targets[id]=position.set(x,y+(flying?.26:id==='millipede'?.13:.20),z);placed=true;
  };
 });
 return (t,targets,viewer)=>{for(const update of tracks)update(t,targets,viewer);};
}
