// 跳躍與飛行（類似 Minecraft 教育版）：空白鍵跳一下；連按兩次空白鍵開始飛行，
// 飛行中按住空白鍵上升、Shift 下降，有高度上限；再連按兩次空白鍵就落回地面。
// 畫面上的「飛行」按鈕用 toggle()；climbTo() 讓鏡頭慢慢升到指定高度（導覽示範用）。
export function createFlight({jump=3.2,gravity=11,climb=3,maxAlt=()=>6,onToggle}={}){
  let y=0,vy=0,flying=false,lastTap=-1,goal=null;
  function toggle(on){flying=on;vy=0;goal=null;onToggle?.(on);}
  function tap(now=performance.now()){
    if(now-lastTap<320){lastTap=-1;toggle(!flying);return;}
    lastTap=now;if(!flying&&y<=1e-4)vy=jump;
  }
  function update(dt,{up=false,down=false}={}){
    const top=maxAlt();
    if(flying){
      if(up||down)goal=null;
      if(goal!=null){const d=Math.min(goal,top)-y;y+=Math.sign(d)*Math.min(Math.abs(d),climb*1.4*dt);if(Math.abs(d)<.01)goal=null;}
      y+=((up?1:0)-(down?1:0))*climb*dt;if(y>top)y+=(top-y)*Math.min(1,dt*4);
      if(y<=0){y=0;if(down)toggle(false);}
    }
    else if(y>0||vy>0){vy-=gravity*dt;y+=vy*dt;if(y<=0){y=0;vy=0;}}
    return y;
  }
  return {tap,update,toggle(on=!flying){if(on!==flying)toggle(on);if(on&&y<.6)goal=Math.min(2.2,maxAlt());},climbTo(alt){if(!flying){flying=true;vy=0;}goal=alt;},
    get y(){return y;},get flying(){return flying;},get grounded(){return !flying&&y<=1e-4;},
    set(on,alt){flying=!!on;vy=0;goal=null;if(alt!=null)y=alt;},reset(){flying=false;y=0;vy=0;goal=null;}};
}
