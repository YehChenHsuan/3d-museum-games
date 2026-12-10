import * as T from 'three';
import {random,clamp} from './world.js';
const cache=new Map();
const marks=[[0,.62,.19],[-.54,.34,.20],[.54,.34,.20],[-.48,-.29,.23],[.48,-.29,.23],[-.76,-.47,.17],[.76,-.47,.17]].map(([x,z,r])=>[x,Math.sqrt(1-x*x-z*z),z,r]);
export function surface(kind){
  if(cache.has(kind))return cache.get(kind);
  const w=768,h=384,c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d'),data=ctx.createImageData(w,h),rng=random(713);
  for(let i=0;i<h;i++)for(let j=0;j<w;j++){
    const phi=2*Math.PI*j/w,theta=(kind==='elytra'?Math.PI/2:Math.PI)*i/h;
    const x=-Math.cos(phi)*Math.sin(theta),y=Math.cos(theta),z=Math.sin(phi)*Math.sin(theta);
    const grain=rng()-.5,noise=.5*Math.sin(53*x+4*Math.sin(14*z))*Math.sin(68*z+3*y)+grain;
    let rgb;
    if(kind==='elytra'){
      let pigment=0;for(const [sx,sy,sz,r] of marks)pigment=Math.max(pigment,clamp((r-Math.hypot(x-sx,y-sy,z-sz))*52+.5,0,1));
      pigment=Math.max(pigment,.83*Math.exp(-Math.abs(x)*250));
      const red=185+23*y+6*Math.sin(z*4)+5*noise;
      rgb=[red*(1-pigment)+29*pigment,36+17*y-21*pigment+noise*4,18+5*y+noise*3];
    }else if(kind==='shell'){
      const rad=Math.hypot(y,z),a=Math.atan2(y,z),phase=4.15*Math.log(rad+.034)-a+.84;
      const suture=Math.exp(-19*(1-Math.cos(phase))),growth=.5+.5*Math.cos(a*101+rad*27+3*Math.sin(a*4));
      const band=Math.pow(.5+.5*Math.cos(phase*2.8+.35*Math.sin(a*3.0)),3);
      const warm=1-.42*suture-.31*band-.15*growth+.035*noise;
      rgb=[(171+33*rad)*warm,(111+43*rad)*warm,(60+30*rad)*warm];
    }else if(kind==='skin'){
      const cells=Math.abs(Math.sin(81*x+6*Math.sin(z*17))*Math.sin(68*z+4*Math.sin(x*30)));
      const k=.80+.23*cells+.065*noise;rgb=[131*k,118*k,87*k];
    }else{
      const band=Math.exp(-110*Math.abs(Math.sin((z+.15)*8.2)))*17;
      const v=7*noise+3*Math.sin(phi*125+z*25);rgb=[64+v+band,34+v*.59+band*.64,25+v*.4+band*.48];
    }
    const n=(i*w+j)*4;data.data[n]=rgb[0];data.data[n+1]=rgb[1];data.data[n+2]=rgb[2];data.data[n+3]=255;
  }
  ctx.putImageData(data,0,0);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;
  const m=new T.MeshPhysicalMaterial({map,roughness:kind==='elytra'?.34:kind==='shell'?.49:.46,clearcoat:kind==='elytra'?.70:.16,clearcoatRoughness:.29,bumpMap:map,bumpScale:kind==='shell'?.012:.0028});
  cache.set(kind,m);return m;
}

