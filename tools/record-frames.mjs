// 逐格錄製導覽影片（虛擬時間）：雲端主機沒有顯示卡，即時錄影會變成幻燈片。
// 用 Playwright 的假時鐘，每次只讓遊戲前進 1/FPS 秒、重畫一次再拍照，不論電腦多慢，畫面都是順的。
// 軟體繪圖一格要好幾秒，所以整段導覽拆成「片段」（大廳、每段旁白），分給好幾台機器同時錄：
//   JOB=0 JOBS=12 node tools/record-frames.mjs http://127.0.0.1:8080/ out 24
// 每台輸出 out/frames/<片段>_<格>.jpg 與 out/units-<JOB>.json，最後用 tools/merge-frames.mjs 接起來。
import {chromium} from 'playwright';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
const [base='http://127.0.0.1:8080/',out='out',fpsArg='24']=process.argv.slice(2);
const FPS=+fpsArg,STEP=1000/FPS,QUALITY=process.env.QUALITY||'medium',BENCH=+(process.env.BENCH||0);
const JOB=+(process.env.JOB||0),JOBS=+(process.env.JOBS||1);
await mkdir(out+'/frames',{recursive:true});

// ---------- 片段清單與分工 ----------
const units=[{kind:'hub',key:'hub',dur:4.6}];
for(const [dir,game,path] of [['BeneathTheGrass','grass','beneath-the-grass'],['WildbankZoo','zoo','wildbank-zoo']]){
  const d=JSON.parse(await readFile(`${dir}/narration.json`,'utf8'));
  const segs=d.segments.filter(s=>!s.game||s.game===d.game);
  segs.forEach((s,i)=>units.push({kind:'seg',game,path,id:s.id,order:segs.map(x=>x.id),idx:i,dur:s.dur,last:i===segs.length-1}));
}
units.push({kind:'hub',key:'hubOut',dur:3.5});
units.forEach((u,i)=>u.n=i);
// 連續切段，讓每台機器分到的總秒數差不多
const total=units.reduce((a,u)=>a+u.dur,0),share=total/JOBS;const mine=[];
{let acc=0;for(const u of units){const j=Math.min(JOBS-1,Math.floor((acc+u.dur/2)/share));if(j===JOB)mine.push(u);acc+=u.dur;}}

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});
await ctx.addInitScript(QUALITY=>{window.__frameCapture=true;try{if(!localStorage.getItem('museum-settings-v1'))localStorage.setItem('museum-settings-v1',JSON.stringify({v:2,quality:QUALITY,narration:false,subtitles:true}));}catch{}},QUALITY);
const t0=Date.now();let shots=0,rate=1,lastRate=0;
const log=(...a)=>console.log(`[job${JOB} ${((Date.now()-t0)/1000).toFixed(0)}s #${shots}]`,...a);
log('units',mine.map(u=>u.id||u.key).join(' '),'of',total.toFixed(1)+'s');
async function open(url){
  const page=await ctx.newPage();page.on('pageerror',e=>console.error('pageerror',e.message));
  // install 之後時間仍會跟著真實時間走；立刻暫停，之後只靠 runFor 前進，拍照再慢畫面也不會跳格
  await page.clock.install({time:new Date('2026-05-01T09:00:00')});await page.clock.pauseAt(new Date('2026-05-01T09:00:01'));
  await page.goto(url);
  const cdp=await ctx.newCDPSession(page);await cdp.send('Animation.enable');
  return {page,cdp,url};
}
async function shoot(p,file){
  const t=Date.now();
  await p.page.evaluate(()=>{globalThis.__skipRender=true;});
  await p.page.clock.runFor(Math.max(1,STEP-17));
  await p.page.evaluate(()=>{globalThis.__skipRender=false;});
  await p.page.clock.runFor(17);
  const {data}=await p.cdp.send('Page.captureScreenshot',{format:'jpeg',quality:90});
  await writeFile(file,Buffer.from(data,'base64'));shots++;
  // CSS 動畫不吃假時鐘，依實際錄一格花的時間把它放慢，讓動畫速度和遊戲一致
  const r=Math.min(1,Math.max(.002,STEP/(Date.now()-t)));rate=rate*.8+r*.2;
  if(Math.abs(rate-lastRate)/rate>.15){lastRate=rate;await p.cdp.send('Animation.setPlaybackRate',{playbackRate:rate}).catch(()=>{});}
  if(shots%FPS===0)log('frame',(Date.now()-t)+'ms');
}
async function idle({page},until,arg,limitMs=8*60e3,step=100){
  const end=Date.now()+limitMs;
  await page.evaluate(()=>{globalThis.__skipRender=true;}).catch(()=>{});
  while(Date.now()<end){
    if(await page.evaluate(until,arg).catch(()=>false))break;
    await page.clock.runFor(step);await page.waitForTimeout(5);
  }
  await page.evaluate(()=>{globalThis.__skipRender=false;});
}
const done=[];let cur=null;
const name=(u,i)=>`${out}/frames/${String(u.n).padStart(3,'0')}_${String(i).padStart(5,'0')}.jpg`;
for(const u of mine){
  let frames=0;
  if(u.kind==='hub'){
    if(cur){await cur.page.close();cur=null;}
    const p=await open(base+'?capture');await p.page.waitForTimeout(1500);await p.page.clock.runFor(500);
    for(let i=0;i<Math.round(u.dur*FPS);i++)await shoot(p,name(u,frames++));
    await p.page.close();
  }else{
    if(!cur||cur.game!==u.game){
      if(cur)await cur.page.close();
      cur=await open(base+u.path+'/?tour&capture');cur.game=u.game;
      await idle(cur,()=>!!window.__tourSeg);log(u.game,'ready');
      // 第一次重畫要編譯所有著色器，在軟體繪圖下可能要好幾十秒：先暖機，這幾格不收進影片
      for(let i=0;i<3;i++){const t=Date.now();await cur.page.clock.runFor(17);await cur.cdp.send('Page.captureScreenshot',{format:'jpeg',quality:50});log('warm-up',Date.now()-t,'ms');}
      if(BENCH){for(let i=0;i<BENCH;i++){const t=Date.now();await shoot(cur,`${out}/bench.jpg`);log('bench',QUALITY,Date.now()-t,'ms');}process.exit(0);}
    }
    // 快轉（不重畫）到這一段開始
    const at=await cur.page.evaluate(()=>window.__tourSeg);
    if(at!==u.id){
      await idle(cur,([ids,want])=>ids.indexOf(window.__tourSeg)>=want-1,[u.order,u.idx],8*60e3,250);
      await idle(cur,id=>window.__tourSeg===id,u.id,4*60e3,STEP);
      log('skipped to',u.id);
    }
    const max=Math.round(u.dur*FPS)+FPS*2;
    for(let i=0;i<max;i++){
      const st=await cur.page.evaluate(()=>({seg:window.__tourSeg,done:!!window.__tourDone}));
      if(st.seg!==u.id||st.done)break;
      await shoot(cur,name(u,frames++));
    }
    if(u.last){for(let i=0;i<FPS;i++)await shoot(cur,name(u,frames++));}
    log('segment',u.id,frames,'frames');
  }
  done.push({n:u.n,kind:u.kind,key:u.key||null,game:u.game||null,id:u.id||null,frames});
  await writeFile(`${out}/units-${JOB}.json`,JSON.stringify(done));
}
await ctx.close();await browser.close();
log('done');
