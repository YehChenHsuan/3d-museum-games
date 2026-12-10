import assert from 'node:assert/strict';import {existsSync} from 'node:fs';import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';import {serve} from './serve.mjs';
import {sites} from '../src/world.js';
const exe=[process.env.GRASS_BROWSER,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find(existsSync);
assert.ok(exe,'Set GRASS_BROWSER to a Chromium executable.');
const live=process.argv.includes('--live'),server=live?null:await serve(0),url='http://127.0.0.1:'+(server?.address().port||4186)+'/';
let browser;
try{
  const res=await fetch(url);assert.equal(res.headers.get('X-Beneath-Grass'),'1');assert.equal(res.status,200);
  browser=await chromium.launch({executablePath:exe,headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']});
  const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1}),errors=[],external=[];
  page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('data:'))external.push(r.url());});
  await page.goto(url);await page.waitForSelector('#world[data-ready=true]');await mkdir('evidence',{recursive:true});
  const legacy=['ant','beetle','snail','worm'];
  assert.equal(await page.locator('#count').textContent(),'0 / 30');
  await page.evaluate(ids=>localStorage.setItem('grass-journal-v1',JSON.stringify(ids)),legacy);
  await page.reload();await page.waitForSelector('#world[data-ready=true]');
  assert.equal(await page.locator('#count').textContent(),'4 / 30');
  await page.locator('#book').click();assert.equal(await page.locator('.entry').count(),30);
  assert.equal(await page.getByText('已觀察',{exact:true}).count(),4);await page.locator('#close').click();
  const previous=sites.filter(s=>!s.region).map(s=>s.id);assert.equal(previous.length,15);
  await page.evaluate(ids=>localStorage.setItem('grass-journal-v1',JSON.stringify(ids)),previous);
  await page.reload();await page.waitForSelector('#world[data-ready=true]');
  assert.equal(await page.locator('#count').textContent(),'15 / 30');
  await page.locator('#book').click();assert.equal(await page.getByText('已觀察',{exact:true}).count(),15);await page.locator('#close').click();
  const shot=tag=>page.screenshot({path:'evidence/'+tag+'.png'});
  const walking=page.locator('#hud:not([hidden]) .loc');
  await shot('entrance');await page.getByRole('button',{name:'出發探索'}).click();await walking.waitFor();
  const pointerLock=await page.evaluate(()=>document.pointerLockElement?.id==='world');
  const state=()=>page.locator('#zone').evaluate(el=>({x:+el.dataset.x,z:+el.dataset.z,floor:+el.dataset.floor,yaw:+el.dataset.yaw,habitat:el.textContent}));
  async function until(key,fn,param){
    await page.keyboard.down(key);try{await page.waitForFunction(fn,param,{timeout:60000});}finally{await page.keyboard.up(key);}
  }
  const go=z=>until('w',target=>Number(document.querySelector('#zone').dataset.z)<=target,z);
  const log=[await state()];
  const route=[...sites].sort((a,b)=>b.z-a.z);assert.equal(new Set(route.map(s=>s.id)).size,30);
  for(const {id,name,z} of route){
    await go(z);await page.waitForFunction(text=>document.querySelector('#inspect').textContent.includes(text),sites.find(s=>s.id===id).short);log.push({id,...await state()});await page.keyboard.press('e');
    await page.waitForFunction(n=>!document.querySelector('#species').hidden&&document.querySelector('#species-name').textContent===n,name);
    await page.evaluate(()=>new Promise(resolve=>{let n=22;function frame(){if(--n===0)resolve();else requestAnimationFrame(frame);}requestAnimationFrame(frame);}));
    await page.waitForFunction(id=>{const d=document.querySelector('#species').dataset;return d.id===id&&Math.abs(+d.ndcX)<.1&&Math.abs(+d.ndcY)<.1&&+d.depth>0&&+d.depth<1;},id);
    await shot(id);await page.keyboard.press('e');await walking.waitFor();
    if(id==='ant'){
      await until('a',()=>Number(document.querySelector('#zone').dataset.x)<-1.23);
      await page.keyboard.down('a');await page.waitForTimeout(450);await page.keyboard.up('a');
      const edge=await state();assert.ok(edge.x> -1.7&&edge.x< -1.23);log.push({collision:edge});
      await until('d',()=>Number(document.querySelector('#zone').dataset.x)>=-.05);
    }
    if(id==='groundbeetle'){await go(-32.6);assert.equal((await state()).habitat,'天光出口');await shot('old-exit-to-meadow');}
    if(['mantis','earwig','treefrog'].includes(id))await shot('habitat-'+id);
    if(id==='slug')await shot('root-entrance');
    if(id==='worm'){const inside=await state();assert.equal(inside.habitat,'淺層根洞');assert.ok(inside.floor< -3);await shot('root-gallery');}
  }
  await go(-81.65);const end=await state();assert.equal(end.habitat,'季節水塘');log.push(end);
  await until('d',()=>+document.querySelector('#zone').dataset.x>=14);const lateral=await state();assert.ok(lateral.x>11.5);log.push({newWidth:lateral});
  await until('ArrowRight',()=>Math.abs(Number(document.querySelector('#zone').dataset.yaw))>.22);
  await page.keyboard.press('j');await page.locator('#journal[open]').waitFor();assert.equal(await page.getByText('已觀察',{exact:true}).count(),30);
  await shot('journal');await page.locator('#close').click();await walking.waitFor();await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'繼續探索'}).waitFor();await page.reload();await page.waitForSelector('#world[data-ready=true]');
  assert.equal(await page.locator('#count').textContent(),'30 / 30');assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  const report={browser:browser.version(),url,pointerLock,legacyPreserved:legacy,prior15Preserved:previous,axisLengthBefore:51,axisLengthAfter:99,widthBefore:23,widthNew:33,observations:route.length,checkpoints:log,consoleErrors:errors,externalRequests:external};
  await writeFile('evidence/browser-test.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{if(browser)await browser.close();if(server)await new Promise(r=>server.close(r));}

