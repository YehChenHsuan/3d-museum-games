// 用不同螢幕尺寸（直式手機、橫式手機、平板直式／橫式）打開兩款遊戲的導覽，在幾個關鍵時刻截圖，檢查按鈕版面。
// 用法：node tools/layout-shots.mjs http://127.0.0.1:8080/ shots
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const [base='http://127.0.0.1:8080/',out='shots']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const views=[
  {name:'phone',viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2},
  {name:'phone-land',viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2},
  {name:'tablet',viewport:{width:820,height:1180},isMobile:true,hasTouch:true,deviceScaleFactor:1},
  {name:'tablet-land',viewport:{width:1180,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1}
];
const plan={'beneath-the-grass':[['g02',2500],['g02b',4000],['g04',3000]],'wildbank-zoo':[['z01b',4500],['z03',3000],['z12',3500]]};
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
await Promise.all(views.map(async v=>{
  const {name,...opt}=v;const ctx=await browser.newContext(opt);
  await ctx.addInitScript(()=>{window.__frameCapture=true;try{localStorage.setItem('museum-settings-v1',JSON.stringify({v:2,quality:'low',narration:false,subtitles:true}));}catch{}});
  const page=await ctx.newPage();page.on('pageerror',e=>console.error(name,'pageerror',e.message));
  // 用假時鐘快轉到要看的那一段（中間不重畫），軟體繪圖再慢也能拍到每個時刻
  await page.clock.install({time:new Date('2026-05-01T09:00:00')});await page.clock.pauseAt(new Date('2026-05-01T09:00:01'));
  const cdp=await ctx.newCDPSession(page);
  const shot=async file=>{await page.evaluate(()=>{globalThis.__skipRender=false;});await page.clock.runFor(34);const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:80});await writeFile(file,Buffer.from(data,'base64'));};
  const skip=async(test,arg,step=250,limit=5*60e3)=>{const end=Date.now()+limit;await page.evaluate(()=>{globalThis.__skipRender=true;}).catch(()=>{});
    while(Date.now()<end){if(await page.evaluate(test,arg).catch(()=>false))return true;await page.clock.runFor(step);await page.waitForTimeout(5);}return false;};
  await page.goto(base);await page.clock.runFor(1500);await page.waitForTimeout(1500);await shot(`${out}/${name}-0-hub.jpg`);
  // 介紹影片視窗
  await page.click('#watch').catch(e=>console.error(name,'watch',e.message));await page.clock.runFor(200);
  const vs=await page.evaluate(()=>{const v=document.getElementById('vidv');v.muted=true;try{v.pause();v.currentTime=60;}catch{}return {open:document.getElementById('vid').classList.contains('on'),err:v.error?.code||0,can:v.canPlayType('video/mp4; codecs="avc1.640028"')};});
  console.log(name,'video',JSON.stringify(vs));
  const meta=await page.evaluate(()=>new Promise(r=>{const v=document.getElementById('vidv');if(v.readyState>=1)return r({dur:v.duration});v.preload='auto';v.addEventListener('loadedmetadata',()=>r({dur:v.duration}),{once:true});v.addEventListener('error',()=>r({err:v.error?.code}),{once:true});v.load();setTimeout(()=>r({timeout:true,net:v.networkState}),15000);}));
  console.log(name,'video-meta',JSON.stringify(meta));if(!meta.dur)process.exitCode=1;await page.waitForTimeout(2500);await shot(`${out}/${name}-0-video.jpg`);
  await page.keyboard.press('Escape');await page.clock.runFor(100);
  for(const [game,steps] of Object.entries(plan)){
    await page.goto(base+game+'/?tour&capture');
    for(const [seg,after] of steps){
      if(!await skip(s=>window.__tourSeg===s,seg)){console.error(name,game,'never reached',seg);continue;}
      await page.clock.runFor(after);
      await shot(`${out}/${name}-${game.split('-').pop()}-${seg}.jpg`);
      console.log(name,game,seg,'ok');
    }
  }
  await ctx.close();
}));
await browser.close();
