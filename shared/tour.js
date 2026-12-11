// 旁白導覽：依 narration.json 的段落依序執行動作、顯示字幕並朗讀。
// 每段若有 audio 欄位（自然語音音檔）就播放音檔，否則用瀏覽器 TTS（Web Speech API）。
import {params} from './shell.js';
const sleep=(ms,sig)=>new Promise(r=>{const t=setTimeout(r,ms);sig.list.push(()=>{clearTimeout(t);r();});});
function voice(lang){const v=speechSynthesis.getVoices();return v.find(x=>x.lang===lang)||v.find(x=>x.lang.startsWith(lang.slice(0,2)))||null;}
export function runTour({script,api,shell,game=script.game}){
  const sig={stopped:false,list:[]},capture=params.has('capture'),useVoice=shell.settings.narration!==false&&!capture;
  const segs=script.segments.filter(s=>!s.game||s.game===game);
  let audio=null;
  async function speak(seg){
    if(!useVoice)return;
    if(seg.audio){audio=new Audio(new URL(seg.audio,location.href));audio.volume=shell.settings.master;try{await audio.play();}catch{}return;}
    if(!('speechSynthesis' in window))return;
    const u=new SpeechSynthesisUtterance(seg.text);u.lang=script.lang||'zh-TW';u.voice=voice(u.lang);u.rate=script.rate||1;u.volume=shell.settings.master;
    speechSynthesis.cancel();speechSynthesis.speak(u);
  }
  async function run(){
    shell.audio.startMusic?.(game==='zoo'?'zoo':'grass');
    for(const seg of segs){
      if(sig.stopped)break;
      for(const [fn,...args] of seg.actions||[])try{api[fn]?.(...args);}catch(e){console.warn(e);}
      if(shell.settings.subtitles!==false||capture)shell.subtitle(seg.text,seg.dur*1000);
      speak(seg);window.__tourSeg=seg.id;
      await sleep(seg.dur*1000,sig);
    }
  }
  const done=run();
  return {done,stop(){sig.stopped=true;sig.list.forEach(f=>f());try{speechSynthesis.cancel();}catch{}audio?.pause();}};
}
