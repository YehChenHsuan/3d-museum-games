export const sites = [
  {id:'zebra', name:'平原斑馬', latin:'Equus quagga', habitat:'金草原', center:-30, count:5, color:'#b3a575', description:'沿著金黃草地尋找黑白相間的身影。斑馬常低頭取食，移動時也會留意身旁的同伴。'},
  {id:'giraffe', name:'長頸鹿', latin:'Giraffa camelopardalis', habitat:'金合歡疏林', center:0, count:4, color:'#ca9158', description:'在傘狀樹冠旁抬頭觀察。長頸鹿會伸頸取食枝葉，走向水邊時則會放慢腳步、張開前腿。'},
  {id:'elephant', name:'非洲草原象', latin:'Loxodonta africana', habitat:'河岸濕地', center:30, count:3, color:'#849a91', description:'沿著水岸觀察象群。留意牠們慢慢交替承重的四肢，以及探索草地、伸向水面的長鼻。'}
];
export const verbs={roam:'漫遊',feed:'覓食',drink:'飲水',rest:'休息',social:'群聚'};
export function randomSource(seed=70217){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export const pond=site=>({x:site.center+7,z:-15,rx:4.7,rz:4.0});
export const browse=site=>({x:site.center-7,z:-7});
export function walkable(x,z){
  if(x>49.5&&x<=166.5&&z>=7.65&&z<=11.8)return true;
  if(x< -49.5||x>49.5||z< -31.8||z>11.8)return false;
  return x<=-46.5||x>=46.5||z>=7.65||z<=-28.65;
}
export function moveVisitor(player,dx,dz){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/0.2));
  for(let i=0;i<steps;i++){
    if(walkable(player.x+dx/steps,player.z))player.x+=dx/steps;
    if(walkable(player.x,player.z+dz/steps))player.z+=dz/steps;
  }
}
export const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function createHerd(seed=147){
  const rng=randomSource(seed);
  const animals=[];
  sites.forEach((site,zone)=>{
    const starts=[[-3,1.9,1.35],[3.6,-2.7,-1.1],[-8,-7,2.75],[6,-9,-2.1],[-6,-17,0.5]];
    for(let i=0;i<site.count;i++){
      const [x,z,angle]=starts[i];
      animals.push({site,zone,i,x:site.center+x,z,angle,activity:'rest',arrived:true,wait:1+i*1.3,
        phase:rng()*6,speed:0,steps:0,scale:[1,.91,.76,.86,.71][i],sequence:i,target:null,pose:0});
    }
  });
  return {animals,rng,time:0};
}
const circuit=['roam','feed','social','drink','rest'];
function destination(a,herd){
  const rng=herd.rng, site=a.site, w=pond(site);
  a.activity=circuit[a.sequence++ % circuit.length];
  let x,z;
  switch(a.activity){
    case 'drink': {
      const t=.86+(a.i%5)*.33;
      x=w.x+(w.rx+1.6)*Math.cos(t);z=w.z+(w.rz+1.6)*Math.sin(t);
      a.face=Math.atan2(w.x-x,w.z-z);break;
    }
    case 'feed': {
      const b=browse(site),t=a.i*1.6;
      x=b.x+Math.sin(t)*2.5;z=b.z+Math.cos(t)*2.5;
      a.face=Math.atan2(b.x-x,b.z-z);break;
    }
    case 'social': {
      x=site.center+Math.cos(a.i*1.7)*3.4;z=-1.5+Math.sin(a.i*1.7)*2.4;
      a.face=Math.atan2(site.center-x,-1.5-z);break;
    }
    case 'rest':x=site.center-8+rng()*6;z=-17-rng()*4;a.face=rng()*6;break;
    default:x=site.center-9+rng()*16;z=-4+rng()*7;a.face=rng()*6;
  }
  a.target={x,z};a.arrived=false;
}
export function tickHerd(herd,dt){
  herd.time+=dt;
  for(const a of herd.animals){
    let moving=0;
    if(a.arrived){
      a.wait-=dt;
      if(a.face!==undefined)a.angle+=wrapAngle(a.face-a.angle)*Math.min(1,dt*1.4);
      if(a.wait<=0)destination(a,herd);
    }
    if(!a.arrived){
      let dx=a.target.x-a.x,dz=a.target.z-a.z;
      const distance=Math.hypot(dx,dz);
      if(distance<.48){a.arrived=true;a.wait=5+herd.rng()*5;}
      else{
        // Keep clear of the water while following its bank.
        const w=pond(a.site),nx=(a.x-w.x)/(w.rx+1),nz=(a.z-w.z)/(w.rz+1);
        const radial=Math.hypot(nx,nz);
        if(radial<1.32 && nx*dx+nz*dz<0){
          const side=nx*dz-nz*dx>=0?1:-1;
          dx=(-nz*side+nx*(1.32-radial)*3)*distance;
          dz=(nx*side+nz*(1.32-radial)*3)*distance;
        }
        for(const b of herd.animals){
          if(b===a||b.site!==a.site)continue;
          const sx=a.x-b.x,sz=a.z-b.z, gap=Math.hypot(sx,sz);
          if(gap>0.01&&gap<1.65){dx+=sx/gap*(1.65-gap)*distance;dz+=sz/gap*(1.65-gap)*distance;}
        }
        const turn=wrapAngle(Math.atan2(dx,dz)-a.angle);
        a.angle+=Math.max(-dt*1.9,Math.min(dt*1.9,turn));
        moving=(a.site.id==='elephant'?.95:1.24)*Math.min(1,distance)*Math.max(.15,Math.cos(turn));
      }
    }
    a.speed+=(moving-a.speed)*Math.min(1,dt*4);
    if(!a.arrived){a.x+=Math.sin(a.angle)*a.speed*dt;a.z+=Math.cos(a.angle)*a.speed*dt;}
    a.x=Math.max(a.site.center-12,Math.min(a.site.center+12,a.x));a.z=Math.max(-24,Math.min(4,a.z));
    a.steps+=a.speed*dt;a.phase+=a.speed*dt*(a.site.id==='elephant'?2.65:3.45);
    const desired=a.arrived&&['feed','drink'].includes(a.activity)?1:0;
    a.pose+=(desired-a.pose)*Math.min(1,dt*1.6);
  }
}

