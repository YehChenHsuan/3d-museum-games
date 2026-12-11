import {meadowSites,meadowPools} from './meadow-catalog.js';
import {neighbors} from './neighbors.js';
import {bonusSites} from './bonus-catalog.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const smooth=(a,b,value)=>{const t=clamp((value-a)/(b-a),0,1);return t*t*(3-2*t);};
export function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export const sites=[
  {id:'ant',name:'搬運中的螞蟻',short:'螞蟻',latin:'Formicidae',x:-2.1,z:9,note:'留意牠們交替抬起的六隻腳。有些工蟻用大顎銜住葉片，沿同伴走過的路線來回搬運。'},
  {id:'beetle',name:'葉面的七星瓢蟲',short:'七星瓢蟲',latin:'Coccinella septempunctata',x:2.65,z:1.7,note:'一道細縫把紅色鞘翅分成兩半。牠沿葉面緩緩爬行，越過葉脈時，腳也隨著葉面的坡度傾斜。'},
  {id:'snail',name:'落葉下的蝸牛',short:'陸生蝸牛',latin:'Gastropoda',x:-2.5,z:-6,note:'落葉遮住了直射的陽光。看牠以寬闊的腹足滑行，眼睛位於上方那一對較長的觸角末端。'},
  {id:'worm',name:'根鬚間的蚯蚓',short:'蚯蚓',latin:'Clitellata',x:1.35,z:-21.5,note:'潮濕的土壁旁，一圈圈體節交替收縮、舒展。沿牠的身體看，可以找到比周圍稍寬、顏色較淡的環帶。'}
];
sites.push(...neighbors,...meadowSites,...bonusSites);
export const start={x:0,z:13.6};
export const pond={x:6,z:9,rx:2.05,rz:2.65};
export const rocks=[{x:-4.8,z:3.8,r:1.16},{x:4.9,z:-4.3,r:1.08},{x:-5.6,z:12.8,r:.82},{x:5.7,z:14.9,r:1.2},{x:-4.6,z:-9.2,r:.96},{x:-6.9,z:-.4,r:1.13}];
export function caveDepth(z){return 3.55*smooth(8.8,15,-z)*(1-smooth(26,33,-z));}
export function center(z){return .32*Math.sin((z+14)*.32);}
export function height(x,z){
  let base=.18*Math.sin(z*.39)+.11*Math.sin(x*.76+z*.18)+.085*Math.cos(z*.83-x*.24);
  base+=.90*Math.exp(-((x-.1)**2/3.4+(z-1.7)**2/9.2));
  const shore=Math.hypot((x-pond.x)/pond.rx,(z-pond.z)/pond.rz);
  if(shore<1.35){const blend=smooth(.85,1.35,shore);base=base*blend+(-.31+.39*Math.min(1,shore)**2)*(1-blend);}
  if(z< -34.8){
    base+=.30*Math.sin(x*.50+z*.21)*smooth(34.8,40,-z);
    for(const w of meadowPools){const d=Math.hypot((x-w.x)/w.rx,(z-w.z)/w.rz);if(d<1.30){const blend=smooth(.84,1.30,d);base=base*blend+(-.40+.55*Math.min(1,d)**2)*(1-blend);}}
  }
  return base-caveDepth(z)*(1-smooth(2.75,5.3,Math.abs(x-center(z))));
}
export function habitat(z){return z< -65.6?'季節水塘':z< -50.6?'朽木廊':z< -34.8?'蕨影坡':z< -29?'天光出口':z< -13?'淺層根洞':z< -3.4?'落葉底層':z<5?'露葉草坡':'草根蟻徑';}
export function antPose(t,i){
  const r=.9,straight=5.8,arc=Math.PI*r,lap=2*(straight+arc);
  let d=(t*.48+i*lap/6)%lap;
  if(d<straight)return {x:-3+r,z:5.75+d,yaw:0};
  d-=straight;
  if(d<arc){const a=d/r;return {x:-3+r*Math.cos(a),z:11.55+r*Math.sin(a),yaw:-a};}
  d-=arc;
  if(d<straight)return {x:-3-r,z:11.55-d,yaw:Math.PI};
  const a=(d-straight)/r;return {x:-3-r*Math.cos(a),z:5.75-r*Math.sin(a),yaw:Math.PI-a};
}
export function leafPoint(u,v=0){return {x:3.1+v,z:1.75+u,y:1.24+.22*u-.047*u*u+.08*v*v-.075*Math.abs(v)};}
export function bugPose(t){const a=t*.17,u=1.38*Math.sin(a),v=.48*Math.cos(a);return {...leafPoint(u,v),yaw:Math.atan2(-.48*Math.sin(a),1.38*Math.cos(a))};}
export function snailPose(t){const a=t*.046;return {x:-3.15+.62*Math.cos(a),z:-6.4+1.25*Math.sin(a),yaw:Math.atan2(-.62*Math.sin(a),1.25*Math.cos(a))};}
export function wormPoint(t,u){return {x:1.62+.34*Math.sin(u*6.4-t*.80)+.12*Math.cos(t*.18),z:-23.6+u*3.55+.15*Math.cos(t*.34)+.075*Math.sin(12*u-t*2.35)*Math.sin(Math.PI*u)};}
export function allowed(x,z){
  const halfWidth=z< -34.8?16.5:11.5;
  if(Math.abs(x)>halfWidth||z>16.2||z< -82.8)return false;
  if(z< -34.8){
    if(meadowPools.some(w=>Math.hypot((x-w.x)/(w.rx+.15),(z-w.z)/(w.rz+.15))<1))return false;
    if(z< -51.8&&z> -62.1&&Math.abs(Math.abs(x)-3.36)<.58)return false;
    if(meadowSites.some(s=>Math.hypot(x-s.x,z-s.z)<(s.id==='centipede'?.95:.76)))return false;
  }
  if(z< -11.65&&z> -29.9&&Math.abs(x-center(z))>2.49)return false;
  if(((x-pond.x)/(pond.rx+.22))**2+((z-pond.z)/(pond.rz+.22))**2<1)return false;
  for(const r of rocks)if(Math.hypot(x-r.x,z-r.z)<r.r+.19)return false;
  // Protect the elevated host leaf and the low, moist lanes used by moving animals.
  if(Math.hypot(x+3,z-clamp(z,5.75,11.55))<1.70)return false;
  if(((x-3.1)/1.5)**2+((z-1.75)/2.95)**2<1.0)return false;
  if(((x+3.15)/1.7)**2+((z+6.4)/2.65)**2<1.0)return false;
  if(z< -19.2&&z> -24.55&&x>.87)return false;
  if(neighbors.some(s=>Math.hypot(x-s.x,z-s.z)<(s.id==='millipede'?.91:.80)))return false;
  if(bonusSites.some(s=>Math.hypot(x-s.x,z-s.z)<.8))return false;
  return true;
}
export function move(p,dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10));
  for(let i=0;i<n;i++){
    if(allowed(p.x+dx/n,p.z))p.x+=dx/n;
    if(allowed(p.x,p.z+dz/n))p.z+=dz/n;
  }
}
export function nearby(p){return sites.filter(s=>Math.hypot(p.x-s.x,p.z-s.z)<5.45).sort((a,b)=>Math.abs(a.z-p.z)-Math.abs(b.z-p.z)||Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];}

