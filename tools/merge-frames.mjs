// 把多台機器分段錄好的畫格接成一整串，並寫出 marks.json（每段旁白在影片裡開始的時間）。
// 用法：node tools/merge-frames.mjs parts out 24
//   parts/<任意資料夾>/frames/*.jpg 與 parts/<任意資料夾>/units-*.json
import {readdir,readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {join} from 'node:path';
const [src='parts',out='out',fpsArg='24']=process.argv.slice(2);const FPS=+fpsArg;
await mkdir(join(out,'frames'),{recursive:true});
const units=[];
for(const d of await readdir(src)){
  const dir=join(src,d);let files;try{files=await readdir(dir);}catch{continue;}
  for(const f of files.filter(f=>/^units-\d+\.json$/.test(f)))
    for(const u of JSON.parse(await readFile(join(dir,f),'utf8')))units.push({...u,dir});
}
units.sort((a,b)=>a.n-b.n);
const marks={fps:FPS,segments:[],parts:{}};let k=0;const missing=[];
for(let i=0;i<units.length;i++)if(i!==units[i].n){missing.push(i);}
for(const u of units){
  const t=k/FPS;
  for(let i=0;i<u.frames;i++){
    const f=`${String(u.n).padStart(3,'0')}_${String(i).padStart(5,'0')}.jpg`;
    await rename(join(u.dir,'frames',f),join(out,'frames',String(k++).padStart(6,'0')+'.jpg'));
  }
  const e=k/FPS;
  if(u.kind==='hub')marks.parts[u.key]=[t,e];
  else{marks.segments.push({id:u.id,t});const p=marks.parts[u.game];marks.parts[u.game]=p?[p[0],e]:[t,e];}
}
await writeFile(join(out,'marks.json'),JSON.stringify(marks,null,1));
console.log('merged',units.length,'units,',k,'frames; gaps',missing.length?missing:'none');
