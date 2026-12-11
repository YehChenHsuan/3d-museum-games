// 生物習性互動：玩家在近距離觀察時選擇工具，選對符合習性的工具，生物就會做出對應反應。
import * as T from 'three';
const clamp01=v=>Math.max(0,Math.min(1,v));
const REACT={
  approach:{fx:'heart',sound:'select'},retreat:{fx:'drop'},hop:{fx:'spark',sound:'hop'},curl:{fx:'spark'},display:{fx:'spark',sound:'discover'},
  dash:{fx:'spark'},freeze:{fx:'q'},feed:{fx:'crumb',sound:'munch'},sing:{fx:'note',sound:'sing'},glow:{fx:'glow',sound:'glow'},
  shine:{fx:'spark',sound:'glow'},puff:{fx:'puff',sound:'puff'},splash:{fx:'drop',sound:'splash'},flutter:{fx:'spark'},call:{fx:'note',sound:'call'}
};
function sprite(kind){
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.translate(32,32);
  const glow=(r,col)=>{const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();};
  if(kind==='glow')glow(30,'rgba(230,255,140,1)');
  else if(kind==='puff')glow(30,'rgba(190,205,160,.85)');
  else if(kind==='spark'){glow(18,'rgba(255,240,180,.9)');x.fillStyle='#fffbe6';x.beginPath();for(let i=0;i<8;i++){const r=i%2?5:28,a=i*Math.PI/4;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.fill();}
  else if(kind==='drop'){x.fillStyle='#bfe8ff';x.strokeStyle='#5fa8d8';x.lineWidth=3;x.beginPath();x.moveTo(0,-26);x.bezierCurveTo(18,-2,20,22,0,24);x.bezierCurveTo(-20,22,-18,-2,0,-26);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.ellipse(-6,6,4,7,0,0,7);x.fill();}
  else if(kind==='heart'){x.fillStyle='#ff8fa8';x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(0,22);x.bezierCurveTo(-30,0,-22,-26,0,-10);x.bezierCurveTo(22,-26,30,0,0,22);x.fill();x.stroke();}
  else if(kind==='crumb'){x.fillStyle='#e7b45a';x.strokeStyle='#8a5a1c';x.lineWidth=3;x.beginPath();x.arc(0,0,16,0,7);x.fill();x.stroke();x.fillStyle='#fff5cc';x.beginPath();x.arc(-5,-5,5,0,7);x.fill();}
  else if(kind==='leaf'){x.rotate(-.6);x.fillStyle='#8cc65a';x.strokeStyle='#3e6b25';x.lineWidth=3;x.beginPath();x.ellipse(0,0,12,26,0,0,7);x.fill();x.stroke();x.beginPath();x.moveTo(0,-24);x.lineTo(0,24);x.stroke();}
  else if(kind==='fly'){x.fillStyle='rgba(230,240,255,.8)';x.beginPath();x.ellipse(-9,-10,9,14,-.5,0,7);x.ellipse(9,-10,9,14,.5,0,7);x.fill();x.fillStyle='#2b2620';x.beginPath();x.ellipse(0,4,8,14,0,0,7);x.fill();x.fillStyle='#b33';x.beginPath();x.arc(-4,-9,3,0,7);x.arc(4,-9,3,0,7);x.fill();}
  else if(kind==='fish'){x.rotate(-.3);x.fillStyle='#9fc3d6';x.strokeStyle='#3d6a80';x.lineWidth=3;x.beginPath();x.ellipse(-4,0,20,10,0,0,7);x.fill();x.stroke();x.beginPath();x.moveTo(14,0);x.lineTo(28,-11);x.lineTo(28,11);x.closePath();x.fill();x.stroke();x.fillStyle='#123';x.beginPath();x.arc(-15,-2,2.6,0,7);x.fill();}
  else if(kind==='hay'){x.strokeStyle='#d9b45a';x.lineWidth=3;for(let i=0;i<9;i++){x.beginPath();x.moveTo(-22+i*5,22);x.lineTo(-10+i*3,-24+i%3*4);x.stroke();}x.strokeStyle='#8a6a26';x.lineWidth=4;x.beginPath();x.moveTo(-20,4);x.lineTo(20,4);x.stroke();}
  else if(kind==='fruit'){x.fillStyle='#e2553f';x.strokeStyle='#7a2116';x.lineWidth=3;x.beginPath();x.arc(0,4,19,0,7);x.fill();x.stroke();x.fillStyle='#ffd2c4';x.beginPath();x.ellipse(-7,-3,5,7,-.5,0,7);x.fill();x.strokeStyle='#5b3b1a';x.beginPath();x.moveTo(0,-14);x.lineTo(3,-25);x.stroke();x.fillStyle='#6db04a';x.beginPath();x.ellipse(10,-20,8,4,-.5,0,7);x.fill();}
  else if(kind==='light'){glow(31,'rgba(255,250,200,1)');}
  else{x.font='900 46px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=6;x.strokeStyle='#1d1406';
    const ch={note:'♪',q:'?',bang:'!',dots:'…'}[kind]||'✦';x.fillStyle=kind==='q'?'#ffd7a8':'#fff2b8';x.strokeText(ch,0,2);x.fillText(ch,0,2);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
export function createHabits({scene,camera,shell,tools,catalog,sites,storageKey,getTarget,unit=.2,maxRoot=4,game,voice}){
  const say=(k,t)=>voice?.say(k,t);
  const textures={},mats={};
  const mat=k=>mats[k]??=new T.SpriteMaterial({map:textures[k]??=sprite(k),transparent:true,depthWrite:false,blending:k==='glow'||k==='light'?T.AdditiveBlending:T.NormalBlending});
  const parts=[],active=[],roots=new Map();
  const light=new T.PointLight('#e9ff9c',0,unit*40,1.6);scene.add(light);
  let done;try{done=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]'));}catch{done=new Set();}
  const byId=Object.fromEntries(catalog.map(([id,tool,react,name,text,hint])=>[id,{id,tool,react,name,text,hint}]));
  // 介面：生物卡＋工具列
  const card=document.createElement('aside');card.className='gx-specimen gx-hidden';shell.layer.append(card);
  const bar=document.createElement('div');bar.className='gx-tools gx-hidden';bar.innerHTML='<span class="lbl">觀察工具</span>';shell.layer.append(bar);
  const back=document.createElement('button');back.className='gx-close gx-back gx-hidden';back.innerHTML='✕ 結束觀察 <span class="gx-key">Esc</span>';shell.layer.append(back);
  tools.forEach((t,i)=>{const b=document.createElement('button');b.className='gx-tool';b.dataset.tool=t.id;b.title=t.name+'：'+t.desc;b.innerHTML=`<span class="n">${i+1}</span><span class="ic">${t.icon}</span><span class="t">${t.name}</span>`;b.onclick=()=>use(t.id);bar.append(b);});
  let current=null,busy=0,wrong=null;
  function render(){
    if(!current)return;const s=current,h=byId[s.id],ok=done.has(s.id);
    card.innerHTML=`<span class="k">${s.zone||'SPECIMEN'}</span><h2>${s.name}</h2><em>${s.latin}</em><p>${s.note}</p>`+
     (h?`<div class="gx-habit${ok?' done':''}">${ok?`<b>✦ 習性：${h.name}</b><br>${h.text}`:`<b>✦ 習性未解鎖</b><br>從下方工具列挑一樣東西，看看牠會不會有反應。${wrong===s.id?`<br><span class="hint">線索：${h.hint}</span>`:''}`}</div>`:'');
  }
  function show(site){current=site;wrong=null;render();say('intro:'+site.id,site.name+'。'+(site.note||''));card.classList.remove('gx-hidden');bar.classList.remove('gx-hidden');back.classList.remove('gx-hidden');}
  function hide(){if(current)voice?.stop();current=null;card.classList.add('gx-hidden');bar.classList.add('gx-hidden');back.classList.add('gx-hidden');}
  back.onclick=()=>shell.onBack?.();
  function findRoot(id){
    if(roots.has(id))return roots.get(id);
    let tagged=null;scene.traverse(o=>{if(!tagged&&o.userData?.habitId===id)tagged=o;});
    if(tagged){const b=new T.Box3().setFromObject(tagged),v=b.getSize(new T.Vector3());const f={obj:tagged,size:Math.max(.05,Math.max(v.x,v.y,v.z)/2)};roots.set(id,f);return f;}
    const p=getTarget(id);if(!p)return null;let best=null,bd=Infinity;const box=new T.Box3(),size=new T.Vector3();
    for(const o of scene.children){
      if(!(o.isGroup||o.isMesh)||o===light||!o.visible)continue;
      box.setFromObject(o);if(box.isEmpty())continue;box.getSize(size);const span=Math.max(size.x,size.y,size.z);if(span>maxRoot)continue;
      const d=box.distanceToPoint(p);if(d<bd){bd=d;best={obj:o,size:Math.max(.05,span/2)};}
    }
    const found=best&&bd<unit*3?best:null;if(found)roots.set(id,found);return found;
  }
  function burst(kind,at,n,{speed=1,up=1,life=1.4,size=1,spread=1}={}){
    for(let i=0;i<n;i++){
      const s=new T.Sprite(mat(kind));const k=unit*(.55+Math.random()*.4)*size;s.scale.set(k,k,k);s.position.copy(at);
      s.userData={v:new T.Vector3((Math.random()-.5)*unit*3*spread*speed,unit*(1.5+Math.random()*2.5)*up*speed,(Math.random()-.5)*unit*3*spread*speed),life,age:0,base:k,grav:kind==='drop'||kind==='crumb'||kind==='fruit'||kind==='hay'||kind==='fish'?unit*9:kind==='glow'||kind==='note'||kind==='heart'?-unit*.6:unit*2};
      scene.add(s);parts.push(s);
    }
  }
  function projectile(kind,from,to,dur=.55,n=5){
    for(let i=0;i<n;i++){const s=new T.Sprite(mat(kind));const k=unit*.6;s.scale.set(k,k,k);s.position.copy(from);
      s.userData={from:from.clone(),to:to.clone().add(new T.Vector3((Math.random()-.5)*unit,(Math.random()-.5)*unit,(Math.random()-.5)*unit)),dur:dur+i*.06,age:-i*.05,base:k,arc:unit*2.2};scene.add(s);parts.push(s);}
  }
  function use(toolId){
    if(!current||busy>performance.now())return;const tool=tools.find(t=>t.id===toolId);if(!tool)return;
    const id=current.id,h=byId[id];const target=getTarget(id)?.clone();if(!target)return;
    const btn=bar.querySelector(`[data-tool="${toolId}"]`);btn?.classList.remove('used');void btn?.offsetWidth;btn?.classList.add('used');
    shell.sfx(tool.sound||'tool');busy=performance.now()+1400;
    const from=camera.position.clone().add(new T.Vector3(0,-unit*1.2,0).add(camera.getWorldDirection(new T.Vector3()).multiplyScalar(unit*3)));
    if(tool.fx)projectile(tool.fx,from,target,.6,tool.n??5);
    const delay=tool.id==='still'?1100:650;
    setTimeout(()=>{
      if(!current||current.id!==id)return;
      const ok=h&&h.tool===toolId;
      if(ok){
        const first=!done.has(id);done.add(id);try{localStorage.setItem(storageKey,JSON.stringify([...done]));}catch{}
        react(id,h.react);shell.sfx('success');burst('bang',target.clone().add(new T.Vector3(0,unit*2.2,0)),1,{speed:.15,life:1.6,size:1.6});
        shell.toast(first?'習性發現':'再次互動',current.name+'・'+h.name,{icon:'✦'});say('habit:'+id,'成功了！'+current.name+'的習性是「'+h.name+'」。'+h.text);
        if(first&&done.size===sites.length)setTimeout(()=>shell.toast('全部達成','所有生物的習性都發現了！',{icon:'🏆'}),1200);
        shell.onHabit?.(id,first);
      }else{
        wrong=id;shell.sfx('fail');burst('q',target.clone().add(new T.Vector3(0,unit*2,0)),1,{speed:.12,life:1.4,size:1.4});
        react(id,'freeze',1.1,false);shell.toast('沒有反應',(current.name)+'好像不太在意'+tool.name+'。',{icon:'?',kind:'bad'});if(h)say('hint:'+id,current.name+'好像沒有反應。小提示：'+h.hint);
      }
      render();
    },delay);
  }
  function react(id,kind,dur=3.2,fx=true){
    const r=findRoot(id),def=REACT[kind]||{};const t0=performance.now();
    if(fx&&def.sound)setTimeout(()=>shell.sfx(def.sound),120);
    for(let i=active.length-1;i>=0;i--)if(active[i].id===id)active.splice(i,1);
    active.push({id,kind,root:r?.obj,size:r?.size??unit*2,t0,dur:dur*1000,fx:fx?def.fx:null,next:0});
  }
  const tmp=new T.Vector3(),toCam=new T.Vector3();
  function update(dt){
    const now=performance.now();
    for(let i=parts.length-1;i>=0;i--){const s=parts[i],u=s.userData;u.age+=dt;
      if(u.to){const k=clamp01(u.age/u.dur);s.visible=u.age>=0;s.position.lerpVectors(u.from,u.to,k);s.position.y+=Math.sin(Math.PI*k)*u.arc;if(k>=1){scene.remove(s);parts.splice(i,1);}continue;}
      u.v.y-=u.grav*dt;s.position.addScaledVector(u.v,dt);const k=u.age/u.life;s.material.opacity=1;s.scale.setScalar(u.base*(k<.15?k/.15:1));
      if(k>.7)s.scale.multiplyScalar(Math.max(0,(1-k)/.3));if(k>=1){scene.remove(s);parts.splice(i,1);}}
    let glow=0;
    for(let i=active.length-1;i>=0;i--){const a=active[i],k=(now-a.t0)/a.dur;if(k>=1){active.splice(i,1);continue;}
      if(a.fx&&now>a.next){const p=getTarget(a.id);if(p){burst(a.fx,p.clone().add(tmp.set(0,a.size*.6,0)),a.fx==='glow'?2:1,{speed:.8,life:1.3});a.next=now+(a.kind==='glow'?120:260);}}
      if(a.kind==='glow'){glow=Math.max(glow,Math.sin(Math.PI*k)*(.6+.4*Math.sin(now/90)));const p=getTarget(a.id);if(p)light.position.copy(p).add(tmp.set(0,unit,0));}
    }
    light.intensity=glow*unit*90;
  }
  // 在渲染前疊加反應動作，渲染後還原，避免干擾各生物原本的動畫
  const saved=[];
  function apply(){
    const now=performance.now();saved.length=0;
    for(const a of active){const o=a.root;if(!o)continue;const k=clamp01((now-a.t0)/a.dur),e=Math.sin(Math.PI*k),s=a.size;
      saved.push([o,o.position.clone(),o.rotation.clone(),o.scale.clone()]);
      toCam.copy(camera.position).sub(o.position);toCam.y=0;if(toCam.lengthSq()>1e-6)toCam.normalize();
      const side=tmp.set(-toCam.z,0,toCam.x);o.rotation.reorder('YXZ');
      switch(a.kind){
        case 'approach':o.position.addScaledVector(toCam,s*.9*e);o.position.y+=s*.15*Math.abs(Math.sin(k*Math.PI*6))*e;break;
        case 'retreat':o.position.addScaledVector(toCam,-s*1.2*e);o.scale.multiplyScalar(1-.18*e);break;
        case 'hop':o.position.y+=s*1.4*Math.abs(Math.sin(k*Math.PI*3))*(1-k*.4);break;
        case 'curl':o.scale.set(o.scale.x*(1+.18*e),o.scale.y*(1-.45*e),o.scale.z*(1-.25*e));o.rotation.z+=.35*e*Math.sin(k*Math.PI*2);break;
        case 'display':o.scale.multiplyScalar(1+.2*e);o.rotation.x-=.32*e;break;
        case 'dash':o.position.addScaledVector(side,s*.9*Math.sin(k*Math.PI*5)*e);o.position.addScaledVector(toCam,-s*.5*e);break;
        case 'freeze':o.rotation.z+=.09*Math.sin(k*60)*(1-k);break;
        case 'feed':o.rotation.x+=.28*e*Math.abs(Math.sin(k*Math.PI*6));o.position.y-=s*.06*e;break;
        case 'flutter':o.position.y+=s*.6*e+s*.15*Math.sin(k*40);o.rotation.z+=.2*Math.sin(k*30)*e;break;
        case 'splash':o.position.y+=s*.25*Math.abs(Math.sin(k*Math.PI*4))*e;o.rotation.z+=.15*Math.sin(k*25)*e;break;
        default:o.position.y+=s*.22*Math.abs(Math.sin(k*Math.PI*4))*e;o.scale.multiplyScalar(1+.06*e);
      }
    }
  }
  function restore(){for(const [o,p,r,s] of saved){o.position.copy(p);o.rotation.copy(r);o.scale.copy(s);}saved.length=0;}
  function key(code){const m=/^Digit([1-9])$/.exec(code)||/^Numpad([1-9])$/.exec(code);if(!m||!current)return false;const t=tools[m[1]-1];if(t){use(t.id);return true;}return false;}
  return {show,hide,use,key,update,apply,restore,done,info:id=>byId[id],get current(){return current;},cycle(d){const i=(tools.findIndex(t=>bar.querySelector('.sel')?.dataset.tool===t.id)+d+tools.length)%tools.length;bar.querySelectorAll('.gx-tool').forEach((b,j)=>b.classList.toggle('sel',j===i));return tools[i].id;},selected:()=>bar.querySelector('.sel')?.dataset.tool};
}
