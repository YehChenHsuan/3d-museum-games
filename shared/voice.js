// 語音介紹：觀察生物、互動成功或失敗時朗讀一句話。
// 文字稿放在各遊戲的 voice-lines.json（key → {text, audio}）。audio 是 null 時用瀏覽器 TTS；
// 之後換成自然語音，只要把音檔放進遊戲資料夾，並在 audio 填上相對路徑即可，不必改程式。
import {params} from './shell.js';
export function createVoice(shell,url='./voice-lines.json'){
  let lines={},audio=null,timer=0;const has='speechSynthesis' in window;
  fetch(url).then(r=>r.ok?r.json():null).then(d=>{if(d?.lines)lines=d.lines;}).catch(()=>{});
  if(has){speechSynthesis.getVoices();speechSynthesis.addEventListener?.('voiceschanged',()=>{});}
  const pick=()=>{const v=has?speechSynthesis.getVoices():[];return v.find(x=>x.lang==='zh-TW'&&/natural|online|neural/i.test(x.name))||v.find(x=>x.lang==='zh-TW')||v.find(x=>/zh[-_](TW|Hant|HK)/i.test(x.lang))||v.find(x=>x.lang.startsWith('zh'))||null;};
  function stop(){clearTimeout(timer);if(has)try{speechSynthesis.cancel();}catch{}if(audio){audio.pause();audio=null;}}
  function tts(text,rate){if(!has)return;const u=new SpeechSynthesisUtterance(text);u.lang='zh-TW';u.voice=pick();u.rate=rate;u.pitch=1.08;u.volume=shell.settings.master;speechSynthesis.speak(u);}
  function say(key,fallback,{rate=1.02}={}){
    if(shell.settings.narration===false||params.has('capture'))return;
    const e=lines[key],text=e?.text||fallback;if(!text)return;stop();
    // Chrome 在 cancel() 之後馬上 speak() 偶爾會吞掉語音，稍等一下再念
    timer=setTimeout(()=>{
      if(e?.audio){audio=new Audio(new URL(e.audio,location.href));audio.volume=shell.settings.master;audio.play().catch(()=>tts(text,rate));}
      else tts(text,rate);
    },80);
  }
  return {say,stop};
}
