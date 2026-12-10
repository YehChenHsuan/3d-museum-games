import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {serve} from './serve.mjs';
const browserExe=[process.env.ZOO_BROWSER,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',process.env.LOCALAPPDATA+'/Google/Chrome/Application/chrome.exe'].filter(Boolean).find(existsSync);
assert.ok(browserExe,'Set ZOO_BROWSER to a Chromium browser executable.');
const server=process.argv.includes('--live')?null:await serve(0);
const url='http://127.0.0.1:'+(server?.address().port||4173)+'/';let browser;
try{
  browser=await chromium.launch({executablePath:browserExe,headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']});
  const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
  page.setDefaultTimeout(30000);
  const errors=[],remote=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:')&&!r.url().startsWith('data:'))remote.push(r.url());});
  assert.equal((await fetch(url)).headers.get('X-Wildbank-Zoo'),'1');await page.goto(url,{waitUntil:'networkidle'});
  await page.waitForSelector('#world[data-ready=true]');await mkdir('evidence',{recursive:true});
  await page.screenshot({path:'evidence/entrance.png'});
  await page.getByRole('button',{name:'進入園區'}).click();
  await page.waitForSelector('#location:visible');const mouseLocked=await page.evaluate(()=>document.pointerLockElement?.id==='world');
  async function readMap(){
    await page.keyboard.press('m');const map=page.locator('.map-canvas');await map.waitFor();
    return map.evaluate(c=>({x:Number(c.dataset.x),z:Number(c.dataset.z),yaw:Number(c.dataset.heading)}));
  }
  async function hold(key,frames){
    await page.keyboard.down(key);
    await page.evaluate(n=>new Promise(r=>{function step(){if(--n<=0)r();else requestAnimationFrame(step);}requestAnimationFrame(step);}),frames);
    await page.keyboard.up(key);
  }
  const start=await readMap();await page.getByRole('button',{name:'關閉視窗'}).click();
  await page.waitForSelector('#location:visible');
  await hold('w',90);const edge=await readMap();assert.ok(edge.z<start.z-.5&&edge.z>=7.64&&edge.z<7.88,'walk to near rail: '+JSON.stringify(edge));
  await page.getByRole('button',{name:'關閉視窗'}).click();
  await hold('ArrowRight',26);
  const turn=await readMap();assert.ok(Math.abs(turn.yaw-edge.yaw)>.1);
  await page.screenshot({path:'evidence/expanded-map.png'});
  const stops=page.locator('.stops button');assert.equal(await stops.count(),30);
  const species=await stops.evaluateAll(nodes=>nodes.map(n=>n.dataset.species));
  assert.equal(new Set(species).size,30);const views=[];
  await page.locator('#east-gate').click();await page.locator('#location:visible').waitFor();
  await page.waitForFunction(()=>Math.abs(+document.querySelector('#where').dataset.x-48.3)<.01);
  const gateStart=await page.locator('#where').evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z}));
  await page.keyboard.down('Shift');await page.keyboard.down('w');
  try{await page.waitForFunction(()=>+document.querySelector('#where').dataset.x>=164,null,{timeout:120000});}
  finally{await page.keyboard.up('w');await page.keyboard.up('Shift');}
  const galleryEnd=await page.locator('#where').evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z}));
  assert.ok(galleryEnd.x>=164&&Math.abs(galleryEnd.z-9.7)<.12);
  await page.screenshot({path:'evidence/east-walk.png'});await readMap();
  for(const [i,id] of species.entries()){
    await page.locator('button[data-species="'+id+'"]').click();
    await page.waitForFunction(id=>{
      const p=document.querySelector('#where').dataset;
      return p.species===id&&Math.abs(+p.ndcX)<.96&&Math.abs(+p.ndcY)<.96&&+p.depth>0&&+p.depth<1;
    },id);
    views.push({id,name:await page.locator('#who').textContent(),position:await page.locator('#where').evaluate(el=>({...el.dataset}))});
    await page.screenshot({path:'evidence/'+id+'.png'});
    if(i<species.length-1)await readMap();
  }
  await page.keyboard.press('g');await page.waitForSelector('.status:not(:empty)');
  const notes=await page.locator('.status').allTextContents();assert.equal(notes.length,30);
  await page.getByRole('button',{name:'關閉視窗'}).click();await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'繼續參觀'}).waitFor();
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  const report={browser:browser.version(),executable:browserExe,viewport:'1280x800',url,views,gateStart,galleryEnd,addedWalkableArea:117*4.15,mouseLocked,start,edge,turn,notes,consoleErrors:errors,externalRequests:remote};
  await writeFile('evidence/browser-test.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}

