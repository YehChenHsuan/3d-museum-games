// 檢查大廳首頁：三個展館在各種螢幕尺寸的版面、從大廳打開喵博士科學實驗室玩完一個實驗再回大廳、3D 遊戲仍能從大廳打開。
// 用法：node tools/hub-shots.mjs http://127.0.0.1:8080/3d-museum-games/ shots
// 伺服器根目錄要同時有 3d-museum-games/（本站）和 kids-science-lab/（實驗室），跟正式網站的路徑一樣。
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const [base='http://127.0.0.1:8080/3d-museum-games/',out='shots']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const views=[['desktop',1440,900],['laptop',1280,720],['tablet-land',1180,820],['ipad-land',1024,768],['tablet',820,1180],['ipad',768,1024],['phone',390,844],['phone-s',360,640],['phone-land',844,390],['phone-land-s',667,375]];
const errors=[];const fail=m=>{errors.push(m);console.error('FAIL',m);};
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const open=async(n,w,h)=>{
  const mobile=!/desktop|laptop/.test(n);
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  const page=await ctx.newPage();
  page.on('pageerror',e=>fail(`[${n}] pageerror: ${e.message}`));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))fail(`[${n}] console: ${m.text()}`);});
  return {ctx,page};
};
const veilOff=(page,ms=20000)=>page.waitForFunction(()=>!document.getElementById('veil').classList.contains('on')&&document.getElementById('stage').classList.contains('on'),null,{timeout:ms});
const hubBack=(page)=>page.waitForFunction(()=>!document.getElementById('hub').classList.contains('off')&&!document.getElementById('veil').classList.contains('on'),null,{timeout:8000});

await Promise.all(views.map(async([n,w,h])=>{
  const {ctx,page}=await open(n,w,h);
  await page.goto(base);await page.waitForTimeout(1500);
  await page.screenshot({path:`${out}/${n}-1-hub.png`});
  const m=await page.evaluate(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};const hub=document.getElementById('hub');
    return {cards:[...document.querySelectorAll('.card')].map(r),logo:r(document.querySelector('.logo h1')),bar:r(document.querySelector('.bar')),scroll:[hub.scrollHeight,hub.clientHeight,getComputedStyle(hub).overflowY],
      over:[...document.querySelectorAll('.card h2,.card .meter,.card .en')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className+':'+e.textContent)}});
  console.log(n,JSON.stringify(m));
  if(m.cards.length<3)fail(`[${n}] expected at least 3 cards`);
  if(m.over.length)fail(`[${n}] text overflows: ${m.over.join(' | ')}`);
  const scrolls=m.scroll[2]==='auto'||m.scroll[2]==='scroll';
  for(const c of m.cards){if(c[0]<0||c[2]>w)fail(`[${n}] card outside the screen sideways ${c}`);if(!scrolls&&(c[1]<0||c[3]>h))fail(`[${n}] card outside the screen ${c}`);}
  if(!scrolls&&(m.logo[1]<0||m.bar[3]>h))fail(`[${n}] logo or buttons outside the screen: logo ${m.logo} bar ${m.bar}`);
  if(scrolls){await page.evaluate(()=>{const hub=document.getElementById('hub');hub.scrollTop=hub.scrollHeight;});await page.waitForTimeout(200);await page.screenshot({path:`${out}/${n}-1b-hub-bottom.png`});await page.evaluate(()=>{document.getElementById('hub').scrollTop=0;});}

  // 打開科學實驗室
  await page.locator('.card.lab').click();
  await veilOff(page).catch(()=>fail(`[${n}] lab never reported ready`));
  await page.waitForTimeout(600);
  await page.screenshot({path:`${out}/${n}-2-lab-title.png`});
  const lab=page.frameLocator('#stage');const fr=page.frames().find(f=>f.url().includes('kids-science-lab'));
  if(!fr){fail(`[${n}] lab frame not found`);await ctx.close();return;}
  const hit=await fr.evaluate(()=>{const b=document.getElementById('btn-museum');if(b.hidden)return 'hidden';const a=b.getBoundingClientRect();
    for(const e of document.querySelectorAll('.title-mascot,.game-title,.title-sub,#btn-start,.title-row .btn')){const r=e.getBoundingClientRect();if(a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom)return 'overlaps '+(e.id||e.className);}
    return a.width<44||a.height<40?'too small '+a.width+'x'+a.height:'';});
  if(hit)fail(`[${n}] back-to-museum button: ${hit}`);
  // 玩完一個實驗（用提示的捷徑完成操作，其餘照正常流程點）
  await lab.locator('#btn-start').click();await page.waitForTimeout(600);
  await lab.locator('.exp-card').first().click();await page.waitForTimeout(600);
  await lab.locator('#card [data-a=go]').click();await page.waitForTimeout(1200);
  await page.screenshot({path:`${out}/${n}-3-lab-play.png`});
  await fr.evaluate(()=>{App.ctx.success('完成了！');});await page.waitForTimeout(1500);
  await lab.locator('#card [data-a=quiz]').click();await page.waitForTimeout(1000);
  await lab.locator('.quiz-opt').first().click();await page.waitForTimeout(400);
  await lab.locator('.qc-yes').click();await page.waitForTimeout(2500);
  await fr.evaluate(()=>{document.querySelector('#card [data-a=ok]').scrollIntoView();});
  await lab.locator('#card [data-a=ok]').click();await page.waitForTimeout(1200);
  await page.screenshot({path:`${out}/${n}-4-lab-finish.png`});
  await fr.evaluate(()=>{closeCard?.();leaveLab?.();show('title');});await page.waitForTimeout(500);
  await lab.locator('#btn-museum').click();
  await hubBack(page).catch(()=>fail(`[${n}] did not return to the hub`));
  await page.waitForTimeout(500);
  const done=await page.evaluate(()=>document.getElementById('l-done-t').textContent);
  if(done!=='1/26')fail(`[${n}] lab progress on the hub shows ${done}`);
  await page.screenshot({path:`${out}/${n}-5-hub-after.png`});
  await ctx.close();
}));

// 裝置裡還留著舊版實驗室（不會回報準備好了）：大廳要自己重新載入一次，還是不行就顯示自己的「回博物館」按鈕
{
  const {ctx,page}=await open('stale',1180,820);
  await page.route('**/kids-science-lab/js/app.js',async r=>{const res=await r.fetch();const body=(await res.text()).replace("Museum.tell('museum:ready')","void 0");await r.fulfill({response:res,body});});
  await page.goto(base);await page.waitForTimeout(800);
  await page.locator('.card.lab').click();
  await page.waitForFunction(()=>document.getElementById('back').classList.contains('on'),null,{timeout:20000}).catch(()=>fail('[stale] hub back button never appeared'));
  await page.screenshot({path:`${out}/stale-1-lab.png`});
  await page.locator('#back').click();
  await hubBack(page).catch(()=>fail('[stale] did not return to the hub'));
  await ctx.close();
}

// 3D 遊戲仍能從大廳打開（雲端主機用軟體繪圖，只確認遊戲有回報載入完成）
for(const game of ['grass','zoo']){
  const {ctx,page}=await open('desktop-'+game,1280,720);
  await page.addInitScript(()=>{try{localStorage.setItem('museum-settings-v1',JSON.stringify({v:2,quality:'low',narration:false,subtitles:true}));}catch{}});
  await page.goto(base);await page.waitForTimeout(800);
  await page.locator('.card.'+game).click();
  await veilOff(page,180000).then(()=>console.log(game,'opened from the hub')).catch(()=>fail(`[${game}] game never reported ready`));
  await page.waitForTimeout(1500);await page.screenshot({path:`${out}/game-${game}.png`,timeout:20000}).catch(()=>{});
  await ctx.close();
}
// 介紹影片視窗
{
  const {ctx,page}=await open('video',1180,820);
  await page.goto(base);await page.waitForTimeout(800);await page.click('#watch');await page.waitForTimeout(1500);
  const v=await page.evaluate(()=>({open:document.getElementById('vid').classList.contains('on'),err:document.getElementById('vidv').error?.code||0}));
  console.log('video',JSON.stringify(v));if(!v.open||v.err)fail('[video] modal did not open or the video errored');
  await page.evaluate(()=>document.getElementById('vidv').pause());await page.screenshot({path:`${out}/video.png`,timeout:20000}).catch(e=>console.log('video shot skipped',e.message.split('\n')[0]));await ctx.close();
}
await browser.close();
if(errors.length){console.error('\n'+errors.length+' problem(s)');process.exitCode=1;}else console.log('\nall good');
