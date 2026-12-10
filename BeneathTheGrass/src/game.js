import * as T from 'three';
import {makeHabitat} from './habitat.js';
import {meadow} from './meadow.js';
import {newNeighbors} from './extra-fauna.js';
import {creatures} from './fauna.js';
import {sites,start,height,habitat,move,nearby,caveDepth,clamp,random} from './world.js';
const $=id=>document.getElementById(id),canvas=$('world');
function failure(e){$('error').textContent='3D 場景無法顯示。請在支援 WebGL 2 的 Chrome 或 Edge 開啟圖形加速，再重新載入。';$('error').hidden=false;console.error(e);}
try{launch();}catch(e){failure(e);}
function launch(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.043,205);camera.rotation.order='YXZ';
  scene.fog=new T.FogExp2('#bdc69d',.032);
  const ambient=new T.HemisphereLight('#e7f2ce','#b48d71',1.38);scene.add(ambient);
  const sun=new T.DirectionalLight('#ffebbb',2.55);sun.position.set(-13,19,-13);sun.target.position.set(0,0,-3);scene.add(sun,sun.target);
  sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-24,right:24,bottom:-29,top:29,near:.3,far:65});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.028;sun.shadow.bias=-.0002;
  const diffuse=new T.PointLight('#ffddae',4.9,10,1.65);scene.add(diffuse);
  const env=document.createElement('canvas');env.width=512;env.height=256;const cx=env.getContext('2d'),rng=random(507);
  const grd=cx.createLinearGradient(0,0,0,256);[['#bfd9df',0],['#f4eed4',.42],['#73875b',.55],['#49392e',1]].forEach(([c,n])=>grd.addColorStop(n,c));
  cx.fillStyle=grd;cx.fillRect(0,0,512,256);
  for(let k=0;k<120;k++){cx.fillStyle=k%2?'#536d4380':'#99a86766';cx.beginPath();cx.ellipse(rng()*512,110+rng()*50,2+rng()*6,18+rng()*40,rng(),0,Math.PI*2);cx.fill();}
  const texture=new T.CanvasTexture(env);texture.mapping=T.EquirectangularReflectionMapping;texture.colorSpace=T.SRGBColorSpace;scene.environment=texture;scene.environmentIntensity=.34;
  const world=makeHabitat(scene),animals=creatures(scene),others=newNeighbors(scene),beyond=meadow(scene);
  const p={...start},keys=new Set(),journal=$('journal');let yaw=0,pitch=.055,mode='cover',begun=false,focus=null,restore='cover',drag=null,savedAngles=null;
  let t=0,last=performance.now(),gait=0,updates=0,targets={},closeSite=null;
  let found;
  try{found=new Set(JSON.parse(localStorage.getItem('grass-journal-v1')||'[]').filter(id=>sites.some(s=>s.id===id)));}catch{found=new Set();}
  const coarse=matchMedia('(pointer:coarse)').matches;
  const hints={'草根蟻徑':'沿草籽前行，右側草坡有一片低垂的葉子。','露葉草坡':'往前走進褐色落葉投下的陰影。','落葉底層':'循下坡走向前方的拱形根洞。','淺層根洞':'沿土壁前行，遠處的天光通向地表。','天光出口':'走過天光出口，沿草籽進入蕨影坡。','蕨影坡':'跟著蕨葉間的淡色草籽，朝倒下的樹幹走。','朽木廊':'穿過朽木中空的走廊，前方是季節水塘。','季節水塘':'沿著水邊前行，看看最後的蠑螈與家鼩。'};
  function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
  resize();window.addEventListener('resize',resize);
  function ui(){
    $('cover').hidden=mode!=='cover';$('hud').hidden=mode!=='walk';$('pause').hidden=!['walk','observe'].includes(mode);
    $('reticle').hidden=mode!=='walk';$('touch').hidden=mode!=='walk';$('species').hidden=mode!=='observe';
    $('enter').innerHTML=begun?'繼續探索 <b>↗</b>':'出發探索 <b>↗</b>';
    $('count').textContent=found.size+' / '+sites.length;$('inspect').hidden=mode!=='walk'||!closeSite;
    if(closeSite)$('inspect').textContent='E　觀察'+closeSite.short;
  }
  function lock(){canvas.focus({preventScroll:true});if(!coarse&&!document.pointerLockElement&&canvas.requestPointerLock){try{canvas.requestPointerLock()?.catch(()=>{});}catch{}}}
  function unlock(){if(document.pointerLockElement===canvas)document.exitPointerLock();}
  function resume(){begun=true;mode='walk';keys.clear();ui();lock();}
  function returnFromFocus(){if(savedAngles){[yaw,pitch]=savedAngles;savedAngles=null;}focus=null;}
  function pause(){returnFromFocus();mode='cover';drag=null;keys.clear();unlock();ui();}
  function observe(){if(mode!=='walk'||!closeSite)return;focus=closeSite;mode='observe';savedAngles=[yaw,pitch];keys.clear();
    found.add(focus.id);try{localStorage.setItem('grass-journal-v1',JSON.stringify([...found]));}catch{}
    $('species-name').textContent=focus.name;$('latin').textContent=focus.latin;$('note').textContent=focus.note;unlock();ui();
  }
  function leave(){returnFromFocus();resume();}
  function openBook(){if(journal.open)return;restore=mode;mode='journal';keys.clear();unlock();$('entries').replaceChildren();
    for(const s of [...sites].sort((a,b)=>b.z-a.z)){
      const el=document.createElement('div');el.className='entry';const label=found.has(s.id)?'已觀察':'待觀察';
      el.innerHTML='<span>'+label+'</span><strong>'+s.short+'</strong><small>'+habitat(s.z)+' · 距入口約 '+Math.round(Math.abs(start.z-s.z))+' 單位 · '+(s.x<0?'沿草籽前進的左側':'沿草籽前進的右側')+'</small>';
      $('entries').append(el);
    }
    journal.showModal();ui();
  }
  function closeBook(){journal.close();mode=restore;ui();if(mode==='walk')lock();}
  $('enter').onclick=resume;$('pause').onclick=pause;$('inspect').onclick=observe;$('leave').onclick=leave;$('book').onclick=openBook;$('close').onclick=closeBook;
  journal.addEventListener('cancel',e=>{e.preventDefault();closeBook();});
  document.addEventListener('pointerlockchange',()=>{if(mode==='walk'&&!document.pointerLockElement)pause();});
  function look(dx,dy){yaw-=dx*.0028;pitch=clamp(pitch-dy*.00255,-1.3,1.30);}
  document.addEventListener('mousemove',e=>{if(mode==='walk'&&document.pointerLockElement===canvas)look(e.movementX,e.movementY);});
  canvas.addEventListener('pointerdown',e=>{if(mode==='walk'&&!document.pointerLockElement){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);}});
  canvas.addEventListener('pointermove',e=>{if(mode==='walk'&&drag&&!document.pointerLockElement){look(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];}});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>drag=null);
  for(const b of document.querySelectorAll('[data-key]')){
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);});
    for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>keys.delete(b.dataset.key));
  }
  document.addEventListener('keydown',e=>{
    if(journal.open){if(e.code==='KeyJ'&&!e.repeat)closeBook();return;}
    if(!e.repeat&&e.code==='KeyJ'){openBook();return;}
    if(!e.repeat&&e.code==='KeyE'){if(mode==='observe')leave();else observe();return;}
    if(e.code==='Escape'&&(mode==='walk'||mode==='observe')){pause();return;}
    if(mode==='walk'&&['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(e.code)){keys.add(e.code);e.preventDefault();}
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>{keys.clear();if(mode==='walk')pause();});
  function walk(dt){
    const k=c=>Number(keys.has(c));yaw+=dt*1.5*(k('ArrowLeft')-k('ArrowRight'));pitch=clamp(pitch+dt*(k('ArrowUp')-k('ArrowDown')),-1.3,1.3);
    const f=k('KeyW')-k('KeyS'),r=k('KeyD')-k('KeyA'),d=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?4.45:2.55)/Math.max(1,Math.hypot(f,r));
    const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*d,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*d,x=p.x,z=p.z;
    const clear=(x,z)=>!world.solids.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+.15);
    if(clear(p.x+dx,p.z))move(p,dx,0);if(clear(p.x,p.z+dz))move(p,0,dz);
    gait+=Math.hypot(p.x-x,p.z-z);
  }
  const surfaceFog=new T.Color('#c2cba0'),caveFog=new T.Color('#6e5843');
  function frame(now){
    const dt=clamp((now-last)/1000,0,.12);last=now;t+=dt;
    if(mode==='walk')walk(dt);
    targets=animals(t,p,mode==='observe'&&focus?.id==='ant');others(t,targets,p);beyond(t,p,targets);world.update(t);
    camera.position.set(p.x,height(p.x,p.z)+.82+Math.sin(gait*5)*.015,p.z);
    const underground=caveDepth(p.z)/3.55;
    ambient.intensity=1.34-.53*underground;scene.fog.color.copy(surfaceFog).lerp(caveFog,underground*.96);scene.fog.density=.031+.018*underground;
    diffuse.position.copy(camera.position);diffuse.position.y+=.45;diffuse.intensity=1.0+3.8*underground;
    if(mode==='observe'&&focus){
      const d=targets[focus.id].clone().sub(camera.position);yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));
    }
    camera.rotation.set(pitch,yaw,0,'YXZ');
    let goal=63;
    if(mode==='observe'&&focus){
      const span=focus.span??{ant:2.1,beetle:2.3,snail:3.45,worm:4.75}[focus.id];
      const distance=targets[focus.id].distanceTo(camera.position);
      goal=clamp(2*Math.atan(span/(2*distance*camera.aspect))*180/Math.PI,focus.span?19:44,90);
    }
    if(Math.abs(camera.fov-goal)>.01){camera.fov+=Math.min(1,dt*9)*(goal-camera.fov);camera.updateProjectionMatrix();}
    if(now>=updates){
      closeSite=nearby(p);const loc=habitat(p.z);$('zone').textContent=loc;$('guidance').textContent=hints[loc];
      Object.assign($('zone').dataset,{x:p.x.toFixed(3),z:p.z.toFixed(3),floor:height(p.x,p.z).toFixed(3),yaw:yaw.toFixed(3),mode});if(mode==='observe'&&focus){const projected=targets[focus.id].clone();camera.updateMatrixWorld();projected.project(camera);Object.assign($('species').dataset,{id:focus.id,ndcX:projected.x,ndcY:projected.y,depth:projected.z});}
      ui();updates=now+100;
    }
    renderer.render(scene,camera);canvas.dataset.ready='true';requestAnimationFrame(frame);
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failure('WebGL context lost');},{once:true});ui();requestAnimationFrame(frame);
}

