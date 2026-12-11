// 用不同螢幕尺寸（直式手機、橫式手機、平板直式／橫式）打開兩款遊戲的導覽，在幾個關鍵時刻截圖，檢查按鈕版面。
// 用法：node tools/layout-shots.mjs http://127.0.0.1:8080/ shots
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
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
  await page.goto(base);await page.waitForTimeout(2500);await page.screenshot({path:`${out}/${name}-0-hub.jpg`,type:'jpeg',quality:80});
  for(const [game,steps] of Object.entries(plan)){
    await page.goto(base+game+'/?tour&capture');
    for(const [seg,after] of steps){
      try{await page.waitForFunction(s=>window.__tourSeg===s,seg,{timeout:240e3,polling:200});}catch{console.error(name,game,'never reached',seg);continue;}
      await page.waitForTimeout(after);
      await page.screenshot({path:`${out}/${name}-${game.split('-').pop()}-${seg}.jpg`,type:'jpeg',quality:80,timeout:120e3});
      console.log(name,game,seg,'ok');
    }
  }
  await ctx.close();
}));
await browser.close();
