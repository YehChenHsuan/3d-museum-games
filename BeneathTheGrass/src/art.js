import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {random,clamp} from './world.js';
export const V=(x,y,z)=>new T.Vector3(x,y,z);
const paints=new Map();
export function paint(color,shine=.78){
  const key=color+':'+shine;
  if(!paints.has(key)){
    // 物理材質：亮面甲殼加清漆光澤，霧面表皮加柔和絨光，讓生物更有質感
    const gloss=shine<.45;
    paints.set(key,new T.MeshPhysicalMaterial({color,roughness:shine,clearcoat:gloss?.65:0,clearcoatRoughness:.18,sheen:gloss?0:.22,sheenRoughness:.75,sheenColor:new T.Color(color).lerp(new T.Color('#fff4d8'),.45)}));
  }return paints.get(key);
}
export function joint(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
export function put(p,g,m,x=0,y=0,z=0){const mesh=new T.Mesh(g,typeof m==='string'?paint(m):m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;p.add(mesh);return mesh;}
const sphere=new T.SphereGeometry(1,32,22);
export function oval(p,m,x,y,z,a,b,c){const s=put(p,sphere,m,x,y,z);s.scale.set(a,b,c);return s;}
// 小石子、草籽這類小東西用面數少的球就夠了（遠看一樣圓），整片場景省下大量三角形
const pebble=new T.SphereGeometry(1,12,8);
export function grain(p,m,x,y,z,a,b,c){const s=put(p,pebble,m,x,y,z);s.scale.set(a,b,c);return s;}
export function taper(p,m,pts,radii,sides=9){
  const centers=pts.map(pt=>Array.isArray(pt)?V(...pt):pt);const pos=[],uv=[],ix=[];
  for(let i=0;i<centers.length;i++){
    const axis=centers[Math.min(i+1,centers.length-1)].clone().sub(centers[Math.max(0,i-1)]).normalize();
    const base=(Math.abs(axis.y)>.92?V(1,0,0):V(0,1,0)).cross(axis).normalize(),side=axis.clone().cross(base);
    for(let j=0;j<=sides;j++){
      const theta=j/sides*Math.PI*2,v=centers[i].clone().addScaledVector(base,Math.cos(theta)*radii[i]).addScaledVector(side,Math.sin(theta)*radii[i]);
      pos.push(v.x,v.y,v.z);uv.push(j/sides,i/(centers.length-1));
      if(i&&j){const d=i*(sides+1)+j,b=d-sides-1;ix.push(b-1,b,d-1,b,d,d-1);}
    }
  }
  return put(p,geometry(pos,uv,ix),m);
}
export function geometry(pos,uv,ix,colors){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
// 把靜態零件合併成少數幾個網格以減少繪製次數。
// chunk>0 時再依位置切成一格一格（chunk 公尺見方），走到哪裡只畫看得到的那幾格，遠處和背後的就不畫。
const mid=new T.Vector3();
export function mergeStatic(parent,chunk=0){
  const mats=new Map();for(const m of [...parent.children]){if(!m.isMesh)continue;
    m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);
    let key=m.material;
    if(chunk){g.computeBoundingBox();g.boundingBox.getCenter(mid);key=[m.material,Math.floor(mid.x/chunk),Math.floor(mid.z/chunk)];}
    const id=chunk?key.map(k=>typeof k==='object'?k.uuid:k).join():key;
    const e=mats.get(id)??{mat:m.material,geos:[]};e.geos.push(g);mats.set(id,e);parent.remove(m);
  }for(const {mat,geos} of mats.values()){put(parent,mergeGeometries(geos),mat);geos.forEach(g=>g.dispose());}
}
function noiseMap(seed,n){
  const rng=random(seed),data=Array.from({length:n*n},()=>rng());
  return (x,y)=>{x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
    const at=(p,q)=>data[((p%n+n)%n)+n*((q%n+n)%n)];
    return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;
  };
}
export function textured(kind){
  const size=512,c=document.createElement('canvas');c.width=c.height=size;const cx=c.getContext('2d'),im=cx.createImageData(size,size);
  const rng=random(4621),wide=noiseMap(61,5),medium=noiseMap(171,24),fine=noiseMap(181,92);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,n=wide(u,v)*.41+medium(u,v)*.26+fine(u,v)*.18+rng()*.15;
    let a,b,c;
    if(kind==='earth'){a=30+n*111;b=20+n*89;c=16+n*62;}
    else if(kind==='bark'){const ridge=Math.pow(Math.abs(Math.sin(u*37+wide(u,v)*4+medium(u,v)*.7)),4);a=47+n*109+ridge*21;b=27+n*79+ridge*15;c=18+n*55+ridge*10;}
    else {const rib=Math.pow(.5+.5*Math.cos(2*Math.PI*(u*17+.22*Math.sin(v*5))),15),mid=Math.exp(-Math.abs(u-.5)*81);
      a=54+n*54+rib*24+mid*46;b=81+n*64+rib*27+mid*43;c=28+n*37+rib*9+mid*13;}
    const k=4*(y*size+x);im.data[k]=clamp(a,0,255);im.data[k+1]=b;im.data[k+2]=c;im.data[k+3]=255;
  }
  cx.putImageData(im,0,0);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map;
}
export function shadowTexture(){
  const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,2,32,32,32);
  g.addColorStop(0,'#ffffff');g.addColorStop(.42,'#ffffffa0');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color:'#24170e',transparent:true,depthWrite:false,opacity:.51,polygonOffset:true,polygonOffsetFactor:-2});
}

