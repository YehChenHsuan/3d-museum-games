// 畫面管線：依「畫面品質」設定切換解析度、陰影與柔光後製
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
export function createPipeline(renderer,scene,camera,settings,{bloom=.32,threshold=.86}={}){
  let composer=null,bloomPass=null,quality=null;
  function build(){
    quality=settings.quality;
    const ratio=Math.min(devicePixelRatio||1,quality==='high'?2:quality==='medium'?1.5:1);
    renderer.setPixelRatio(ratio);
    const shadows=quality!=='low';
    if(renderer.shadowMap.enabled!==shadows){renderer.shadowMap.enabled=shadows;scene.traverse(o=>{if(o.material)for(const m of [].concat(o.material))m.needsUpdate=true;});}
    composer?.dispose?.();composer=null;
    if(quality!=='low'){
      const size=renderer.getDrawingBufferSize(new T.Vector2());
      const target=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,samples:quality==='high'?4:2});
      composer=new EffectComposer(renderer,target);composer.addPass(new RenderPass(scene,camera));
      bloomPass=new UnrealBloomPass(new T.Vector2(size.x,size.y),bloom,.55,threshold);composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }
    resize();
  }
  function resize(){
    renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    if(composer){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);}
  }
  addEventListener('resize',resize);
  build();
  return {render(){if(settings.quality!==quality)build();if(composer)composer.render();else renderer.render(scene,camera);},resize,get bloom(){return bloomPass;}};
}
// 柔細的毛流/表皮微凹凸貼圖（程式生成）
let micro=null;
export function microTexture(){
  if(micro)return micro;
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.fillStyle='#808080';x.fillRect(0,0,256,256);
  for(let i=0;i<5200;i++){const px=Math.random()*256,py=Math.random()*256,l=4+Math.random()*12,v=100+Math.random()*120|0;
    x.strokeStyle=`rgba(${v},${v},${v},.55)`;x.lineWidth=.6+Math.random()*.8;x.beginPath();x.moveTo(px,py);x.lineTo(px+(Math.random()-.5)*2.4,py+l);x.stroke();}
  micro=new T.CanvasTexture(c);micro.wrapS=micro.wrapT=T.RepeatWrapping;micro.repeat.set(6,3);return micro;
}
