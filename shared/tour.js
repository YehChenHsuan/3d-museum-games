// 旁白導覽：依 narration.json 的段落依序執行動作、顯示字幕並朗讀。
// 每段若有 audio 欄位（自然語音音檔）就播放音檔，否則用瀏覽器 TTS（Web Speech API）。
import {params} from './shell.js';
const raf=()=>new Promise(r=>{let ok=false;const t=setTimeout(()=>{if(!ok)r();},2500);requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{ok=true;clearTimeout(t);r();})));});
// 錄影模式：畫面最下方 8px 畫一條段落代碼，剪輯時用來對齊旁白（輸出影片會裁掉這一條）。
function marker(){const m=document.createElement('div');m.style.cssText='position:fixed;left:0;bottom:0;height:8px;display:flex;z-index:2147483647;pointer-events:none';
  const cells=[];for(let i=0;i<10;i++){const c=document.createElement('i');c.style.cssText='display:block;width:16px;height:8px;background:#000';m.appendChild(c);cells.push(c);}
  document.body.appendChild(m);
  return code=>{const bits=[1,0,...[5,4,3,2,1,0].map(b=>(code>>b)&1),0,1];bits.forEach((v,i)=>cells[i].style.background=v?'#fff':'#000');};}
const sleep=(ms,sig)=>new Promise(r=>{const t=setTimeout(r,ms);sig.list.push(()=>{clearTimeout(t);r();});});
function voice(lang){const v=speechSynthesis.getVoices();return v.find(x=>x.lang===lang)||v.find(x=>x.lang.startsWith(lang.slice(0,2)))||null;}
export function runTour({script,api,shell,game=script.game}){
  const sig={stopped:false,list:[]},capture=params.has('capture'),useVoice=shell.settings.narration!==false&&!capture;
  const segs=script.segments.filter(s=>!s.game||s.game===game);
  let audio=null;const mark=capture&&!window.__frameCapture?marker():null;
  async function speak(seg){
    if(!useVoice)return;
    if(seg.audio){audio=new Audio(new URL(seg.audio,location.href));audio.volume=shell.settings.master;try{await audio.play();}catch{}return;}
    if(!('speechSynthesis' in window))return;
    const u=new SpeechSynthesisUtterance(seg.text);u.lang=script.lang||'zh-TW';u.voice=voice(u.lang);u.rate=script.rate||1;u.volume=shell.settings.master;
    speechSynthesis.cancel();speechSynthesis.speak(u);
  }
  async function run(){
    shell.audio.startMusic?.(game==='zoo'?'zoo':'grass');
    for(const [k,seg] of segs.entries()){
      if(sig.stopped)break;
      // 動作依序執行；示範游標的點擊要等游標移過去才發生，所以前一個動作完成才做下一個（不影響段落計時）
      let chain=Promise.resolve();for(const [fn,...args] of seg.actions||[])chain=chain.then(()=>api[fn]?.(...args)).catch(e=>console.warn(e));
      if(mark){await raf();mark((k+1)|(game==='zoo'?32:0));}
      if(shell.settings.subtitles!==false||capture)shell.subtitle(seg.text,seg.dur*1000);
      speak(seg);window.__tourSeg=seg.id;
      await sleep(seg.dur*1000,sig);
    }
    window.__tourDone=true;
  }
  const done=run();
  return {done,stop(){sig.stopped=true;sig.list.forEach(f=>f());try{speechSynthesis.cancel();}catch{}audio?.pause();}};
}
