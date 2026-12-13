import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {randomSource} from './simulation.js';
import {microTexture} from '../../shared/render.js';
const palette=new Map();
export function material(color){
  if(!palette.has(color)){
    // 毛皮質感：柔光 sheen＋細毛凹凸；很深的顏色（眼睛、蹄、鼻頭）改用帶清漆的光澤材質
    const c=new T.Color(color),lum=.2126*c.r+.7152*c.g+.0722*c.b;
    palette.set(color,lum<.035?new T.MeshPhysicalMaterial({color,roughness:.32,clearcoat:.9,clearcoatRoughness:.12})
      :new T.MeshPhysicalMaterial({color,roughness:.86,sheen:.55,sheenRoughness:.55,sheenColor:c.clone().lerp(new T.Color('#fff6e6'),.55),bumpMap:microTexture(),bumpScale:.45}));
  }
  return palette.get(color);
}
// 面數適中的球：近看一樣平滑，整座動物園少畫一大半三角形
const sphere=new T.SphereGeometry(1,22,16);
export function piece(parent,geo,mat,x,y,z){
  const mesh=new T.Mesh(geo,typeof mat==='string'?material(mat):mat);mesh.position.set(x,y,z);
  mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
export function oval(parent,mat,x,y,z,rx,ry,rz){
  const m=piece(parent,sphere,mat,x,y,z);m.scale.set(rx,ry,rz);return m;
}
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
export function rod(parent,mat,a,b,r1,r2,sides=10){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),line=end.clone().sub(start),mid=start.clone().lerp(end,.5);
  const m=piece(parent,new T.CylinderGeometry(r2,r1,line.length(),Math.max(sides,10)),mat,...mid.toArray());
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),line.normalize());return m;
}
// Merge stationary pieces within each joint; preserve the independent joints.
// chunk>0：大場景再依位置切成一格一格（chunk 公尺見方），鏡頭看不到的那幾格就不畫。
const mid=new T.Vector3();
export function batch(parent,chunk=0){
  const batches=new Map();
  for(const m of [...parent.children]){
    if(!m.isMesh)continue;
    m.updateMatrix();
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
    g.applyMatrix4(m.matrix);
    for(const attr of Object.keys(g.attributes))if(!['position','normal','uv'].includes(attr))g.deleteAttribute(attr);
    let key=m.material.uuid;
    if(chunk){g.computeBoundingBox();g.boundingBox.getCenter(mid);key+=','+Math.floor(mid.x/chunk)+','+Math.floor(mid.z/chunk);}
    if(!batches.has(key))batches.set(key,{mat:m.material,geos:[]});
    batches.get(key).geos.push(g);parent.remove(m);
  }
  for(const {mat,geos} of batches.values()){
    const geo=mergeGeometries(geos);piece(parent,geo,mat,0,0,0);
    for(const g of geos)g.dispose();
  }
}
function hideTexture(kind){
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const ctx=c.getContext('2d'),pixels=ctx.createImageData(c.width,c.height),rng=randomSource(293);
  const seeds=[];
  for(let j=0;j<5;j++)for(let i=0;i<10;i++)seeds.push([i*52+rng()*28,j*51+rng()*33,Math.floor(rng()*26)]);
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
    let rgb;
    if(kind==='giraffe'){
      let near=1e6,next=1e6,warm=0;
      for(const [sx,sy,s] of seeds){
        let dx=Math.abs(x-sx),dy=Math.abs(y-sy);dx=Math.min(dx,512-dx);dy=Math.min(dy,256-dy);
        const d=dx*dx+dy*dy;if(d<near){next=near;near=d;warm=s;}else if(d<next)next=d;
      }
      const edge=Math.min(1,Math.max(0,(Math.sqrt(next)-Math.sqrt(near)-1.7)/2.8));
      rgb=[229+(145+warm-229)*edge,193+(83+warm-193)*edge,133+(42+warm*.65-133)*edge];
    }else{
      const theta=y/256*Math.PI*2, wave=x/512*Math.PI*2*11+1.8*Math.sin(theta*2+x*.008)+.55*Math.sin(theta*4-x*.03);
      const stripe=Math.sin(wave)+.25*Math.cos(theta*3+x*.015);
      const tone=Math.max(0,Math.min(1,stripe*7+.55));
      rgb=[51+179*tone,48+174*tone,43+162*tone];
    }
    const k=(y*512+x)*4;
    pixels.data[k]=rgb[0];pixels.data[k+1]=rgb[1];pixels.data[k+2]=rgb[2];pixels.data[k+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
  return new T.MeshPhysicalMaterial({map:tex,roughness:.9,sheen:.5,sheenRoughness:.55,sheenColor:new T.Color('#fff3dc'),bumpMap:microTexture(),bumpScale:.45});
}
const hides={};
let shadowMat;
export function softPatch(color,opacity){
  const c=document.createElement('canvas');c.width=c.height=64;
  const ctx=c.getContext('2d'),fade=ctx.createRadialGradient(32,32,1,32,32,32);
  fade.addColorStop(0,'rgba(255,255,255,1)');fade.addColorStop(.48,'rgba(255,255,255,.72)');fade.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
  return new T.MeshBasicMaterial({color,map:new T.CanvasTexture(c),transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
}
function loft(parent,mat,rings){
  const pos=[],uv=[],idx=[],n=24;
  rings.forEach(([z,cy,rx,ry],i)=>{
    for(let j=0;j<=n;j++){
      const a=j/n*Math.PI*2;pos.push(rx*Math.sin(a),cy+ry*Math.cos(a),z);uv.push(i/(rings.length-1),j/n);
      if(i&&j){const d=i*(n+1)+j,c=d-1,b=d-(n+1),a0=b-1;idx.push(a0,c,b,b,c,d);}
    }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return piece(parent,g,mat,0,0,0);
}
function tube(parent,mat,points,radii){
  for(let i=1;i<points.length;i++){
    rod(parent,mat,points[i-1],points[i],radii[i-1],radii[i]);
    oval(parent,mat,...points[i],radii[i],radii[i],radii[i]);
  }
}
export function animalModel(scene,a){
  const id=a.site.id,isG=id==='giraffe',isE=id==='elephant';
  const hide=isE?material('#8c8377'):(hides[id]??=hideTexture(id));
  const legMat=isG?'#cc9d62':isE?'#8c8377':'#ded3b9';
  const dark=isE?'#776d63':isG?'#70482b':'#3d3935';
  const root=group(scene),body=group(root);root.scale.setScalar(a.scale);if(a.i===0)root.userData.habitId=id;
  shadowMat??=softPatch('#443c29',.45);
  const contact=new T.Mesh(new T.PlaneGeometry(isE?2.65:1.65,isE?4.35:isG?3.35:2.55),shadowMat);
  contact.rotation.x=-Math.PI/2;contact.position.y=.012;contact.renderOrder=1;root.add(contact);
  const hip=isG?2.26:isE?1.55:1.05, length=isG?1.27:isE?1.66:.98, width=isG?.50:isE?.84:.42;
  const h=isG?.65:isE?.86:.5;
  loft(body,hide,[[-1.13,.02,.01,.02],[-1,-.01,.64,.66],[-.73,0,.95,.95],[-.24,.01,1,1],[.28,.03,1,.98],[.70,.10,.87,.97],[.97,.15,.62,.69],[1.1,.16,.02,.02]].map(([z,y,w,r])=>[z*length,hip+y+(isG?.14*z:0),width*w,h*r]));
  const legs=[];
  for(const side of [-1,1])for(const front of [-1,1]){
    const height=hip+(isG?front*.13:0), upper=height*(isE?.51:.48),lower=height-upper;
    const leg=group(body,side*width*.67,height,front*length*.69),knee=group(leg,0,-upper,0);
    const r=isE?.235:isG?.132:.127;
    oval(leg,hide,0,-upper*.24,-front*.035,r*1.20,upper*.47,r*1.39);
    rod(leg,legMat,[0,-upper*.30,0],[0,-upper,front*.02],r,r*.67);
    oval(knee,legMat,0,0,0,r*.73,r*.79,r*.80);
    rod(knee,legMat,[0,0,0],[0,-lower+.10,0],r*.65,r*(isE?.83:.48));
    if(id==='zebra')for(let j=0;j<3;j++)rod(knee,dark,[0,-lower*(.2+j*.18),0],[0,-lower*(.27+j*.18),0],r*(.65-j*.03),r*(.64-j*.03));
    oval(knee,isE?'#81776b':'#51483d',0,-lower+.08,.04,r*(isE?1.04:.85),.095,r*1.27);
    legs.push({leg,knee,side,front,offset:(side>0?Math.PI:0)+(front>0?1.12:0)});
  }
  const neck=group(body,0,hip+(isG?.28:isE?.24:.21),length*.73);
  let head,ears=[],trunk,neckLength;
  if(isE){
    head=group(neck,0,.14,.38);
    oval(head,hide,0,0,0,.59,.68,.59);
    for(const s of [-1,1]){
      const ear=group(head,s*.42,.15,-.1);
      // Broad African elephant pinna, tapering into a lower lobe.
      const shape=new T.Shape();shape.moveTo(0,.32);shape.bezierCurveTo(.43,.54,.85,.51,.86,.16);shape.bezierCurveTo(.92,-.19,.55,-.47,.36,-.64);shape.quadraticCurveTo(.12,-.75,0,-.26);shape.closePath();
      const geo=new T.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelThickness:.035,bevelSize:.04,bevelSegments:2,steps:1});
      const m=piece(ear,geo,'#938579',0,0,0);m.scale.x=s;ear.rotation.y=s*.45;ears.push(ear);
      tube(head,'#e5d6b1',[[s*.31,-.18,.41],[s*.37,-.39,.64],[s*.40,-.44,.88],[s*.41,-.33,1.0]],[.10,.078,.049,.009]);
    }
    trunk=group(head,0,.06,.47);
    tube(trunk,hide,[[0,0,0],[0,-.31,.16],[.02,-.66,.17],[.05,-1,.12],[.09,-1.31,.16],[.12,-1.49,.31],[.12,-1.46,.41]],[.245,.205,.168,.133,.103,.083,.059]);
  }else{
    neckLength=isG?1.80:.57;
    const neckSkin=loft(neck,hide,[[0,0,.37,.38],[neckLength*.22,0,.32,.33],[neckLength*.60,0,.225,.24],[neckLength,0,isG?.14:.21,isG?.16:.21]]);
    neckSkin.rotation.x=-Math.PI/2;
    for(let k=0;k<(isG?11:8);k++){
      const f=k/(isG?11:8),r=.29*(1-f)+.15*f;
      oval(neck,dark,0,f*neckLength,-r,.046,.115,isG?.065:.105);
    }
    head=group(neck,0,neckLength,0);
    loft(head,isG?'#c49861':hide,[[-.23,.08,.02,.02],[-.15,.07,.20,.23],[.06,.02,.23,.24],[.27,-.07,.17,.17],[.48,-.12,.14,.12],[.54,-.12,.035,.08]]);
    oval(head,isG?'#99714c':'#514d48',0,-.13,.46,.157,.125,.145);
    for(const s of [-1,1]){
      const ear=group(head,s*.15,.16,-.04);ear.rotation.z=-s*(isG?.93:.42);
      oval(ear,isG?'#c49a67':'#beb3a0',0,.13,0,.071,.19,.065);
      oval(ear,'#8d7461',0,.155,.042,.038,.12,.031);
      if(isG){rod(head,'#b88b56',[s*.101,.21,-.075],[s*.118,.445,-.09],.046,.038);oval(head,dark,s*.118,.46,-.09,.062,.062,.06);}
    }
  }
  for(const s of [-1,1]){
    const ex=isE?.48:.18,ey=isE?.10:.091,ez=isE?.29:.145;
    oval(head,'#302c27',s*ex,ey,ez,isE?.077:.040,isE?.062:.040,isE?.068:.042);
    if(!isE)oval(head,'#4c3c32',s*.101,-.09,.549,.033,.025,.016);
  }
  const tail=group(body,0,hip+.11,-length*.96);
  tube(tail,legMat,[[0,0,0],[0,-.30,-.18],[0,-.68,-.23],[.015,-.86,-.23]],[.065,.052,.034,.021]);
  oval(tail,dark,.015,-.86,-.23,.077,.17,.075);
  root.traverse(o=>{if(o.isGroup) o.userData.batch=true;});
  const joints=[];root.traverse(o=>{if(o!==root&&o.userData.batch)joints.push(o);});for(const j of joints)batch(j);
  return function animate(t){
    root.position.set(a.x,0,a.z);root.rotation.y=a.angle;const stride=Math.min(1,a.speed),p=a.phase;
    const drink=a.activity==='drink'?a.pose:0,feed=a.activity==='feed'?a.pose:0;
    body.position.y=Math.sin(2*p)*.027*stride+Math.sin(t*1.5+a.i)*.009-(isG?.34*drink:0);
    for(const {leg,knee,side,front,offset} of legs){
      const swing=Math.sin(p+offset);
      leg.rotation.x=swing*(isE?.23:.30)*stride;
      knee.rotation.x=Math.max(0,Math.cos(p+offset))*(front>0?.30:-.39)*stride;
      leg.rotation.z=isG?side*drink*(front>0?.63:.17):0;
    }
    if(isG){
      neck.rotation.x=.29+Math.sin(p)*.025*stride+drink*2.40-feed*.12;
      head.rotation.x=-.20-drink*1.45+Math.sin(t*2)*feed*.075;
    }else if(isE){
      neck.rotation.x=.04+drink*.25+feed*.13;
      trunk.rotation.x=-.04+Math.sin(t*1.25+a.i)*(.11+.10*feed)-drink*.12;
      trunk.rotation.z=Math.sin(t*.96+a.i)*.105;
      ears.forEach((e,i)=>e.rotation.y=(i?1:-1)*(.43+.12*Math.sin(t*1.9+a.i)));
    }else{
      neck.rotation.x=.55+Math.max(drink,feed)*1.63+Math.sin(p)*stride*.045;
      head.rotation.x=-.33+Math.max(drink,feed)*.05;
    }
    tail.rotation.z=Math.sin(t*1.8+a.i)*.18;tail.rotation.x=.09+Math.cos(t*1.4)*.08;
  };
}

