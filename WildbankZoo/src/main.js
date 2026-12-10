import * as T from 'three';
import {sites,verbs,createHerd,tickHerd,moveVisitor} from './simulation.js';
import {animalModel} from './animals.js';
import {landscape} from './landscape.js';
import {southSites,southRange} from './south.js';
import {eastRange} from './east-range.js';
import {eastSites,regions} from './east-catalog.js';
const exhibits=[...sites,...southSites,...eastSites];
const $=id=>document.getElementById(id);
const canvas=$('world'),dialog=$('panel');
function fail(error){$('error').hidden=false;$('error').textContent='無法顯示 3D 園區。請使用支援 WebGL 2 的 Edge 或 Chrome，開啟圖形加速後重新載入。';console.error(error);}
try{start();}catch(error){fail(error);}
function start(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const scene=new T.Scene();scene.fog=new T.FogExp2('#d9c7a0',.0079);
  const camera=new T.PerspectiveCamera(60,1,.065,420);camera.rotation.order='YXZ';
  scene.add(new T.HemisphereLight('#fff1da','#a2a078',2.0));
  const sun=new T.DirectionalLight('#ffe1aa',2.05);sun.position.set(-43,59,-33);sun.target.position.set(0,0,-9);scene.add(sun,sun.target);
  sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-62,right:62,top:49,bottom:-49,near:.5,far:155});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035;sun.shadow.bias=-.00022;
  const water=landscape(scene),herd=createHerd(),animate=herd.animals.map(a=>animalModel(scene,a));
  const range=southRange(scene),east=eastRange(scene);range.update(0);east.update(0);
  const player={x:.7,z:9.7},keys=new Set();let yaw=.30,pitch=.035,playing=false,started=false,drag=null,last=performance.now(),hudDue=0,walking=0;
  const coarse=matchMedia('(pointer:coarse)').matches;
  function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
  window.addEventListener('resize',resize);resize();
  function playUI(){
    $('welcome').hidden=playing||dialog.open;$('location').hidden=!playing;$('help').hidden=!playing;$('cross').hidden=!playing;$('touch').hidden=!playing;$('pause').hidden=!playing;
    $('enter').innerHTML=started?'繼續參觀 <span>→</span>':'進入園區 <span>→</span>';
  }
  function resume(){
    playing=true;started=true;playUI();canvas.focus({preventScroll:true});
    if(!coarse&&canvas.requestPointerLock){try{canvas.requestPointerLock()?.catch(()=>{});}catch{/* Drag and arrow controls remain available. */}}
  }
  function pause(){
    playing=false;keys.clear();drag=null;
    if(document.pointerLockElement===canvas)document.exitPointerLock();playUI();
  }
  $('enter').onclick=resume;$('pause').onclick=pause;
  document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&playing&&!dialog.open)pause();});
  function look(dx,dy){yaw-=dx*.0027;pitch=Math.max(-1.21,Math.min(1.24,pitch-dy*.0025));}
  document.addEventListener('mousemove',e=>{if(playing&&document.pointerLockElement===canvas)look(e.movementX,e.movementY);});
  canvas.addEventListener('pointerdown',e=>{if(playing&&!document.pointerLockElement){drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);}});
  canvas.addEventListener('pointermove',e=>{if(drag&&playing&&!document.pointerLockElement){look(e.clientX-drag.x,e.clientY-drag.y);drag={x:e.clientX,y:e.clientY};}});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>drag=null);
  for(const btn of document.querySelectorAll('[data-move]')){
    btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);keys.add(btn.dataset.move);});
    for(const name of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(name,()=>keys.delete(btn.dataset.move));
  }
  window.addEventListener('blur',()=>{if(playing)pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();});
  const walkingKeys=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'];
  document.addEventListener('keydown',e=>{
    if(dialog.open)return;
    if(!e.repeat){
      if(e.code==='KeyM'){panel('map');return;}if(e.code==='KeyG'){panel('guide');return;}
      if(e.code==='Escape'&&playing){pause();return;}
    }
    if(playing&&walkingKeys.includes(e.code)){keys.add(e.code);e.preventDefault();}
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  function statuses(site){
    if(site.south||site.east)return site.action;
    const counts={};for(const a of herd.animals.filter(a=>a.site===site)){
      const key=a.arrived?a.activity:'roam';counts[key]=(counts[key]||0)+1;
    }
    return Object.entries(counts).map(([key,n])=>verbs[key]+' '+n+' 隻').join('・');
  }
  function mapView(c){
    const ctx=c.getContext('2d'),sx=x=>12+(x+52)*2.12,sz=z=>16+(z+34)*2.10;
    ctx.fillStyle='#e6e4cc';ctx.fillRect(0,0,c.width,c.height);
    ctx.strokeStyle='#ac946e';ctx.lineWidth=7;ctx.strokeRect(sx(-48),sz(-30),96*2.12,40*2.10);
    ctx.beginPath();ctx.moveTo(sx(48),sz(9.7));ctx.lineTo(sx(166.5),sz(9.7));ctx.stroke();
    ctx.textAlign='center';ctx.font='bold 12px Microsoft JhengHei';
    for(const s of sites){ctx.fillStyle='#a7b18b';ctx.fillRect(sx(s.center-14.5),sz(-27),61,69);ctx.fillStyle='#324835';ctx.fillText(s.habitat,sx(s.center),sz(-8));}
    for(const s of southSites){ctx.fillStyle='#b5b78f';ctx.fillRect(sx(s.center-6.7),sz(14),28,32);}
    regions.forEach((r,i)=>{const x=sx(50+i*23);ctx.fillStyle=['#9fae88','#c4ac7a','#879e75','#92b0a1','#b3b2a4'][i];ctx.fillRect(x,sz(-4),47,23);ctx.fillRect(x,sz(13),47,23);ctx.save();ctx.translate(x+22,sz(28));ctx.rotate(.52);ctx.fillStyle='#394b37';ctx.fillText(r,0,0);ctx.restore();});
    ctx.fillStyle='#334d3b';ctx.font='bold 13px Georgia';ctx.fillText('N ↑',c.width-20,18);
    ctx.save();ctx.translate(sx(player.x),sz(player.z));ctx.rotate(-yaw);
    ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.closePath();ctx.fillStyle='#a94d28';ctx.lineWidth=2;ctx.strokeStyle='#fff6dd';ctx.stroke();ctx.fill();ctx.restore();
    c.dataset.x=player.x.toFixed(3);c.dataset.z=player.z.toFixed(3);c.dataset.heading=yaw.toFixed(3);
  }
  let restorePlay=false;
  function panel(kind){
    restorePlay=playing;pause();
    const body=$('panel-body');body.replaceChildren();$('panel-kicker').textContent=kind==='map'?'VISITOR MAP':'FIELD NOTES';
    $('panel-title').textContent=kind==='map'?'園區地圖':'動物圖鑑';
    if(kind==='map'){
      body.innerHTML='<canvas class="map-canvas" width="496" height="210" aria-label="棧道路線與玩家位置"></canvas><p>紅色箭頭是你的位置。南棧道兩側都有動物。棧道東端接通五個展區。選擇物種可抵達所在觀察點。</p><div class="stops"></div>';
      mapView(body.querySelector('canvas'));
      const gate=document.createElement('button');gate.id='east-gate';gate.className='primary';gate.textContent='前往舊棧道東端・面向新展區';gate.onclick=()=>{player.x=48.3;player.z=9.7;yaw=-Math.PI/2;pitch=0;restorePlay=true;closePanel();};body.insertBefore(gate,body.querySelector('.stops'));
      for(const s of exhibits){
        const b=document.createElement('button');b.textContent=s.name+' · '+s.habitat;b.dataset.species=s.id;
        b.onclick=()=>{
          player.x=s.center+.7;player.z=s.south?11.55:9.7;
          const original=herd.animals.find(a=>a.site===s);
          const target=s.east?east.targets.get(s.id):s.south?range.targets.get(s.id):{x:original.x,y:{zebra:1.15,giraffe:2.9,elephant:1.65}[s.id],z:original.z};
          yaw=Math.atan2(player.x-target.x,player.z-target.z);
          pitch=Math.atan2(target.y-1.88,Math.hypot(target.x-player.x,target.z-player.z));restorePlay=true;closePanel();
        };body.querySelector('.stops').append(b);
      }
    }else{
      exhibits.forEach(s=>{const row=document.createElement('article');row.className='site';row.innerHTML='<h3>'+s.name+'</h3><em>'+s.latin+'</em><p>'+s.description+'</p><div class="status" data-site="'+s.id+'"></div>';body.append(row);});
      updateGuide();
    }
    dialog.showModal();playUI();
  }
  function updateGuide(){for(const s of exhibits){const el=dialog.querySelector('[data-site="'+s.id+'"]');if(el)el.textContent=s.habitat+' · '+s.count+' 隻｜'+statuses(s);}}
  function closePanel(){
    dialog.close();
    if(restorePlay)resume();else playUI();
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();closePanel();});
  $('guide').onclick=()=>panel('guide');$('map').onclick=()=>panel('map');$('close').onclick=closePanel;
  function frame(now){
    const dt=Math.min(.12,Math.max(0,(now-last)/1000));last=now;
    for(let t=dt;t>0;t-=1/30)tickHerd(herd,Math.min(1/30,t));
    animate.forEach(f=>f(herd.time));water(herd.time);range.update(herd.time,player,yaw);east.update(herd.time,player);
    if(playing){
      const k=code=>Number(keys.has(code));
      yaw+=(k('ArrowLeft')-k('ArrowRight'))*dt*1.65;
      pitch=Math.max(-1.21,Math.min(1.24,pitch+(k('ArrowUp')-k('ArrowDown'))*dt*1.22));
      const f=k('KeyW')-k('KeyS'),r=k('KeyD')-k('KeyA'),mag=Math.max(1,Math.hypot(f,r));
      const step=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?5.5:3.25)/mag;
      const x=player.x,z=player.z;moveVisitor(player,(-Math.sin(yaw)*f+Math.cos(yaw)*r)*step,(-Math.cos(yaw)*f-Math.sin(yaw)*r)*step);
      walking+=Math.hypot(x-player.x,z-player.z);
    }
    camera.position.set(player.x,1.88+(playing?Math.sin(walking*6)*.017:0),player.z);
    camera.rotation.set(pitch,yaw,0,'YXZ');
    if(now>=hudDue){
      const facing=player.x>50?eastSites.filter(s=>s.bank===(Math.cos(yaw)<0?1:-1)):player.z>=7.64&&Math.cos(yaw)<0?southSites:sites;
      const site=facing.reduce((a,b)=>Math.abs(a.center-player.x)<Math.abs(b.center-player.x)?a:b);
      const a=herd.animals.find(a=>a.site===site);
      const goal=site.east?east.targets.get(site.id):site.south?range.targets.get(site.id):{x:a.x,y:site.id==='giraffe'?2.9:1.35,z:a.z};
      camera.updateMatrixWorld();const ndc=new T.Vector3(goal.x,goal.y,goal.z).project(camera);
      Object.assign($('where').dataset,{x:player.x,z:player.z,species:site.id,ndcX:ndc.x,ndcY:ndc.y,depth:ndc.z});
      $('where').textContent=site.habitat;$('who').textContent=site.name+' · '+site.count+' 隻';
      const mins=(500+Math.floor(herd.time/4))%1440;$('clock').textContent=String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
      if(dialog.open)updateGuide();hudDue=now+350;
    }
    renderer.render(scene,camera);canvas.dataset.ready='true';requestAnimationFrame(frame);
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost');},{once:true});
  requestAnimationFrame(frame);
}

