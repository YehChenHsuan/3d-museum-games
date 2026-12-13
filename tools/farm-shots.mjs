// 檢查食農教育館：各種螢幕尺寸的版面、12 個展品都能打開（3D 也算）、學習卡與蓋章畫面、首頁卡片。
// 用法：node tools/farm-shots.mjs http://127.0.0.1:8080/3d-museum-games/ shots
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const [base='http://127.0.0.1:8080/3d-museum-games/',out='shots']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const views=[['desktop',1440,900,1],['phone',390,844,1],['phone-land',844,390,1],['tablet',768,1024,0],['laptop',1280,720,0]];
const errors=[];const fail=m=>{errors.push(m);console.error('FAIL',m);};
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const fakeVoice=()=>{window.__spoken=[];window.SpeechSynthesisUtterance=function(t){this.text=t;};
  const ss={speaking:false,paused:false,getVoices:()=>[{lang:'zh-TW',name:'Fake'}],speak(u){window.__spoken.push(u.text);setTimeout(()=>u.onend&&u.onend({}),30);},cancel(){},resume(){},addEventListener(){}};
  Object.defineProperty(window,'speechSynthesis',{value:ss,configurable:true});};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const layout=(page,n,what)=>page.evaluate(()=>{const W=innerWidth,H=innerHeight,bad=[];
  if(document.documentElement.scrollHeight>H+1)bad.push('page scrolls down '+document.documentElement.scrollHeight);
  if(document.documentElement.scrollWidth>W+1)bad.push('page scrolls sideways');
  const scr=document.querySelector('.screen.active');if(!scr)return['no active screen'];
  scr.querySelectorAll('button,.ctl,#stage,#guide').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<1||getComputedStyle(e).visibility==='hidden')return;
    if(r.left<-2||r.top<-2||r.right>W+2||r.bottom>H+2)bad.push((e.id||e.className||e.tagName)+' outside ['+[r.left,r.top,r.right,r.bottom].map(Math.round)+']');
    if(e.tagName==='BUTTON'&&(r.width<30||r.height<30)&&!e.closest('#page-dots'))bad.push((e.id||e.textContent.trim().slice(0,8))+' tiny '+Math.round(r.width)+'x'+Math.round(r.height));});
  return bad;}).then(b=>b.forEach(x=>fail(`[${n}] ${what}: ${x}`)));
for(const [n,w,h,full] of views){
  const mobile=!/desktop|laptop/.test(n);
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  await ctx.addInitScript(fakeVoice);
  const page=await ctx.newPage();
  page.on('pageerror',e=>fail(`[${n}] pageerror: ${e.message}`));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))fail(`[${n}] console: ${m.text()}`);});
  const shot=async name=>{await page.screenshot({path:`${out}/${n}-${name}.png`});};
  await page.goto(base+'food-farm/');await page.waitForFunction(()=>window.__farmReady,null,{timeout:15000});await sleep(800);
  await shot('00-title');await layout(page,n,'title');
  await page.click('#btn-start');await sleep(700);await shot('01-map');await layout(page,n,'map');
  if(full){
    for(let z=1;z<4;z++){await page.click('#zone-next');await sleep(700);await shot(`01-map-${z}`);}
    await page.click('#btn-book');await sleep(500);await shot('02-book');await layout(page,n,'book');
    await page.goto(base+'food-farm/');await page.waitForFunction(()=>window.__farmReady);
    await page.click('#btn-settings-title');await sleep(400);await shot('03-settings');
    await page.goto(base+'food-farm/');await page.waitForFunction(()=>window.__farmReady);
    await page.click('#btn-parents');await sleep(400);await shot('04-parents');
  }
  const ids=await page.evaluate(()=>STATIONS.map(s=>s.id+':'+(s.is3D?1:0)));
  if(ids.length!==12)fail(`[${n}] expected 12 stations, got ${ids.length}`);
  for(const [i,s] of ids.entries()){
    const [id,is3D]=s.split(':');if(!full&&i%3)continue;
    await page.goto(base+`food-farm/?station=${id}`);
    await page.waitForFunction(()=>window.__farmReady,null,{timeout:15000});
    await sleep(is3D==='1'?4500:2000);
    if(is3D==='1'){const ok=await page.evaluate(()=>!!document.querySelector('#stage canvas'));if(!ok)fail(`[${n}] ${id}: no 3D canvas`);
      const fps=await page.evaluate(()=>new Promise(r=>{let c=0;const t0=performance.now();const f=()=>{c++;if(performance.now()-t0<2000)requestAnimationFrame(f);else r(c/2);};requestAnimationFrame(f);}));
      console.log(`[${n}] ${id} fps(swiftshader)=${fps}`);}
    await shot(`10-${String(i+1).padStart(2,'0')}-${id}`);await layout(page,n,id);
    if(full){
      await page.click('#btn-hint').catch(()=>{});await sleep(1200);await shot(`10-${String(i+1).padStart(2,'0')}-${id}-hint`);
      // 學習卡與蓋章畫面
      if(i%4===0){
        await page.evaluate(()=>{const ctx=window.__lastCtx;});
        await page.evaluate(id=>{showResult(STATIONS.find(s=>s.id===id));},id).catch(e=>fail(`[${n}] showResult ${id}: ${e.message}`));
        await sleep(1200);await shot(`10-${String(i+1).padStart(2,'0')}-${id}-result`);await layout(page,n,id+' result');
      }
    }
  }
  if(full){
    await page.goto(base+'food-farm/?station=rainbow-plate');await page.waitForFunction(()=>window.__farmReady);await sleep(1500);
    await page.evaluate(()=>showLearn({title:'測試學習卡',art:'<div style="font-size:46px">🍅🥕</div>',points:[{icon:'🌈',text:'第一點'},{icon:'🥗',text:'第二點比較長一點的句子，看看會不會超出畫面'},{icon:'🍭',text:'第三點'}],keywords:['a','b']},{say:()=>Promise.resolve()})).catch(()=>{});
    await sleep(1500);await shot('20-learn');await layout(page,n,'learn');
  }
  // 首頁卡片
  if(full){await page.goto(base);await sleep(1500);await shot('30-hub');
    const has=await page.$('.card[data-game="food-farm"]');if(!has)console.log(`[${n}] hub has no food-farm card yet`);
    else{await has.click();await sleep(3000);const f=page.frames().find(f=>/food-farm/.test(f.url()));if(!f)fail(`[${n}] hub card did not open the hall`);await shot('31-hub-open');}}
  await ctx.close();
}
await browser.close();
console.log(errors.length?`\n${errors.length} problems`:'\nALL OK');
process.exit(errors.length?1:0);
