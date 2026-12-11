// 逐格錄製導覽影片（虛擬時間）：雲端主機沒有顯示卡，即時錄影會變成幻燈片。
// 這裡用 Playwright 的假時鐘，每次只讓遊戲前進 1/FPS 秒、重畫一次再拍照，
// 不論電腦多慢，畫面都是順的。輸出 frames/*.jpg 與 marks.json（每段旁白開始的時間）。
// 用法：node tools/record-frames.mjs http://127.0.0.1:8080/ out 24
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const [base='http://127.0.0.1:8080/',out='out',fpsArg='24']=process.argv.slice(2);
const FPS=+fpsArg,STEP=1000/FPS,QUALITY=process.env.QUALITY||'medium',BENCH=+(process.env.BENCH||0);
await mkdir(out+'/frames',{recursive:true});
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});
await ctx.addInitScript(QUALITY=>{window.__frameCapture=true;try{if(!localStorage.getItem('museum-settings-v1'))localStorage.setItem('museum-settings-v1',JSON.stringify({v:2,quality:QUALITY,narration:false,subtitles:true}));}catch{}},QUALITY);
let n=0,rate=1,lastRate=0;const t0=Date.now();
const marks={fps:FPS,segments:[],parts:{}};
const now=()=>n/FPS,log=(...a)=>console.log(`[${((Date.now()-t0)/1000).toFixed(0)}s f${n}]`,...a);
async function open(url){
  const page=await ctx.newPage();page.on('pageerror',e=>console.error('pageerror',e.message));
  // install 之後時間仍會跟著真實時間走；立刻暫停，之後只靠 runFor 前進，拍照再慢畫面也不會跳格
  await page.clock.install({time:new Date('2026-05-01T09:00:00')});await page.clock.pauseAt(new Date('2026-05-01T09:00:01'));
  await page.goto(url);
  const cdp=await ctx.newCDPSession(page);await cdp.send('Animation.enable');
  return {page,cdp};
}
async function shoot({page,cdp}){
  const t=Date.now();
  await page.evaluate(()=>{globalThis.__skipRender=true;});
  await page.clock.runFor(Math.max(1,STEP-17));
  await page.evaluate(()=>{globalThis.__skipRender=false;});
  await page.clock.runFor(17);
  await page.screenshot({path:`${out}/frames/${String(n).padStart(6,'0')}.jpg`,type:'jpeg',quality:90,timeout:300e3});
  n++;
  // CSS 動畫不吃假時鐘，依實際錄一格花的時間把它放慢，讓動畫速度和遊戲一致
  const r=Math.min(1,Math.max(.005,STEP/(Date.now()-t)));rate=rate*.8+r*.2;
  if(Math.abs(rate-lastRate)/rate>.15){lastRate=rate;await cdp.send('Animation.setPlaybackRate',{playbackRate:rate}).catch(()=>{});}
  if(n%(FPS*2)===0)log('frame',(Date.now()-t)+'ms');
}
async function idle({page},until,limitMs=6*60e3){
  const end=Date.now()+limitMs;
  await page.evaluate(()=>{globalThis.__skipRender=true;}).catch(()=>{});
  while(Date.now()<end){
    if(await page.evaluate(until).catch(()=>false))break;
    await page.clock.runFor(100);await page.waitForTimeout(40);
  }
  await page.evaluate(()=>{globalThis.__skipRender=false;});
}
async function hub(seconds,key){
  const p=await open(base+'?capture');await p.page.waitForTimeout(1500);await p.page.clock.runFor(500);
  const s=now();for(let i=0;i<seconds*FPS;i++)await shoot(p);marks.parts[key]=[s,now()];
  await p.page.close();
}
async function game(path,key){
  const p=await open(base+path+'/?tour&capture');
  await idle(p,()=>!!window.__tourSeg);log(key,'ready');
  // 第一次重畫要編譯所有著色器，在軟體繪圖下可能要好幾分鐘：先暖機，這幾格不收進影片
  for(let i=0;i<3;i++){const t=Date.now();await p.page.clock.runFor(17);await p.cdp.send('Page.captureScreenshot',{format:'jpeg',quality:60});log('warm-up',Date.now()-t,'ms');}
  if(BENCH){
    // 量測模式：分開計時「遊戲前進＋重畫」與「拍照」，用來決定畫質與每秒格數
    for(let i=0;i<BENCH;i++){
      let t=Date.now();await p.page.evaluate(()=>{globalThis.__skipRender=true;});await p.page.clock.runFor(Math.max(1,STEP-17));const tSim=Date.now()-t;
      t=Date.now();await p.page.evaluate(()=>{globalThis.__skipRender=false;});await p.page.clock.runFor(17);const tDraw=Date.now()-t;
      // 讀一個像素逼顯示卡（軟體）把這格畫完，量出真正的繪圖時間
      t=Date.now();await p.page.evaluate(()=>{const gl=document.getElementById('world').getContext('webgl2');const b=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);});const tFinish=Date.now()-t;
      t=Date.now();await p.cdp.send('Page.captureScreenshot',{format:'jpeg',quality:90,optimizeForSpeed:true});const tCdp=Date.now()-t;
      t=Date.now();if(i<3)await p.page.screenshot({type:'jpeg',quality:90,timeout:600e3});const tShot=Date.now()-t;
      log('bench',QUALITY,'sim',tSim,'draw',tDraw,'finish',tFinish,'cdpShot',tCdp,'pwShot',tShot,await p.page.evaluate(()=>window.__tourSeg));
    }
    process.exit(0);
  }
  const s=now();let cur=null;
  for(let guard=0;guard<FPS*600;guard++){
    const st=await p.page.evaluate(()=>({seg:window.__tourSeg||null,done:!!window.__tourDone}));
    if(st.seg!==cur){cur=st.seg;marks.segments.push({id:cur,t:now()});log('segment',cur);}
    if(st.done){for(let i=0;i<FPS;i++)await shoot(p);break;}
    await shoot(p);
  }
  marks.parts[key]=[s,now()];await p.page.close();
}
await hub(4.6,'hub');
await game('beneath-the-grass','grass');
await game('wildbank-zoo','zoo');
await hub(3.5,'hubOut');
await writeFile(out+'/marks.json',JSON.stringify(marks,null,1));
await ctx.close();await browser.close();
log('done',n,'frames');
