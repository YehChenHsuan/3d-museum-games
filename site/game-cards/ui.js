{ // 網頁操作：分頁解鎖、拖曳、拍照、複製。資料和畫圖都在 core.js、data.js、tools.js。
const C=Core, $=id=>document.getElementById(id), KEY='game-cards-workshop-v1';
const inClaude=typeof (window.claude&&window.claude.use)==='function';
const saver=inClaude?window.claude.use('downloads').catch(()=>null):null;
const el=(t,p={},...kids)=>{const e=document.createElement(t);for(const [k,v] of Object.entries(p)){if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='style')e.style.cssText=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k in e&&k!=='list')e[k]=v;else e.setAttribute(k,v);}for(const x of kids)if(x!=null&&x!==false)e.append(x);return e;};
const clear=e=>{while(e.firstChild)e.removeChild(e.firstChild);return e;};
const TABS=['認識玩法','下載列印','排卡拍照','請 AI 寫規格','做出遊戲','試玩修改'];
const SHORT=['認識','列印','排卡','寫規格','做遊戲','試玩'];
const fresh=()=>({tab:0,open:0,done:[],quiz:[null,null,null],way:'',printed:false,st:C.newState('starter'),cat:'B',easy:true,saved:false,copied:{},spec:'',lite:false,keep:'',cut:'',change:'',built:false,checks:[],fix:'',good:'',why:''});
let S=fresh(), undo=[], sel=0, own=null, shot=null, all=false;

/* ---------- 儲存 ---------- */
function load(d){try{const o=d&&d.st?d:JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.st){S={...fresh(),...o};if(!C.MATS[S.st.mat])S.st.mat='starter';S.st.items=(S.st.items||[]).filter(i=>C.get(S.st,i.k));}}catch(e){}}
let tm;const keep=()=>{clearTimeout(tm);tm=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}},150);};
let tt;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3200);}
function ask(t,yes){$('askt').textContent=t;$('ask').showModal();$('asky').onclick=()=>{$('ask').close();yes();};}

/* ---------- 圖片 ---------- */
const img={emoji:null,pics:{}}, wait={};
const pic=(src)=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;});
function needPic(k){return wait[k]||(wait[k]=pic(`img/${k}.jpg`).then(i=>{if(i)img.pics[k]=i;}));}
const ready=ks=>Promise.all([wait.emoji,...ks.filter(k=>C.CARD[k]&&C.CARD[k].p).map(needPic)]);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function cardCanvas(c,s=1.4){const [w,h]=C.size(c),v=mk(Math.round(w*s),Math.round(h*s)),d=()=>{if(v.width<2)return;const g=v.getContext('2d');g.clearRect(0,0,v.width,v.height);C.drawCard(g,c,0,0,s,img);};
  if((c.p&&!img.pics[c.k])||!img.emoji)ready([c.k]).then(d);d();return v;}

/* ---------- 存檔、複製 ---------- */
async function saveBlob(b,name){
  if(inClaude){const d=await saver;if(!d){toast('這個畫面不能下載，請長按或按右鍵存圖片');return false;}
    try{await d.save({filename:name,data:b});return true;}catch(e){toast(e&&e.code==='declined'?'沒有下載':'這個畫面現在不能下載，請換電腦瀏覽器再試');return false;}}
  const u=URL.createObjectURL(b),a=el('a',{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);return true;
}
async function copyText(t,id){
  let ok=false;try{await navigator.clipboard.writeText(t);ok=true;}catch(e){const a=el('textarea',{style:'position:fixed;opacity:0'});a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy');}catch(x){}a.remove();}
  toast(ok?'複製好了，可以去貼上':'沒有複製成功，請自己選取文字再複製');if(ok&&id){S.copied[id]=1;gates();keep();}return ok;
}

/* ---------- 分頁和關卡 ---------- */
const chosen=()=>own||S.st.items.length>=4;
const GATE=[
 ()=>[[S.quiz.every((a,i)=>a===QUIZ[i].a),'三個小問題都答對']],
 ()=>[[!!S.way,'選好要用實體卡、線上排卡，還是兩種都用'],...(S.way==='real'||S.way==='both'?[[S.printed,'卡片印好、剪好了']]:[])],
 ()=>[[!!chosen(),'桌上至少有 4 張卡，或選好自己拍的照片'],[!!shot||S.saved,'拍好照片'],[S.saved,'把照片存起來']],
 ()=>[[!!S.copied.spec||S.lite,'複製提示詞，和照片一起傳給 AI'],[S.lite||S.spec.trim().length>=40,'把 AI 寫的規格貼回來，或勾選直接用卡片產生']],
 ()=>[[!!S.copied.build,'複製做遊戲的提示詞'],[S.built,'遊戲做出來了，可以打開玩']],
 ()=>[[CHECKS.every((_,i)=>S.checks[i]),'試玩檢查都打勾'],[!S.fix||!!S.copied.fix,'選了修改卡，就要複製修改提示詞']]
];
function gates(){
  TABS.forEach((_,i)=>{const g=clear($('g'+i)),L=GATE[i](),ok=L.every(x=>x[0]);
    g.append(el('h2',{},`第 ${i+1} 關的任務`),el('ul',{},...L.map(([y,t])=>el('li',{class:y?'y':''},el('i',{'aria-hidden':'true'},y?'✓':''),el('span',{},t,y?el('span',{style:'position:absolute;clip-path:inset(50%)'},'（完成）'):null)))),
      el('button',{class:'btn',type:'button',id:'next'+i,disabled:!ok,onclick:()=>finish(i)},ok?(i<5?`完成，打開「${TABS[i+1]}」`:'完成全部關卡'):'任務還沒完成'));});
}
function finish(i){S.done[i]=1;if(i<5){S.open=Math.max(S.open,i+1);go(i+1);}else{tabs();$('end').hidden=false;$('end').scrollIntoView({behavior:'smooth',block:'center'});keep();}}
function tabs(){
  const t=clear($('tabs'));TABS.forEach((n,i)=>{const lock=i>S.open,done=!!S.done[i];
    t.append(el('button',{type:'button',role:'tab',id:'t'+i,class:lock?'lock':done?'done':'','aria-selected':String(S.tab===i),'aria-controls':'p'+i,'aria-disabled':lock?'true':null,tabIndex:S.tab===i?0:-1,'aria-label':`第 ${i+1} 關 ${n}${lock?'，還沒打開':done?'，已完成':''}`,
      onclick:()=>lock?toast(`先完成「${TABS[S.open]}」，才能打開這一關`):go(i),onkeydown:e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const j=(i+d+6)%6;$('t'+j).focus();}}},
      el('i',{'aria-hidden':'true'},done?'✓':String(i+1)),el('span',{},SHORT[i])));});
}
function go(i){S.tab=i;tabs();TABS.forEach((_,j)=>{$('p'+j).hidden=j!==i;});refresh();window.scrollTo(0,0);try{$('p'+i).focus({preventScroll:true});}catch(e){}keep();}
function refresh(){if(S.tab===2)board();if(S.tab===3)specTab();if(S.tab===4)buildTab();if(S.tab===5)fixTab();gates();}

/* ---------- 第 1 關 ---------- */
const QUIZ=[{q:'想決定「故事發生在哪裡」，要選哪一類卡？',o:['主題世界','遊戲目標','操作畫面'],a:0},{q:'想決定「怎樣才算贏」，要選哪一類卡？',o:['遊戲角色','遊戲目標','美術風格'],a:1},{q:'「陷阱」「如果…就」「暫停 3 秒」排在一起，是什麼意思？',o:['暫停以後會出現陷阱','遊戲裡只有 3 個陷阱','踩到陷阱，就會停 3 秒'],a:2}];
const hold=(id,fn)=>{const q=()=>{const b=$(id);return b.querySelectorAll?[...b.querySelectorAll('button')]:[];},n=q().indexOf(document.activeElement);fn();const e=n<0?null:q()[n];if(e)e.focus({preventScroll:true});}; // 重畫按鈕後，鍵盤焦點留在原位
function quiz(){const b=clear($('quiz'));QUIZ.forEach((q,i)=>b.append(el('fieldset',{},el('legend',{},`${i+1}. ${q.q}`),el('div',{class:'opts'},...q.o.map((t,j)=>{const on=S.quiz[i]===j;return el('button',{type:'button',class:'opt'+(on?(j===q.a?' right':' wrong'):''),'aria-pressed':String(on),onclick:()=>{S.quiz[i]=j;toast(j===q.a?'答對了！':'再想想看，可以再選一次');hold('quiz',quiz);gates();keep();}},(on?(j===q.a?'✓ ':'✗ '):'')+t);})))));}
const GROUPS=[['給誰玩、在哪裡玩','WYP'],['玩什麼、怎樣贏','ABCDESX'],['怎麼玩','FGHIN'],['學什麼、做成什麼樣子','JKLMV'],['排好以後和試玩以後','TR']];
const L=(l)=>el('span',{class:'L',style:`background:${C.CAT[l].c}`},l);
function intro(){
  const g=clear($('groups'));GROUPS.forEach(([t,ls])=>g.append(el('div',{},el('h3',{},t),...[...ls].map(l=>{const cs=C.D.CARDS.filter(c=>c.L===l),ex=l==='S'?[cs[0],cs[4],cs[8]]:cs.slice(0,3);return el('div',{class:'cat'},L(l),el('div',{},el('b',{},C.CAT[l].n),'　'+C.CAT[l].q,el('small',{},`例如：${ex.map(c=>c.w).join('、')}`)));}))));
  const a=clear($('ages'));[['入門 7–8 歲','PBCDENLM','1 組','有「入門」標籤的黃色卡，設備卡由大人先選'],['進階 9–10 歲','PBCDESXGINLM','2 組','沒有「高手」標籤的卡'],['高手 11–12 歲','WYPBCDESXFGHIJKNLMV','3 組','全部的卡']].forEach(r=>a.append(el('tr',{},el('td',{},r[0]),el('td',{},el('div',{class:'chips'},...[...r[1]].map(L))),el('td',{},'連接卡 '+r[2]),el('td',{},r[3]))));
  const row=(c,ks,o={})=>{const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,c.width,c.height);}ks.forEach(([k,x,y,s,r])=>{const cd=C.CARD[k],[w,h]=C.size(cd);g.save();g.translate(x,y);g.rotate((r||0)*Math.PI/180);g.shadowColor='rgba(20,20,60,.3)';g.shadowBlur=16;g.shadowOffsetY=6;g.fillStyle='#fff';g.fillRect(-w*s/2+8,-h*s/2+8,w*s-16,h*s-16);g.shadowColor='transparent';C.drawCard(g,cd,-w*s/2,-h*s/2,s,img);g.restore();});};
  const l3=clear($('links3'));[['D-03','T-01','C-02','故事在外太空，所以主角選太空人。'],['C-07','T-02','E-03','有了農場，才有作物可以收集。'],['I-02','T-03','I-10','踩到陷阱會停住，這就是一條規則。']].forEach(([a,t,b,why])=>{const c=mk(760,250);c.setAttribute('role','img');const st={custom:{}},txt=C.relText(st,{left:{k:a},link:{k:t},right:{k:b}});c.setAttribute('aria-label',txt);l3.append(el('div',{},c,el('p',{},el('b',{},txt),'。'+why)));ready([a,b]).then(()=>row(c,[[a,130,125,1],[t,380,125,1],[b,630,125,1]]));});
  ready(['M-06','M-01']).then(()=>{
    row($('fan'),[['B-11',190,370,1.42,-13],['M-06',960,345,1.22,12],['C-06',400,335,1.42,-6],['E-03',800,335,1.42,6],['D-05',600,315,1.55,0]]);
    row($('sc0'),[['B-11',250,320,1.35,-8],['D-05',710,320,1.35,8],['C-06',480,295,1.45,0]],{bg:'#DCE8F7'});
    row($('sc2'),[['I-02',175,300,1.25],['T-03',480,300,1.25],['I-10',785,300,1.25]],{bg:'#FFE9AE'});
    const st=C.newState('starter');C.demo(st);const s1=$('sc1'),g=s1.getContext('2d');g.save();g.scale(960/1050,960/1050);C.drawMat(g,st);C.drawItems(g,st,img);g.restore();
    const p=C.photo(mk,st,img),g3=$('sc3').getContext('2d');g3.fillStyle='#CFC7F2';g3.fillRect(0,0,960,600);g3.save();g3.translate(480,320);g3.rotate(-.05);g3.shadowColor='rgba(20,20,60,.35)';g3.shadowBlur=24;g3.drawImage(p,-250,-290,500,500*p.height/p.width);g3.restore();
  });
}

/* ---------- 第 2 關 ---------- */
const FILES=[['starter-pack.pdf','入門包','30 張卡、連接卡、設備卡和入門組合墊','PDF，3 頁','先印這個'],['worksheet.pdf','學習單','第 1 頁給 7–8 歲，第 2、3 頁給 9–12 歲','PDF，3 頁','先印第 1 頁'],['keyword-cards.pdf','關鍵字詞卡與組合墊','228 張字詞卡、連接卡和兩張組合墊','PDF，13 頁'],['art-cards.pdf','美術風格卡與場景圖卡','19 張風格卡、23 張場景卡，還有空白卡','PDF，4 頁'],['guide.pdf','玩法說明','給老師的完整說明和四個範例','PDF，11 頁'],['card-template.pptx','擴充卡片範本','用 PowerPoint 改字，自己增加卡片','PowerPoint，19 頁'],['prompts.txt','提示詞（複製用）','這個網頁上的提示詞文字檔','文字檔']];
function filesTab(){
  const f=clear($('files'));FILES.forEach(([u,n,d,m,b])=>f.append(el('div',{class:'file'},u.endsWith('.txt')?el('div',{class:'L',style:'width:104px;max-width:100%;height:104px;border-radius:12px;background:#1f1a3d;font-size:22px'},'提示詞'):el('img',{src:`img/doc-${u.split('.')[0]}.jpg`,alt:'',loading:'lazy'}),el('div',{},el('h3',{},n,b?el('span',{class:'badge'},b):null),el('p',{},d),el('small',{},m),el('div',{class:'btns'},
    inClaude?el('button',{class:'btn',type:'button',onclick:async e=>{const t=e.currentTarget;t.disabled=true;try{const r=await fetch('files/'+u);if(!r.ok)throw 0;if(await saveBlob(await r.blob(),n+'.'+u.split('.')[1]))toast('下載好了');}catch(x){toast('檔案讀不到，請重新整理再試一次');}t.disabled=false;}},'下載'):el('a',{class:'btn',href:'files/'+u,download:n+'.'+u.split('.')[1]},'下載'),
    !inClaude&&u.endsWith('.pdf')?el('a',{class:'btn alt',href:'files/'+u,target:'_blank',rel:'noopener'},'打開列印'):null)))));
  ways();
}
function ways(){const w=clear($('ways'));[['real','印出實體卡','全班圍著桌子一起排，再用手機拍照'],['web','線上排卡','用滑鼠或手指拖曳，不用列印'],['both','兩種都用','先排實體卡，再到線上排一次，字更清楚']].forEach(([k,t,d])=>w.append(el('button',{type:'button',class:'opt','aria-pressed':String(S.way===k),onclick:()=>{S.way=k;hold('ways',ways);gates();keep();}},el('b',{},t),d)));$('printedrow').hidden=!S.way||S.way==='web';}

/* ---------- 第 3 關：桌面 ---------- */
const M=()=>C.MATS[S.st.mat], push=()=>{undo.push(JSON.stringify(S.st));if(undo.length>40)undo.shift();};
const changed=()=>{shot=null;S.saved=false;$('saved').checked=false;$('shot').hidden=true;board();gates();keep();};
let matSig='', bg=null; const face=new Map(); // 桌面和卡片的畫布重複使用，平板比較不會記憶體不足
function board(){
  const b=$('board'),m=M();b.style.aspectRatio=`${m.w}/${m.h}`;b.style.maxWidth=m.w>m.h?'none':'800px';
  clear(b);if(!bg||bg.width!==m.w||bg.height!==m.h){if(bg)bg.width=bg.height=1;bg=mk(m.w,m.h);}C.drawMat(bg.getContext('2d'),S.st);b.append(bg);
  const on=new Set(S.st.items.map(faceKey));for(const [k,c] of face)if(!on.has(k)){c.width=c.height=1;face.delete(k);}
  for(const i of S.st.items) b.append(itemEl(i));
  $('mat').value=S.st.mat;if($('title').value!==S.st.title)$('title').value=S.st.title;
  const hid=C.covered(S.st),n=S.st.items.length,miss=C.missing(S.st),rel=C.relations(S.st);
  $('hint').textContent=!n?'桌上還沒有卡片。點左邊（手機在下面）的卡片放上來。':`${hid.length?`注意：${hid.join('、')} 被別張卡蓋住了，AI 會讀不到，請移開。`:''}桌上有 ${n} 張卡。${miss.length?'還可以放：'+miss.join('、')+'。':'必要的類別都有了。'}${rel.length?'關係：'+rel.map(r=>C.relText(S.st,r)).join('；')+'。':'找兩張有關係的卡，中間放一張連接卡（T）。'}`;
  for(const id of ['rot','del'])$(id).disabled=!S.st.items.some(i=>i.id===sel);$('undo').disabled=!undo.length;$('clear').disabled=!n;
  palette();
}
const faceKey=i=>`${i.id}|${i.k}|${M().w>1500}`;
const faceOf=(i,c)=>{const k=faceKey(i);if(!face.has(k))face.set(k,cardCanvas(c,M().w>1500?1.1:1.4));return face.get(k);};
const pct=(e,i)=>{const m=M(),[w]=C.size(C.get(S.st,i.k));e.style.left=i.x/m.w*100+'%';e.style.top=i.y/m.h*100+'%';e.style.width=w/m.w*100+'%';e.style.transform=`translate(-50%,-50%) rotate(${i.r||0}deg)`;};
function itemEl(i){
  const c=C.get(S.st,i.k),e=el('div',{class:'item'+(i.id===sel?' sel':''),tabIndex:0,role:'button','aria-label':`${c.custom?'自訂卡':c.k} ${c.w}，用方向鍵移動，按 Delete 拿掉`},faceOf(i,c));pct(e,i);
  let d=null;
  e.addEventListener('pointerdown',v=>{if(v.button)return;v.preventDefault();try{e.setPointerCapture(v.pointerId);}catch(x){}const r=$('board').getBoundingClientRect();d={x:v.clientX,y:v.clientY,ox:i.x,oy:i.y,k:M().w/r.width,r,moved:false,snap:JSON.stringify(S.st)};e.classList.add('drag');});
  e.addEventListener('pointermove',v=>{if(!d)return;const dx=v.clientX-d.x,dy=v.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<6)return;d.moved=true;i.x=d.ox+dx*d.k;i.y=d.oy+dy*d.k;pct(e,i);});
  const end=v=>{if(!d)return;const q=d;d=null;e.classList.remove('drag');sel=i.id;
    if(!q.moved){S.st.items.push(...S.st.items.splice(S.st.items.indexOf(i),1));board();return;}
    undo.push(q.snap);const r=q.r,out=v.clientX<r.left-20||v.clientX>r.right+20||v.clientY<r.top-20||v.clientY>r.bottom+20;
    if(v.type==='pointerup'&&out){drop(i);return;}C.settle(S.st,i);S.st.items.push(...S.st.items.splice(S.st.items.indexOf(i),1));changed();};
  e.addEventListener('pointerup',end);e.addEventListener('pointercancel',end);
  e.addEventListener('keydown',v=>{const s={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[v.key];if(s){v.preventDefault();push();sel=i.id;const m=M();i.x=Math.min(m.w-60,Math.max(60,i.x+s[0]));i.y=Math.min(m.h-60,Math.max(60,i.y+s[1]));changed();refocus();}else if(v.key==='Delete'||v.key==='Backspace'){v.preventDefault();push();drop(i);}else if(v.key==='Enter'||v.key===' '){v.preventDefault();sel=i.id;board();refocus();}});
  e._id=i.id;return e;
}
function refocus(){for(const e of $('board').children)if(e._id===sel)e.focus({preventScroll:true});}
function drop(i){S.st.items=S.st.items.filter(x=>x!==i);if(sel===i.id)sel=0;changed();}
function put(k,x,y){if(C.has(S.st,k)){toast('這張卡已經在桌上了');return;}const was=JSON.stringify(S.st),it=C.add(S.st,k,x,y);if(!it){toast('桌上放滿了，請換成空白大桌面，或先拿掉幾張');return;}undo.push(was);sel=it.id;changed();}
function palette(){
  const q=$('find').value.trim().toLowerCase(),cs=clear($('cats'));
  for(const c of C.D.CATS){if(S.easy&&!C.D.CARDS.some(k=>k.L===c.L&&(k.t===1||c.L==='T')))continue;cs.append(el('button',{type:'button',class:'L',style:`background:${c.c}`,'aria-label':`${c.L} ${c.n}`,title:c.n,'aria-pressed':String(!q&&S.cat===c.L),onclick:()=>{S.cat=c.L;$('find').value='';hold('cats',palette);$('cards').scrollTop=0;$('cards').scrollLeft=0;keep();}},c.L));}
  const cat=C.CAT[S.cat];$('catname').textContent=q?`找「${$('find').value.trim()}」`:`${cat.n}：${cat.q}`;
  const list=C.D.CARDS.concat(Object.values(S.st.custom)).filter(c=>q?(c.w+c.d+c.e+c.k).toLowerCase().includes(q):c.L===S.cat&&(!S.easy||c.t===1||c.L==='T'||c.custom));
  const sig=JSON.stringify([q,S.cat,S.easy,list.length,Object.keys(S.st.custom)]),box=$('cards');
  if(sig!==matSig){matSig=sig;clear(box);list.forEach(c=>box.append(palCard(c)));if(!list.length)box.append(el('p',{},'找不到這張卡。可以按「自己做一張卡」。'));}
  for(const e of box.children)if(e._k)e.classList.toggle('used',C.has(S.st,e._k));
}
function palCard(c){
  const e=el('button',{type:'button',class:'pc'+(c.p?' pic':''),'aria-label':`放上 ${c.w}`},cardCanvas(c,1));e._k=c.k;let d=null,skip=false;
  e.addEventListener('click',()=>{if(skip){skip=false;return;}put(c.k);});
  e.addEventListener('pointerdown',v=>{if(v.button)return;skip=false;d={x:v.clientX,y:v.clientY,g:null};if(v.pointerType==='mouse')try{e.setPointerCapture(v.pointerId);}catch(x){}});
  e.addEventListener('pointermove',v=>{if(!d)return;const dx=v.clientX-d.x,dy=v.clientY-d.y;
    if(!d.g){if(Math.hypot(dx,dy)<8)return;const strip=window.matchMedia('(max-width:900px)').matches;if(v.pointerType!=='mouse'&&(strip?Math.abs(dy)<Math.abs(dx):Math.abs(dx)<Math.abs(dy))){d=null;return;}
      if(C.has(S.st,c.k)){d=null;return;}try{e.setPointerCapture(v.pointerId);}catch(x){}const r=$('board').getBoundingClientRect();d.g=el('div',{class:'ghost',style:`width:${C.size(c)[0]/M().w*r.width}px`},cardCanvas(c,1));document.body.append(d.g);}
    v.preventDefault();d.g.style.left=v.clientX+'px';d.g.style.top=v.clientY+'px';});
  const end=v=>{if(!d)return;const g=d.g;d=null;if(!g)return;g.remove();skip=true;setTimeout(()=>{skip=false;},300);const r=$('board').getBoundingClientRect();if(v.type==='pointerup'&&v.clientX>r.left&&v.clientX<r.right&&v.clientY>r.top&&v.clientY<r.bottom)put(c.k,(v.clientX-r.left)/r.width*M().w,(v.clientY-r.top)/r.height*M().h);};
  e.addEventListener('pointerup',end);e.addEventListener('pointercancel',end);return e;
}
const blob=(c,t,q)=>new Promise(r=>c.toBlob(r,t,q));
async function snap(){
  if(!own&&!S.st.items.length){toast('先放幾張卡片再拍照');return;}
  $('snap').disabled=true;try{await ready(S.st.items.map(i=>i.k));const c=C.photo(mk,S.st,img,own);const jpg=await blob(c,'image/jpeg',.92),png=await blob(c,'image/png');if(!jpg)throw 0;
    if(shot)URL.revokeObjectURL(shot.url);shot={jpg,png,url:URL.createObjectURL(jpg),name:(S.st.title||'遊戲設計卡').replace(/[\\/:*?"<>|]/g,'')+'_卡片照片.jpg'};
    $('shotimg').src=shot.url;$('shot').hidden=false;const f=file();$('share').hidden=inClaude||!f||!navigator.canShare||!navigator.canShare({files:[f]});S.saved=false;$('saved').checked=false;gates();keep();$('shot').scrollIntoView({behavior:'smooth',block:'start'});const hid=own?[]:C.covered(S.st);if(hid.length)toast(`${hid.join('、')} 被蓋住了，建議移開再拍一次`);
  }catch(e){toast('照片沒有做成功，請再按一次');}$('snap').disabled=false;
}
const file=()=>{try{return new File([shot.jpg],'cards.jpg',{type:'image/jpeg'});}catch(e){return null;}};
const savedOk=()=>{S.saved=true;$('saved').checked=true;gates();keep();};

/* ---------- 第 4 關 ---------- */
function facts(t){return el('dl',{},...[['圖片',t.img],['年齡',t.age],['費用',t.cost],['台灣',t.tw]].filter(x=>x[1]).map(([a,b])=>el('div',{},el('dt',{},a),el('dd',{},b))));}
const src=t=>el('small',{},el('a',{href:t.src,target:'_blank',rel:'noopener noreferrer'},'資料來源'),`，${CHECKED}查看`);
const cn=t=>t.cn?el('p',{class:'cn'},'中國公司的服務，公立學校不能使用'):null;
function chats(){const b=clear($('chats'));CHATS.forEach(t=>b.append(el('div',{class:'chat'},el('a',{class:'logo',href:t.u,target:'_blank',rel:'noopener noreferrer','aria-label':`打開 ${t.n}（新分頁）`},t.logo?el('img',{src:t.logo,alt:t.n}):t.n),el('h4',{},t.n,el('small',{},'　'+t.co)),cn(t),facts(t),src(t))));}
const useOwn=()=>!!own||(S.way==='real'&&!S.st.items.length);
const specText=()=>C.promptSpec(S.st,useOwn());
function specTab(){$('spectext').textContent=specText();$('checktext').textContent=C.CHECK;$('spec').value=S.spec;$('lite').checked=S.lite;$('lite').disabled=!S.st.items.length;$('spec').disabled=S.lite;}

/* ---------- 第 5 關 ---------- */
const buildText=()=>C.promptBuild(S.lite&&S.st.items.length?C.liteSpec(S.st):S.spec,S);
function toolCard(t){return el('div',{class:'tool'},el('h4',{},t.n,el('small',{},'　'+t.co)),cn(t),el('p',{},t.d),facts(t),src(t),el('br'),el('a',{class:'btn alt',href:t.u,target:'_blank',rel:'noopener noreferrer'},'打開 '+t.n));}
function tools(){
  $('chk').textContent=CHECKED;for(const g of ['world','tw','cn']){const b=clear($(g));TOOLS.filter(t=>t.g===g).forEach(t=>b.append(toolCard(t)));}
  const p=TOOLS[0];clear($('pf')).append(el('div',{class:'pf'},el('div',{},el('h4',{},p.n),el('p',{style:'margin-top:6px'},p.d),el('div',{class:'btns'},el('a',{class:'btn sun',href:p.u,target:'_blank',rel:'noopener noreferrer'},'打開 Pillowfort'))),el('div',{},facts(p),src(p))));
}
function buildTab(){
  $('buildtext').textContent=buildText();for(const k of ['keep','cut','change'])$(k).value=S[k];$('built').checked=S.built;
  const a=clear($('art')),ps=C.words(S.st).filter(c=>c.p);$('artnote').textContent=ps.length?'這是你排的圖片卡，存下來就能上傳到工具當參考。卡片圖只當畫風參考，不要直接放進遊戲。':'桌上沒有美術風格卡，可以不附圖。也可以回到「排卡拍照」加一張。';
  ps.forEach(c=>a.append(el('button',{class:'btn alt',type:'button',onclick:async()=>{await ready([c.k]);const i=img.pics[c.k];if(!i)return toast('圖片讀不到');const v=mk(i.naturalWidth||480,i.naturalHeight||369);v.getContext('2d').drawImage(i,0,0);if(await saveBlob(await blob(v,'image/jpeg',.92),c.w+'_畫風參考.jpg'))toast('存好了');}},'存「'+c.w+'」圖片')));
}

/* ---------- 第 6 關 ---------- */
const CHECKS=['按開始就能玩','用選好的設備能操作（手機、平板只用手指也可以）','能過關，看得到過關畫面','會輸的遊戲，輸了也看得到畫面，還能重新玩','字和按鈕夠大，沒有跑出畫面','孩子說得出：哪一張卡變成了哪一條規則'];
const fixText=()=>C.promptFix(S.good,C.CARD[S.fix],S.why);
function fixTab(){
  const b=clear($('checks'));CHECKS.forEach((t,i)=>b.append(el('label',{class:'tick'},el('input',{type:'checkbox',checked:!!S.checks[i],onchange:e=>{S.checks[i]=e.currentTarget.checked;gates();keep();}}),el('span',{},t))));
  const f=clear($('fix'));C.D.CARDS.filter(c=>c.L==='R').forEach(c=>f.append(el('button',{type:'button','aria-label':`${c.w}：${c.d}`,'aria-pressed':String(S.fix===c.k),onclick:()=>{S.fix=S.fix===c.k?'':c.k;S.copied.fix=0;hold('fix',fixTab);gates();keep();}},cardCanvas(c,1.1))));
  $('good').value=S.good;$('why').value=S.why;$('fixtext').textContent=fixText();$('end').hidden=!S.done[5];
}

/* ---------- 接上按鈕 ---------- */
const on=(id,ev,fn)=>$(id).addEventListener(ev,fn);
function wire(){
  on('unlock','click',()=>ask('打開全部六關？適合老師備課時先看一遍。',()=>{S.open=Math.max(S.open,5);tabs();keep();toast('六關都打開了');}));
  on('reset','click',()=>ask('重新開始？桌上的卡片和寫好的文字都會清掉。',()=>{const s=fresh();S=s;undo=[];sel=0;own=null;shot=null;matSig='';$('shot').hidden=true;$('printed').checked=false;$('end').hidden=true;quiz();ways();go(0);}));
  on('playdemo','click',()=>{$('playf').src='demo/game.html';$('play').showModal();});const stop=()=>{$('playf').src='about:blank';};on('playx','click',()=>$('play').close());on('play','close',stop);
  on('printed','change',e=>{S.printed=e.target.checked;gates();keep();});
  Object.entries(C.MATS).forEach(([k,m])=>$('mat').append(el('option',{value:k},m.n)));
  on('mat','change',e=>{push();C.setMat(S.st,e.target.value);changed();});
  on('title','input',e=>{S.st.title=e.target.value;if(shot||S.saved){shot=null;S.saved=false;$('shot').hidden=true;$('saved').checked=false;gates();}keep();});
  on('find','input',palette);on('easy','change',e=>{S.easy=e.target.checked;if(S.easy&&!C.D.CARDS.some(c=>c.L===S.cat&&(c.t===1||c.L==='T')))S.cat='B';palette();keep();});
  on('demo','click',()=>{push();C.demo(S.st);sel=0;changed();});on('lucky','click',()=>{push();C.lucky(S.st,S.easy);sel=0;changed();});
  on('undo','click',()=>{if(undo.length){S.st=JSON.parse(undo.pop());sel=0;changed();}});
  on('clear','click',()=>{push();S.st.items=[];sel=0;changed();toast('收起來了，按「復原」可以拿回來');});
  on('rot','click',()=>{const i=S.st.items.find(i=>i.id===sel);if(i){push();i.r=i.r===10?-10:i.r===-10?0:10;changed();}});
  on('del','click',()=>{const i=S.st.items.find(i=>i.id===sel);if(i){push();drop(i);}});
  C.D.CATS.filter(c=>!'MT'.includes(c.L)).forEach(c=>$('mkl').append(el('option',{value:c.L},c.n)));$('mkl').append(el('option',{value:'★'},'自己的類別'));
  on('mine','click',()=>$('mk').showModal());on('mkx','click',()=>$('mk').close());
  on('mkform','submit',e=>{e.preventDefault();const w=$('mkw').value.trim();if(!w)return;const k='U-'+(Object.keys(S.st.custom).length+1)+'-'+(++S.st.n);push();S.st.custom[k]={k,L:$('mkl').value,w,e:'',d:$('mkd').value.trim(),i:$('mki').value.trim()||'✏️',custom:1};$('mk').close();$('mkw').value=$('mkd').value=$('mki').value='';matSig='';const it=C.add(S.st,k);sel=it?it.id:0;if(!it)toast('桌上放滿了，新的卡先放在左邊的類別裡');changed();});
  on('snap','click',()=>{own=null;snap();});on('ownbtn','click',()=>$('own').click());
  on('own','change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f),i=await pic(u);if(!i){toast('這張圖片打不開，請換 JPG 或 PNG');return;}own=i;await snap();});
  on('save','click',async()=>{if(shot&&await saveBlob(shot.jpg,shot.name)){savedOk();toast('照片存好了');}});
  on('copyimg','click',async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':shot.png})]);savedOk();toast('圖片複製好了，可以在 AI 對話框貼上');}catch(e){toast('這個瀏覽器不能直接複製圖片，請按「存圖片」');}});
  on('share','click',async()=>{try{await navigator.share({files:[file()]});savedOk();}catch(e){}});
  on('saved','change',e=>{S.saved=e.target.checked;gates();keep();});
  on('copyspec','click',()=>copyText(specText(),'spec'));on('copycheck','click',()=>copyText(C.CHECK));on('copybuild','click',()=>copyText(buildText(),'build'));on('copyfix','click',()=>copyText(fixText(),'fix'));
  on('spec','input',e=>{S.spec=e.target.value;S.copied.build=0;gates();keep();});on('lite','change',e=>{S.lite=e.target.checked;$('spec').disabled=S.lite;S.copied.build=0;gates();keep();});
  for(const k of ['keep','cut','change'])on(k,'input',e=>{S[k]=e.target.value;$('buildtext').textContent=buildText();S.copied.build=0;gates();keep();});
  for(const k of ['good','why'])on(k,'input',e=>{S[k]=e.target.value;$('fixtext').textContent=fixText();S.copied.fix=0;gates();keep();});
  on('built','change',e=>{S.built=e.target.checked;gates();keep();});
  on('askn','click',()=>$('ask').close());
  on('again','click',()=>{const o=fresh();S={...o,quiz:S.quiz,way:S.way,printed:S.printed,done:[1,1],open:2,tab:2};undo=[];sel=0;own=null;shot=null;matSig='';$('shot').hidden=true;$('end').hidden=true;go(2);});
}
function start(d){load(d);$('easy').checked=S.easy;$('printed').checked=S.printed;$('saved').checked=S.saved;S.tab=Math.min(S.tab,S.open,5);wait.emoji=pic('img/emoji.png').then(i=>{img.emoji=i;});wire();quiz();intro();filesTab();chats();tools();go(S.tab);window.__ui={get S(){return S;},C};}
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>S);
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data);
}
