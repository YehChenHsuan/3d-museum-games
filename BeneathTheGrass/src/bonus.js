// 新增的 6 種生物：熊蟬、水黽、吉丁蟲、鳳蝶幼蟲、人面蜘蛛、星天牛（高畫質材質與特徵細節）
import * as T from 'three';
import {V,paint,put,joint,oval,taper,shadowTexture} from './art.js';
import {height} from './world.js';
import {bonusSites} from './bonus-catalog.js';
export {bonusSites};
const glossBlack=new T.MeshPhysicalMaterial({color:'#15130f',roughness:.22,clearcoat:1,clearcoatRoughness:.08});
const eyeMat=new T.MeshPhysicalMaterial({color:'#2a1a12',roughness:.08,clearcoat:1,clearcoatRoughness:.02,sheen:.5,sheenColor:'#7a5a3a'});
function wingTexture(tint){
  const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');
  x.fillStyle=tint;x.fillRect(0,0,256,128);x.strokeStyle='rgba(40,30,20,.85)';x.lineWidth=2;
  for(let i=0;i<7;i++){x.beginPath();x.moveTo(4,64);x.bezierCurveTo(70,64-i*8,160,30+i*12,252,20+i*15);x.stroke();}
  x.lineWidth=1;for(let i=0;i<22;i++){const u=30+i*10;x.beginPath();x.moveTo(u,20+Math.sin(i)*8);x.lineTo(u+6,110-Math.cos(i)*6);x.stroke();}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function wing(p,len,wid,map,x,y,z){
  const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(len*.3,wid*.9,len*.8,wid*.75,len,wid*.15);s.bezierCurveTo(len*.85,-wid*.2,len*.3,-wid*.25,0,0);
  const g=new T.ShapeGeometry(s,18);const pos=g.attributes.position,uv=[];for(let i=0;i<pos.count;i++)uv.push(pos.getX(i)/len,.5+pos.getY(i)/wid/2);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const m=new T.MeshPhysicalMaterial({map,transparent:true,opacity:.55,roughness:.15,side:T.DoubleSide,iridescence:.9,iridescenceIOR:1.4,depthWrite:false});
  const w=new T.Mesh(g,m);w.position.set(x,y,z);p.add(w);return w;
}
function legs(body,pairs,{len=.5,r=.025,mat=glossBlack,y=0,spread=.18,drop=.3}={}){
  const out=[];for(let k=0;k<pairs.length;k++)for(const s of [-1,1]){const g=joint(body,s*spread,y,pairs[k]);
    taper(g,mat,[[0,0,0],[s*len*.45,len*.18,pairs[k]*.25],[s*len*.85,-drop*.4,pairs[k]*.6],[s*len,-drop,pairs[k]*.8]],[r,r*.85,r*.6,r*.3],6);out.push({g,s,k});}
  return out;
}
function cicada(scene){
  const site=bonusSites[0],root=joint(scene);
  const stem=new T.MeshStandardMaterial({color:'#7c8f45',roughness:.7});taper(root,stem,[[0,0,0],[.03,1.2,.02],[-.02,2.1,0]],[.06,.05,.03],8);
  const body=joint(root,0,1.15,.07);body.userData.habitId='cicada';body.rotation.x=-Math.PI/2+.12;
  const shell=new T.MeshPhysicalMaterial({color:'#2b231b',roughness:.35,clearcoat:.8,clearcoatRoughness:.2,sheen:.6,sheenColor:'#d6b98a'});
  oval(body,shell,0,0,0,.2,.17,.42);oval(body,shell,0,.02,.42,.24,.15,.16);
  for(const s of [-1,1]){oval(body,eyeMat,s*.24,.05,.5,.07,.07,.07);oval(body,'#c9a46a',s*.1,.1,.32,.05,.02,.12);}
  const abd=joint(body,0,0,-.25);for(let i=0;i<6;i++)oval(abd,i%2?shell:paint('#3a2c20',.45),0,0,-i*.09,.19-.02*i,.15-.015*i,.07);
  const map=wingTexture('rgba(220,235,230,.4)');const wings=[];for(const s of [-1,1]){const w=wing(body,.9,.3,map,s*.1,.13,.3);w.rotation.set(Math.PI/2,0,s>0?-Math.PI/2-.25:-Math.PI/2+.25);w.scale.x=s;wings.push(w);}
  const L=legs(body,[.25,.05,-.12],{len:.3,r:.022,mat:shell,y:-.08,spread:.1,drop:.15});
  root.position.set(site.x,height(site.x,site.z),site.z);
  return (t,targets)=>{abd.scale.z=1+.06*Math.max(0,Math.sin(t*28))*(Math.sin(t*.7)>0?1:0);abd.scale.x=1+.03*Math.sin(t*28);L.forEach(({g},i)=>g.rotation.z=.04*Math.sin(t*2+i));
    targets.cicada=V(site.x,root.position.y+1.15,site.z);};
}
function waterstrider(scene){
  const site=bonusSites[1],root=joint(scene),body=joint(root,0,.12,0);
  const mat=new T.MeshPhysicalMaterial({color:'#3b3228',roughness:.6,sheen:1,sheenColor:'#9aa0a6',sheenRoughness:.4});
  taper(body,mat,[[0,0,-.42],[0,.02,-.1],[0,.03,.2],[0,.02,.36]],[.03,.07,.06,.04],8);oval(body,mat,0,.03,.42,.05,.045,.06);
  for(const s of [-1,1])oval(body,eyeMat,s*.045,.05,.44,.025,.025,.025);
  const dimple=new T.MeshBasicMaterial({color:'#dfeef5',transparent:true,opacity:.35,depthWrite:false});
  const feet=[];[[.2,.22,.12],[.02,.75,.55],[-.12,.7,-.5]].forEach(([z,len,dz])=>{for(const s of [-1,1]){
    taper(body,mat,[[s*.04,0,z],[s*len*.3,.12,z+dz*.2],[s*len*.75,-.02,z+dz*.7],[s*len,-.11,z+dz]],[.015,.012,.009,.005],5);
    const d=new T.Mesh(new T.RingGeometry(.02,.06,16),dimple);d.rotation.x=-Math.PI/2;d.position.set(s*len,-.115,z+dz);body.add(d);feet.push(d);}});
  let x=site.x,z=site.z,heading=0,vx=0,vz=0,next=0;
  return (t,targets,dt=.016)=>{
    if(t>next){next=t+1.2+((t*7.3)%1.6);heading+=(((t*13.1)%2)-1)*1.6;vx=-Math.sin(heading)*.55;vz=-Math.cos(heading)*.55;}
    x+=vx*dt;z+=vz*dt;vx*=.96;vz*=.96;const dx=(x-6)/1.6,dz=(z-9)/2.1;if(dx*dx+dz*dz>1){x=6+(x-6)*.97;z=9+(z-9)*.97;heading+=Math.PI*.6;}
    root.position.set(x,-.108,z);root.rotation.y=heading;feet.forEach((f,i)=>f.scale.setScalar(1+.25*Math.sin(t*6+i)));
    targets.waterstrider=V(x,.05,z);};
}
function jewelbeetle(scene){
  const site=bonusSites[2],root=joint(scene),body=joint(root,0,.16,0);root.scale.setScalar(1.15);
  const elytra=new T.MeshPhysicalMaterial({color:'#1f8a4a',metalness:.55,roughness:.18,clearcoat:1,clearcoatRoughness:.05,iridescence:1,iridescenceIOR:1.8,iridescenceThicknessRange:[200,800]});
  const stripe=new T.MeshPhysicalMaterial({color:'#a8326a',metalness:.5,roughness:.2,clearcoat:1,iridescence:.8});
  const half=new T.SphereGeometry(1,40,24,0,Math.PI*2,0,Math.PI*.5);
  const e=put(body,half,elytra,0,0,-.08);e.scale.set(.2,.17,.48);
  for(const s of [-1,1]){const st=put(body,half,stripe,s*.1,.012,-.1);st.scale.set(.035,.155,.4);}
  oval(body,elytra,0,.02,.38,.16,.11,.13);oval(body,elytra,0,0,.5,.1,.08,.07);
  for(const s of [-1,1])oval(body,eyeMat,s*.075,.02,.54,.035,.04,.035);
  const L=legs(body,[.25,.05,-.15],{len:.32,r:.02,mat:elytra,y:-.02,spread:.1,drop:.17});
  let a=0;
  return (t,targets)=>{a=t*.3;const x=site.x+.28*Math.sin(a),z=site.z+.32*Math.cos(a);root.position.set(x,height(x,z),z);root.rotation.y=Math.atan2(.28*Math.cos(a),-.32*Math.sin(a));
    L.forEach(({g,s,k})=>g.rotation.y=.3*Math.sin(t*9+(k+(s>0?1:0))%2*Math.PI)*s);targets.jewelbeetle=V(x,root.position.y+.25,z);};
}
let showHorns=0;
function caterpillar(scene){
  const site=bonusSites[3],root=joint(scene);const segs=[];
  const skin=new T.MeshPhysicalMaterial({color:'#5f9c3a',roughness:.45,clearcoat:.5,clearcoatRoughness:.3,sheen:.4,sheenColor:'#d8f0b0'});
  const band=new T.MeshPhysicalMaterial({color:'#e8efd2',roughness:.5,clearcoat:.4});
  for(let i=0;i<11;i++){const g=joint(root,0,0,(5-i)*.12);oval(g,i===7||i===8?band:skin,0,.13,0,.115-(Math.abs(i-4)*.006),.12,.085);segs.push(g);
    if(i===2)for(const s of [-1,1]){oval(g,'#141210',s*.075,.2,.02,.028,.04,.03);oval(g,'#e7d36c',s*.08,.205,.022,.018,.026,.02);}}
  oval(segs[0],paint('#6e8a3a',.4),0,.1,.1,.08,.08,.06);
  const horns=joint(segs[0],0,.18,-.02);for(const s of [-1,1])taper(horns,new T.MeshPhysicalMaterial({color:'#ff8a1e',roughness:.35,clearcoat:.6}),[[0,0,0],[s*.05,.12,.03],[s*.12,.2,.08]],[.025,.02,.008],7);horns.scale.setScalar(.01);
  return (t,targets)=>{
    const a=t*.12,x=site.x+.3*Math.sin(a),z=site.z+.25*Math.cos(a);root.position.set(x,height(x,z),z);root.rotation.y=Math.atan2(.3*Math.cos(a),-.25*Math.sin(a));
    segs.forEach((g,i)=>{g.position.y=.05*Math.max(0,Math.sin(t*3-i*.7));});
    const h=showHorns>performance.now()?1:0;horns.scale.setScalar(Math.max(.01,horns.scale.x+(h-horns.scale.x)*.15));
    targets.caterpillar=V(x,root.position.y+.25,z);};
}
function orbweaver(scene){
  const site=bonusSites[4],root=joint(scene);const y0=height(site.x,site.z);root.position.set(site.x,y0,site.z);
  const stem=new T.MeshStandardMaterial({color:'#6d7f43',roughness:.75});
  for(const dz of [-1.5,1.5])taper(root,stem,[[0,0,dz],[.05,1.4,dz*.95],[0,2.8,dz*.9]],[.06,.05,.03],7);
  const cx=0,cy=1.55,R=1.25,pts=[];
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2;pts.push(cx,cy,0,cx,cy+Math.sin(a)*R,Math.cos(a)*R);}
  let prev=null;for(let a=0;a<Math.PI*2*11;a+=.18){const r=.12+a/(Math.PI*2*11)*R*.95,p=[cx,cy+Math.sin(a)*r,Math.cos(a)*r];if(prev)pts.push(...prev,...p);prev=p;}
  const web=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),new T.LineBasicMaterial({color:'#f6e7a8',transparent:true,opacity:.55}));root.add(web);
  const sp=joint(root,0,cy,0);sp.userData.habitId='orbweaver';sp.rotation.set(0,Math.PI/2,Math.PI);
  const silver=new T.MeshPhysicalMaterial({color:'#c9cdd2',metalness:.4,roughness:.3,sheen:1,sheenColor:'#ffffff'});
  const yellow=new T.MeshPhysicalMaterial({color:'#c9b23a',roughness:.4,clearcoat:.6});
  oval(sp,silver,0,0,.12,.1,.06,.13);oval(sp,yellow,0,.01,-.25,.11,.09,.28);
  for(let i=0;i<3;i++)oval(sp,'#3c3b20',0,.06,-.15-i*.12,.06,.02,.02);
  const L=[];const banded=new T.MeshPhysicalMaterial({color:'#2a2418',roughness:.4,clearcoat:.5});const ring=paint('#d9b93c',.4);
  [.22,.12,.02,-.08].forEach((z,k)=>{for(const s of [-1,1]){const g=joint(sp,s*.06,0,.12+z*.4);const fwd=k<2?1:-1,len=k===0?.85:k===3?.75:.55;
    const p=[[0,0,0],[s*len*.4,.08,fwd*len*.3],[s*len*.75,.02,fwd*len*.7],[s*len*.9,-.03,fwd*len*1.05]];taper(g,banded,p,[.016,.014,.01,.004],6);
    for(let j=1;j<3;j++){const q=p[j];oval(g,ring,q[0],q[1],q[2],.02,.02,.02);}L.push(g);}});
  return (t,targets)=>{L.forEach((g,i)=>g.rotation.z=.05*Math.sin(t*1.3+i*.7));web.material.opacity=.45+.15*Math.sin(t*.6);
    targets.orbweaver=V(site.x,y0+cy,site.z);};
}
function longhorn(scene){
  const site=bonusSites[5],root=joint(scene);const y0=height(site.x,site.z);
  const bark=new T.MeshStandardMaterial({color:'#5a4330',roughness:.9});taper(root,bark,[[-.9,.2,-1.2],[0,.35,0],[.7,.3,1.3]],[.13,.12,.1],10);
  root.position.set(site.x,y0,site.z);const body=joint(root,0,.5,0);body.userData.habitId='longhorn';
  const half=new T.SphereGeometry(1,40,24,0,Math.PI*2,0,Math.PI*.5);const e=put(body,half,glossBlack,0,0,-.1);e.scale.set(.17,.13,.42);
  const dot=new T.MeshStandardMaterial({color:'#f4f1e6',roughness:.6});for(let i=0;i<14;i++){const u=((i*37)%13)/13,s=i%2?1:-1;const zz=-.42+u*.62,xx=s*(.04+((i*7)%5)/5*.1);const yy=.13*Math.sqrt(Math.max(.05,1-(xx/.17)**2-((zz+.1)/.42)**2));oval(body,dot,xx,yy,zz,.025,.008,.03);}
  oval(body,glossBlack,0,.02,.36,.11,.09,.12);oval(body,glossBlack,0,0,.5,.09,.08,.08);
  const ant=[];const blue=paint('#9fb4cf',.4);for(const s of [-1,1]){const g=joint(body,s*.05,.05,.52);for(let i=0;i<11;i++){const a=i/10,p=[s*(.05+a*.55),.05+a*.4-a*a*.35,.05+a*.9];oval(g,i%2?blue:glossBlack,p[0],p[1],p[2],.022,.022,.05);}ant.push(g);}
  const L=legs(body,[.3,.05,-.15],{len:.35,r:.02,mat:glossBlack,y:-.04,spread:.08,drop:.15});
  return (t,targets)=>{const a=.5+.45*Math.sin(t*.25);body.position.set(-.9+a*1.5,.36+.08+.05*Math.sin(a*3),-1.2+a*2.5);body.rotation.y=Math.atan2(1.6,2.5);
    ant.forEach((g,i)=>{g.rotation.y=.2*Math.sin(t*1.6+i*2);g.rotation.x=.1*Math.sin(t*1.1+i);});L.forEach(({g,s,k})=>g.rotation.y=.25*Math.sin(t*5+(k+(s>0?1:0))%2*Math.PI)*s);
    const wp=body.getWorldPosition(V(0,0,0));targets.longhorn=wp.setY(wp.y+.15);};
}
export function bonus(scene){
  const tracks=[cicada,waterstrider,jewelbeetle,caterpillar,orbweaver,longhorn].map(f=>f(scene));
  const shade=shadowTexture();
  for(const s of bonusSites.filter(s=>['jewelbeetle','caterpillar'].includes(s.id))){const o=new T.Mesh(new T.PlaneGeometry(1.4,1.6),shade);o.rotation.x=-Math.PI/2;o.position.set(s.x,height(s.x,s.z)+.02,s.z);scene.add(o);}
  let last=0;return (t,targets)=>{const dt=Math.min(.1,Math.max(0,t-last));last=t;for(const f of tracks)f(t,targets,dt);};
}
export function bonusReact(id){if(id==='caterpillar')showHorns=performance.now()+3500;}
