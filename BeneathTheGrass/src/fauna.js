import * as T from 'three';
import {V,paint,put,joint,oval,taper,geometry,mergeStatic,shadowTexture} from './art.js';
import {antPose,bugPose,snailPose,wormPoint,height} from './world.js';
import {surface} from './surfaces.js';
const amber=paint('#682e1a',.31),wine=paint('#391d19',.32),black=paint('#201e1a',.24),sepia=paint('#623f26',.37);
const eye=paint('#12140f',.12),shade=shadowTexture();
function shadow(p,w,l){const o=new T.Mesh(new T.PlaneGeometry(w,l),shade);o.rotation.x=-Math.PI/2;o.position.y=.015;p.add(o);}
function limb(body,side,k,beetle=false){
  const z=(k-1)*(beetle?.28:.29),out=beetle?.46:.53,root=joint(body,side*(beetle?.29:.111),beetle?.19:.35,z);
  const fore=(k-1)*.25;
  taper(root,beetle?black:sepia,[[0,0,0],[side*out*.52,.11,fore*.36],[side*out,-.08,fore*.81],[side*out*1.17,beetle?-.18:-.325,fore],[side*out*1.28,beetle?-.18:-.325,fore+.09]],[.046,.043,.032,.019,.006],7);
  return {root,side,k};
}
function feeler(body,s,x,y,z,reach,mat){
  const g=joint(body,s*x,y,z);
  taper(g,mat,[[0,0,0],[s*.09,.13,reach*.32],[s*.19,.19,reach*.58],[s*.28,.105,reach*.79],[s*.30,.075,reach]],[.031,.028,.024,.021,.013],8);return g;
}
function ant(scene,i){
  const root=joint(scene),body=joint(root),legs=[],feel=[];
  shadow(root,1.2,2.15);root.scale.setScalar(.89+[0,.09,.03][i%3]);
  oval(body,surface('chitin'),0,.405,-.51,.245,.23,.445);
  oval(body,amber,0,.42,-.15,.096,.115,.14);oval(body,amber,0,.445,.10,.155,.19,.285);
  oval(body,amber,0,.455,.45,.238,.188,.232);
  for(const s of [-1,1]){
    oval(body,eye,s*.196,.50,.485,.053,.049,.055);
    taper(body,wine,[[s*.13,.41,.60],[s*.17,.38,.75],[s*.065,.4,.81]],[.065,.044,.008],8);
    feel.push(feeler(body,s,.09,.555,.573,.60,sepia));
    for(let k=0;k<3;k++)legs.push(limb(body,s,k));
  }
  if(i%2===0){
    const pts=[-.05,0,0,-.24,.24,.02,-.19,.55,.005,.02,.79,.03,.16,.51,.01,.24,.20,0];
    const uv=[.45,0,0,.25,.10,.66,.5,1,.84,.62,1,.24];
    const leaf=put(body,geometry(pts,uv,[0,1,2,0,2,3,0,3,4,0,4,5]),new T.MeshStandardMaterial({color:i%3?'#97a545':'#b67338',roughness:.8,side:T.DoubleSide}),0,.40,.75);leaf.rotation.set(-.35,.5,.39);
  }
  mergeStatic(body);
  return t=>{
    const p=antPose(t,i);root.position.set(p.x,height(p.x,p.z),p.z);root.rotation.y=p.yaw;
    const swing=t*7.4+i;body.position.y=.017*Math.sin(swing*2);
    for(const {root:g,side,k} of legs){const ph=swing+((k+(side>0?1:0))%2)*Math.PI;
      g.rotation.y=.24*Math.sin(ph)*side;g.rotation.z=.12*Math.max(0,Math.cos(ph))*side;}
    feel.forEach((g,j)=>{g.rotation.y=.15*Math.sin(t*3.8+i+j*2);g.rotation.x=.1*Math.cos(t*3.1+j);});
    return V(p.x,root.position.y+.47,p.z);
  };
}
function beetle(scene){
  const root=joint(scene),body=joint(root),legs=[];
  root.scale.setScalar(1.18);
  oval(body,black,0,.18,0,.47,.17,.67);
  const shell=new T.SphereGeometry(1,44,28,0,Math.PI*2,0,Math.PI*.5);
  const el=put(body,shell,surface('elytra'),0,.205,-.075);el.scale.set(.518,.505,.67);
  oval(body,black,0,.24,.48,.344,.227,.288);oval(body,black,0,.19,.70,.195,.152,.17);
  for(const s of [-1,1]){
    oval(body,'#ede8cd',s*.228,.32,.54,.089,.061,.10);
    oval(body,eye,s*.133,.229,.784,.049,.045,.046);feeler(body,s,.076,.24,.78,.19,black);
    for(let k=0;k<3;k++)legs.push(limb(body,s,k,true));
  }mergeStatic(body);
  return t=>{
    const p=bugPose(t);root.position.set(p.x,p.y+.032,p.z);root.rotation.order='YXZ';
    root.rotation.y=p.yaw;
    const u=p.z-1.75,v=p.x-3.1,gy=.22-.094*u,gx=.16*v-.075*Math.sign(v);
    root.rotation.x=-Math.atan(gy*Math.cos(p.yaw)+gx*Math.sin(p.yaw));
    root.rotation.z=Math.atan(gx*Math.cos(p.yaw)-gy*Math.sin(p.yaw));
    for(const {root:g,side,k} of legs){const phase=t*5.4+(k+(side>0?1:0))*Math.PI;g.rotation.y=side*.19*Math.sin(phase);g.rotation.z=side*.10*Math.max(0,Math.cos(phase));}
    return V(p.x,p.y+.46,p.z);
  };
}
function snail(scene){
  const root=joint(scene),body=joint(root),stalks=[],skin=surface('skin');
  shadow(root,1.55,3.0);oval(body,skin,0,.22,.03,.373,.214,1.19);
  oval(body,paint('#b6a57a',.46),0,.12,.09,.405,.099,1.19);
  oval(body,skin,0,.31,.85,.295,.246,.43);
  const shell=new T.SphereGeometry(1,88,56),vertices=shell.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i),r=Math.hypot(y,z);
    const phase=4.15*Math.log(r+.034)-Math.atan2(y,z)+.84;
    const whorl=1-.13*Math.exp(-16*(1-Math.cos(phase)));
    vertices.setXYZ(i,x*whorl+.095*(1-r),y*(1+.06*z),z);
  }
  shell.computeVertexNormals();put(body,shell,surface('shell'),0,.78,-.23).scale.set(.446,.716,.76);
  for(const s of [-1,1]){
    const g=joint(body,s*.14,.42,1.01);stalks.push(g);
    taper(g,skin,[[0,0,0],[s*.053,.23,.11],[s*.119,.51,.24]],[.048,.037,.029],9);
    oval(g,skin,s*.119,.51,.24,.057,.055,.051);oval(g,eye,s*.128,.526,.276,.029,.027,.022);
    taper(body,skin,[[s*.14,.29,1.13],[s*.235,.33,1.29],[s*.283,.34,1.39]],[.038,.029,.014],7);
  }mergeStatic(body);
  return t=>{const p=snailPose(t);root.position.set(p.x,height(p.x,p.z),p.z);root.rotation.y=p.yaw;
    body.scale.z=1+.018*Math.sin(t*2.5);for(let j=0;j<2;j++)stalks[j].rotation.z=.085*Math.sin(t*1.07+j*2);
    return V(p.x,root.position.y+.80,p.z);
  };
}
function worm(scene){
  const count=208,sides=14,pos=[],uv=[],ix=[],colors=[],rings=[];
  for(let i=0;i<=count;i++){
    const u=i/count,band=u>.61&&u<.765,groove=Math.max(0,Math.cos(u*Math.PI*2*47))**4;
    const r=(.015+.178*Math.sin(u*Math.PI)**.46)*(1-(band?.025:.085)*groove)*(band?1.09:1);
    rings.push(r);
    for(let j=0;j<=sides;j++){
      const a=j/sides*Math.PI*2,light=1-(band?.03:.13)*groove+.06*Math.sin(a*3+u*9);
      const color=new T.Color(band?'#bd927c':'#a36f60').multiplyScalar(light);
      colors.push(color.r,color.g,color.b);pos.push(0,0,0);uv.push(j/sides,u);
      if(i&&j){const d=i*(sides+1)+j,b=d-sides-1;ix.push(b-1,b,d-1,b,d,d-1);}
    }
  }
  const g=geometry(pos,uv,ix,colors),verts=g.attributes.position;
  const m=put(scene,g,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.44,clearcoat:.28,clearcoatRoughness:.34,side:T.DoubleSide}));
  m.frustumCulled=false;
  const circle=Array.from({length:sides+1},(_,j)=>[Math.cos(j/sides*Math.PI*2),Math.sin(j/sides*Math.PI*2)]);
  const step=t=>{
    let target;
    for(let i=0;i<=count;i++){
      const u=i/count,p=wormPoint(t,u),q=wormPoint(t,u+.003),dx=q.x-p.x,dz=q.z-p.z,mag=Math.hypot(dx,dz),r=rings[i]*(1+.085*Math.sin(12*u-t*2.35));
      const y=height(p.x,p.z)+r*.70;
      for(let j=0;j<=sides;j++){const [c,s]=circle[j];verts.setXYZ(i*(sides+1)+j,p.x+r*c*dz/mag,y+r*.83*s,p.z-r*c*dx/mag);}
      if(i===count/2)target=V(p.x,y,p.z);
    }verts.needsUpdate=true;g.computeVertexNormals();return target;
  };
  step.mesh=m;return step;
}
export function creatures(scene){
  const ants=Array.from({length:6},(_,i)=>ant(scene,i)),lady=beetle(scene),gastropod=snail(scene),annelid=worm(scene);
  let tracked=0,wormAt=null;
  return (t,visitor,holdAnt)=>{
    // 蚯蚓每格都要重算整條身體的形狀，離很遠時就沿用上一格
    const wormNear=!wormAt||Math.hypot(wormAt.x-visitor.x,wormAt.z-visitor.z)<26;
    const colony=ants.map(f=>f(t));
    if(!holdAnt){
      let closest=Infinity;
      colony.forEach((a,i)=>{const d=Math.hypot(a.x-visitor.x,a.z-visitor.z);if(d<closest){closest=d;tracked=i;}});
    }
    annelid.mesh.visible=wormNear;if(wormNear)wormAt=annelid(t);
    return {ant:colony[tracked],beetle:lady(t),snail:gastropod(t),worm:wormAt};
  };
}

