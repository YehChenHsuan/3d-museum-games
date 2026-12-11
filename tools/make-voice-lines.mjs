// 由生物資料與習性表產生兩款遊戲的語音介紹文字稿（voice-lines.json）。
// 已填好的 audio 路徑會保留，所以換成自然語音後重跑也不會被覆蓋。
// 用法：node tools/make-voice-lines.mjs（需要先在兩個遊戲資料夾 npm ci）
import {readFile,writeFile} from 'node:fs/promises';
const lines=(sites,habits,noteKey)=>{
  const out={};const by=Object.fromEntries(habits.map(([id,tool,react,name,text,hint])=>[id,{name,text,hint}]));
  for(const s of sites){const h=by[s.id];
    out['intro:'+s.id]={text:`${s.name}。${s[noteKey]}`,audio:null};
    if(h){out['habit:'+s.id]={text:`成功了！${s.short||s.name}的習性是「${h.name}」。${h.text}`,audio:null};
      out['hint:'+s.id]={text:`${s.short||s.name}好像沒有反應。小提示：${h.hint}`,audio:null};}
  }return out;
};
async function write(file,lines){
  let old={};try{old=JSON.parse(await readFile(file,'utf8')).lines||{};}catch{}
  for(const [k,v] of Object.entries(lines))if(old[k]?.audio)v.audio=old[k].audio;
  await writeFile(file,JSON.stringify({lang:'zh-TW',note:'audio 為 null 時用瀏覽器 TTS 朗讀 text；填入音檔相對路徑（例如 voice/ant.mp3）就改播音檔。',lines},null,1)+'\n');
  console.log(file,Object.keys(lines).length,'lines');
}
const g=await import('../BeneathTheGrass/src/world.js'),gh=await import('../BeneathTheGrass/src/habits-catalog.js');
await write('BeneathTheGrass/voice-lines.json',lines(g.sites,gh.habits,'note'));
const zs=await import('../WildbankZoo/src/simulation.js'),zso=await import('../WildbankZoo/src/south.js'),ze=await import('../WildbankZoo/src/east-catalog.js'),zh=await import('../WildbankZoo/src/habits-catalog.js');
await write('WildbankZoo/voice-lines.json',lines([...zs.sites,...zso.southSites,...ze.eastSites],zh.habits,'description'));
