import * as T from 'three';
import {makeHabitat} from './habitat.js';
import {meadow} from './meadow.js';
import {newNeighbors} from './extra-fauna.js';
import {creatures} from './fauna.js';
import {bonus,bonusReact} from './bonus.js';
import {tools,habits as habitTable} from './habits-catalog.js';
import {sites,start,height,habitat,move,nearby,caveDepth,clamp,random} from './world.js';
import {createShell,params,nextFrame} from '../../shared/shell.js';
import {createPipeline} from '../../shared/render.js';
import {createHabits} from '../../shared/habits.js';
import {runTour} from '../../shared/tour.js';
const $=id=>document.getElementById(id),canvas=$('world'),on={};
const EMBLEM='<svg viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c8"/><stop offset="1" stop-color="#b8862f"/></linearGradient></defs><circle cx="50" cy="50" r="46" fill="#0b1610" stroke="url(#g)" stroke-width="3"/><circle cx="50" cy="50" r="39" fill="none" stroke="#e9c87755"/><path d="M50 18C72 30 76 58 50 82C24 58 28 30 50 18Z" fill="none" stroke="url(#g)" stroke-width="4"/><path d="M50 24V80M50 40L38 32M50 52L62 44M50 64L40 58" stroke="url(#g)" stroke-width="3" fill="none"/></svg>';
const shell=createShell({
  id:'grass',title:'草葉之下',en:'BENEATH THE GRASS',zoneLabel:'HABITAT',emblem:EMBLEM,
  tagline:'縮小到一粒種子的高度，穿過露水與落葉、鑽進土壤深處，再從天光出口走向蕨坡、朽木與水塘。找出 36 種小生物，用對的方法和牠們互動。',
  tips:['靠近生物時按 <b>E</b> 近距離觀察，再用 <b>1–7</b> 選工具和牠互動。','每種生物都有自己的習性：有的愛甜、有的怕碰、有的喜歡安靜。','選錯工具也沒關係，生物卡會給你一條線索。','按 <b>J</b> 打開圖鑑，看看還有哪些生物沒找到。'],
  keys:'<span><span class="gx-key">W</span><span class="gx-key">A</span><span class="gx-key">S</span><span class="gx-key">D</span> 移動</span><span><span class="gx-key">Shift</span> 快跑</span><span><span class="gx-key">E</span> 觀察</span><span><span class="gx-key">J</span> 圖鑑</span><span><span class="gx-key">Esc</span> 選單</span>',
  help:[['W A S D','移動'],['滑鼠 / 方向鍵','環顧'],['Shift','快跑'],['E','近距離觀察 / 返回'],['1 – 7','使用觀察工具'],['J','生物圖鑑'],['Esc','暫停選單'],['手把','左搖桿移動・右搖桿環顧・A 觀察・LB/RB 選工具・X 使用・Start 暫停']],
  helpNote:'沿著淡色的草籽前進。靠近生物時畫面下方會出現觀察提示。觀察後挑一樣工具：選對符合牠習性的東西，牠就會做出反應，圖鑑也會蓋上「習性」印章。進度會存在這台裝置上。',
  onHudAction:a=>on.hud?.(a),onPrompt:()=>on.prompt?.()
});
function failure(e){$('error').textContent='3D 場景無法顯示。請在支援 WebGL 2 的 Chrome 或 Edge 開啟圖形加速，再重新載入。';$('error').hidden=false;console.error(e);}
launch().catch(failure);
async function launch(){
  shell.progress(.05,'建立渲染器…');await nextFrame();
  const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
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
  const texture=new T.CanvasTexture(env);texture.mapping=T.EquirectangularReflectionMapping;texture.colorSpace=T.SRGBColorSpace;scene.environment=texture;scene.environmentIntensity=.42;
  shell.progress(.18,'鋪設草地與土壤…');await nextFrame();
  const world=makeHabitat(scene);
  shell.progress(.42,'喚醒螞蟻、瓢蟲與蝸牛…');await nextFrame();
  const animals=creatures(scene),others=newNeighbors(scene);
  shell.progress(.62,'長出蕨坡、朽木與水塘…');await nextFrame();
  const beyond=meadow(scene);
  shell.progress(.8,'新生物登場：熊蟬、水黽、吉丁蟲…');await nextFrame();
  const extra=bonus(scene);
  const pipeline=createPipeline(renderer,scene,camera,shell.settings,{bloom:.28,threshold:.9});
  const p={...start},keys=new Set();let yaw=0,pitch=.055,mode='menu',begun=false,focus=null,drag=null,savedAngles=null;
  let t=0,last=performance.now(),gait=0,stepAt=0,updates=0,targets={},closeSite=null,auto=null;
  let found;
  try{found=new Set(JSON.parse(localStorage.getItem('grass-journal-v1')||'[]').filter(id=>sites.some(s=>s.id===id)));}catch{found=new Set();}
  const coarse=matchMedia('(pointer:coarse)').matches;
  const hints={'草根蟻徑':'沿草籽前行，留意螞蟻搬運的路線。','露葉草坡':'往前走進褐色落葉投下的陰影。','落葉底層':'循下坡走向前方的拱形根洞。','淺層根洞':'沿土壁前行，遠處的天光通向地表。','天光出口':'走過天光出口，找找閃亮的大蜘蛛網。','蕨影坡':'跟著蕨葉間的淡色草籽，朝倒下的樹幹走。','朽木廊':'穿過朽木中空的走廊，前方是季節水塘。','季節水塘':'沿著水邊前行，看看最後的蠑螈與家鼩。'};
  const habits=createHabits({scene,camera,shell,tools,catalog:habitTable,sites,storageKey:'grass-habits-v1',getTarget:id=>targets[id],unit:.16,maxRoot:3.2});
  shell.onBack=()=>leave();
  shell.onHabit=id=>{bonusReact(id);refreshStats();};
  const refreshStats=()=>shell.stats(found.size,sites.length,[...habits.done].filter(id=>sites.some(s=>s.id===id)).length);
  // ---------- 選單 ----------
  function mainMenu(){
    mode='menu';unlock();keys.clear();habits.hide();shell.showHud(false);$('touch').hidden=true;shell.showMenu('main',[
      {label:begun?'繼續探索':'開始探索',hint:begun?'':'NEW GAME',action:resume},
      {label:'生物圖鑑',hint:found.size+' / '+sites.length,action:openCodex},
      {label:'旁白導覽',hint:'自動示範',action:startTour},
      {label:'設定',action:()=>shell.settingsPanel()},
      {label:'操作說明',action:()=>shell.helpPanel()},
      {label:'返回遊戲大廳',action:()=>shell.goHub()}
    ]);shell.audio.startMusic('menu');
  }
  function pauseMenu(){
    if(mode==='observe')returnFromFocus();habits.hide();
    mode='pause';unlock();keys.clear();drag=null;shell.sfx('pause');$('touch').hidden=true;shell.showMenu('pause',[
      {label:'繼續遊戲',action:resume},
      {label:'生物圖鑑',hint:found.size+' / '+sites.length,action:openCodex},
      {label:'設定',action:()=>shell.settingsPanel()},
      {label:'操作說明',action:()=>shell.helpPanel()},
      {label:'回到標題畫面',action:mainMenu},
      {label:'返回遊戲大廳',action:()=>shell.goHub()}
    ]);
  }
  function openCodex(){
    const entries=[...sites].sort((a,b)=>b.z-a.z).map(s=>{const h=habits.info(s.id);return {id:s.id,name:s.name,latin:s.latin,zone:habitat(s.z),group:habitat(s.z),seen:found.has(s.id),habit:habits.done.has(s.id),habitName:h?.name};});
    shell.codex(entries,{title:'生物圖鑑',kicker:'FIELD CODEX',onGo:id=>{const s=sites.find(x=>x.id===id);if(!s)return;p.x=s.x*.35;p.z=s.z+1.6;yaw=Math.atan2(-(s.x-p.x),-(s.z-p.z));pitch=0;shell.closePanel();resume();}});
  }
  function lock(){canvas.focus({preventScroll:true});if(!coarse&&!auto&&!document.pointerLockElement&&canvas.requestPointerLock){try{canvas.requestPointerLock()?.catch(()=>{});}catch{}}}
  function unlock(){if(document.pointerLockElement===canvas)document.exitPointerLock();}
  function resume(){if(!begun)shell.banner('BENEATH THE GRASS',habitat(p.z));begun=true;mode='walk';keys.clear();shell.hideMenu();shell.closePanel?.();shell.showHud(true);$('touch').hidden=!coarse;lock();shell.audio.startMusic('grass');shell.audio.ambience('grass');}
  function returnFromFocus(){if(savedAngles){[yaw,pitch]=savedAngles;savedAngles=null;}focus=null;}
  function observe(){if(mode!=='walk'||!closeSite)return;focus=closeSite;mode='observe';savedAngles=[yaw,pitch];keys.clear();
    if(!found.has(focus.id)){found.add(focus.id);try{localStorage.setItem('grass-journal-v1',JSON.stringify([...found]));}catch{}shell.toast('新發現',focus.name,{icon:'👁'});shell.sfx('discover');}else shell.sfx('open');
    habits.show({...focus,zone:habitat(focus.z)});shell.prompt(null);shell.cross(false);refreshStats();unlock();$('touch').hidden=true;
  }
  function leave(){if(mode!=='observe')return;returnFromFocus();habits.hide();shell.sfx('close');mode='walk';lock();$('touch').hidden=!coarse;}
  on.hud=a=>{if(mode!=='walk'&&mode!=='observe')return;pauseMenu();if(a==='codex')openCodex();};
  on.prompt=observe;
  document.addEventListener('pointerlockchange',()=>{if(mode==='walk'&&!document.pointerLockElement&&!coarse&&!auto)pauseMenu();});
  const sens=()=>shell.settings.sens,inv=()=>shell.settings.invertY?-1:1;
  function look(dx,dy){yaw-=dx*.0028*sens();pitch=clamp(pitch-dy*.00255*sens()*inv(),-1.3,1.3);}
  document.addEventListener('mousemove',e=>{if(mode==='walk'&&document.pointerLockElement===canvas)look(e.movementX,e.movementY);});
  canvas.addEventListener('pointerdown',e=>{if(mode==='walk'&&!document.pointerLockElement){if(!coarse)lock();drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);}});
  canvas.addEventListener('pointermove',e=>{if(mode==='walk'&&drag&&!document.pointerLockElement){look(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];}});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>drag=null);
  for(const b of document.querySelectorAll('[data-key]')){
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);});
    for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>keys.delete(b.dataset.key));
  }
  document.addEventListener('keydown',e=>{
    if(auto){if(e.code==='Escape')stopTour();return;}
    if(shell.menuKey(e))return;
    if(mode==='pause'&&e.code==='Escape'&&!shell.panelOpen()){resume();return;}
    if(mode==='observe'){if(!e.repeat&&(e.code==='KeyE'||e.code==='Escape')){leave();e.preventDefault();return;}if(habits.key(e.code))return;if(e.code==='KeyJ'){pauseMenu();openCodex();}return;}
    if(mode!=='walk')return;
    if(!e.repeat&&e.code==='KeyJ'){pauseMenu();openCodex();return;}
    if(!e.repeat&&e.code==='KeyE'){observe();return;}
    if(e.code==='Escape'){pauseMenu();return;}
    if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(e.code)){keys.add(e.code);e.preventDefault();}
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>{keys.clear();if(mode==='walk'&&!auto)pauseMenu();});
  // 手把
  let padPrev={};
  const fake=code=>({code,preventDefault(){}});
  function pad(dt){
    const g=shell.gamepad();if(!g){padPrev={};return null;}const edge=k=>g[k]&&!padPrev[k];
    if(shell.menuOpen()||shell.panelOpen()){
      if(edge('down'))shell.menuKey(fake('ArrowDown'));if(edge('up'))shell.menuKey(fake('ArrowUp'));
      if(edge('a'))shell.menuKey(fake('Enter'));if(edge('b')||edge('start')){if(shell.panelOpen())shell.closePanel();else if(mode==='pause')resume();}
    }else if(mode==='walk'){if(edge('start'))pauseMenu();if(edge('a'))observe();yaw-=g.rx*dt*2.4*sens();pitch=clamp(pitch-g.ry*dt*1.8*sens()*inv(),-1.3,1.3);}
    else if(mode==='observe'){if(edge('b'))leave();if(edge('rb'))habits.cycle(1);if(edge('lb'))habits.cycle(-1);if((edge('x')||edge('a'))&&habits.selected())habits.use(habits.selected());if(edge('start'))pauseMenu();}
    padPrev={...g};return mode==='walk'?g:null;
  }
  function walk(dt,g){
    const k=c=>Number(keys.has(c));yaw+=dt*1.5*(k('ArrowLeft')-k('ArrowRight'));pitch=clamp(pitch+dt*(k('ArrowUp')-k('ArrowDown')),-1.3,1.3);
    let f=k('KeyW')-k('KeyS'),r=k('KeyD')-k('KeyA');if(g){f-=g.ly;r+=g.lx;}
    const run=keys.has('ShiftLeft')||keys.has('ShiftRight')||g?.run;
    const d=dt*(run?4.45:2.55)/Math.max(1,Math.hypot(f,r));
    const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*d,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*d,x=p.x,z=p.z;
    const clear=(x,z)=>!world.solids.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+.15);
    if(clear(p.x+dx,p.z))move(p,dx,0);if(clear(p.x,p.z+dz))move(p,0,dz);
    gait+=Math.hypot(p.x-x,p.z-z);if(gait>stepAt){stepAt=gait+(run?.62:.5);shell.sfx('step');}
  }
  // ---------- 旁白導覽的自動駕駛 ----------
  function autoStep(dt){
    const w=auto?.walk;if(!w)return;w.t+=dt;const k=Math.min(1,w.t/w.dur),e=k*k*(3-2*k);
    const nx=w.x0+(w.x1-w.x0)*e,nz=w.z0+(w.z1-w.z0)*e;gait+=Math.hypot(nx-p.x,nz-p.z);p.x=nx;p.z=nz;
    if(mode==='walk'){const want=Math.atan2(-(w.x1-w.x0),-(w.z1-w.z0));yaw+=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))*Math.min(1,dt*2.5);pitch+=(.02-pitch)*Math.min(1,dt*2);}
    if(k>=1)auto.walk=null;
  }
  const api={
    begin(){resume();},
    walkTo(x,z,dur=4){if(mode==='observe')leave();auto.walk={x0:p.x,z0:p.z,x1:x,z1:z,dur,t:0};},
    place(x,z,y=0){p.x=x;p.z=z;yaw=y;},
    observe(id){if(mode==='observe')leave();closeSite=sites.find(s=>s.id===id);mode='walk';observe();},
    tool(id){habits.use(id);},
    leave(){leave();},
    codex(open){if(open){pauseMenu();openCodex();}else{shell.closePanel();resume();}},
    menu(){mainMenu();},fade(v){shell.fade(v);}
  };
  window.__game=api;
  let tourCtl=null;
  async function startTour(){
    auto={};shell.hideMenu();shell.showHud(true);
    try{const script=await (await fetch('./narration.json')).json();tourCtl=runTour({script,api,shell,game:'grass'});await tourCtl.done;}catch(e){console.error(e);}
    if(auto)stopTour(true);
  }
  function stopTour(finished){tourCtl?.stop();tourCtl=null;auto=null;shell.subtitle(null);shell.fade(false);
    if(params.has('tour')&&finished){try{parent.postMessage({type:'museum:tour-done',game:'grass'},location.origin);}catch{}return;}
    mainMenu();}
  // ---------- 主迴圈 ----------
  const surfaceFog=new T.Color('#c2cba0'),caveFog=new T.Color('#6e5843'),dir=new T.Vector3();
  function frame(now){
    const dt=clamp((now-last)/1000,0,.12);last=now;t+=dt;
    const g=auto?null:pad(dt);
    if(auto)autoStep(dt);else if(mode==='walk')walk(dt,g);
    if(mode==='menu'&&!begun){yaw=.35*Math.sin(t*.07);pitch=.06+.04*Math.sin(t*.11);}
    targets=animals(t,p,mode==='observe'&&focus?.id==='ant');others(t,targets,p);beyond(t,p,targets);extra(t,targets);world.update(t);
    camera.position.set(p.x,height(p.x,p.z)+.82+Math.sin(gait*5)*.015,p.z);
    const underground=caveDepth(p.z)/3.55;
    ambient.intensity=1.34-.53*underground;scene.fog.color.copy(surfaceFog).lerp(caveFog,underground*.96);scene.fog.density=.031+.018*underground;
    diffuse.position.copy(camera.position);diffuse.position.y+=.45;diffuse.intensity=1.0+3.8*underground;
    const tgt=mode==='observe'&&focus?targets[focus.id]:null;
    if(tgt){
      dir.copy(tgt).sub(camera.position);const wy=Math.atan2(-dir.x,-dir.z),wp=Math.atan2(dir.y,Math.hypot(dir.x,dir.z));
      yaw+=Math.atan2(Math.sin(wy-yaw),Math.cos(wy-yaw))*Math.min(1,dt*7);pitch+=(wp-pitch)*Math.min(1,dt*7);
    }
    camera.rotation.set(pitch,yaw,0,'YXZ');
    let goal=63;
    if(tgt){
      const span=focus.span??{ant:2.1,beetle:2.3,snail:3.45,worm:4.75}[focus.id];
      goal=clamp(2*Math.atan(span/(2*tgt.distanceTo(camera.position)*camera.aspect))*180/Math.PI,focus.span?19:44,90);
    }
    if(Math.abs(camera.fov-goal)>.01){camera.fov+=Math.min(1,dt*6)*(goal-camera.fov);camera.updateProjectionMatrix();}
    if(now>=updates){
      if(mode!=='observe')closeSite=nearby(p);const loc=habitat(p.z);
      if(mode==='walk'||mode==='observe'){shell.zone(loc,hints[loc]);shell.audio.setAmbience(underground>.5?'cave':'grass');}
      shell.prompt(mode==='walk'&&closeSite?`<span class="gx-key">E</span>觀察${closeSite.short}${found.has(closeSite.id)?'':'　<span class="new">NEW</span>'}`:null);
      shell.cross(mode==='walk'&&!!closeSite);refreshStats();
      Object.assign(canvas.dataset,{x:p.x.toFixed(3),z:p.z.toFixed(3),mode,zone:loc});
      updates=now+100;
    }
    if(mode==='walk'||mode==='observe')shell.compass(yaw);
    habits.update(dt);habits.apply();pipeline.render();habits.restore();
    canvas.dataset.ready='true';requestAnimationFrame(frame);
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failure('WebGL context lost');},{once:true});
  shell.progress(1,'完成');await nextFrame();
  requestAnimationFrame(frame);shell.loaded();
  if(params.has('tour'))startTour();else mainMenu();
}
