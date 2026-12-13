// 畫面管線：依「畫面品質」切換解析度、陰影與柔光後製。
// 預設「自動」：先依顯示卡猜一個等級，遊戲中持續量測每格時間，
// 太慢就先降畫質等級（關陰影、昂貴材質），仍然太慢再降解析度；有餘裕時再慢慢把解析度調回來。
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const LEVELS=['low','medium','high'];
// 建立渲染器前先判斷是不是較弱的設備：手機平板、記憶體或核心少的電腦不開反鋸齒（很吃顯示卡）
export function likelyWeak(){
  try{return matchMedia('(pointer:coarse)').matches||(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4;}catch{return false;}
}
export function rendererOptions(){return {antialias:!likelyWeak()&&(devicePixelRatio||1)<2,powerPreference:'high-performance'};}
// 「流暢」畫質時把很吃效能的材質效果（清漆、絨光、彩虹光、透光）暫時關掉，換回標準材質的算法；回到較高畫質時再恢復
const RICH=['clearcoat','sheen','iridescence','transmission'];
function lighten(scene,on){
  scene.traverse(o=>{if(!o.material)return;for(const m of [].concat(o.material)){
    if(!m.isMeshPhysicalMaterial)continue;
    if(on){if(m.userData.rich)continue;m.userData.rich={};for(const k of RICH){m.userData.rich[k]=m[k];m[k]=0;}}
    else if(m.userData.rich){for(const k of RICH)m[k]=m.userData.rich[k];delete m.userData.rich;}
  }});
}
function guessLevel(renderer){
  try{
    const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
    const name=(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))||'';
    if(/swiftshader|llvmpipe|software|mali|adreno|powervr|videocore/i.test(name))return 'low';
    if(/nvidia|geforce|rtx|radeon rx|apple m\d/i.test(name)&&(navigator.hardwareConcurrency||4)>=6)return 'high';
  }catch{}
  if((navigator.deviceMemory||8)<=4||matchMedia('(pointer:coarse)').matches)return 'low';
  return 'medium';
}
export function createPipeline(renderer,scene,camera,settings,{bloom=.32,threshold=.86,onLevel=null}={}){
  let composer=null,bloomPass=null,applied=null,level=null,shown=null,scale=1,frames=0;
  const auto=()=>settings.quality==='auto'||!LEVELS.includes(settings.quality);
  let autoLevel=guessLevel(renderer);
  globalThis.__museum={renderer,scene,camera};// 給效能量測工具讀取
  const lights=[];scene.traverse(o=>{if(o.isDirectionalLight&&o.castShadow)lights.push(o);});
  function build(){
    applied=settings.quality;level=auto()?autoLevel:settings.quality;
    const max=level==='high'?2:level==='medium'?1.25:.9;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,max)*(auto()?scale:1));
    if(level!==shown){shown=level;lighten(scene,level==='low');onLevel?.(level);}
    const shadows=level!=='low';
    renderer.shadowMap.type=level==='high'?T.PCFSoftShadowMap:T.PCFShadowMap;
    for(const l of lights){const want=level==='high'?2048:1024;if(l.shadow.mapSize.x!==want){l.shadow.mapSize.set(want,want);l.shadow.map?.dispose();l.shadow.map=null;}}
    if(renderer.shadowMap.enabled!==shadows){renderer.shadowMap.enabled=shadows;scene.traverse(o=>{if(o.material)for(const m of [].concat(o.material))m.needsUpdate=true;});}
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
    composer?.dispose?.();composer=null;
    if(level==='high'){
      const size=renderer.getDrawingBufferSize(new T.Vector2());
      const target=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,samples:4});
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
  // 自動調整：以最近 1.5 秒的平均每格時間判斷
  let last=performance.now(),acc=0,n=0,good=0;
  function adapt(){
    const now=performance.now(),dt=now-last;last=now;if(dt>250||document.hidden)return;acc+=dt;n++;
    if(acc<1500)return;const avg=acc/n;acc=0;n=0;
    // 太慢時先降一級畫質（關陰影與昂貴材質，對三角形很多的場景最有效），已經是最低一級才再降解析度
    if(avg>26){good=0;
      const i=LEVELS.indexOf(autoLevel);
      if(i>0){autoLevel=LEVELS[i-1];build();}
      else if(scale>.6){scale=Math.max(.6,scale-.15);build();}
    }else if(avg<18.5){if(++good>=3&&scale<1){good=0;scale=Math.min(1,scale+.1);build();}}
    else good=0;
  }
  return {
    render(){
      // 逐格錄影時，錄影程式只在要拍下的那一格才讓畫面重畫
      if(globalThis.__skipRender)return;
      if(settings.quality!==applied)build();
      frames++;if(auto())adapt();
      // 陰影圖：精緻每格更新，其他等級隔一格更新一次
      if(renderer.shadowMap.enabled&&(level==='high'||frames%2===0))renderer.shadowMap.needsUpdate=true;
      if(composer)composer.render();else renderer.render(scene,camera);
    },
    resize,get bloom(){return bloomPass;},get level(){return level;},get scale(){return scale;}
  };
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
