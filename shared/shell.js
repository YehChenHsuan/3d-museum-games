// 3D 博物館：單機遊戲外殼（讀取畫面、主選單、暫停、設定、圖鑑、HUD、通知、音效、字幕、回大廳）
const KEY='museum-settings-v1';
const defaults={v:2,master:.8,music:.45,sfx:.8,ambience:.6,sens:1,quality:'auto',narration:true,subtitles:true,invertY:false};
// v2：畫面品質改成預設「自動」，舊設定裡的品質一律改回自動
export function loadSettings(){try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');if(s.v!==2){s.v=2;s.quality='auto';}return {...defaults,...s};}catch{return {...defaults};}}
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
export const inHub=()=>{try{return window.parent!==window&&window.parent.location.origin===location.origin;}catch{return false;}};
export const params=new URLSearchParams(location.search);

// ---------- 音訊（全部以 WebAudio 即時合成，不需要音檔） ----------
function createAudio(settings){
  let ctx=null,master,music,sfx,amb,ambNodes=null,musicTimer=0,ambKind=null,musicOn=false;
  function ensure(){
    if(ctx)return ctx;const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
    ctx=new A();master=ctx.createGain();master.connect(ctx.destination);
    music=ctx.createGain();sfx=ctx.createGain();amb=ctx.createGain();for(const g of [music,sfx,amb])g.connect(master);apply();return ctx;
  }
  function apply(){if(!ctx)return;master.gain.value=settings.master;music.gain.value=settings.music*.5;sfx.gain.value=settings.sfx;amb.gain.value=settings.ambience;}
  function tone(freq,dur,{type='sine',vol=.2,at=0,slide=0,dest}={}){
    if(!ensure())return;const t=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,freq*slide),t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
    o.connect(g);g.connect(dest||sfx);o.start(t);o.stop(t+dur+.05);
  }
  let noiseBuf=null;
  function noise(dur,{vol=.2,at=0,freq=1200,q=.8,type='bandpass',dest,attack=.01}={}){
    if(!ensure())return;if(!noiseBuf){noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
    const t=ctx.currentTime+at,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;f.Q.value=q;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(dest||sfx);s.start(t,Math.random());s.stop(t+dur+.05);
  }
  const sounds={
    move:()=>tone(880,.06,{type:'triangle',vol:.06}),
    select:()=>{tone(660,.09,{type:'triangle',vol:.12});tone(990,.14,{type:'triangle',vol:.1,at:.06});},
    open:()=>{tone(440,.12,{vol:.08,slide:1.5});noise(.18,{vol:.04,freq:3000});},
    close:()=>tone(660,.12,{vol:.07,slide:.66}),
    discover:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.5,{type:'triangle',vol:.12,at:i*.07})),
    success:()=>{[784,988,1175,1568].forEach((f,i)=>tone(f,.6,{type:'sine',vol:.14,at:i*.08}));tone(1568*1.5,.9,{vol:.04,at:.32});},
    fail:()=>{tone(220,.22,{type:'sawtooth',vol:.05,slide:.8});tone(196,.3,{type:'sine',vol:.08,at:.12});},
    chirp:()=>{for(let i=0;i<6;i++)tone(4200+Math.random()*400,.05,{type:'square',vol:.025,at:i*.07});},
    sing:()=>{for(let i=0;i<10;i++)tone(3600+300*(i%2),.06,{type:'square',vol:.03,at:i*.09});},
    call:()=>{tone(300,.5,{type:'sawtooth',vol:.06,slide:1.6});tone(420,.4,{type:'triangle',vol:.06,at:.3,slide:.7});},
    splash:()=>{noise(.5,{vol:.2,freq:900,q:.5,type:'lowpass'});for(let i=0;i<5;i++)tone(1400+Math.random()*900,.08,{vol:.04,at:.08+i*.05,slide:.6});},
    puff:()=>noise(.6,{vol:.12,freq:500,q:.4,type:'lowpass',attack:.08}),
    glow:()=>[1318,1568,1760,2093].forEach((f,i)=>tone(f,.9,{vol:.05,at:i*.12})),
    munch:()=>{for(let i=0;i<4;i++)noise(.07,{vol:.12,freq:1800,q:2,at:i*.14});},
    hop:()=>tone(300,.18,{type:'sine',vol:.12,slide:2.2}),
    step:()=>noise(.09,{vol:.05,freq:340+Math.random()*120,q:.9,type:'lowpass'}),
    tool:()=>{tone(1200,.08,{type:'triangle',vol:.07});noise(.15,{vol:.05,freq:5000,q:.6,at:.03});},
    pause:()=>{tone(523,.12,{vol:.08});tone(392,.2,{vol:.08,at:.1});}
  };
  function ambience(kind){
    ambKind=kind;if(!ensure()||ambNodes)return;
    const wind=ctx.createBufferSource();const len=ctx.sampleRate*4,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);let b=0;
    for(let i=0;i<len;i++){b=.985*b+.015*(Math.random()*2-1);d[i]=b*4;}
    wind.buffer=buf;wind.loop=true;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=kind==='grass'?700:500;const g=ctx.createGain();g.gain.value=.25;
    wind.connect(lp);lp.connect(g);g.connect(amb);wind.start();ambNodes={wind,g};
    const tick=()=>{if(!ambNodes)return;
      if(ambKind==='grass'){if(Math.random()<.55)for(let i=0,n=3+Math.random()*5|0,f=3800+Math.random()*1800;i<n;i++)tone(f,.04,{type:'square',vol:.012,at:i*.06,dest:amb});}
      else if(ambKind==='cave'){tone(900+Math.random()*500,.25,{vol:.03,dest:amb,slide:.9});}
      else{if(Math.random()<.5){const f=1800+Math.random()*1600;tone(f,.18,{vol:.03,dest:amb,slide:1.3});tone(f*1.1,.14,{vol:.025,at:.2,dest:amb,slide:.8});}}
      setTimeout(tick,900+Math.random()*2200);};
    tick();
  }
  function setAmbience(kind){ambKind=kind;}
  // 生成式背景音樂：五聲音階的柔和琶音與和弦墊
  function startMusic(mood){
    musicOn=true;if(!ensure()||musicTimer)return;
    const scales={grass:[0,2,4,7,9],zoo:[0,2,5,7,9],menu:[0,3,5,7,10]};let step=0;
    const loop=()=>{if(!musicOn){musicTimer=0;return;}
      const sc=scales[mood]||scales.menu,root=mood==='zoo'?196:mood==='grass'?220:174.6;
      if(step%16===0)for(const k of [0,2,4])tone(root*Math.pow(2,sc[k]/12)/2,4.2,{vol:.05,dest:music});
      if(Math.random()<.62){const n=sc[(Math.random()*sc.length)|0]+12*((Math.random()*2)|0);tone(root*Math.pow(2,n/12),1.3,{type:'triangle',vol:.045,dest:music});}
      step++;musicTimer=setTimeout(loop,330);};
    loop();
  }
  function stopMusic(){musicOn=false;}
  function resume(){if(ensure()&&ctx.state==='suspended')ctx.resume();}
  return {play:n=>sounds[n]?.(),ambience,setAmbience,startMusic,stopMusic,apply,resume};
}

// ---------- 遊戲外殼 ----------
export function createShell(opt){
  const settings=loadSettings(),listeners=[],audio=createAudio(settings);
  const root=document.querySelector('main')||document.body;
  const layer=el('div','gx-layer');root.append(layer);
  const emblem=opt.emblem||'';
  // 讀取畫面
  const tips=opt.tips||[];
  const loading=el('section','gx-loading',`<div><div class="emblem">${emblem}</div><h1>${opt.title}</h1><span class="en">${opt.en}</span><div class="gx-bar"><i></i></div><small>正在準備世界…</small><p class="gx-tip"></p></div>`);
  layer.append(loading);loading.querySelector('.gx-tip').innerHTML=tips.length?'<b>小提示</b>　'+tips[(Math.random()*tips.length)|0]:'';
  // HUD
  const hud=el('div','gx-hud gx-hidden');
  hud.innerHTML=`<div class="gx-compass"><div class="strip"></div></div><div class="gx-zone"><span class="k">${opt.zoneLabel||'LOCATION'}</span><strong></strong><small></small></div>
   <div class="gx-stats"><div class="gx-chip btn" data-act="codex" title="圖鑑 (J)"><i>👁</i><span class="seen">0</span></div><div class="gx-chip btn" data-act="codex" title="習性發現"><i>✦</i><span class="habit">0</span></div><div class="gx-chip btn" data-act="pause" title="暫停 (Esc)"><i>Ⅱ</i>選單</div></div>
   <div class="gx-cross"></div><div class="gx-prompt gx-hidden"></div><div class="gx-keys">${opt.keys||''}</div>`;
  layer.append(hud);
  const strip=hud.querySelector('.strip');{const marks=['北','','東北','','東','','東南','','南','','西南','','西','','西北',''];let s='';for(let r=0;r<3;r++)for(const m of marks)s+=`<span class="${m.length===1?'m':''}">${m||'·'}</span>`;strip.innerHTML=s;}
  const banner=el('div','gx-banner','<span class="k"></span><strong></strong>');layer.append(banner);
  const toasts=el('div','gx-toasts');layer.append(toasts);
  const sub=el('div','gx-sub gx-hidden');layer.append(sub);
  const fade=el('div','gx-fade');layer.append(fade);
  // 選單 / 面板
  const menuEl=el('section','gx-menu gx-hidden');layer.append(menuEl);
  const panelEl=el('section','gx-panel gx-hidden');layer.append(panelEl);
  let menuItems=[],sel=0,panelClose=null;
  hud.addEventListener('click',e=>{const a=e.target.closest('[data-act]')?.dataset.act;if(a)opt.onHudAction?.(a);});
  hud.querySelector('.gx-prompt').addEventListener('click',()=>opt.onPrompt?.());

  function renderMenu(kind,items){
    menuItems=items;sel=Math.max(0,items.findIndex(i=>!i.disabled));
    const pause=kind==='pause';menuEl.className='gx-menu'+(pause?' pause':'');
    menuEl.innerHTML=`<div class="wrap">${pause?'':`<div class="emblem">${emblem}</div>`}<h1>${pause?'暫停':opt.title}</h1><div class="en">${pause?'PAUSED':opt.en}</div>${pause?'':`<p class="tag">${opt.tagline||''}</p>`}<div class="gx-list"></div><div class="foot"><span class="gx-key">↑</span><span class="gx-key">↓</span> 選擇　<span class="gx-key">Enter</span> 確認${pause?'　<span class="gx-key">Esc</span> 返回遊戲':''}</div></div>`;
    const list=menuEl.querySelector('.gx-list');
    items.forEach((it,i)=>{const b=el('button','gx-item',it.label+(it.hint?`<small>${it.hint}</small>`:''));if(it.disabled)b.disabled=true;
      b.onmouseenter=()=>{if(sel!==i){sel=i;mark();audio.play('move');}};b.onclick=()=>{audio.resume();audio.play('select');it.action();};list.append(b);});
    mark();
  }
  function mark(){menuEl.querySelectorAll('.gx-item').forEach((b,i)=>b.classList.toggle('sel',i===sel));}
  function menuKey(e){
    if(!panelEl.classList.contains('gx-hidden')){if(e.code==='Escape'){e.preventDefault();closePanel();}return true;}
    if(menuEl.classList.contains('gx-hidden'))return false;
    const n=menuItems.length;if(!n)return false;
    if(e.code==='ArrowDown'||e.code==='KeyS'){do sel=(sel+1)%n;while(menuItems[sel].disabled);mark();audio.play('move');e.preventDefault();return true;}
    if(e.code==='ArrowUp'||e.code==='KeyW'){do sel=(sel-1+n)%n;while(menuItems[sel].disabled);mark();audio.play('move');e.preventDefault();return true;}
    if(e.code==='Enter'||e.code==='Space'){audio.resume();audio.play('select');menuItems[sel].action();e.preventDefault();return true;}
    return false;
  }
  function showMenu(kind,items){renderMenu(kind,items);menuEl.classList.remove('gx-hidden');hud.classList.add('gx-hidden');document.body.classList.remove('ingame');}
  function hideMenu(){menuEl.classList.add('gx-hidden');}
  function openPanel({kicker='',title='',body,onClose,wide}){
    panelEl.innerHTML=`<div class="gx-frame"${wide?' style="width:min(1040px,95vw)"':''}><header><div><span class="kick">${kicker}</span><h2>${title}</h2></div><button class="gx-close">關閉 <span class="gx-key">Esc</span></button></header><div class="gx-body"></div></div>`;
    const b=panelEl.querySelector('.gx-body');if(typeof body==='string')b.innerHTML=body;else if(body)b.append(body);
    panelEl.querySelector('.gx-close').onclick=()=>closePanel();panelClose=onClose;panelEl.classList.remove('gx-hidden');audio.play('open');return b;
  }
  function closePanel(){if(panelEl.classList.contains('gx-hidden'))return;panelEl.classList.add('gx-hidden');audio.play('close');const f=panelClose;panelClose=null;f?.();}
  function settingsPanel(onClose){
    const b=el('div');
    const slider=(k,label,min=0,max=1,step=.05,fmt=v=>Math.round(v*100)+'%')=>{const r=el('label','gx-row',`<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${settings[k]}"><output>${fmt(settings[k])}</output>`);
      const i=r.querySelector('input'),o=r.querySelector('output');const paint=()=>i.style.setProperty('--v',((i.value-min)/(max-min)*100)+'%');paint();
      i.oninput=()=>{settings[k]=Number(i.value);o.textContent=fmt(settings[k]);paint();save();};b.append(r);};
    const seg=(k,label,opts)=>{const r=el('div','gx-row',`<span>${label}</span><div class="gx-seg"></div><output></output>`);const s=r.querySelector('.gx-seg');
      for(const [v,t] of opts){const btn=el('button',settings[k]===v?'on':'',t);btn.onclick=()=>{settings[k]=v;s.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===btn));audio.play('move');save();};s.append(btn);}b.append(r);};
    slider('master','主音量');slider('music','背景音樂');slider('sfx','音效');slider('ambience','環境音');
    slider('sens','視角靈敏度',.3,2.2,.05,v=>v.toFixed(2)+'×');
    seg('quality','畫面品質',[['auto','自動'],['low','流暢'],['medium','標準'],['high','精緻']]);
    seg('invertY','垂直視角',[[false,'一般'],[true,'反轉']]);
    seg('narration','語音介紹',[[true,'開啟'],[false,'關閉']]);
    seg('subtitles','字幕',[[true,'開啟'],[false,'關閉']]);
    openPanel({kicker:'OPTIONS',title:'設定',body:b,onClose});
  }
  function helpPanel(onClose){openPanel({kicker:'CONTROLS',title:'操作說明',body:`<div class="gx-help">${(opt.help||[]).map(([k,v])=>`<div><span>${v}</span><span>${k}</span></div>`).join('')}</div><p style="font-size:15px;line-height:1.9;margin-top:18px">${opt.helpNote||''}</p>`,onClose});}
  function codex(entries,{onClose,onGo,title='生物圖鑑',kicker='FIELD CODEX'}={}){
    const seen=entries.filter(e=>e.seen).length,hab=entries.filter(e=>e.habit).length,n=entries.length;
    const b=el('div');b.innerHTML=`<div class="gx-codex-top"><span>觀察 ${seen}/${n}</span><div class="gx-meter"><i style="width:${seen/n*100}%"></i></div><span>習性 ${hab}/${n}</span><div class="gx-meter h"><i style="width:${hab/n*100}%"></i></div></div><div class="gx-grid"></div>`;
    const grid=b.querySelector('.gx-grid');let group='';
    for(const e of entries){
      if(e.group&&e.group!==group){group=e.group;grid.append(el('div','gx-group',group));}
      const c=el('article','gx-card'+(e.seen?'':' locked'));
      c.innerHTML=`<div class="stamps"><span class="gx-stamp${e.seen?' on':''}" title="已觀察">👁</span><span class="gx-stamp${e.habit?' on':''}" title="習性發現">✦</span></div><b>${e.seen?e.name:'？？？'}</b><em>${e.seen?e.latin:'尚未觀察'}</em><div class="zone">${e.zone||''}</div>${e.habit?`<div class="habit">✦ ${e.habitName}</div>`:''}`;
      if(onGo){const go=el('button','','前往觀察');go.onclick=()=>onGo(e.id);c.append(go);}
      grid.append(c);
    }
    openPanel({kicker,title,body:b,onClose,wide:true});
  }
  function save(){try{localStorage.setItem(KEY,JSON.stringify(settings));}catch{}audio.apply();for(const f of listeners)f(settings);}
  function toast(title,text,{icon='✦',kind=''}={}){const t=el('div','gx-toast '+kind,`<div class="ic">${icon}</div><div><b>${title}</b><span>${text}</span></div>`);toasts.append(t);setTimeout(()=>t.remove(),4300);while(toasts.children.length>4)toasts.firstChild.remove();}
  let bannerTimer=0;function showBanner(k,text){banner.querySelector('.k').textContent=k;banner.querySelector('strong').textContent=text;banner.classList.add('show');clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>banner.classList.remove('show'),2600);}
  let lastZone='';
  // 字幕/旁白
  let subTimer=0;
  function subtitle(text,ms=4000){if(!settings.subtitles||!text){sub.classList.add('gx-hidden');return;}sub.textContent=text;sub.classList.remove('gx-hidden');clearTimeout(subTimer);if(ms)subTimer=setTimeout(()=>sub.classList.add('gx-hidden'),ms);}
  function goHub(){if(inHub())window.parent.postMessage({type:'museum:hub'},location.origin);else location.href='../';}
  // 手把
  function gamepad(){const pads=navigator.getGamepads?.()||[];for(const p of pads){if(!p)continue;const dz=v=>Math.abs(v)<.16?0:v;return {lx:dz(p.axes[0]),ly:dz(p.axes[1]),rx:dz(p.axes[2]),ry:dz(p.axes[3]),a:p.buttons[0]?.pressed,b:p.buttons[1]?.pressed,x:p.buttons[2]?.pressed,y:p.buttons[3]?.pressed,start:p.buttons[9]?.pressed,run:p.buttons[10]?.pressed||p.buttons[6]?.pressed,lb:p.buttons[4]?.pressed,rb:p.buttons[5]?.pressed,up:p.buttons[12]?.pressed,down:p.buttons[13]?.pressed};}return null;}
  document.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('pointerdown',()=>audio.resume(),{capture:true});addEventListener('keydown',()=>audio.resume(),{capture:true});
  // 平板：擋掉雙指縮放、雙擊放大和長按選單，避免孩子誤觸讓畫面跑掉
  for(const n of ['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
  document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault();},{passive:false});
  let lastTap=0;document.addEventListener('touchend',e=>{const t=e.timeStamp;if(t-lastTap<320&&e.target?.closest?.('button,.gx-kidbar,#touch,canvas'))e.preventDefault();lastTap=t;},{passive:false});
  document.addEventListener('contextmenu',e=>{if(e.target?.closest?.('canvas,button'))e.preventDefault();});
  return {
    settings,audio,sfx:n=>audio.play(n),onSettings:f=>listeners.push(f),
    progress(p,label){loading.querySelector('.gx-bar i').style.width=Math.round(p*100)+'%';if(label)loading.querySelector('small').textContent=label;},
    loaded(){loading.classList.add('fade');setTimeout(()=>loading.remove(),800);if(inHub())window.parent.postMessage({type:'museum:ready'},location.origin);},
    showMenu,hideMenu,menuKey,menuOpen:()=>!menuEl.classList.contains('gx-hidden'),
    openPanel,closePanel,panelOpen:()=>!panelEl.classList.contains('gx-hidden'),settingsPanel,helpPanel,codex,
    showHud(on){hud.classList.toggle('gx-hidden',!on);document.body.classList.toggle('ingame',on);},
    zone(name,hint){const z=hud.querySelector('.gx-zone');z.querySelector('strong').textContent=name;z.querySelector('small').textContent=hint||'';if(name!==lastZone){if(lastZone)showBanner(opt.zoneLabel||'AREA',name);lastZone=name;opt.onZone?.(name);}},
    stats(seen,total,habit){hud.querySelector('.seen').textContent=seen+' / '+total;hud.querySelector('.habit').textContent=habit+' / '+total;},
    compass(yaw){const deg=((-yaw*180/Math.PI)%360+360)%360;strip.style.left=`calc(50% - ${640+deg/22.5*40+20}px)`;},
    prompt(html){const p=hud.querySelector('.gx-prompt');p.classList.toggle('gx-hidden',!html);if(html&&p.dataset.h!==html){p.innerHTML=html;p.dataset.h=html;}},
    cross(hot){hud.querySelector('.gx-cross').classList.toggle('hot',!!hot);},
    toast,banner:showBanner,subtitle,fade:on=>fade.classList.toggle('on',on),goHub,gamepad,layer
  };
}
export const nextFrame=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
