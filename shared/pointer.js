// 滑鼠視角：點一下畫面鎖定滑鼠（Pointer Lock）後轉動視角；鎖定失敗時改用按住拖曳。
// 使用原始滑鼠位移（unadjustedMovement）讓轉動更平順，並濾掉瀏覽器偶爾送出的異常大位移。
export function setupPointer({canvas,coarse,active,look,onLost}){
  let graceUntil=0,drag=null,raw=true;
  const locked=()=>document.pointerLockElement===canvas;
  function request(opts){try{const r=canvas.requestPointerLock(opts);r?.catch?.(e=>{if(opts&&e?.name==='NotSupportedError'){raw=false;request();}});}catch{}}
  function lock(){canvas.focus({preventScroll:true});if(coarse||locked()||!canvas.requestPointerLock)return;request(raw?{unadjustedMovement:true}:undefined);}
  function unlock(){if(locked())document.exitPointerLock();}
  document.addEventListener('pointerlockchange',()=>{document.body.classList.toggle('locked',locked());if(!locked()&&active()&&!coarse&&performance.now()>graceUntil)onLost?.();});
  document.addEventListener('mousemove',e=>{if(!active()||!locked())return;const dx=e.movementX,dy=e.movementY;if(Math.abs(dx)>220||Math.abs(dy)>220)return;look(dx,dy);});
  canvas.addEventListener('pointerdown',e=>{if(!active()||locked())return;if(!coarse&&e.pointerType==='mouse')lock();drag=[e.clientX,e.clientY];try{canvas.setPointerCapture(e.pointerId);}catch{}});
  canvas.addEventListener('pointermove',e=>{if(drag&&active()&&!locked()){look(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];}});
  for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,()=>drag=null);
  return {lock,unlock,locked,grace(ms=900){graceUntil=performance.now()+ms;},inGrace:()=>performance.now()<graceUntil};
}
