import * as T from 'three';
import {sites,verbs,createHerd,tickHerd,moveVisitor} from './simulation.js';
import {animalModel} from './animals.js';
import {landscape} from './landscape.js';
import {southSites,southRange} from './south.js';
import {eastRange} from './east-range.js';
import {eastSites,regions} from './east-catalog.js';
import {tools,habits as habitTable} from './habits-catalog.js';
import {createShell,params,nextFrame} from '../../shared/shell.js';
import {createPipeline} from '../../shared/render.js';
import {createHabits} from '../../shared/habits.js';
import {runTour} from '../../shared/tour.js';
import {createVoice} from '../../shared/voice.js';
import {createFlight} from '../../shared/flight.js';
import {setupMousePlay} from '../../shared/mouse-play.js';
const exhibits=[...sites,...southSites,...eastSites];
const $=id=>document.getElementById(id),canvas=$('world'),on={};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const EMBLEM='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#ffd23f" stroke="#fff" stroke-width="6"/><circle cx="50" cy="56" r="22" fill="#f2b84b"/><circle cx="34" cy="34" r="9" fill="#f2b84b"/><circle cx="66" cy="34" r="9" fill="#f2b84b"/><circle cx="34" cy="34" r="4" fill="#ffe7b0"/><circle cx="66" cy="34" r="4" fill="#ffe7b0"/><circle cx="42" cy="52" r="3.5" fill="#4a3320"/><circle cx="58" cy="52" r="3.5" fill="#4a3320"/><ellipse cx="50" cy="62" rx="5" ry="3.5" fill="#4a3320"/><circle cx="36" cy="62" r="4" fill="#ff8fbf" opacity=".7"/><circle cx="64" cy="62" r="4" fill="#ff8fbf" opacity=".7"/></svg>';
const shell=createShell({
  id:'zoo',title:'野岸動物園',en:'WILDBANK ZOO',zoneLabel:'EXHIBIT',emblem:EMBLEM,
  tagline:'沿著木棧道走過草原、獅岩丘、熱帶林與極地冰原。觀察 36 種動物，學會用牠們喜歡的方式互動。',
  tips:['平板也能玩：手指<b>點地面</b>就走過去，<b>點動物</b>就開始觀察，單指拖曳轉頭，左下角的按鈕可以前進和轉彎。','只用滑鼠也能玩：<b>點地面</b>就走過去，<b>點動物</b>就拿起望遠鏡觀察，按住<b>右鍵拖曳</b>轉頭看看。','面向動物時按 <b>E</b> 拿起望遠鏡觀察，再用 <b>1–7</b> 選保育員工具，按 <b>Esc</b> 結束觀察。','連按兩次<b>空白鍵</b>就能飛到空中，俯瞰整個展區。','大象愛玩水、孔雀愛被注意、鱷魚要耐心等。','按 <b>M</b> 打開園區地圖，可以直接傳送到任何展區。','全新的「高山與極地」展區在東棧道的最深處。'],
  keys:'<span>🖱 點地面走路・點動物觀察・右鍵拖曳轉頭</span><span><span class="gx-key">W</span><span class="gx-key">A</span><span class="gx-key">S</span><span class="gx-key">D</span> 移動</span><span><span class="gx-key">空白</span> 跳躍・連按兩次飛行</span><span><span class="gx-key">E</span> 觀察</span><span><span class="gx-key">J</span> 圖鑑</span><span><span class="gx-key">M</span> 地圖</span><span><span class="gx-key">Esc</span> 選單</span>',
  help:[['W A S D','移動'],['滑鼠左鍵點地面','走過去'],['滑鼠左鍵點動物','望遠鏡觀察'],['按住滑鼠右鍵（或左鍵）拖曳','轉動視角'],['右下角大按鈕','跳一下・飛起來・上下飛'],['方向鍵','環顧'],['空白鍵','跳躍'],['連按兩次空白鍵','開始 / 結束飛行'],['飛行中 空白鍵 / Shift','上升 / 下降'],['Shift','快走'],['E','望遠鏡觀察'],['Esc 或 E','結束觀察'],['1 – 7','使用保育員工具'],['J','動物圖鑑'],['M','園區地圖'],['Esc（步行中）','暫停選單'],['手把','左搖桿移動・右搖桿環顧・A 觀察・Y 跳躍・LB/RB 選工具・X 使用・B 結束觀察']],
  helpNote:'面向展區、畫面下方出現提示時按 E 觀察。每種動物都有自己喜歡的互動方式：選對工具，牠會做出特別的反應，圖鑑也會蓋上「習性」印章。',
  onHudAction:a=>on.hud?.(a),onPrompt:()=>on.prompt?.()
});
function fail(e){$('error').hidden=false;$('error').textContent='無法顯示 3D 園區。請使用支援 WebGL 2 的 Edge 或 Chrome，開啟圖形加速後重新載入。';console.error(e);}
start().catch(fail);
async function start(){
  shell.progress(.05,'建立渲染器…');await nextFrame();
  const renderer=new T.WebGLRenderer({canvas,antialias:(devicePixelRatio||1)<2,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  const scene=new T.Scene();scene.fog=new T.FogExp2('#d9c7a0',.0072);
  const camera=new T.PerspectiveCamera(60,1,.065,420);camera.rotation.order='YXZ';
  scene.add(new T.HemisphereLight('#fff1da','#a2a078',1.85));
  const sun=new T.DirectionalLight('#ffe1aa',2.2);sun.position.set(-43,59,-33);sun.target.position.set(0,0,-9);scene.add(sun,sun.target);
  sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-62,right:62,top:49,bottom:-49,near:.5,far:155});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035;sun.shadow.bias=-.00022;
  const env=document.createElement('canvas');env.width=256;env.height=128;const ec=env.getContext('2d'),eg=ec.createLinearGradient(0,0,0,128);
  [['#b9d3df',0],['#f7ead0',.48],['#a79c72',.56],['#6d6247',1]].forEach(([c,n])=>eg.addColorStop(n,c));ec.fillStyle=eg;ec.fillRect(0,0,256,128);
  const envTex=new T.CanvasTexture(env);envTex.mapping=T.EquirectangularReflectionMapping;envTex.colorSpace=T.SRGBColorSpace;scene.environment=envTex;scene.environmentIntensity=.35;
  shell.progress(.2,'鋪設草原與水岸…');await nextFrame();
  const water=landscape(scene),herd=createHerd();
  shell.progress(.38,'斑馬、長頸鹿與象群入場…');await nextFrame();
  const animate=herd.animals.map(a=>animalModel(scene,a));
  shell.progress(.56,'南棧道：獅子、犀牛與紅鶴…');await nextFrame();
  const range=southRange(scene);range.update(0);
  shell.progress(.74,'東棧道：六大展區，新增高山與極地…');await nextFrame();
  const east=eastRange(scene);east.update(0);
  const pipeline=createPipeline(renderer,scene,camera,shell.settings,{bloom:.22,threshold:.92});
  const player={x:.7,z:9.7},keys=new Set();let yaw=.30,pitch=.035,mode='menu',begun=false,drag=null,last=performance.now(),hudDue=0,walking=0,stepAt=0,auto=null,focus=null,saved=null,near=null;
  const coarse=matchMedia('(pointer:coarse)').matches;
  let seen;try{seen=new Set(JSON.parse(localStorage.getItem('zoo-seen-v1')||'[]'));}catch{seen=new Set();}
  const heights={zebra:1.15,giraffe:2.9,elephant:1.65};
  function targetOf(s){
    if(s.east)return east.targets.get(s.id);if(s.south)return range.targets.get(s.id);
    const a=herd.animals.find(a=>a.site===s&&a.i===0);return a&&{x:a.x,y:heights[s.id],z:a.z};
  }
  const tv=new T.Vector3(),getTarget=id=>{const s=exhibits.find(e=>e.id===id),t=s&&targetOf(s);return t?tv.set(t.x,t.y,t.z):null;};
  const span={giraffe:6,elephant:5.5,zebra:3.4,rhino:4.2,hippo:4,lion:3.6,ostrich:3.4,cheetah:3,flamingo:2.6,meerkat:1.4,bison:4,moose:4.4,camel:4.4,okapi:3.6,panda:3,peafowl:3.6,croc:4,arcticfox:1.4,puffin:1,snowleopard:2.6,redpanda:2,lemur:2.2,otter:1.8,penguin:1.6,koala:2,kangaroo:2.6,polarbear:3.6,reindeer:3.6,alpaca:3};
  const voice=createVoice(shell),speech={say:(k,t)=>{if(!auto)voice.say(k,t);},stop:()=>voice.stop()};
  const habits=createHabits({scene,camera,shell,tools,catalog:habitTable,sites:exhibits,storageKey:'zoo-habits-v1',getTarget,unit:.55,maxRoot:8,voice:speech});
  const flight=createFlight({jump:4.4,gravity:10,climb:6,maxAlt:()=>24,onToggle:f=>{if(!auto)shell.toast(f?'飛行模式':'降落',f?'用右下角的 ⬆ ⬇ 大按鈕上下飛，按「降落」回到地面。鍵盤：按住空白鍵上升、Shift 下降。':'回到棧道上了。',{icon:f?'🕊':'⬇',kind:'info'});shell.sfx(f?'hop':'close');}});
  let observeCount=0,lookGoal=null;
  shell.onBack=()=>leave();
  const refresh=()=>shell.stats(seen.size,exhibits.length,[...habits.done].filter(id=>exhibits.some(s=>s.id===id)).length);
  shell.onHabit=()=>refresh();
  // ---------- 選單與面板 ----------
  function mainMenu(){
    mode='menu';unlock();keys.clear();habits.hide();shell.showHud(false);$('touch').hidden=true;shell.showMenu('main',[
      {label:begun?'繼續參觀':'進入園區',hint:begun?'':'NEW GAME',action:resume},
      {label:'動物圖鑑',hint:seen.size+' / '+exhibits.length,action:openCodex},
      {label:'園區地圖',action:openMap},
      {label:'旁白導覽',hint:'自動示範',action:startTour},
      {label:'設定',action:()=>shell.settingsPanel()},
      {label:'操作說明',action:()=>shell.helpPanel()},
      {label:'返回遊戲大廳',action:()=>shell.goHub()}
    ]);shell.audio.startMusic('menu');
  }
  function pauseMenu(){
    if(mode==='observe')endFocus();habits.hide();
    mode='pause';unlock();keys.clear();drag=null;shell.sfx('pause');$('touch').hidden=true;shell.showMenu('pause',[
      {label:'繼續參觀',action:resume},
      {label:'動物圖鑑',hint:seen.size+' / '+exhibits.length,action:openCodex},
      {label:'園區地圖',action:openMap},
      {label:'設定',action:()=>shell.settingsPanel()},
      {label:'操作說明',action:()=>shell.helpPanel()},
      {label:'回到標題畫面',action:mainMenu},
      {label:'返回遊戲大廳',action:()=>shell.goHub()}
    ]);
  }
  function travel(s){
    player.x=s.center+.7;player.z=s.south?11.55:9.7;const t=targetOf(s);
    if(t){yaw=Math.atan2(player.x-t.x,player.z-t.z);pitch=clamp(Math.atan2(t.y-1.88,Math.hypot(t.x-player.x,t.z-player.z)),-.5,.5);}
  }
  function openCodex(){
    const entries=exhibits.map(s=>{const h=habits.info(s.id);return {id:s.id,name:s.name,latin:s.latin,zone:s.habitat,group:s.east?'東棧道・'+s.region:s.south?'南棧道':'中央草原',seen:seen.has(s.id),habit:habits.done.has(s.id),habitName:h?.name};});
    shell.codex(entries,{title:'動物圖鑑',kicker:'ZOO CODEX',onGo:id=>{travel(exhibits.find(s=>s.id===id));shell.closePanel();resume();}});
  }
  function openMap(){
    const W=720,H=250,sx=x=>14+(x+52)*(W-28)/256,sz=z=>14+(z+34)*2.85;
    const b=document.createElement('div');b.innerHTML=`<canvas width="${W}" height="${H}" style="width:100%;border:5px solid #fff;border-radius:22px;background:#bfe6ff;box-shadow:0 5px 0 #0000001a"></canvas><p style="margin:10px 0 0;color:var(--muted);font-size:13px">★ 點一下地圖上的展區，就能直接前往。黃色箭頭是你的位置。</p>`;
    const c=b.querySelector('canvas'),x=c.getContext('2d');
    x.fillStyle='#bfe6ff';x.fillRect(0,0,W,H);
    const zones=[];
    for(const s of sites){x.fillStyle='#9ee07a';x.fillRect(sx(s.center-14.5),sz(-28),sx(s.center+14.5)-sx(s.center-14.5),sz(4)-sz(-28));zones.push([s,sx(s.center),sz(-12)]);}
    for(const s of southSites){x.fillStyle='#f7d27a';x.fillRect(sx(s.center-6.8),sz(14),sx(s.center+6.8)-sx(s.center-6.8),sz(33)-sz(14));zones.push([s,sx(s.center),sz(23)]);}
    const rc=['#8fd86a','#f5c66b','#6cc28a','#7fd0c8','#c9b8ff','#e6f4ff'];
    for(const s of eastSites){const r=regions.indexOf(s.region),z0=s.bank===1?12.65:-6.35;x.fillStyle=rc[r];x.fillRect(sx(s.center-5.6),sz(z0),sx(s.center+5.6)-sx(s.center-5.6),sz(z0+13)-sz(z0));zones.push([s,sx(s.center),sz(z0+6.5)]);}
    x.strokeStyle='#d9a24a';x.lineWidth=6;x.strokeRect(sx(-48),sz(-30),sx(48)-sx(-48),sz(10)-sz(-30));x.beginPath();x.moveTo(sx(48),sz(9.7));x.lineTo(sx(201.5),sz(9.7));x.stroke();
    x.font='bold 14px Huninn,"Microsoft JhengHei",sans-serif';x.textAlign='center';
    for(const s of sites){x.fillStyle='#4a3320';x.fillText(s.habitat,sx(s.center),sz(-12));}
    regions.forEach((r,i)=>{x.fillStyle='#4a3320';x.fillText(r,sx(50+i*23+11),sz(-8));});
    x.fillStyle='#4a3320';x.fillText('南棧道',sx(0),sz(36));
    for(const [s,px,pz] of zones){x.fillStyle=seen.has(s.id)?(habits.done.has(s.id)?'#ff8fbf':'#ff9f43'):'#ffffffcc';x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(px,pz,habits.done.has(s.id)?6:4.5,0,7);x.fill();x.stroke();}
    x.save();x.translate(sx(player.x),sz(player.z));x.rotate(-yaw);x.beginPath();x.moveTo(0,-11);x.lineTo(7,7);x.lineTo(0,3);x.lineTo(-7,7);x.closePath();x.fillStyle='#ffd23f';x.strokeStyle='#5a3b00';x.lineWidth=2;x.fill();x.stroke();x.restore();
    c.style.cursor='pointer';c.onclick=e=>{const r=c.getBoundingClientRect(),px=(e.clientX-r.left)*W/r.width,py=(e.clientY-r.top)*H/r.height;
      let best=null,bd=1e9;for(const [s,zx,zz] of zones){const d=Math.hypot(zx-px,zz-py);if(d<bd){bd=d;best=s;}}if(best&&bd<40){travel(best);shell.closePanel();resume();}};
    shell.openPanel({kicker:'VISITOR MAP',title:'園區地圖',body:b,wide:true});
  }
  // 只用滑鼠也能玩：點地面走過去、點動物用望遠鏡觀察
  let nav=null;const pv=new T.Vector3();
  const groundAt=r=>{if(r.direction.y>-.01)return null;const t=-(r.origin.y)/r.direction.y;if(t>90)return null;return {x:r.origin.x+r.direction.x*t,y:0,z:r.origin.z+r.direction.z*t};};
  function pickSite(n,sx,sy,fat=1){
    let best=null,bd=1e9;
    for(const s of exhibits){const tg=targetOf(s);if(!tg)continue;pv.set(tg.x,tg.y,tg.z);const d=pv.distanceTo(camera.position);if(d>70)continue;
      const sc=ptr.screenOf(pv);if(!sc)continue;const px=Math.hypot(sc.x-sx,sc.y-sy),rad=clamp((span[s.id]||2.6)*260/d,40,190)*fat;if(px<rad&&px/rad<bd){bd=px/rad;best=s;}}
    return best;
  }
  function goTo(pt){nav={x:pt.x,z:pt.z,still:0};}
  function goSite(s){if(mode!=='walk')return;nav=null;near=s;observe();}
  function navStep(dt){
    if(!nav)return false;const dx=nav.x-player.x,dz=nav.z-player.z,dist=Math.hypot(dx,dz);
    if(dist<.35){nav=null;ptr.arrived();return true;}
    const want=Math.atan2(-dx,-dz);yaw+=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))*Math.min(1,dt*4);
    if(!flight.flying)pitch+=(.03-pitch)*Math.min(1,dt*1.5);
    const sp=(flight.flying?9:dist>12?5.5:3.4)*dt,k=Math.min(1,sp/Math.max(dist,1e-6)),x0=player.x,z0=player.z;
    moveVisitor(player,dx*k,dz*k);const moved=Math.hypot(player.x-x0,player.z-z0);
    if(flight.grounded){walking+=moved;if(walking>stepAt){stepAt=walking+.7;shell.sfx('step');}}
    nav.still=moved<sp*.2?nav.still+dt:0;
    if(nav.still>.6){nav=null;ptr.arrived();if(!auto)shell.toast('到這裡為止','只能走在木棧道上，點棧道上的地方試試。',{icon:'🚧',kind:'info'});}
    return true;
  }
  const ptr=setupMousePlay({canvas,camera,scene,shell,flight,keys,active:()=>mode==='walk'&&!auto,look:(dx,dy)=>look(dx,dy),
    pick:(n,sx,sy,fat)=>pickSite(n,sx,sy,fat),ground:groundAt,onGo:goTo,onPick:goSite});
  const lock=()=>{if(!auto)ptr.lock();},unlock=()=>ptr.unlock();
  function resume(){if(!begun)shell.banner('WILDBANK ZOO','草原觀察步道');begun=true;mode='walk';keys.clear();shell.hideMenu();shell.closePanel();shell.showHud(true);$('touch').hidden=!coarse;lock();shell.audio.startMusic('zoo');shell.audio.ambience('zoo');}
  function endFocus(){if(saved){[yaw,pitch]=saved;saved=null;}focus=null;}
  function observe(){if(mode!=='walk'||!near)return;nav=null;focus=near;mode='observe';saved=[yaw,pitch];keys.clear();if(!auto&&observeCount++<3)setTimeout(()=>shell.toast('結束觀察','點左下角的「結束觀察」，或按 Esc。',{icon:'✕',kind:'info'}),900);
    if(!seen.has(focus.id)){seen.add(focus.id);try{localStorage.setItem('zoo-seen-v1',JSON.stringify([...seen]));}catch{}shell.toast('新發現',focus.name,{icon:'🔭'});shell.sfx('discover');}else shell.sfx('open');
    habits.show({...focus,zone:focus.habitat,note:focus.description});shell.prompt(null);shell.cross(false);refresh();unlock();$('touch').hidden=true;}
  function leave(byKey){if(mode!=='observe')return;endFocus();habits.hide();shell.sfx('close');mode='walk';nav=null;ptr.grace();$('touch').hidden=!coarse;}
  on.hud=a=>{if(mode!=='walk'&&mode!=='observe')return;pauseMenu();if(a==='codex')openCodex();};
  on.prompt=observe;
  const sens=()=>shell.settings.sens,inv=()=>shell.settings.invertY?-1:1;
  function look(dx,dy){yaw-=dx*.0027*sens();pitch=clamp(pitch-dy*.0025*sens()*inv(),-1.21,1.24);}
  for(const btn of document.querySelectorAll('[data-move]')){
    btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);keys.add(btn.dataset.move);if(btn.dataset.move==='Space'&&mode==='walk')flight.tap();});
    for(const n of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(n,()=>keys.delete(btn.dataset.move));
  }
  window.addEventListener('blur',()=>{keys.clear();if(mode==='walk'&&!auto)pauseMenu();});
  const walkingKeys=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'];
  document.addEventListener('keydown',e=>{
    if(auto){if(e.code==='Escape')stopTour();return;}
    if(shell.menuKey(e))return;
    if(mode==='pause'&&e.code==='Escape'){resume();return;}
    if(mode==='observe'){if(!e.repeat&&(e.code==='KeyE'||e.code==='Escape')){leave(e.code);e.preventDefault();return;}if(habits.key(e.code))return;if(e.code==='KeyJ'){pauseMenu();openCodex();}return;}
    if(mode!=='walk')return;
    if(!e.repeat){if(e.code==='KeyJ'){pauseMenu();openCodex();return;}if(e.code==='KeyM'){pauseMenu();openMap();return;}if(e.code==='KeyE'){observe();return;}if(e.code==='Escape'){if(!ptr.inGrace())pauseMenu();return;}}
    if(e.code==='Space'){if(!e.repeat)flight.tap();keys.add('Space');e.preventDefault();return;}
    if(walkingKeys.includes(e.code)){keys.add(e.code);if(e.code.startsWith('Key'))nav=null;e.preventDefault();}
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  let padPrev={};const fake=code=>({code,preventDefault(){}});
  function pad(dt){
    const g=shell.gamepad();if(!g){padPrev={};return null;}const edge=k=>g[k]&&!padPrev[k];
    if(shell.menuOpen()||shell.panelOpen()){
      if(edge('down'))shell.menuKey(fake('ArrowDown'));if(edge('up'))shell.menuKey(fake('ArrowUp'));if(edge('a'))shell.menuKey(fake('Enter'));
      if(edge('b')||edge('start')){if(shell.panelOpen())shell.closePanel();else if(mode==='pause')resume();}
    }else if(mode==='walk'){if(edge('start'))pauseMenu();if(edge('a'))observe();if(edge('y'))flight.tap();yaw-=g.rx*dt*2.4*sens();pitch=clamp(pitch-g.ry*dt*1.8*sens()*inv(),-1.21,1.24);}
    else if(mode==='observe'){if(edge('b'))leave();if(edge('rb'))habits.cycle(1);if(edge('lb'))habits.cycle(-1);if((edge('x')||edge('a'))&&habits.selected())habits.use(habits.selected());if(edge('start'))pauseMenu();}
    padPrev={...g};return mode==='walk'?g:null;
  }
  function walk(dt,g){
    const k=c=>Number(keys.has(c));
    yaw+=(k('ArrowLeft')-k('ArrowRight'))*dt*1.65;pitch=clamp(pitch+(k('ArrowUp')-k('ArrowDown'))*dt*1.22,-1.21,1.24);
    let f=k('KeyW')-k('KeyS'),r=k('KeyD')-k('KeyA');if(g){f-=g.ly;r+=g.lx;}
    if(f||r)nav=null;else if(navStep(dt))return;
    const run=!flight.flying&&(keys.has('ShiftLeft')||keys.has('ShiftRight')||g?.run),step=dt*(flight.flying?9:run?5.5:3.25)/Math.max(1,Math.hypot(f,r));
    const x=player.x,z=player.z;moveVisitor(player,(-Math.sin(yaw)*f+Math.cos(yaw)*r)*step,(-Math.cos(yaw)*f-Math.sin(yaw)*r)*step);
    if(flight.grounded){walking+=Math.hypot(x-player.x,z-player.z);if(walking>stepAt){stepAt=walking+(run?.85:.7);shell.sfx('step');}}
  }
  function autoStep(dt){
    if(mode==='walk')navStep(dt);
    const w=auto?.walk;if(!w)return;w.t+=dt;const k=Math.min(1,w.t/w.dur),e=k*k*(3-2*k);
    const nx=w.x0+(w.x1-w.x0)*e,nz=w.z0+(w.z1-w.z0)*e;walking+=Math.hypot(nx-player.x,nz-player.z);player.x=nx;player.z=nz;
    if(mode==='walk'){const want=Math.atan2(-(w.x1-w.x0),-(w.z1-w.z0));yaw+=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))*Math.min(1,dt*2.5);pitch+=(.03-pitch)*Math.min(1,dt*2);}
    if(k>=1)auto.walk=null;
  }
  const api={
    begin(){resume();},
    place(x,z,y=0){player.x=x;player.z=z;yaw=y;pitch=.03;flight.reset();},
    fly(on,alt,look){flight.set(on,alt);if(look!=null)pitch=look;},
    walkTo(x,z,dur=4){if(mode==='observe')leave();auto.walk={x0:player.x,z0:player.z,x1:x,z1:z,dur,t:0};},
    go(id){if(mode==='observe')leave();travel(exhibits.find(s=>s.id===id));},
    observe(id){if(mode==='observe')leave();mode='walk';near=exhibits.find(s=>s.id===id);observe();},
    tool(id){const el=document.querySelector(`.gx-tool[data-tool="${id}"]`);return ptr.demo.button(el,()=>habits.use(id));},
    leave(){return ptr.demo.button(document.querySelector('.gx-back'),()=>leave());},
    clickGround(x,z){return ptr.demo.ground({x,y:0,z},goTo);},
    pick(id){const s=exhibits.find(e=>e.id===id);if(mode==='observe')leave();mode='walk';const t=targetOf(s);return ptr.demo.site(t&&new T.Vector3(t.x,t.y,t.z),s.name,()=>goSite(s));},
    flyButton(on,alt,look){return ptr.demo.button(ptr.demo.bar('.fly'),()=>{if(on){flight.toggle(true);if(alt!=null)flight.climbTo(alt);lookGoal=look??null;}else{flight.toggle(false);lookGoal=null;}});},
    cursorHide(){ptr.demo.hide();},
    codex(open){if(open){pauseMenu();openCodex();}else{shell.closePanel();resume();}},
    map(open){if(open){pauseMenu();openMap();}else{shell.closePanel();resume();}},
    menu(){mainMenu();},fade(v){shell.fade(v);}
  };
  window.__game=api;
  let tourCtl=null;
  async function startTour(){
    auto={};shell.hideMenu();shell.showHud(true);
    try{const script=await (await fetch('./narration.json')).json();tourCtl=runTour({script,api,shell,game:'zoo'});await tourCtl.done;}catch(e){console.error(e);}
    if(auto)stopTour(true);
  }
  function stopTour(finished){tourCtl?.stop();tourCtl=null;auto=null;shell.subtitle(null);shell.fade(false);
    if(params.has('tour')&&finished){try{parent.postMessage({type:'museum:tour-done',game:'zoo'},location.origin);}catch{}return;}
    mainMenu();}
  const dir=new T.Vector3(),ndc=new T.Vector3();
  function frame(now){
    const dt=Math.min(.12,Math.max(0,(now-last)/1000));last=now;
    const g=auto?null:pad(dt);
    for(let t=dt;t>0;t-=1/30)tickHerd(herd,Math.min(1/30,t));
    if(auto)autoStep(dt);else if(mode==='walk')walk(dt,g);
    const fy=mode==='walk'||mode==='observe'||auto?flight.update(dt,{up:keys.has('Space')||!!g?.y,down:keys.has('ShiftLeft')||keys.has('ShiftRight')}):flight.y;
    if(mode==='menu'&&!begun){yaw=.3+.3*Math.sin(herd.time*.05);pitch=.04+.03*Math.sin(herd.time*.08);}
    if(lookGoal!=null&&auto&&mode==='walk')pitch+=(lookGoal-pitch)*Math.min(1,dt*1.6);
    ptr.update(dt,mode==='walk');
    animate.forEach(f=>f(herd.time));water(herd.time);range.update(herd.time,player,yaw);east.update(herd.time,player);
    camera.position.set(player.x,1.88+fy+(mode==='walk'&&fy<=0?Math.sin(walking*6)*.017:0),player.z);
    const tgt=mode==='observe'&&focus?getTarget(focus.id):null;
    if(tgt){dir.copy(tgt).sub(camera.position);const wy=Math.atan2(-dir.x,-dir.z),wp=Math.atan2(dir.y,Math.hypot(dir.x,dir.z));
      yaw+=Math.atan2(Math.sin(wy-yaw),Math.cos(wy-yaw))*Math.min(1,dt*6);pitch+=(wp-pitch)*Math.min(1,dt*6);}
    camera.rotation.set(pitch,yaw,0,'YXZ');
    let goal=60;
    if(tgt){const sp=(span[focus.id]||2.6)*1.6;goal=clamp(2*Math.atan(sp/(2*tgt.distanceTo(camera.position)*Math.max(1,camera.aspect)))*180/Math.PI*1.4,8,60);}
    if(Math.abs(camera.fov-goal)>.01){camera.fov+=Math.min(1,dt*5)*(goal-camera.fov);camera.updateProjectionMatrix();}
    if(now>=hudDue){
      if(mode!=='observe'){
        camera.updateMatrixWorld();near=null;let best=1e9;
        for(const s of exhibits){const t=targetOf(s);if(!t)continue;const d=Math.hypot(t.x-player.x,t.z-player.z);if(d>30)continue;
          ndc.set(t.x,t.y,t.z).project(camera);if(ndc.z>1||Math.abs(ndc.x)>.75||Math.abs(ndc.y)>.9)continue;const score=d*.2+Math.abs(ndc.x)*10;if(score<best){best=score;near=s;}}
      }
      const here=near||exhibits.reduce((a,b)=>Math.abs(a.center-player.x)+(a.south&&player.z<11?9:0)<Math.abs(b.center-player.x)+(b.south&&player.z<11?9:0)?a:b);
      const mins=(500+Math.floor(herd.time/4))%1440,clock=String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
      if(mode==='walk'||mode==='observe'){shell.zone(here.east?here.region:here.south?'南棧道':'中央草原',here.name+'・'+here.habitat+'　☼ '+clock);shell.audio.setAmbience('zoo');}
      shell.prompt(mode==='walk'&&near?`<span class="gx-key">E</span>觀察${near.name}${seen.has(near.id)?'':'　<span class="new">NEW</span>'}`:null);
      shell.cross(mode==='walk'&&!!near);refresh();
      Object.assign(canvas.dataset,{x:player.x.toFixed(2),z:player.z.toFixed(2),mode,species:here.id});
      hudDue=now+150;
    }
    if(mode==='walk'||mode==='observe')shell.compass(yaw);
    habits.update(dt);habits.apply();pipeline.render();habits.restore();
    canvas.dataset.ready='true';requestAnimationFrame(frame);
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost');},{once:true});
  shell.progress(1,'完成');await nextFrame();
  requestAnimationFrame(frame);shell.loaded();
  if(params.has('tour'))startTour();else mainMenu();
}
