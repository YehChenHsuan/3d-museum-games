// 只用滑鼠也能玩（給年紀小的孩子）：
// - 左鍵點地面：走過去（地上出現黃色圓圈）
// - 左鍵點生物：走近並開始觀察
// - 按住左鍵或右鍵拖曳：轉動視角
// - 畫面右下角的大按鈕：跳一下、飛起來／降落、飛行時上升與下降
// 鍵盤操作完全保留。導覽影片用 demo 游標示範同樣的點擊操作。
import * as T from 'three';

export function setupMousePlay({canvas,camera,scene,shell,flight,keys,active,look,pick,ground,onGo,onPick,labelOf=s=>s.name}){
  const layer=shell.layer,ray=new T.Raycaster(),ndc=new T.Vector2(),v=new T.Vector3();
  let down=null,graceUntil=0,hoverAt=0,hoverSite=null;
  // ---------- 地面目標圈 ----------
  const ring=new T.Mesh(new T.RingGeometry(.62,.86,40),new T.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.95,depthWrite:false,side:T.DoubleSide}));
  const dot=new T.Mesh(new T.CircleGeometry(.24,24),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide}));
  const marker=new T.Group();marker.add(ring,dot);marker.rotation.x=-Math.PI/2;marker.visible=false;marker.renderOrder=5;scene.add(marker);
  let markerT=0,markerScale=1;
  // ---------- 提示標籤、點擊波紋、示範游標 ----------
  const tip=document.createElement('div');tip.className='gx-hover gx-hidden';layer.append(tip);
  const demo=document.createElement('div');demo.className='gx-demo-cursor gx-hidden';
  demo.innerHTML='<svg viewBox="0 0 40 48" width="46" height="55"><path d="M4 3l30 22-13 2 7 15-7 3-7-15-10 9z" fill="#fff" stroke="#4a3320" stroke-width="3" stroke-linejoin="round"/></svg>';layer.append(demo);
  function ripple(x,y,kind=''){const r=document.createElement('div');r.className='gx-ripple '+kind;r.style.left=x+'px';r.style.top=y+'px';layer.append(r);setTimeout(()=>r.remove(),700);}
  function toNdc(x,y){const b=canvas.getBoundingClientRect();ndc.set((x-b.left)/b.width*2-1,-((y-b.top)/b.height)*2+1);return ndc;}
  function screenOf(p){v.set(p.x,p.y,p.z).project(camera);const b=canvas.getBoundingClientRect();return v.z>1?null:{x:b.left+(v.x+1)/2*b.width,y:b.top+(1-v.y)/2*b.height};}
  function rayAt(x,y){camera.updateMatrixWorld();ray.setFromCamera(toNdc(x,y),camera);return ray.ray;}
  function hover(site,x,y){
    hoverSite=site;canvas.style.cursor=site?'pointer':'grab';
    if(site){tip.textContent='點我觀察 '+labelOf(site);tip.style.left=x+'px';tip.style.top=y+'px';tip.classList.remove('gx-hidden');}
    else tip.classList.add('gx-hidden');
  }
  function clickAt(x,y,fat=1){
    const site=pick(toNdc(x,y),x,y,fat);
    if(site){ripple(x,y,'site');hover(null);onPick(site);shell.sfx?.('open');return true;}
    const p=ground(rayAt(x,y));
    if(p){ripple(x,y);showMarker(p);onGo(p);return true;}
    return false;
  }
  function showMarker(p){marker.position.set(p.x,(p.y??0)+.03,p.z);marker.visible=true;markerT=0;}
  // ---------- 滑鼠 / 觸控 ----------
  canvas.style.cursor='grab';canvas.style.touchAction='none';
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
    if(!active())return;
    // 第二根手指（雙指）不處理，避免視角亂跳
    if(down&&down.id!==e.pointerId)return;
    canvas.focus({preventScroll:true});
    down={touch:e.pointerType!=='mouse',x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,button:e.button,moved:false,id:e.pointerId};
    try{canvas.setPointerCapture(e.pointerId);}catch{}
    if(e.button===2)canvas.style.cursor='grabbing';
  });
  canvas.addEventListener('pointermove',e=>{
    if(down&&down.id===e.pointerId){
      if(!down.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>(down.touch?14:7)){down.moved=true;canvas.style.cursor='grabbing';hover(null);}
      if(down.moved&&active()){const dx=e.clientX-down.lx,dy=e.clientY-down.ly;if(Math.abs(dx)<220&&Math.abs(dy)<220)look(dx*(down.touch?1.35:1.15),dy*(down.touch?1.35:1.15));}
      down.lx=e.clientX;down.ly=e.clientY;return;
    }
    if(e.pointerType!=='mouse'||!active()){hover(null);return;}
    const now=performance.now();if(now<hoverAt)return;hoverAt=now+60;
    hover(pick(toNdc(e.clientX,e.clientY),e.clientX,e.clientY),e.clientX,e.clientY);
  });
  const end=e=>{
    if(!down||down.id!==e.pointerId)return;const d=down;down=null;canvas.style.cursor=hoverSite?'pointer':'grab';
    if(e.type==='pointerup'&&!d.moved&&d.button===0&&active())clickAt(e.clientX,e.clientY,d.touch?1.45:1);
  };
  for(const n of ['pointerup','pointercancel'])canvas.addEventListener(n,end);
  canvas.addEventListener('pointerleave',()=>{if(!down)hover(null);});
  // ---------- 大按鈕 ----------
  const bar=document.createElement('div');bar.className='gx-kidbar gx-hidden';
  bar.innerHTML=`<button class="kb up" data-hold="Space" title="往上飛"><b>⬆</b><span>往上</span></button>
<button class="kb dn" data-hold="ShiftLeft" title="往下飛"><b>⬇</b><span>往下</span></button>
<button class="kb jump" title="跳一下（空白鍵）"><b>⤒</b><span>跳一下</span></button>
<button class="kb fly" title="飛起來／降落（連按兩次空白鍵）"><b>🕊</b><span>飛起來</span></button>`;
  layer.append(bar);
  const $b=s=>bar.querySelector(s);
  $b('.jump').addEventListener('pointerdown',e=>{e.preventDefault();if(active())flight.tap();});
  $b('.fly').addEventListener('pointerdown',e=>{e.preventDefault();if(active())flight.toggle();});
  for(const b of bar.querySelectorAll('[data-hold]')){
    b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}keys.add(b.dataset.hold);});
    for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>keys.delete(b.dataset.hold));
  }
  let shown=null,wasFlying=null;
  function refreshBar(show){
    if(show!==shown){shown=show;bar.classList.toggle('gx-hidden',!show);if(!show){keys.delete('Space');keys.delete('ShiftLeft');}}
    if(flight.flying!==wasFlying){wasFlying=flight.flying;bar.classList.toggle('flying',wasFlying);$b('.fly span').textContent=wasFlying?'降落':'飛起來';$b('.fly b').textContent=wasFlying?'🛬':'🕊';}
  }
  // ---------- 導覽示範游標（依虛擬時間動畫，錄影也順） ----------
  let dpos={x:innerWidth*.5,y:innerHeight*.62};
  function demoMove(to,ms=650){
    demo.classList.remove('gx-hidden');const from={...dpos},t0=performance.now();
    return new Promise(res=>{const step=()=>{const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      dpos={x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e};demo.style.transform=`translate(${dpos.x-6}px,${dpos.y-4}px)`;
      if(k<1)requestAnimationFrame(step);else res();};requestAnimationFrame(step);});
  }
  function demoClick(){ripple(dpos.x,dpos.y,'demo');demo.classList.add('press');setTimeout(()=>demo.classList.remove('press'),180);}
  const centerOf=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};};
  const demoApi={
    async ground(p,go){const s=screenOf(p);if(s)await demoMove(s);demoClick();showMarker(p);go(p);},
    async site(target,label,go){const s=target&&screenOf(target);if(s){await demoMove(s);tip.textContent='點我觀察 '+label;tip.style.left=s.x+'px';tip.style.top=s.y+'px';tip.classList.remove('gx-hidden');await new Promise(r=>setTimeout(r,350));tip.classList.add('gx-hidden');}demoClick();go();},
    async button(el,go,{hold=0}={}){if(el){await demoMove(centerOf(el));}demoClick();el?.classList.add('kb-press');go();if(hold)await new Promise(r=>setTimeout(r,hold));el?.classList.remove('kb-press');},
    hide(){demo.classList.add('gx-hidden');tip.classList.add('gx-hidden');},
    bar:sel=>$b(sel)
  };
  return {
    update(dt,show){
      refreshBar(show);
      if(marker.visible){markerT+=dt;const s=markerScale*(1+.12*Math.sin(markerT*7));marker.scale.set(s,s,s);ring.material.opacity=dot.material.opacity=Math.max(0,.95-Math.max(0,markerT-2.2));if(markerT>3.2)marker.visible=false;}
    },
    arrived(){marker.visible=false;},
    setMarkerScale(s){markerScale=s;},
    clickAt,screenOf,demo:demoApi,
    // 相容舊的滑鼠鎖定介面：現在不鎖定滑鼠，游標一直看得到
    lock(){},unlock(){},locked:()=>false,
    grace(ms=700){graceUntil=performance.now()+ms;},inGrace:()=>performance.now()<graceUntil
  };
}
