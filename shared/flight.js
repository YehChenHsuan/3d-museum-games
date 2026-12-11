// 跳躍與飛行（類似 Minecraft 教育版）：空白鍵跳一下；連按兩次空白鍵開始飛行，
// 飛行中按住空白鍵上升、Shift 下降，有高度上限；再連按兩次空白鍵就落回地面。
export function createFlight({jump=3.2,gravity=11,climb=3,maxAlt=()=>6,onToggle}={}){
  let y=0,vy=0,flying=false,lastTap=-1;
  function toggle(on){flying=on;vy=0;onToggle?.(on);}
  function tap(now=performance.now()){
    if(now-lastTap<320){lastTap=-1;toggle(!flying);return;}
    lastTap=now;if(!flying&&y<=1e-4)vy=jump;
  }
  function update(dt,{up=false,down=false}={}){
    const top=maxAlt();
    if(flying){y+=((up?1:0)-(down?1:0))*climb*dt;if(y>top)y+=(top-y)*Math.min(1,dt*4);if(y<=0){y=0;if(down)toggle(false);}}
    else if(y>0||vy>0){vy-=gravity*dt;y+=vy*dt;if(y<=0){y=0;vy=0;}}
    return y;
  }
  return {tap,update,get y(){return y;},get flying(){return flying;},get grounded(){return !flying&&y<=1e-4;},
    set(on,alt){flying=!!on;vy=0;if(alt!=null)y=alt;},reset(){flying=false;y=0;vy=0;}};
}
