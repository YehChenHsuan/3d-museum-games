// 錄製旁白導覽影片：開啟大廳的 ?tour&capture，記下每段旁白開始的時間，輸出 tour-timings.json。
// 用法：node tools/record-tour.mjs http://127.0.0.1:8080/ out/
import {chromium} from 'playwright';
import {mkdir,writeFile,rename,readdir} from 'node:fs/promises';
const [url='http://127.0.0.1:8080/',out='out']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1,recordVideo:{dir:out,size:{width:1280,height:720}}});
await ctx.addInitScript(()=>{try{localStorage.setItem('museum-settings-v1',JSON.stringify({v:2,quality:'high',narration:false,subtitles:true}));}catch{}});
const page=await ctx.newPage();const t0=Date.now();const marks=[];let last=null;
page.on('pageerror',e=>console.error('pageerror',e.message));
await page.goto(url+'?capture');
await page.waitForTimeout(2500);
await page.click('#tour');
const deadline=Date.now()+8*60*1000;
while(Date.now()<deadline){
  const st=await page.evaluate(()=>{const f=document.getElementById('stage');let seg=null;try{seg=f.contentWindow.__tourSeg||null;}catch{}return {seg,done:!!window.__tourDone};});
  if(st.seg&&st.seg!==last){last=st.seg;marks.push({id:st.seg,t:(Date.now()-t0)/1000});console.log(st.seg,marks.at(-1).t);}
  if(st.done)break;await page.waitForTimeout(100);
}
await page.waitForTimeout(4000);
const total=(Date.now()-t0)/1000;
await ctx.close();await browser.close();
const vid=(await readdir(out)).find(f=>f.endsWith('.webm'));await rename(out+'/'+vid,out+'/raw.webm');
await writeFile(out+'/tour-timings.json',JSON.stringify({total,marks},null,1));
console.log('done',total);
