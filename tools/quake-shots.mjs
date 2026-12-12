// 檢查地震探險館：各種螢幕尺寸的版面、16 個展品都走完一輪（失敗 → 提示 → 成功 → 猜猜看 → 原理 → 蓋章）、
// 語音可以關、進度會存下來、可以從博物館大廳打開再回大廳。
// 用法：node tools/quake-shots.mjs http://127.0.0.1:8080/3d-museum-games/ shots
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const [base='http://127.0.0.1:8080/3d-museum-games/',out='shots']=process.argv.slice(2);
const only=(process.env.QUAKE_ONLY||'').split(',').filter(Boolean);
await mkdir(out,{recursive:true});
// [名稱, 寬, 高, 是否拍完整流程]
const views=[['desktop',1440,900,1],['tablet',768,1024,1],['phone',390,844,1],['phone-land',844,390,1],['laptop',1280,720,0],['tablet-land',1024,768,0],['phone-s',360,640,0],['phone-land-s',667,375,0]];
const errors=[],warns=[];
const fail=m=>{errors.push(m);console.error('FAIL',m);};
const warn=m=>{warns.push(m);console.log('WARN',m);};
const browser=await chromium.launch();
// 假的語音：馬上唸完，並記下唸了什麼
const fakeVoice=()=>{
  window.__spoken=[];
  window.SpeechSynthesisUtterance=function(t){this.text=t;};
  const ss={speaking:false,paused:false,getVoices:()=>[{lang:'zh-TW',name:'Fake zh-TW'}],speak(u){window.__spoken.push(u.text);setTimeout(()=>u.onend&&u.onend({}),30);},cancel(){},resume(){},addEventListener(){}};
  Object.defineProperty(window,'speechSynthesis',{value:ss,configurable:true});
};
const open=async(n,w,h)=>{
  const mobile=!/desktop|laptop/.test(n);
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile&&w<700&&h<900?2:1});
  await ctx.addInitScript(fakeVoice);
  const page=await ctx.newPage();
  page.on('pageerror',e=>fail(`[${n}] pageerror: ${e.message}`));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource|fonts\.g/.test(m.text()))fail(`[${n}] console: ${m.text()}`);});
  return {ctx,page};
};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// 版面量測：回傳問題清單
const layout=(f,kind)=>f.evaluate(kind=>{
  const W=innerWidth,H=innerHeight,bad=[],vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';};
  const inView=(e,name,pad=0)=>{if(!e||!vis(e))return;const r=e.getBoundingClientRect();if(r.left<-1-pad||r.top<-1-pad||r.right>W+1+pad||r.bottom>H+1+pad)bad.push(`${name} outside the screen [${[r.left,r.top,r.right,r.bottom].map(Math.round)}] of ${W}x${H}`);};
  if(document.documentElement.scrollWidth>W+1)bad.push(`page scrolls sideways ${document.documentElement.scrollWidth}>${W}`);
  const scr=document.querySelector('.screen.active');
  if(kind==='play'){
    const st=document.getElementById('stage');inView(st,'stage');
    const r=st.getBoundingClientRect();if(r.width<300)bad.push(`stage only ${Math.round(r.width)}px wide`);
    document.querySelectorAll('#controls .ctl').forEach(b=>{inView(b,'control '+b.textContent.trim());const q=b.getBoundingClientRect();if(q.height<40)bad.push(`control ${b.textContent.trim()} only ${Math.round(q.height)}px tall`);if(b.scrollWidth>b.clientWidth+2)bad.push(`control text overflows: ${b.textContent.trim()}`);});
    inView(document.getElementById('btn-hint'),'hint button');inView(document.getElementById('guide'),'guide bubble');
    const gt=document.getElementById('guide-text');if(gt&&gt.scrollHeight>gt.clientHeight+3&&getComputedStyle(gt).overflowY==='hidden')bad.push(`guide text is cut (${gt.scrollHeight}>${gt.clientHeight}): ${gt.textContent}`);
    const cs=[...document.querySelectorAll('#controls .ctl')].filter(vis).map(b=>b.getBoundingClientRect());
    for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){const a=cs[i],b=cs[j];if(a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2)bad.push('controls overlap');}
  }else if(kind==='card'){
    const c=document.getElementById('card');inView(c,'card');
    if(c.scrollHeight>c.clientHeight+4)bad.push(`~card scrolls (${c.scrollHeight}>${c.clientHeight}) ${c.className}`);
    c.querySelectorAll('button').forEach(b=>{if(vis(b)&&b.scrollWidth>b.clientWidth+2)bad.push(`card button text overflows: ${b.textContent.trim()}`);});
  }else{
    if(scr)scr.querySelectorAll('button,.ex-card').forEach(b=>{if(!vis(b))return;const r=b.getBoundingClientRect();if(r.left<-1||r.right>W+1)bad.push(`${(b.id||b.className)} outside sideways`);if(b.scrollWidth>b.clientWidth+3&&!/ex-card|zone-tab/.test(b.className))bad.push(`text overflows: ${b.textContent.trim().slice(0,20)}`);});
  }
  return bad;
},kind);
const check=async(f,n,where,kind)=>{for(const b of await layout(f,kind)){if(b.startsWith('~'))warn(`[${n}] ${where}: ${b.slice(1)}`);else fail(`[${n}] ${where}: ${b}`);}};
const cardHas=(f,sel,ms=30000)=>f.waitForFunction(sel=>!document.getElementById('overlay').hidden&&!!document.querySelector('#card '+sel),sel,{timeout:ms});

// 走完一個展品。full=1 時先故意失敗、看提示，再照提示完成。
async function playExhibit(page,f,n,id,i,full,shot){
  const tag=`[${n}] ${id}`,nn=String(i+1).padStart(2,'0');
  const snap=async(step)=>{if(shot)await page.screenshot({path:`${out}/${n}-${nn}-${id}-${step}.png`});};
  await f.evaluate(id=>{const ex=exOf(id);App.zone=ex.zone;renderMap();show('map');},id);
  await sleep(250);
  await f.locator(`.ex-card[data-id="${id}"]`).click();
  await cardHas(f,'[data-a=go]',8000);await sleep(350);
  if(i%4===0)await snap('1-intro');
  await check(f,n,`${id} intro`,'card');
  await f.locator('#card [data-a=go]').click();await sleep(1300);
  await snap('2-play');await check(f,n,`${id} play`,'play');
  const said=await f.evaluate(()=>document.getElementById('guide-text').textContent.trim());
  if(!said)fail(`${tag}: guide bubble is empty`);
  if(full){
    const can=await f.evaluate(()=>typeof App.ctx.autoFail==='function');
    if(!can)warn(`${tag}: no failure path to test`);
    else{
      await f.evaluate(()=>App.ctx.autoFail());
      await cardHas(f,'[data-a=retry]',40000);await sleep(500);
      await snap('3-fail');await check(f,n,`${id} fail card`,'card');
      await f.locator('#card [data-a=hint]').click();await sleep(1500);
      const hint=await f.evaluate(()=>({hand:!!document.querySelector('.hand,.hint-pulse,[data-point]'),overlay:document.getElementById('overlay').hidden}));
      if(!hint.overlay)fail(`${tag}: card still open after asking for the hint`);
      await snap('4-hint');
    }
  }
  await f.evaluate(()=>App.ctx.auto());
  await cardHas(f,'[data-a=quiz]',45000);await sleep(700);
  await snap('5-success');await check(f,n,`${id} success card`,'card');
  await f.locator('#card [data-a=quiz]').click();await sleep(900);
  await check(f,n,`${id} quiz`,'card');
  // 偶數題答對、奇數題故意答錯（兩種都要有講解）
  const right=i%2===0;
  const k=await f.evaluate(([id,right])=>{const ok=exOf(id).quiz.options.find(o=>o.ok).t;const rows=[...document.querySelectorAll('.quiz-opt')];const r=rows.find(x=>(x.querySelector('.ot').textContent===ok)===right);return r.dataset.k;},[id,right]);
  const before=await f.evaluate(()=>window.__spoken.length);
  await f.locator(`.quiz-opt[data-k="${k}"]`).click();await sleep(500);
  if(!(await f.locator('.quiz-confirm .qc-yes').count()))fail(`${tag}: no ✔/✘ confirm after tapping an answer`);
  const after=await f.evaluate(()=>window.__spoken.length);
  if(after<=before)fail(`${tag}: tapping an answer did not read it aloud`);
  await snap('6-quiz');await check(f,n,`${id} quiz confirm`,'card');
  // 先按 ✘ 取消一次，再點一次按 ✔
  await f.locator('.quiz-confirm .qc-no').click();await sleep(250);
  if(await f.locator('.quiz-confirm').count())fail(`${tag}: ✘ did not close the confirm box`);
  await f.locator(`.quiz-opt[data-k="${k}"]`).click();await sleep(350);
  await f.locator('.quiz-confirm .qc-yes').click();
  await cardHas(f,'[data-a=ok]',30000);await sleep(1600);
  await snap('7-explain');await check(f,n,`${id} explain card`,'card');
  const ex=await f.evaluate(()=>({keys:document.querySelectorAll('#card .ex-key').length,anim:document.querySelector('#card .ex-stage svg, #card svg.ex-stage, #card .ex-stage')?.querySelectorAll('*').length||0,textShown:!!document.querySelector('#card .ex-text:not([hidden])')}));
  if(ex.keys<2)fail(`${tag}: explanation has ${ex.keys} keyword chips`);
  if(ex.anim<4)fail(`${tag}: explanation animation looks empty (${ex.anim} shapes)`);
  await f.evaluate(()=>document.querySelector('#card [data-a=ok]').scrollIntoView({block:'center'}));
  await f.locator('#card [data-a=ok]').click();
  await cardHas(f,'[data-a=map]',15000);await sleep(1300);
  await snap('8-finish');await check(f,n,`${id} finish card`,'card');
  const stars=await f.evaluate(id=>Store.starsOf(id),id);
  const want=right?3:2;
  if(stars!==want)fail(`${tag}: got ${stars} stars, expected ${want}`);
  await f.locator('#card [data-a=map]').click();await sleep(500);
  console.log(`ok ${tag} stars=${stars}`);
}

const results=await Promise.all(views.map(async([n,w,h,full])=>{
  const {ctx,page}=await open(n,w,h);
  const t0=Date.now();
  try{
    await page.goto(base+'earthquake/');
    await page.waitForFunction(()=>window.__quakeReady===true,null,{timeout:15000});
    await sleep(900);
    await page.screenshot({path:`${out}/${n}-00-title.png`});await check(page,n,'title','screen');
    const ids=await page.evaluate(()=>EXHIBITS.map(e=>e.id));
    if(ids.length!==16)fail(`[${n}] ${ids.length} exhibits, expected 16`);
    await page.locator('#btn-start').click();await sleep(700);
    await page.screenshot({path:`${out}/${n}-00-map.png`});await check(page,n,'map','screen');
    const list=only.length?ids.filter(x=>only.includes(x)):ids;
    for(const id of list){
      const i=ids.indexOf(id);
      try{await playExhibit(page,page,n,id,i,full,full||i%4===0);}
      catch(e){
        fail(`[${n}] ${id}: ${String(e.message).split('\n')[0]}`);
        await page.screenshot({path:`${out}/${n}-${String(i+1).padStart(2,'0')}-${id}-STUCK.png`}).catch(()=>{});
        await page.goto(base+'earthquake/');await page.waitForFunction(()=>window.__quakeReady===true,null,{timeout:15000});await sleep(400);
      }
    }
    // 展區地圖和集章冊
    await page.evaluate(()=>{App.zone='safe';renderMap();show('map');});await sleep(500);
    await page.screenshot({path:`${out}/${n}-90-map-done.png`});await check(page,n,'map after playing','screen');
    await page.locator('#btn-book').click();await sleep(700);
    await page.screenshot({path:`${out}/${n}-91-book.png`});await check(page,n,'stamp book','screen');
    // 重新整理後進度還在
    const total=await page.evaluate(()=>Store.totalStars());
    await page.reload();await page.waitForFunction(()=>window.__quakeReady===true,null,{timeout:15000});await sleep(500);
    const again=await page.evaluate(()=>Store.totalStars());
    if(!only.length&&(again!==total||total!==40))fail(`[${n}] stars after reload ${again}, before ${total}, expected 40`);
    // 設定視窗、關掉語音後不再唸
    await page.locator('#btn-settings-title').click();await sleep(500);
    await page.screenshot({path:`${out}/${n}-92-settings.png`});
    await page.evaluate(()=>closeModal());await sleep(200);
    await page.locator('#screen-title [data-voice-toggle]').click();await sleep(300);
    const off=await page.evaluate(()=>({voice:Store.settings.voice,n:window.__spoken.length,label:document.querySelector('#screen-title [data-voice-toggle]').textContent}));
    if(off.voice!==false)fail(`[${n}] voice toggle did not switch the voice off`);
    await page.evaluate(()=>{const ex=exOf('layers');App.zone=ex.zone;renderMap();show('map');});await sleep(200);
    await page.locator('.ex-card[data-id="layers"]').click();await cardHas(page,'[data-a=go]',8000);
    await page.locator('#card [data-a=go]').click();await sleep(1200);
    const off2=await page.evaluate(()=>window.__spoken.length);
    if(off2!==off.n)fail(`[${n}] voice is off but ${off2-off.n} lines were still spoken`);
    await page.screenshot({path:`${out}/${n}-93-voice-off.png`});
    await page.evaluate(()=>{show('title');});await sleep(200);
    await page.locator('#screen-title [data-voice-toggle]').click();await sleep(200);
    if(!(await page.evaluate(()=>Store.settings.voice)))fail(`[${n}] voice toggle did not switch the voice back on`);
  }catch(e){fail(`[${n}] ${String(e.message).split('\n')[0]}`);await page.screenshot({path:`${out}/${n}-ERROR.png`}).catch(()=>{});}
  await ctx.close();
  return `${n} ${Math.round((Date.now()-t0)/1000)}s`;
}));
console.log('views done:',results.join(', '));

// 博物館大廳：卡片版面（現有幾張就幾張，另外模擬到六張），從大廳進地震館再回大廳
if(!process.env.QUAKE_SKIP_HUB)await Promise.all(views.map(async([n,w,h])=>{
  const {ctx,page}=await open('hub-'+n,w,h);
  try{
    await page.goto(base);await sleep(1300);
    const measure=async(label)=>{
      await page.evaluate(()=>{document.getElementById('hub').scrollTop=0;});await sleep(150);
      const m=await page.evaluate(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};const hub=document.getElementById('hub');
        return {cards:[...document.querySelectorAll('.card')].map(r),scroll:[hub.scrollHeight,hub.clientHeight,getComputedStyle(hub).overflowY],bar:r(document.querySelector('.bar')),logo:r(document.querySelector('.logo h1')),
          over:[...document.querySelectorAll('.card h2,.card .meter,.card .en')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className+':'+e.textContent)}});
      console.log('hub',n,label,JSON.stringify(m));
      const scrolls=(m.scroll[2]==='auto'||m.scroll[2]==='scroll');
      if(m.over.length)fail(`[hub ${n} ${label}] text overflows: ${m.over.join(' | ')}`);
      for(const c of m.cards){if(c[0]<0||c[2]>w)fail(`[hub ${n} ${label}] card outside the screen sideways ${c}`);if(!scrolls&&(c[1]<0||c[3]>h))fail(`[hub ${n} ${label}] card cut off and the page cannot scroll ${c}`);}
      if(m.logo[1]<0)fail(`[hub ${n} ${label}] title is cut off at the top ${m.logo}`);
      if(!scrolls&&m.bar[3]>h)fail(`[hub ${n} ${label}] buttons below the screen ${m.bar}`);
      for(let i=0;i<m.cards.length;i++)for(let j=i+1;j<m.cards.length;j++){const a=m.cards[i],b=m.cards[j];if(a[0]<b[2]-2&&b[0]<a[2]-2&&a[1]<b[3]-2&&b[1]<a[3]-2)fail(`[hub ${n} ${label}] cards ${i} and ${j} overlap`);}
      await page.screenshot({path:`${out}/hub-${n}-${label}.png`});
      if(m.scroll[0]>m.scroll[1]+4){await page.evaluate(()=>{const hub=document.getElementById('hub');hub.scrollTop=hub.scrollHeight;});await sleep(200);await page.screenshot({path:`${out}/hub-${n}-${label}-bottom.png`});await page.evaluate(()=>{document.getElementById('hub').scrollTop=0;});}
      return m;
    };
    const real=await page.evaluate(()=>document.querySelectorAll('.card').length);
    if(!(await page.locator('.card.quake').count()))fail(`[hub ${n}] no earthquake hall card`);
    await measure(`${real}cards`);
    // 進地震館
    await page.locator('.card.quake').scrollIntoViewIfNeeded();
    await page.locator('.card.quake').click();
    await page.waitForFunction(()=>!document.getElementById('veil').classList.contains('on')&&document.getElementById('stage').classList.contains('on'),null,{timeout:20000}).catch(()=>fail(`[hub ${n}] earthquake hall never reported ready`));
    await sleep(700);
    await page.screenshot({path:`${out}/hub-${n}-in-hall.png`});
    const fr=page.frames().find(f=>f.url().includes('/earthquake/'));
    if(!fr)fail(`[hub ${n}] hall frame not found`);
    else{
      const b=await fr.evaluate(()=>{const b=document.getElementById('btn-museum');const r=b.getBoundingClientRect();return {w:r.width,h:r.height,hidden:b.hidden||getComputedStyle(b).display==='none'};});
      if(b.hidden||b.w<44||b.h<40)fail(`[hub ${n}] back-to-museum button hidden or too small ${JSON.stringify(b)}`);
      await fr.locator('#btn-start').click();await sleep(500);
      await playExhibit(page,fr,'hub-'+n,'kit',14,0,false);
      await fr.evaluate(()=>show('title'));await sleep(300);
      await fr.locator('#btn-museum').click();
      await page.waitForFunction(()=>!document.getElementById('hub').classList.contains('off')&&!document.getElementById('veil').classList.contains('on'),null,{timeout:8000}).catch(()=>fail(`[hub ${n}] did not return to the hub`));
      await sleep(400);
      const t=await page.evaluate(()=>[document.getElementById('q-done-t')?.textContent,document.getElementById('q-star-t')?.textContent]);
      if(t[0]!=='1/16'||t[1]!=='3/48')fail(`[hub ${n}] hall progress on the hub shows ${t}`);
      await page.screenshot({path:`${out}/hub-${n}-after.png`});
    }
    // 模擬之後再加展館：補到五張、六張，看版面
    for(const want of [5,6]){
      const have=await page.evaluate(want=>{const box=document.querySelector('.cards');while(box.children.length<want){const c=box.children[box.children.length-1].cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));box.appendChild(c);}window.dispatchEvent(new Event('resize'));window.__hubLayout&&window.__hubLayout();return box.children.length;},want);
      await sleep(300);
      if(have===want)await measure(`${want}cards`);
    }
  }catch(e){fail(`[hub ${n}] ${String(e.message).split('\n')[0]}`);await page.screenshot({path:`${out}/hub-${n}-ERROR.png`}).catch(()=>{});}
  await ctx.close();
}));
await browser.close();
console.log(`\n${warns.length} warnings, ${errors.length} failures`);
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
