import * as T from 'three';
import {sites,randomSource,pond,browse} from './simulation.js';
import {oval,piece,group,rod,batch,softPatch} from './animals.js';
const rng=randomSource(6782), boxGeo=new T.BoxGeometry(1,1,1);
const mix=(a,b)=>a+(b-a)*rng();
function box(parent,col,x,y,z,w,h,d){
  const mesh=piece(parent,boxGeo,col,x,y,z);mesh.scale.set(w,h,d);return mesh;
}
function soil(){
  const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
  ctx.fillStyle='#b1a16a';ctx.fillRect(0,0,256,256);
  for(let i=0;i<7800;i++){
    const alpha=rng()*.12;ctx.fillStyle=rng()<.62?'rgba(86,79,43,'+alpha+')':'rgba(241,215,153,'+alpha+')';
    const size=mix(.4,12);ctx.fillRect(rng()*256,rng()*256,size,size*.5);
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(46,46);tex.anisotropy=8;
  return new T.MeshStandardMaterial({map:tex,roughness:1});
}
function sky(scene){
  const geo=new T.SphereGeometry(390,40,24);
  const sm=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir;
      void main(){vec3 d=normalize(dir);float h=max(0.,d.y);
        vec3 col=mix(vec3(.96,.835,.63),vec3(.37,.65,.72),smoothstep(-.025,.47,h));
        float sun=max(0.,dot(d,normalize(vec3(-.49,.26,-.83))));
        col+=vec3(.19,.14,.06)*pow(sun,20.)+vec3(.6,.46,.24)*smoothstep(.9989,.9995,sun);
        gl_FragColor=vec4(col,1.);
      }`});
  scene.add(new T.Mesh(geo,sm));
  for(let layer=0;layer<3;layer++){
    const pts=[],indices=[],n=180,rad=172-layer*32;
    for(let i=0;i<=n;i++){
      const angle=i/n*Math.PI*2,east=Math.sin(angle),x=east*rad+Math.max(0,east)*126,z=Math.cos(angle)*rad;
      const h=5+layer+Math.sin(angle*7+layer)*4+Math.sin(angle*13+layer*.72)*2+Math.cos(angle*3+layer)*5+rng()*1.15;
      pts.push(x,-2,z,x,h+(2-layer)*4,z);if(i){const j=i*2;indices.push(j-2,j-1,j,j,j-1,j+1);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(indices);
    scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:['#c8b69a','#b2a58b','#9f9e7f'][layer],side:T.DoubleSide})));
  }
}
const leafGeo=new T.IcosahedronGeometry(1,1),stoneGeo=new T.DodecahedronGeometry(1,0);
export function tree(parent,x,z,size){
  const t=group(parent,x,0,z);t.scale.setScalar(size);t.rotation.y=rng()*6.28;
  const wood='#66543c';rod(t,wood,[0,0,0],[.11,1.78,0],.21,.143);
  for(let i=0;i<6;i++){
    const angle=i*2.399+rng()*.35,r=mix(.87,1.65);
    const bx=Math.cos(angle)*r,bz=Math.sin(angle)*r,by=mix(2.15,2.7);
    rod(t,wood,[.1,1.23+rng()*.45,0],[bx*.5,by-.31,bz*.48],.12,.072);
    rod(t,wood,[bx*.5,by-.31,bz*.48],[bx,by,bz],.074,.03);
    const m=piece(t,leafGeo,['#69724a','#7d8051','#5f6e48','#8a8b57'][i%4],bx,by+.12,bz);
    m.rotation.y=rng()*3;m.scale.set(mix(1.02,1.6),mix(.37,.60),mix(.99,1.57));
    for(let k=0;k<3;k++){
      const at=angle+k*1.9,cluster=piece(t,leafGeo,['#737e4b','#858952','#777e4b'][k],bx+Math.cos(at)*.92,by+.14+k*.045,bz+Math.sin(at)*.92);
      cluster.scale.set(.64+k*.08,.27,.62);cluster.rotation.y=at;
    }
  }
  t.updateMatrix();for(const child of [...t.children]){child.updateMatrix();child.applyMatrix4(t.matrix);parent.add(child);}parent.remove(t);
}
function fence(g,x1,z1,x2,z2){
  const dx=x2-x1,dz=z2-z1,n=Math.ceil(Math.hypot(dx,dz)/2.8);
  for(let i=0;i<=n;i++){const t=i/n;box(g,'#827052',x1+dx*t,.54,z1+dz*t,.145,1.12,.145);}
  for(const y of [.43,.91])rod(g,'#77654b',[x1,y,z1],[x2,y,z2],.046,.046,6);
}
function grasses(scene){
  const pos=[],uv=[];
  for(let i=0;i<7;i++){
    const a=i*2.4,bx=Math.sin(a)*.12,bz=Math.cos(a)*.12,h=mix(.16,.53);
    pos.push(bx-.028,0,bz,bx+.029,0,bz+.015,bx+Math.cos(a)*.14,h,bz+Math.sin(a)*.15);uv.push(0,0,1,0,.5,1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const grass=new T.InstancedMesh(g,new T.MeshLambertMaterial({side:T.DoubleSide}),6400),m=new T.Object3D();
  const colors=['#9a9858','#b9a365','#86874e','#d0bb78','#9c995c'];
  let filled=0;
  while(filled<6400){
    const x=mix(-62,62),z=mix(-45,18);
    if((Math.abs(x)<50.3&&Math.abs(x)>44.9&&z>-33&&z<13)||(Math.abs(x)<50.5&&((z>6.6&&z<12.9)||(z> -32.9&&z< -27.4))))continue;
    if(sites.some(site=>{const w=pond(site);return ((x-w.x)/w.rx)**2+((z-w.z)/w.rz)**2<1.04;}))continue;
    m.position.set(x,.004,z);m.rotation.y=rng()*6.28;m.scale.setScalar(mix(.65,1.55));m.updateMatrix();
    grass.setMatrixAt(filled,m.matrix);grass.setColorAt(filled,new T.Color(colors[Math.floor(rng()*5)]));filled++;
  }
  scene.add(grass);
}
export function landscape(scene){
  sky(scene);
  const ground=new T.Mesh(new T.PlaneGeometry(500,500),soil());ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.position.y=-.025;scene.add(ground);
  const g=group(scene),ripples=[];
  for(const s of sites){
    const w=pond(s);
    const meadow=softPatch(s.id==='elephant'?'#6e8754':s.id==='zebra'?'#cba961':'#8f964f',.64);
    const turf=new T.Mesh(new T.PlaneGeometry(29,34),meadow);turf.rotation.x=-Math.PI/2;turf.position.set(s.center,-.016,-10);scene.add(turf);
    oval(g,'#a59867',w.x,-.08,w.z,w.rx+.68,.22,w.rz+.7);
    oval(g,'#70968b',w.x,.065,w.z,w.rx,.11,w.rz);
    oval(g,'#688f87',w.x-.3,.117,w.z-.2,w.rx*.81,.062,w.rz*.77);
    for(let i=0;i<7;i++){
      const px=w.x+mix(-2.6,2.6),pz=w.z+mix(-2,2);
      const geo=new T.TorusGeometry(mix(.18,.55),.014,4,28,Math.PI*1.56);
      const m=piece(scene,geo,'#abc1a9',px,.185,pz);m.rotation.x=Math.PI/2;ripples.push(m);
    }
    for(let i=0;i<13;i++){
      const t=rng()*6.28,r=mix(.22,.70);
      const m=piece(g,stoneGeo,['#9c9077','#ac997c','#90836d'][i%3],w.x+Math.cos(t)*(w.rx+.25),.16,w.z+Math.sin(t)*(w.rz+.2));m.scale.set(r,r*.67,r*.87);m.rotation.y=rng()*6;
    }
    if(s.id==='elephant'){
      for(let i=0;i<100;i++){
        const angle=rng()*Math.PI*2,x=w.x+Math.cos(angle)*(w.rx+mix(-.2,.5)),z=w.z+Math.sin(angle)*(w.rz+mix(-.2,.5));
        const height=mix(.32,.97);
        rod(g,'#727e49',[x,.07,z],[x+.07,height,z+.04],.023,.012,5);
        if(i%3===0)rod(g,'#72573b',[x+.06,height-.12,z+.038],[x+.08,height+.05,z+.045],.035,.024,5);
      }
    }
    const b=browse(s);
    if(s.id==='giraffe')tree(g,b.x,b.z,1.65);
    if(s.id==='elephant')tree(g,b.x-2,b.z-1,1.35);
    for(let i=0;i<4;i++)tree(g,s.center+mix(-12,12),mix(-25,-19),mix(1.25,2.5));
    for(let i=0;i<8;i++){
      const x=s.center+mix(-13,12),z=mix(-22,-4);
      const m=piece(g,leafGeo,['#7d8453','#8f9158'][i%2],x,.30,z);m.scale.set(mix(.49,.92),mix(.36,.7),mix(.55,1));m.rotation.y=rng()*6;
    }
  }
  for(let i=0;i<54;i++){const x=mix(-95,95),z=mix(-82,-38);tree(g,x,z,mix(1.4,3));}
  for(const side of [-1,1])for(let i=0;i<10;i++)tree(g,side*mix(54,82),side===1?mix(-35,-17):mix(-35,33),mix(1.2,2.6));
  for(const z of [7,-28])fence(g,-45.8,z,45.8,z);
  for(const x of [-45.8,-15,15,45.8])fence(g,x,-28,x,7);
  // Outer handrail bounds the visitor deck as well.
  for(const z of [12.45,-32.45])fence(g,-50.15,z,50.15,z);
  fence(g,-50.15,-32.45,-50.15,12.45);fence(g,50.15,-32.45,50.15,6.85);
  for(const z of [9.67,-30.18]){
    box(g,'#9e8968',0,.045,z,100.35,.14,5.32);
    for(let i=0;i<202;i++){
      box(g,['#b09a78','#b7a17d','#b5a180','#ad9773'][i%4],-49.99+i*.497,.127,z,.486,.025,5.30);
    }
  }
  for(const x of [-48,48]){
    box(g,'#a68f6e',x,.05,-10.6,4.4,.14,35.7);
    for(let i=0;i<72;i++)box(g,['#b09a78','#b7a17d'][i%2],x,.126,-28.24+i*.497,4.38,.025,.486);
  }
  for(const s of sites){
    const sign=document.createElement('canvas');sign.width=800;sign.height=220;const ctx=sign.getContext('2d');
    ctx.fillStyle='#263d30';ctx.fillRect(0,0,800,220);
    ctx.fillStyle='#d3b783';ctx.fillRect(26,24,5,174);ctx.fillStyle='#f4edd5';
    ctx.font='bold 68px "Microsoft JhengHei",sans-serif';ctx.fillText(s.name,62,104);
    ctx.font='italic 44px Georgia';ctx.fillStyle='#d6c8a5';ctx.fillText(s.latin,62,172);
    const texture=new T.CanvasTexture(sign);texture.colorSpace=T.SRGBColorSpace;
    const x=s.center+5.6;box(g,'#665640',x,.62,7.42,.13,1.2,.13);
    const plaque=piece(g,new T.BoxGeometry(1.9,.53,.09),new T.MeshStandardMaterial({map:texture}),x,1.29,7.42);plaque.rotation.x=-.12;
  }
  batch(g,40);grasses(scene);
  return t=>ripples.forEach((r,i)=>{r.scale.setScalar(.9+.15*Math.sin(t*1.65+i));});
}

