import * as T from 'three';
import {oval,rod,group,piece,batch} from './animals.js';
import {randomSource} from './simulation.js';
import {tree} from './landscape.js';
const rows=[
 ['lion','非洲獅','Panthera leo','獅岩丘',1,'看雄獅頸部的鬃毛。牠在岩丘前巡行，停步時轉頭察看四周。','巡視、轉頭'],
 ['rhino','白犀牛','Ceratotherium simum','矮草原',1,'寬闊的嘴唇貼著低草。鼻樑上前長後短的兩支角隨頭部一同俯下。','低頭啃草'],
 ['hippo','河馬','Hippopotamus amphibius','泥河灣',1,'留意水面上方的眼睛和小耳朵。河馬在淺水中起伏，偶爾張開大嘴。','泡水、張口'],
 ['ostrich','鴕鳥','Struthio camelus','沙草地',2,'長腿跨過沙地，脖子從高處彎向地面啄食。尾羽與短翅在步行時輕晃。','跨步、啄食'],
 ['meerkat','狐獴','Suricata suricatta','沙穴坡',3,'順著沙穴旁的小土丘找。狐獴會伸直後腿、抬起身體，以深色眼圈環顧四周。','站崗、張望'],
 ['cheetah','獵豹','Acinonyx jubatus','疏草丘',1,'細腰、黑色淚痕與尾尖的黑環是辨識線索。牠在草地上踏步，長尾隨轉身擺動。','緩步巡行'],
 ['flamingo','大紅鶴','Phoenicopterus roseus','粉羽淺灘',3,'看細長雙腿與彎折的喙。紅鶴彎下長頸，將喙伸向淺水，再抬頭。','涉水濾食']
];
export const southSites=rows.map(([id,name,latin,habitat,count,description,action],i)=>({id,name,latin,habitat,count,description,action,center:(i-3)*14,south:true}));
const fur='#c79b63',dark='#43372b',eye='#221f1a';
function line(g,mat,points,radii,n=9){
 for(let i=1;i<points.length;i++){
  rod(g,mat,points[i-1],points[i],radii[i-1],radii[i],n);
  if(i<points.length-1)oval(g,mat,...points[i],radii[i],radii[i],radii[i]);
 }
}
function eyes(g,x,y,z,r){for(const s of [-1,1])oval(g,eye,s*x,y,z,r,r*.84,r);}
function simpleLeg(body,x,y,z,len,r,skin,foot=dark){
 const l=group(body,x,y,z),mid=len*.53;
 oval(l,skin,0,-mid*.37,0,r*1.18,mid*.68,r*1.25);
 line(l,skin,[[0,-mid*.5,0],[0,-mid,-.045],[0,-len+.08,.005]],[r,r*.72,r*.57]);
 oval(l,foot,0,-len+.075,.07,r*.87,.077,r*1.21);
 return l;
}
let dotted;
function cheetahCoat(){
 if(dotted)return dotted;
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d'),rng=randomSource(578);
 ctx.fillStyle='#c69c63';ctx.fillRect(0,0,512,256);ctx.fillStyle='#473728';
 for(let i=0;i<25;i++)for(let j=0;j<12;j++){ctx.beginPath();ctx.ellipse(i*21+rng()*10,j*22+rng()*12,3+rng()*4,3+rng()*4,rng()*3,0,Math.PI*2);ctx.fill();}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;dotted=new T.MeshPhysicalMaterial({map,roughness:.9,sheen:.5,sheenRoughness:.55,sheenColor:new T.Color('#fff3dc')});return dotted;
}
function cat(body,isLion){
 const coat=isLion?fur:cheetahCoat(),h=isLion?1.04:1.12,legs=[];
 oval(body,coat,0,h, .28,.39,.46,.80);
 oval(body,coat,0,h-.02,-.48,isLion?.36:.28,isLion?.37:.27,.57);
 oval(body,coat,0,h+.04,-.78,.32,.35,.42);
 const head=group(body,0,h+.30,.85);
 if(isLion){
  const mane=new T.SphereGeometry(1,40,25),v=mane.attributes.position,colors=[];
  for(let j=0;j<v.count;j++){
   const x=v.getX(j),y=v.getY(j),z=v.getZ(j),wave=Math.sin(25*Math.atan2(x,z)+y*3.1);
   const fringe=.5+.5*wave,fall=Math.max(0,-y);
   v.setXYZ(j,x*(1+.055*wave),y-.16*fringe*fall,z*(1+.07*wave));
   const col=new T.Color('#5b3f2c').lerp(new T.Color('#ba844e'),.38+.23*y+.23*fringe);
   colors.push(col.r,col.g,col.b);
  }
  mane.computeVertexNormals();
  // Vertex colour is baked to a separate mesh so the stationary-part batch can keep it.
  mane.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const ruff=piece(group(head),mane,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.92,sheen:.7,sheenRoughness:.5,sheenColor:new T.Color('#ffe2a8')}),0,.06,-.03);
  ruff.scale.set(.44,.50,.38);
 }
 oval(head,isLion?fur:'#c6a06a',0,.15,.19,.279,.276,.30);
 for(const s of [-1,1]){
  oval(head,coat,s*.19,.37,.10,.10,.11,.077);
  oval(head,'#d8c299',s*.085,.075,.427,.124,.093,.13);
  if(!isLion)line(head,dark,[[s*.194,.225,.34],[s*.178,.124,.405],[s*.131,.081,.46]],[.022,.018,.013],6);
  for(const f of [-1,1])legs.push(simpleLeg(body,s*.235,h,f*.63,h,.122,coat,isLion?fur:'#baa47a'));
 }
 eyes(head,.15,.225,.392,.037);oval(head,dark,0,.144,.501,.086,.049,.057);
 const tail=group(body,0,h+.09,-.99);
 line(tail,coat,[[0,0,0],[0,-.15,-.38],[.03,-.39,-.72],[.12,-.48,-1.03],[.21,-.39,-1.26]],[.093,.071,.054,.051,.038]);
 if(isLion)oval(tail,dark,.21,-.39,-1.26,.08,.11,.105);
 else for(let j=0;j<3;j++)oval(tail,dark,.115+.031*j,-.47+.024*j,-1.03-.083*j,.052,.055,.047);
 return (t,p)=>{legs.forEach((l,i)=>l.rotation.x=.32*Math.sin(p+(i===1||i===2?Math.PI:0)));head.rotation.y=.30*Math.sin(t*.74);tail.rotation.y=.41*Math.sin(t*.86);};
}
function heavy(body,hippo){
 const m=hippo?'#86716c':'#938c7f',h=hippo?.93:1.16,legs=[];
 oval(body,m,0,h,-.12,hippo?.70:.64,hippo?.68:.69,1.31);
 if(!hippo)oval(body,m,0,h+.18,.52,.60,.66,.61);
 const head=group(body,0,h+.01,.90);
 oval(head,m,0,.11,.29,hippo?.55:.38,.39,.61);
 const jaw=group(head,0,-.10,.28);
 oval(jaw,hippo?'#8d746f':m,0,-.025,.30,hippo?.46:.29,.18,.43);
 oval(head,m,0,.06,.68,hippo?.47:.30,.216,.34);
 for(const s of [-1,1]){
  oval(head,m,s*(hippo?.39:.24),.40,.22,.107,.14,.074);
  oval(head,'#524840',s*(hippo?.29:.15),.15,.956,.053,.035,.035);
  for(const f of [-1,1])legs.push(simpleLeg(body,s*.395,h,f*.79,h,.205,m,'#635c53'));
  if(hippo){oval(head,m,s*.36,.29,.42,.13,.14,.16);rod(jaw,'#e3d5af',[s*.30,0,.52],[s*.28,.18,.60],.055,.014);}
 }
 eyes(head,hippo?.38:.29,hippo?.35:.26,.48,.048);
 if(!hippo)for(const [z,l,r] of [[.86,.47,.135],[.59,.27,.105]])rod(head,'#b5a78d',[0,.21,z],[0,.21+l,z+.11],r,.009);
 return(t,p)=>{legs.forEach((l,i)=>l.rotation.x=.14*Math.sin(p+i*2));const graze=.5+.5*Math.sin(t*1.16);head.rotation.x=hippo?.06*Math.sin(t):.13+.77*graze;head.position.y=h+.01-(hippo?0:.19*graze);jaw.rotation.x=hippo?Math.max(0,Math.sin(t*1.02))*.68:.015;};
}
function bird(body,flamingo){
 const h=flamingo?1.18:1.55,m=flamingo?'#e8adad':'#47433c',skin=flamingo?'#cd8d89':'#ba9a7c',legs=[],wings=[];
 oval(body,m,0,h,0,flamingo?.237:.42,flamingo?.29:.49,flamingo?.53:.73);
 for(const s of [-1,1]){
  const wing=oval(body,flamingo?'#df8f94':'#665f51',s*(flamingo?.18:.31),h+.012,-.08,.09,flamingo?.19:.28,flamingo?.38:.54);wings.push(wing);
  const leg=group(body,s*(flamingo?.10:.16),h-.07,0);legs.push(leg);
  line(leg,skin,[[0,0,0],[0,-h*.41,-.10],[0,-h+.12,.01],[s*.05,-h+.10,.19]],[flamingo?.035:.083,flamingo?.025:.06,flamingo?.02:.047,.012]);
 }
 oval(body,flamingo?'#b98589':'#d5c9b1',0,h+.02,flamingo?-.41:-.64,.17,.19,.27);
 const neck=group(body,0,h+.12,flamingo?.34:.46);
 line(neck,flamingo?'#edbec0':'#c7ac8c',[[0,0,0],[0,.25,.21],[0,.58,.07],[0,.84,.15],[0,.98,.35]],[flamingo?.083:.13,.086,.071,.078,.085]);
 oval(neck,flamingo?'#f1c4c0':'#cfb99a',0,.98,.39,.123,.125,.17);eyes(neck,.10,1.015,.45,.027);
 if(flamingo)line(neck,'#d3b7af',[[0,.96,.48],[0,.92,.63],[0,.79,.67]],[.089,.094,.035]);
 else oval(neck,'#b4a489',0,.936,.562,.093,.046,.141);
 if(flamingo)oval(neck,dark,0,.79,.668,.060,.073,.046);
 return(t,p)=>{const dip=Math.max(0,Math.sin(t*.92));legs.forEach((l,i)=>l.rotation.x=.22*Math.sin(p+i*Math.PI));neck.rotation.x=.10+dip*(flamingo?1.84:2.25);neck.position.y=h+.12-(flamingo?0:.38*dip);wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.10*Math.sin(t*2.1));};
}
function sentinel(body){
 const animal=group(body,0,.085,0),skin='#b29a77';
 oval(animal,skin,0,.40,0,.16,.35,.15);
 for(let j=0;j<4;j++)oval(animal,'#897256',0,.28+j*.092,-.12,.128,.025,.054);
 const head=group(animal,0,.71,.05);oval(head,skin,0,0,0,.157,.14,.16);
 for(const s of [-1,1]){
  oval(head,'#493f34',s*.089,.035,.115,.060,.057,.039);
  oval(head,eye,s*.09,.039,.148,.024,.023,.015);
  oval(head,skin,s*.139,.074,-.04,.045,.052,.043);
  oval(animal,skin,s*.135,.42,.10,.041,.124,.043);
  oval(body,skin,s*.095,.085,.056,.071,.085,.124);
 }
 oval(head,'#c8b89b',0,-.024,.150,.070,.058,.091);oval(head,dark,0,-.002,.223,.032,.021,.022);
 line(animal,skin,[[0,.17,-.06],[0,.08,-.24],[.07,-.02,-.45],[.14,-.03,-.62]],[.067,.052,.038,.01]);
 return(t)=>{animal.rotation.x=.15+.46*Math.max(0,Math.sin(t*.80));head.rotation.y=.72*Math.sin(t*1.15);};
}
export function southRange(scene){
 const land=group(scene),tracks=[],targets=new Map(),rng=randomSource(831);
 function post(x,z,h){rod(land,'#79684d',[x,0,z],[x,h,z],.078,.06,7);}
 function fence(x1,z1,x2,z2,h){
  const n=Math.ceil(Math.hypot(x2-x1,z2-z1)/2.8);
  for(let i=0;i<=n;i++)post(x1+(x2-x1)*i/n,z1+(z2-z1)*i/n,h);
  for(const y of [.34,h*.67,h])rod(land,'#706751',[x1,y,z1],[x2,y,z2],.027,.027,5);
 }
 const stone=new T.DodecahedronGeometry(1,0);
 for(const s of southSites){
  const cx=s.center,water=['flamingo','hippo'].includes(s.id),catArea=['lion','cheetah'].includes(s.id);
  fence(cx-6.85,13.7,cx-6.85,33,2.9);fence(cx-6.85,33,cx+6.85,33,2.9);
  if(s===southSites.at(-1))fence(cx+6.85,13.7,cx+6.85,33,2.9);
  if(!catArea)fence(cx-6.85,13.7,cx+6.85,13.7,1.11);
  if(catArea){
   // A clear viewing panel faces the boardwalk. Mesh encloses both sides and the rear.
   for(const x of [cx-6.85,cx+6.85])post(x,13.7,2.90);
   for(const y of [.14,2.9])rod(land,'#625f50',[cx-6.85,y,13.7],[cx+6.85,y,13.7],.048,.048);
   const glass=new T.Mesh(new T.PlaneGeometry(13.70,2.76),new T.MeshBasicMaterial({color:'#b4dace',transparent:true,opacity:.047,depthWrite:false,side:T.DoubleSide}));
   glass.position.set(cx,1.52,13.7);scene.add(glass);
   const coords=[];for(let x=cx-6.85;x<cx+6.86;x+=.31)coords.push(x,.1,33,x,2.90,33);
   for(let y=.18;y<2.9;y+=.31){coords.push(cx-6.85,y,33,cx+6.85,y,33);for(const x of [cx-6.85,cx+6.85])coords.push(x,y,13.7,x,y,33);}
   for(let z=13.7;z<33;z+=.31)for(const x of [cx-6.85,cx+6.85])coords.push(x,.10,z,x,2.9,z);
   const wire=new T.BufferGeometry();wire.setAttribute('position',new T.Float32BufferAttribute(coords,3));scene.add(new T.LineSegments(wire,new T.LineBasicMaterial({color:'#655d4c',transparent:true,opacity:.26})));
  }
  oval(land,water?'#91a18d':s.id==='meerkat'?'#c9ad7f':'#b2a372',cx,-.07,22,6.65,.155,9.35);
  if(water)oval(land,'#759c94',cx,.01,19.75,5.75,.13,4.9);
  tree(land,cx-3.1,29,1.65+rng()*.8);
  tree(land,cx+4.0,36+rng()*3,2.25+rng());
  tree(land,cx-4.8,47+rng()*5,2.55+rng());
  for(let k=0;k<14;k++){
   const bx=cx-5.8+rng()*11.6,bz=23+rng()*8;
   oval(land,k%2?'#828956':'#98985f',bx,.19,bz,.32+rng()*.37,.18+rng()*.22,.43+rng()*.26);
  }
  for(let j=0;j<9;j++){
   const m=piece(land,stone,water?'#a59a80':'#988975',cx-5.8+rng()*11.6,.16,25+rng()*5);m.scale.set(.41+rng(),.36+rng()*.80,.51+rng());
   if(water)for(let k=0;k<3;k++)rod(land,'#86915a',[m.position.x+k*.11,0,m.position.z],[m.position.x+.14+k*.11,1+rng(),m.position.z],.029,.014,5);
  }
  if(s.id==='meerkat')for(const x of [-2.5,0,2.5]){oval(land,'#bb9a6c',cx+x,.04,15.95,.99,.32,.83);oval(land,'#65543e',cx+x+.36,.23,15.62,.26,.061,.20);}
  for(let i=0;i<s.count;i++){
   const root=group(scene),body=group(root),id=s.id;if(i===0)root.userData.habitId=id;
   const pose=id==='lion'||id==='cheetah'?cat(body,id==='lion'):id==='rhino'||id==='hippo'?heavy(body,id==='hippo'):id==='meerkat'?sentinel(body):bird(body,id==='flamingo');
   const joints=[];body.traverse(o=>{if(o.isGroup&&!o.children.some(k=>k.geometry?.attributes.color))joints.push(o);});for(const j of joints)batch(j);
   const focusHeight={lion:1.24,cheetah:1.23,hippo:1.05,rhino:1.28,meerkat:.65,ostrich:1.72,flamingo:1.38}[id];
   tracks.push((t,viewer,yaw)=>{
    const a=t*(id==='hippo'?.095:.16)+i*2.45+.47*Math.sin(t*.27+i),dist=id==='meerkat'?0:s.count===1?2.5:.75;
    const x=cx+(i-(s.count-1)/2)*2.5+dist*Math.sin(a);
    const z=id==='meerkat'?15.95:(id==='hippo'?18.45:17.8)+.75*Math.cos(a);
    root.position.set(x,id==='meerkat'?.34:id==='hippo'?-.36+.12*Math.cos(t*.73):.10,z);
    root.rotation.y=id==='meerkat'?Math.PI+.25*Math.sin(i+t*.6):Math.atan2(dist*Math.cos(a),-.75*Math.sin(a));
    if(viewer){const dx=x-viewer.x,dz=z-viewer.z;root.visible=Math.hypot(dx,dz)<65&&-dx*Math.sin(yaw)-dz*Math.cos(yaw)>-4;}
    if(root.visible)pose(t+i,t*(id==='hippo'?1.2:2.45)+i);
    if(i===0)targets.set(id,{x,y:root.position.y+focusHeight,z});
   });
  }
 }
 batch(land,40);return {targets,update(t,viewer,yaw){for(const f of tracks)f(t,viewer,yaw);}};
}
