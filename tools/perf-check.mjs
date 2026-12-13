// 效能量測：在雲端主機（軟體繪圖，沒有顯示卡）打開兩款 3D 遊戲，站到幾個代表位置，
// 記錄每格的繪製次數、三角形數、畫布解析度、每格 JS 時間與畫一格要多久。
// 軟體繪圖的毫秒數只當「相對成本」比較，不等於真實手機的速度。
//   node tools/perf-check.mjs http://127.0.0.1:8080/ out
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const [base='http://127.0.0.1:8080/',out='perf']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const SECONDS=+(process.env.SECONDS||6);
const games=[
  {key:'grass',path:'beneath-the-grass/',spots:[[0,13.6,0],[2.6,4.2,0],[-2.5,-3.5,0],[1.3,-19,0],[0,-40,0],[0,-58,0],[0,-70,0]]},
  {key:'zoo',path:'wildbank-zoo/',spots:[[.7,9.7,.3],[-30,9.7,0],[0,9.7,0],[30,9.7,0],[70,9.7,0],[120,9.7,0],[160,9.7,0]]}
];
const devices={
  phone:{viewport:{width:412,height:860},deviceScaleFactor:2.6,isMobile:true,hasTouch:true},
  laptop:{viewport:{width:1280,height:720},deviceScaleFactor:1}
};
const runs=(process.env.RUNS||'phone:auto,phone:low,laptop:auto,laptop:medium,laptop:high').split(',').map(s=>s.split(':'));
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const results=[];
for(const [dev,quality] of runs){
  for(const g of games){
    const ctx=await browser.newContext(devices[dev]);
    await ctx.addInitScript(q=>{
      try{localStorage.setItem('museum-settings-v1',JSON.stringify({v:2,quality:q,narration:false,subtitles:false,music:0,sfx:0,ambience:0,master:0}));}catch{}
      const st=globalThis.__perf={calls:0,tris:0,compiles:0,frames:[],js:[]};
      for(const P of [globalThis.WebGL2RenderingContext?.prototype,globalThis.WebGLRenderingContext?.prototype].filter(Boolean)){
        const wrap=(name,fn)=>{const o=P[name];if(!o)return;P[name]=function(...a){fn(a);return o.apply(this,a);};};
        wrap('drawElements',a=>{st.calls++;if(a[0]===4)st.tris+=a[1]/3;});
        wrap('drawArrays',a=>{st.calls++;if(a[0]===4)st.tris+=a[2]/3;});
        wrap('drawElementsInstanced',a=>{st.calls++;if(a[0]===4)st.tris+=a[1]/3*a[4];});
        wrap('drawArraysInstanced',a=>{st.calls++;if(a[0]===4)st.tris+=a[2]/3*a[3];});
        wrap('linkProgram',()=>{st.compiles++;});
      }
      const raf=globalThis.requestAnimationFrame.bind(globalThis);
      globalThis.requestAnimationFrame=cb=>raf(t=>{const s=performance.now();cb(t);st.js.push(performance.now()-s);st.frames.push(s);});
    },quality);
    const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const t0=Date.now();
    await page.goto(base+g.path);
    await page.waitForFunction(()=>document.getElementById('world')?.dataset.ready==='true'&&window.__game,null,{timeout:300e3});
    const load=Date.now()-t0;
    const compilesAtLoad=await page.evaluate(()=>__perf.compiles);
    await page.evaluate(()=>window.__game.begin());await page.waitForTimeout(1500);
    const spots=[];
    for(const [x,z,yaw] of g.spots){
      await page.evaluate(([x,z,y])=>window.__game.place(x,z,y),[x,z,yaw]);
      await page.waitForTimeout(1500);
      await page.evaluate(()=>{const s=__perf;s.calls=0;s.tris=0;s.frames=[];s.js=[];s.c0=s.compiles;});
      await page.waitForTimeout(SECONDS*1000);
      const r=await page.evaluate(()=>{const s=__perf,n=Math.max(1,s.frames.length-1),c=document.getElementById('world');
        const span=s.frames.length>1?(s.frames.at(-1)-s.frames[0])/n:NaN;
        const js=s.js.slice().sort((a,b)=>a-b);
        return {frames:s.frames.length,msPerFrame:+span.toFixed(1),jsAvg:+(js.reduce((a,b)=>a+b,0)/Math.max(1,js.length)).toFixed(2),jsP90:+(js[Math.floor(js.length*.9)]||0).toFixed(2),
          callsPerFrame:Math.round(s.calls/Math.max(1,s.frames.length)),trisPerFrame:Math.round(s.tris/Math.max(1,s.frames.length)),compiles:s.compiles-s.c0,canvas:c.width+'x'+c.height};});
      if(process.env.BREAKDOWN!=='0'&&dev==='phone')r.breakdown=await page.evaluate(()=>{
        const M=window.__museum;if(!M)return null;const {scene,camera}=M;camera.updateMatrixWorld();
        const tris=o=>{const g=o.geometry;if(!g)return 0;const n=(g.index?g.index.count:g.attributes.position?.count||0)/3;return n*(o.isInstancedMesh?o.count:1);};
        const byTop=new Map(),byGeo=new Map();let total=0;
        scene.children.forEach((top,i)=>{top.traverseVisible(o=>{if(!o.isMesh)return;const t=tris(o);total+=t;
          const k=i+':'+(top.name||top.type)+'('+top.children.length+')';byTop.set(k,(byTop.get(k)||0)+t);
          const g=o.geometry,gk=g.type+(g.parameters?JSON.stringify(g.parameters).slice(0,60):'')+(o.isInstancedMesh?' x'+o.count:'');byGeo.set(gk,(byGeo.get(gk)||0)+t);});});
        const top=(m)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,v])=>k+' '+Math.round(v));
        return {total:Math.round(total),byTop:top(byTop),byGeo:top(byGeo)};
      });
      if(process.env.SHOTS!=='0'&&((dev==='phone'&&quality==='low')||(dev==='laptop'&&quality==='high')))await page.screenshot({path:`${out}/${g.key}-${dev}-${quality}-${spots.length}.jpg`,type:'jpeg',quality:70,timeout:180e3}).catch(e=>console.log('screenshot skipped',e.message.slice(0,80)));
      spots.push({at:[x,z],...r});
    }
    const avg=k=>+(spots.reduce((a,s)=>a+(s[k]||0),0)/spots.length).toFixed(1);
    const row={device:dev,quality,game:g.key,loadMs:load,compilesAtLoad,avg:{msPerFrame:avg('msPerFrame'),jsAvg:avg('jsAvg'),callsPerFrame:avg('callsPerFrame'),trisPerFrame:avg('trisPerFrame')},canvasEnd:spots.at(-1).canvas,spots,errors};
    console.log(JSON.stringify({device:dev,quality,game:g.key,load,...row.avg,canvas:row.canvasEnd,errors:errors.length}));
    results.push(row);
    await ctx.close();
  }
}
await browser.close();
await writeFile(out+'/perf.json',JSON.stringify(results,null,1));
// 簡表
const lines=['| 裝置 | 畫質 | 遊戲 | 每格毫秒(軟體繪圖) | 每格JS毫秒 | 繪製次數/格 | 三角形/格 | 畫布 | 載入秒 |','|---|---|---|---|---|---|---|---|---|'];
for(const r of results)lines.push(`| ${r.device} | ${r.quality} | ${r.game} | ${r.avg.msPerFrame} | ${r.avg.jsAvg} | ${r.avg.callsPerFrame} | ${r.avg.trisPerFrame} | ${r.canvasEnd} | ${(r.loadMs/1000).toFixed(1)} |`);
await writeFile(out+'/summary.md',lines.join('\n')+'\n');
console.log(lines.join('\n'));
