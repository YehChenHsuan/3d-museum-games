import * as T from 'three';
import {V,joint,put,oval,grain,paint,taper,geometry,mergeStatic,textured} from './art.js';
import {random,height,center,pond,rocks,leafPoint,clamp,smooth} from './world.js';
const rng=random(19827),between=(a,b)=>a+(b-a)*rng();
function arch(z,a){
  const edge=3.85+.12*Math.sin(z*1.3),x=center(z)+Math.cos(a)*edge;
  const base=height(center(z),z);
  return V(x,base+.17+Math.sin(a)*(3.38+.15*Math.cos(z*.84))+.13*Math.sin(a*4+z*.87)*Math.sin(a),z);
}
function roofLeaf(p,mat,vein,length,width,point){
  const pos=[],uv=[],idx=[],ns=38,nv=10;
  function sample(t,v){
    const edge=Math.pow(Math.max(.0001,Math.sin(Math.PI*t)),.66)*(1+.033*Math.sin(t*113)+.024*Math.sin(t*47));
    return point((t-.5)*length,v*width*edge);
  }
  for(let i=0;i<=ns;i++)for(let j=0;j<=nv;j++){
    const t=i/ns,v=j/nv*2-1,P=sample(t,v);pos.push(P.x,P.y,P.z);uv.push(j/nv,t);
    if(i&&j){const d=i*(nv+1)+j,b=d-nv-1;idx.push(b-1,d-1,b,b,d-1,d);}
  }
  put(p,geometry(pos,uv,idx),mat);
  const rib=Array.from({length:22},(_,i)=>{const q=sample(i/21,0);return [q.x,q.y+.025,q.z];});
  taper(p,vein,rib,rib.map((_,i)=>.073*(1-i/22)+.008),7);
  for(let i=1;i<10;i++)for(const side of [-1,1]){
    const t=i/11;const pts=[sample(t,0),sample(t+.034,side*.51),sample(t+.063,side*.90)].map(q=>[q.x,q.y+.021,q.z]);taper(p,vein,pts,[.025,.018,.004],5);
  }
}
function makeSky(scene){
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;void main(){vec3 n=normalize(d);float h=smoothstep(-.05,.8,n.y);
      vec3 c=mix(vec3(.84,.86,.64),vec3(.42,.69,.73),h);
      float s=max(dot(n,normalize(vec3(-.48,.63,-.44))),0.);
      c+=vec3(.18,.12,.055)*pow(s,11.)+vec3(.32,.25,.17)*smoothstep(.995,.999,s);
      gl_FragColor=vec4(c,1.);}`});
  // 天空跟著鏡頭走，半徑小一點，鏡頭的可視距離就能縮短（遠處本來就被霧遮住）
  const sky=new T.Mesh(new T.SphereGeometry(45,32,16),m);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);return sky;
}
function blades(scene,mat,solids){
  // 依位置分成幾塊，鏡頭看不到的那幾塊就不畫
  const chunks=new Map();let pos,uv,idx,colors;
  const pick=(x,z)=>{const k=Math.floor(x/24)+','+Math.floor(z/22);if(!chunks.has(k))chunks.set(k,{pos:[],uv:[],idx:[],colors:[]});({pos,uv,idx,colors}=chunks.get(k));};
  function blade(x,z,y,len,wide,ang,lean,hue,bow=0){
    pick(x,z);const off=pos.length/3,ca=Math.cos(ang),sa=Math.sin(ang),tw=between(-.6,.6),sway=between(-.17,.17);
    const col=new T.Color().setHSL(hue,.25+ rng()*.12,.58+rng()*.16);
    for(let i=0;i<=12;i++){
      const t=i/12,r=wide*(1-t**1.48)*(.71+.29*Math.sin(t*Math.PI))+.004,phi=ang+tw*t;
      const bend=lean*Math.pow(t,1.68),px=x+ca*bend-sa*sway*len*t*t,pz=z+sa*bend+ca*sway*len*t*t;
      for(let j=0;j<5;j++){
        const s=j/2-1,fold=(1-Math.abs(s))*.21*r;
        pos.push(px-Math.sin(phi)*r*s+ca*fold,y+len*t-len*.18*t**3-bow*t**2.6+.04*r*Math.abs(s),pz+Math.cos(phi)*r*s+sa*fold);
        uv.push(j/4,t);const light=.60+.53*t+.06*(j===2);colors.push(col.r*light,col.g*light,col.b*light);
        if(i&&j){const d=off+i*5+j;idx.push(d-6,d-1,d-5,d-5,d-1,d);}
      }
    }
  }
  for(let i=0;i<580;i++){
    const x=between(-31,31),z=between(-46,29);
    if((Math.abs(x)<5.0&&z<17&&z> -85)||(Math.abs(x)<7.3&&z< -11&&z> -30))continue;
    if(Math.hypot((x-pond.x)/pond.rx,(z-pond.z)/pond.rz)<1.28)continue;
    if(rocks.some(r=>Math.hypot(x-r.x,z-r.z)<r.r+.4))continue;
    const base=height(x,z)-.08,ang=rng()*Math.PI*2;
    for(let j=0;j<4;j++)blade(x+between(-.22,.22),z+between(-.23,.23),base,between(4.4,12.5),between(.14,.52),ang+j*1.91,between(.9,4.1),between(.19,.26));
    if(Math.abs(x)<12&&z> -35&&z<17)solids.push({x,z,r:.34});
  }
  // Isolated close blades frame the path without blocking its central sightline.
  for(const [x,z,ang] of [[-4.45,11,2.1],[4.4,6,.58],[-4.9,-2,2.85],[4.3,-9,-.7],[-5.5,15,3.1]]){
    for(let j=0;j<3;j++)blade(x,z,height(x,z)-.05,between(5.8,9.5),between(.24,.45),ang+j*.48,between(1.5,3.2),between(.2,.25));
    solids.push({x,z,r:.46});
  }
  for(const [x,z,angle,len,lean] of [[-4.6,9.5,.09,8.5,6.8],[5.1,4.3,3.26,9.1,7.9],[-4.7,-1.9,.22,7.9,6.1],[-5,14.9,-.21,9.2,5.9]]){
    blade(x,z,height(x,z),len,.52,angle,lean,.225,len*.41);
    solids.push({x,z,r:.3});
  }
  for(const c of chunks.values()){
    const g=geometry(c.pos,c.uv,c.idx,c.colors);g.computeBoundingSphere();g.boundingSphere.radius+=.6;// 風吹擺動的空間
    put(scene,g,mat);
  }
}
export function makeHabitat(scene){
  const sky=makeSky(scene);
  const soil=textured('earth'),wood=textured('bark'),green=textured('leaf');
  const groundmat=new T.MeshStandardMaterial({map:soil,bumpMap:soil,bumpScale:.085,roughness:.96,vertexColors:true});
  const bark=new T.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.065,roughness:.85,side:T.DoubleSide});
  const leafmat=new T.MeshStandardMaterial({map:green,vertexColors:true,side:T.DoubleSide,roughness:.65});
  const wind={value:0};
  leafmat.onBeforeCompile=s=>{s.uniforms.grassClock=wind;s.vertexShader='uniform float grassClock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=uv.y*uv.y*.19*sin(position.z*.39+grassClock*.74); transformed.z+=uv.y*uv.y*.11*cos(position.x*.51+grassClock*.63);');};
  const solids=[],staticWorld=joint(scene);
  {
    // 地面先整片算好（法線才連續、接縫看不出來），再切成 4×4 塊，只畫看得到的
    const pos=[],uv=[],idx=[],colors=[],nx=130,nz=232,w=nx+1;
    for(let iz=0;iz<=nz;iz++)for(let ix=0;ix<=nx;ix++){
      const x=-38+76*ix/nx,z=-98+128*iz/nz;pos.push(x,height(x,z),z);uv.push(x/3.1,z/3.1);
      const path=1-smooth(.5,3.8,Math.abs(x-center(z))),n=.65+.24*Math.sin(x*.83+z*.38)*Math.sin(z*.65)+rng()*.13;
      colors.push(n+.34*path,n*.83+.29*path,n*.65+.22*path);
      if(ix&&iz){const d=iz*w+ix,b=d-w;idx.push(b-1,d-1,b,b,d-1,d);}
    }
    const whole=geometry(pos,uv,idx,colors),attrs=['position','normal','uv','color'].map(k=>[k,whole.getAttribute(k)]);
    for(let z0=0;z0<nz;z0+=58)for(let x0=0;x0<nx;x0+=33){
      const z1=Math.min(nz,z0+58),x1=Math.min(nx,x0+33),cw=x1-x0+1,part=new T.BufferGeometry(),ci=[];
      for(const [k,a] of attrs){const out=[];for(let iz=z0;iz<=z1;iz++)for(let ix=x0;ix<=x1;ix++){const v=iz*w+ix;for(let c=0;c<a.itemSize;c++)out.push(a.array[v*a.itemSize+c]);}part.setAttribute(k,new T.Float32BufferAttribute(out,a.itemSize));}
      for(let iz=z0+1;iz<=z1;iz++)for(let ix=x0+1;ix<=x1;ix++){const d=(iz-z0)*cw+(ix-x0),b=d-cw;ci.push(b-1,d-1,b,b,d-1,d);}
      part.setIndex(ci);put(scene,part,groundmat);
    }
    whole.dispose();
  }
  blades(scene,leafmat,solids);
  const rockMat=new T.MeshStandardMaterial({map:soil,bumpMap:soil,bumpScale:.08,color:'#c1c0a8',roughness:.86}),stone=new T.IcosahedronGeometry(1,1);
  for(const r of rocks){const m=put(staticWorld,stone,rockMat,r.x,height(r.x,r.z)+r.r*.22,r.z);m.scale.set(r.r,r.r*.76,r.r*.88);m.rotation.y=between(0,3.3);}
  // Mineral grains and fragments provide parallax right at the visitor's feet.
  // 依位置分成幾群，看不到的那群不畫；畫質「流暢」時只畫一半的石子
  const pebFine=new T.IcosahedronGeometry(1,1),pebMat=new T.MeshStandardMaterial({roughness:.88,bumpMap:soil,bumpScale:.018}),dummy=new T.Object3D();
  const grains=[];for(let i=0;i<4500;i++){const x=between(-13,13),z=between(-35,18),r=between(.022,.132);
    dummy.position.set(x,height(x,z)+r*.19,z);dummy.rotation.set(rng(),rng()*6,rng());dummy.scale.set(r*between(.75,1.6),r*between(.35,.77),r);dummy.updateMatrix();
    grains.push({z,matrix:dummy.matrix.clone(),color:new T.Color(['#695241','#7c6751','#594939','#ac9977','#443c34'][i%5])});
  }
  const pebbles=[];
  for(let z0=-35;z0<18;z0+=18){const set=grains.filter(g=>g.z>=z0&&g.z<z0+18);if(!set.length)continue;
    const peb=new T.InstancedMesh(pebFine,pebMat,set.length);set.forEach((g,i)=>{peb.setMatrixAt(i,g.matrix);peb.setColorAt(i,g.color);});
    peb.userData.all=set.length;peb.computeBoundingSphere();peb.receiveShadow=true;scene.add(peb);pebbles.push(peb);}
  const wet=new T.MeshStandardMaterial({color:'#6d9c8a',roughness:.11,metalness:.35,envMapIntensity:1.05});
  oval(staticWorld,wet,pond.x,-.108,pond.z,pond.rx,.025,pond.rz);
  const drop=new T.MeshPhysicalMaterial({color:'#d7eedb',metalness:.14,roughness:.045,clearcoat:1,transparent:true,opacity:.77,envMapIntensity:1.5});
  for(const [u,v,r] of [[1.8,.25,.18],[-1.65,-.75,.31],[.77,.77,.23],[-.64,.83,.15]]){
    const q=leafPoint(u,v);oval(staticWorld,drop,q.x,q.y+r*.73,q.z,r,r*.91,r);
  }
  const living=new T.MeshStandardMaterial({map:green,side:T.DoubleSide,color:'#c5d08d',roughness:.61});
  roofLeaf(staticWorld,living,'#a8ad65',5.5,1.49,(u,v)=>{const q=leafPoint(u,v);return V(q.x,q.y,q.z);});
  taper(staticWorld,'#819044',[[4.7,height(4.7,-.9),-.9],[4.1,.48,-.95],[3.1,leafPoint(-2.75).y, -1.0]],[.16,.12,.068]);
  const dry=new T.MeshStandardMaterial({map:wood,color:'#d0904d',side:T.DoubleSide,bumpMap:wood,bumpScale:.055,roughness:.87});
  const litter=(x,y,z,angle,archHeight,width,length)=>{
    const cs=Math.cos(angle),sn=Math.sin(angle);
    roofLeaf(staticWorld,dry,'#b58b57',length,width,(u,v)=>V(x+cs*v+sn*u,y+archHeight*(1-(v/width)**2)+Math.sin(u*.86)*.19+Math.cos(v*1.7+u*.35)*.12,z+cs*u-sn*v));
  };
  litter(-.75,1.10,-6.45,.22,2.47,5.35,9.7);
  litter(-4.75,.36,-7.95,-.58,2.13,2.55,8.4);
  litter(4.55,.49,-8.55,.59,1.88,2.4,8.3);
  for(const [x,z,rot] of [[-7,5.4,.75],[8,1,-.7],[6,-30,.44],[-9,-15,1.4]])litter(x,height(x,z)+.07,z,rot,.53,1.5,6.1);
  // Connected earthen vault; its shoulder meets the banks of the open ramp.
  {
    const pos=[],uv=[],idx=[],nz=61,na=32;
    for(let i=0;i<=nz;i++)for(let j=0;j<=na;j++){
      const a=Math.PI*j/na,z=-12.65-15.50*i/nz-.54*Math.sin(a*2.4+.4)*((1-i/nz)**6+(i/nz)**6);
      const p=arch(z,a);pos.push(p.x,p.y,p.z);uv.push(j/na*3,i/nz*5);
      if(i&&j){const d=i*(na+1)+j,b=d-na-1;idx.push(b-1,b,d-1,b,d,d-1);}
    }put(staticWorld,geometry(pos,uv,idx),new T.MeshStandardMaterial({map:soil,side:T.DoubleSide,bumpMap:soil,bumpScale:.13,color:'#b5a691',roughness:.96}));
  }
  for(let k=0;k<36;k++){
    const z=between(-28,-12.9),left=k%2===0,extent=between(.25,1.47),points=[];
    for(let j=0;j<9;j++){const t=j/8,a=left?t*extent:Math.PI-t*extent;
      const p=arch(z+Math.sin(t*3.7+k)*.36,a);p.x-=Math.cos(a)*.15;p.y-=.105;points.push(p);}
    taper(staticWorld,bark,points,points.map((_,j)=>.105*(1-j/9)+.022),7);
  }
  const lip=[];for(let j=0;j<=30;j++){const a=j/30*Math.PI,z=-12.65-.54*Math.sin(a*2.4+.4);lip.push(arch(z,a));}
  taper(staticWorld,bark,lip,lip.map((_,i)=>.17+.07*Math.sin(i*.57)),11);
  for(let k=0;k<19;k++){
    const a=k/19*Math.PI,p=lip[Math.round(k/19*30)],len=between(.10,.53);
    taper(staticWorld,bark,[p,p.clone().add(V(.035,-len*.55,.07)),p.clone().add(V(.09,-len,.13))],[.033,.016,.004],6);
  }
  for(let i=0;i<62;i++){
    const z=between(-28.0,-13.5),side=i%2===0?1:-1,x=center(z)+side*between(2.68,3.48),y=height(x,z),h=between(.18,.58);
    taper(staticWorld,'#c5b799',[[x,y,z],[x+.035,y+h,z]],[.035,.025],7);
    grain(staticWorld,'#c7ab83',x+.035,y+h,z,.13,.072,.13);
  }
  // Sparse seed husks mark the walk towards the roots.
  for(let i=0;i<43;i++){
    const z=14-i*1.05,x=(i%2?1:-1)*between(.88,1.25);
    const m=grain(staticWorld,'#b79e6f',x,height(x,z)+.035,z,.035,.035,.108);m.rotation.y=between(-.8,.8);
  }
  // Fine plant fibres, tiny scraps and moss soften the boundary of the exposed soil.
  const scrapMat=new T.MeshStandardMaterial({map:wood,side:T.DoubleSide,color:'#d5b27d',roughness:.90});
  for(let i=0;i<230;i++){
    const x=between(-10,10),z=between(-34,16),y=height(x,z);
    if(Math.hypot((x-pond.x)/pond.rx,(z-pond.z)/pond.rz)<1||Math.abs(x)<.72)continue;
    const len=between(.11,.55),a=between(0,6.28),side=between(.025,.095);
    const m=put(staticWorld,geometry([0,.022,0,side,.058,len*.28,side*.82,.045,len*.70,-.011,.026,len,-side*.8,.039,len*.52],[.5,0,1,.28,.9,.70,.5,1,0,.52],[0,1,4,1,2,4,2,3,4]),scrapMat,x,y+.006,z);
    m.rotation.y=a;
  }
  const pinna=new T.SphereGeometry(1,7,5);
  for(let i=0;i<130;i++){
    const z=between(-11,15),x=(rng()<.5?-1:1)*between(3.85,8.4);
    if(Math.hypot((x-pond.x)/pond.rx,(z-pond.z)/pond.rz)<1.12)continue;
    for(let j=0;j<4;j++){
      const bx=x+between(-.22,.22),bz=z+between(-.27,.27),by=height(bx,bz)-.018,h=between(.16,.43);
      taper(staticWorld,'#7b8050',[[bx,by,bz],[bx+.035,by+h,bz+.025]],[.015,.009],5);
      for(let k=0;k<5;k++){
        const a=k*2.4+j,cy=by+h*(.31+k*.12);
        const leaf=put(staticWorld,pinna,k%2?'#85975c':'#748a51',bx+.055*Math.cos(a),cy,bz+.055*Math.sin(a));
        leaf.scale.set(.041,.015,.097);leaf.rotation.order='YXZ';leaf.rotation.y=Math.PI/2-a;leaf.rotation.x=-.35;
      }
    }
  }
  mergeStatic(staticWorld,22);
  return {solids,update:(t,cam)=>{wind.value=t;if(cam)sky.position.copy(cam.position);},
    detail:level=>{for(const p of pebbles)p.count=level==='low'?Math.ceil(p.userData.all*.5):p.userData.all;}};
}

