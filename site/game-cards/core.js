// 桌面、卡片、照片和提示詞的核心。不碰網頁元件，所以可以單獨測試。
const Core=(()=>{
const D=typeof require!=='undefined'?require('./data.js'):{CATS,CARDS};
const CAT=Object.fromEntries(D.CATS.map(c=>[c.L,c])), CARD=Object.fromEntries(D.CARDS.map(c=>[c.k,c]));
const FONT='"PingFang TC","Microsoft JhengHei","Noto Sans TC","Noto Sans CJK TC","Heiti TC","WenQuanYi Zen Hei",sans-serif';
const INK='#1f1a3d', LINK='#0B6477';
const KW=230,KH=220,PW=304,PH=329;            // 字詞卡、圖片卡大小（1mm 約 5 單位）
const size=c=>c.p?[PW,PH]:[KW,KH];

/* ---------- 文字 ---------- */
const f=(px,w=400)=>`${w} ${px}px ${FONT}`;
function put(g,t,x,y,px,o={}){
  g.fillStyle=o.c||INK; g.textAlign=o.a||'center'; g.textBaseline='alphabetic';
  let s=px; g.font=f(s,o.b?800:400);
  if(o.max) while(g.measureText(t).width>o.max&&s>7){s-=.5;g.font=f(s,o.b?800:400);}
  g.fillText(t,x,y); return s;
}
const NOSTART='，。、；：？！」）》』”…', NOEND='「（《『“';
function wrap(g,t,w){
  const out=[];
  for(const para of t.split('\n')){
    let l=''; const tk=para.match(/[A-Za-z0-9.\-–×#/]+|[\s\S]/g)||[''];
    for(const k of tk){
      if(l&&g.measureText(l+k).width>w&&!NOSTART.includes(k)){
        let c=''; while(l.length>1&&NOEND.includes(l.at(-1))){c=l.at(-1)+c;l=l.slice(0,-1);}
        out.push(l); l=c+(k===' '?'':k);
      } else l+=k;
    }
    out.push(l);
  }
  return out;
}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function dot(g,x,y,r,L,bg,fg){g.fillStyle=bg;g.beginPath();g.arc(x,y,r,0,7);g.fill();put(g,L,x,y+r*.42,r*1.2,{c:fg,b:1});}
function tag(g,xr,y,t){const i=t===1;g.fillStyle=i?'#FFC21A':'#3b3b3b';rr(g,xr-50,y,50,24,12);g.fill();put(g,i?'入門':'高手',xr-25,y+17.5,16,{c:i?'#3a2a00':'#fff',b:1});}

/* ---------- 畫一張卡。img: {emoji:表情圖, pics:{編號:圖片}} ---------- */
function drawCard(g,c,x,y,s,img){
  const [w,h]=size(c); g.save(); g.translate(x,y); g.scale(s,s);
  if(c.L==='T') linkCard(g,c,w,h); else if(c.p) picCard(g,c,w,h,img); else wordCard(g,c,w,h,img);
  g.restore();
}
function wordCard(g,c,w,h,img){
  const col=c.L==='★'?'#6E6E6E':CAT[c.L].c, name=c.L==='★'?'自訂卡':CAT[c.L].n, code=c.custom?'自訂':c.k;
  g.save(); rr(g,1.5,1.5,w-3,h-3,15); g.clip(); g.fillStyle=c.t===1?'#FFF3C4':'#fff'; g.fillRect(0,0,w,h); g.fillStyle=col; g.fillRect(0,0,w,42); g.restore();
  g.strokeStyle=col; g.lineWidth=3; rr(g,1.5,1.5,w-3,h-3,15); g.stroke();
  dot(g,27,22,14.5,c.L,'#fff',col); put(g,name,48,29,20,{c:'#fff',b:1,a:'left'}); put(g,code,w-13,28,14.5,{c:'#fff',a:'right'});
  if(c.t) tag(g,w-9,49,c.t);
  if(c.i) {g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=INK;g.font=`50px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.fillText(c.i,w/2,100);}
  else if(c.m!=null&&img&&img.emoji) g.drawImage(img.emoji,(c.m%16)*72,(c.m>>4)*72,72,72,w/2-30,46,60,60);
  put(g,c.w,w/2,158,47,{b:1,max:w-22,c:'#111'});
  if(c.e) put(g,c.e,w/2,182,14.5,{c:'#444',max:w-20});
  if(c.d) put(g,c.d,w/2,205,16.5,{c:'#222',max:w-18});
}
function picCard(g,c,w,h,img){
  const col=CAT[c.L].c, ih=h-92, im=img&&img.pics&&img.pics[c.k];
  g.save(); rr(g,1.5,1.5,w-3,h-3,15); g.clip(); g.fillStyle='#fff'; g.fillRect(0,0,w,h);
  if(im) g.drawImage(im,0,0,w,ih); else {g.fillStyle='#e6e6ee';g.fillRect(0,0,w,ih);}
  g.fillStyle=col; g.fillRect(0,ih,w,4); g.restore();
  g.strokeStyle=col; g.lineWidth=3; rr(g,1.5,1.5,w-3,h-3,15); g.stroke();
  g.fillStyle=col; rr(g,9,9,116,31,15); g.fill(); put(g,c.L+' '+CAT[c.L].n,67,31,18,{c:'#fff',b:1});
  rr(g,w-69,9,60,31,15); g.fillStyle=col; g.fill(); put(g,c.k,w-39,30,16,{c:'#fff'});
  if(c.t) tag(g,w-9,46,c.t);
  put(g,c.w,14,h-55,33,{a:'left',b:1,max:178,c:'#111'}); put(g,c.e,w-14,h-55,14,{a:'right',c:'#555'});
  const p=c.d.split('、'); put(g,p.slice(0,2).join('、')+'、',14,h-32,17,{a:'left',c:'#222',max:w-28}); put(g,p.slice(2).join('、'),14,h-11,17,{a:'left',c:'#222',max:w-28});
}
function linkCard(g,c,w,h){
  g.fillStyle=LINK; rr(g,1.5,1.5,w-3,h-3,15); g.fill();
  dot(g,27,22,14.5,'T','#fff',LINK); put(g,'連接卡',48,29,20,{c:'#fff',b:1,a:'left'}); put(g,c.k,w-13,28,14.5,{c:'#fff',a:'right'});
  g.strokeStyle='#fff'; g.lineWidth=2; g.beginPath(); g.moveTo(14,43); g.lineTo(w-14,43); g.stroke();
  put(g,'左卡',18,80,17,{c:'#fff',a:'left'}); put(g,'右卡',w-18,80,17,{c:'#fff',a:'right'});
  const d=c.k==='T-01'?-1:1, m=w/2; g.lineWidth=5; g.beginPath(); g.moveTo(m-34,74); g.lineTo(m+34,74); g.stroke();
  g.fillStyle='#fff'; g.beginPath(); g.moveTo(m+d*42,74); g.lineTo(m+d*22,63); g.lineTo(m+d*22,85); g.closePath(); g.fill();
  put(g,c.w,m,150,c.w.length>2?46:54,{c:'#fff',b:1}); put(g,c.e,m,178,15,{c:'#fff'}); put(g,c.d,m,203,16.5,{c:'#fff',max:w-20});
}

/* ---------- 組合墊 ---------- */
const CW=242,CH=232,X0=41;
const cell=(col,y,L,t,q,star)=>({L:[].concat(L),t,q,star,x:X0+col*CW+4,y:y+4,w:CW-8,h:CH-8});
const pic=(x,y,L,t,q,star)=>({L:[L],t,q,star,p:1,x:x+4,y:y+4,w:312,h:342});
const rel=(y,n)=>[{L:null,t:'左卡',q:'放一張有關係的卡',n},{L:['T'],t:'連接卡',q:'因為、所以、如果…就',n},{L:null,t:'右卡',q:'放一張有關係的卡',n}].map((s,i)=>({...s,rel:i,x:X0+i*CW+4,y:y+4,w:CW-8,h:CH-8}));
const Q=L=>CAT[L].q, NM=L=>CAT[L].n;
function row(y,list){return list.map(([L,t,q,s],i)=>cell(i,y,L,t||NM([].concat(L)[0]),q||Q([].concat(L)[0]),s));}
const starter={n:'入門組合墊',w:1050,h:1550,extra:1290,title:'入門組合墊',note:'★ 的格子一定要放',slots:[
  ...row(96,[[['B','A'],'電玩 B 或 桌遊 A','想做哪一種遊戲？',1],['C',0,0,1],['D',0,'你要扮演誰？',1],['E',0,0,1]]),
  ...row(96+CH,[['N',0,'用什麼來玩？',1],['I',0,'有什麼驚喜？'],['L',0,0,1],['P',0,0,1]]),
  pic(X0,96+2*CH,'M','美術風格','畫面看起來像什麼？',1),...rel(1010,1)],
  say:{x:395,y:600,w:610,gap:62,px:27},labels:[[X0+6,985,'找出兩張有關係的卡，中間放連接卡',24]],tip:{x:800,y:1050,lines:['唸出來，','再說說看：','為什麼有關係？']}};
const mat1={n:'組合墊 1',w:1050,h:1650,extra:1400,title:'組合墊 1',note:'★ 是入門必放的格子',slots:[
  ...row(96,[[['A','B'],'A 桌遊 或 B 電玩','想做哪一種遊戲？',1],['C',0,0,1],['D',0,0,1],['E',0,0,1]]),
  ...row(96+CH,[['F'],['G'],['H'],['I']]),...row(96+2*CH,[['J'],['K'],['L',0,0,1],['N',0,'玩家怎麼操作？',1]]),
  pic(X0,96+3*CH,'M','美術風格','畫面看起來像什麼？',1),pic(X0+324,96+3*CH,'C','場景圖卡','想用圖片說明場景時放這裡'),
  cell(0,1150,'P','遊戲設備','在哪一種設備上玩？',1),...rel(1150,1).map(s=>({...s,x:s.x+CW}))],
  say:{x:705,y:838,w:305,gap:60,px:22},labels:[]};
const mat2={n:'組合墊 2',w:1050,h:1650,extra:1400,title:'組合墊 2',note:'故事和關係',slots:[
  ...row(96,[['W',0,0],['Y'],['X'],['V']]),...row(96+CH,[['S','故事開頭','一開始發生什麼事？'],['S','故事難題','遇到什麼麻煩？'],['S','故事結局','最後變成怎樣？']]),
  ...rel(96+2*CH+48,1),...rel(96+3*CH+48,2),...rel(96+4*CH+48,3)],
  labels:[[X0+6,96+2*CH+34,'關係墊：兩張有關係的卡，中間放連接卡',24]],tip:{x:785,y:390,lines:['從左到右說一次：','一開始…可是…','最後…']}};
[['開頭',0],['難題',1],['結局',2]].forEach(([p,i])=>mat2.slots[4+i].pre=p);
const shift=(m,dx)=>m.slots.map(s=>({...s,x:s.x+dx,n:s.n}));
const MATS={blank:{n:'空白桌面（橫）',w:1480,h:1050,slots:[]},tall:{n:'空白桌面（直）',w:1050,h:1400,slots:[]},wide:{n:'空白大桌面',w:2100,h:1420,slots:[]},
  starter,mat1,both:{n:'組合墊 1＋2',w:2100,h:1650,extra:1400,say:mat1.say,tip:{...mat2.tip,x:mat2.tip.x+1050},slots:[...mat1.slots,...shift(mat2,1050)],parts:[[mat1,0],[mat2,1050]]}};

/* ---------- 桌面狀態：{mat,title,items:[{id,k,x,y,r}],custom:{}}，x、y 是卡片中心 ---------- */
const newState=(mat='starter')=>({mat,title:'',items:[],custom:{},n:0});
const get=(st,k)=>CARD[k]||st.custom[k];
const box=(st,i)=>{const [w,h]=size(get(st,i.k));return {x:i.x-w/2,y:i.y-h/2,w,h};};
const cx=s=>s.x+s.w/2, cy=s=>s.y+s.h/2;
const fits=(s,c)=>!!s.p===!!c.p&&(s.L?s.L.includes(c.L):c.L!=='T')&&(!s.pre||c.L!=='S'||c.custom||c.d.startsWith(s.pre));
const taken=(st,s,me)=>st.items.some(i=>i.id!==me&&Math.hypot(i.x-cx(s),i.y-cy(s))<40);
const busy=(st,s,me)=>st.items.some(i=>{if(i.id===me)return false;const b=box(st,i);return Math.min(b.x+b.w,s.x+s.w)-Math.max(b.x,s.x)>16&&Math.min(b.y+b.h,s.y+s.h)-Math.max(b.y,s.y)>16;});
function freeSpot(st,c){
  const M=MATS[st.mat],[w,h]=size(c);
  const slots=M.slots.filter(s=>fits(s,c)&&!busy(st,s));
  const s=slots.filter(s=>s.L).sort((a,b)=>(b.star||0)-(a.star||0))[0]||slots.find(s=>!s.L&&M.slots.some(t=>t.rel===1&&t.y===s.y&&Math.abs(cx(t)-cx(s))<300&&taken(st,t))); // 旁邊已經放了連接卡，就補到它的左右
  if(s) return {x:cx(s),y:cy(s)};
  const no=[M.say&&{x:M.say.x-10,y:M.say.y-44,w:M.say.w+20,h:M.say.gap*4.6},M.tip&&{x:M.tip.x-10,y:M.tip.y-34,w:230,h:120},M.extra&&{x:0,y:M.extra-14,w:M.w,h:28}].filter(Boolean);
  const hit=(x,y)=>no.some(r=>x+w/2>r.x&&x-w/2<r.x+r.w&&y+h/2>r.y&&y-h/2<r.y+r.h)||st.items.some(i=>{const b=box(st,i);return Math.abs(i.x-x)<(b.w+w)/2+4&&Math.abs(i.y-y)<(b.h+h)/2+4;})||M.slots.some(t=>Math.abs(cx(t)-x)<(t.w+w)/2-30&&Math.abs(cy(t)-y)<(t.h+h)/2-30);
  for(const top of M.extra?[M.extra+14,0]:[0]) for(let y=top+h/2+(top?6:24);y<=M.h-h/2-4;y+=(top?4:22)) for(let x=w/2+(top?45:24);x<=M.w-w/2-10;x+=top?4:22) if(!hit(x,y)) return {x,y};
  const n=st.items.length; return {x:w/2+30+(n*53)%(M.w-w-60),y:h/2+30+(n*71)%(M.h-h-60),full:1};
}
const has=(st,k)=>k[0]==='T'?st.items.filter(i=>i.k===k).length>=8:st.items.some(i=>i.k===k);
function add(st,k,x,y){
  const c=get(st,k); if(!c||has(st,k)) return null;
  const p=x==null?freeSpot(st,c):{x,y}; if(p.full) return null; const it={id:++st.n,k,x:p.x,y:p.y,r:0}; st.items.push(it); if(x!=null) settle(st,it); return it;
}
function settle(st,it){       // 放手時：留在桌面內，靠近合適的格子就對齊
  const M=MATS[st.mat],c=get(st,it.k),[w,h]=size(c);
  it.x=Math.min(M.w-w*.5,Math.max(w*.5,it.x)); it.y=Math.min(M.h-h*.5,Math.max(h*.5,it.y));
  let best=null,bd=c.p?120:95;
  for(const s of M.slots) if(fits(s,c)&&!busy(st,s,it.id)){const d=Math.hypot(cx(s)-it.x,cy(s)-it.y);if(d<bd){bd=d;best=s;}}
  if(best){it.x=cx(best);it.y=cy(best);it.r=0;} return best;
}
function covered(st){         // 被別張卡蓋住的卡，AI 會讀不到
  return st.items.filter((i,n)=>{const a=box(st,i);return st.items.slice(n+1).some(j=>{const b=box(st,j),w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);return w>16&&h>16;});}).map(i=>get(st,i.k).w);
}
function setMat(st,mat){      // 換墊子時重新安排，沒有對應格子的卡會自己找空位
  const old=st.items; st.mat=mat; st.items=[]; const rels=relations({...st,mat,items:old});
  const used=new Set(), M=MATS[mat], groups=[...new Set(M.slots.filter(s=>s.rel!=null).map(s=>s.x>1050?s.n+10:s.n))];
  rels.slice(0,groups.length).forEach((r,j)=>{const g=M.slots.filter(s=>s.rel!=null&&(s.x>1050?s.n+10:s.n)===groups[j]);
    [r.left,r.link,r.right].forEach((i,z)=>{if(used.has(i.id))return;const c=get(st,i.k);if(!fits(g[z],c))return;used.add(i.id);st.items.push({...i,x:cx(g[z]),y:cy(g[z]),r:0});});});
  for(const r of rels.slice(groups.length)){const t=[r.left,r.link,r.right];if(t.some(i=>used.has(i.id)||get(st,i.k).p))continue;const p=freeRow(st);t.forEach((i,z)=>{used.add(i.id);st.items.push({...i,x:p.x+z*240,y:p.y,r:0});});}
  for(const i of old) if(!used.has(i.id)){const p=freeSpot(st,get(st,i.k));st.items.push({...i,x:p.x,y:p.y,r:0});}
}
function relations(st){       // 連接卡左右各一張卡，才算一組關係
  const o=[];
  for(const t of st.items.filter(i=>i.k[0]==='T')){
    const near=d=>st.items.filter(i=>i.k[0]!=='T'&&Math.abs(i.y-t.y)<130&&(i.x-t.x)*d>90&&(i.x-t.x)*d<400).sort((a,b)=>Math.abs(a.x-t.x)-Math.abs(b.x-t.x))[0];
    const l=near(-1),r=near(1); if(l&&r) o.push({left:l,link:t,right:r});
  }
  return o.sort((a,b)=>a.link.y-b.link.y||a.link.x-b.link.x);
}
const READ={'T-01':(a,b)=>`${a}，因為${b}`,'T-02':(a,b)=>`${a}，所以${b}`,'T-03':(a,b)=>`如果${a}，就${b}`};
const relText=(st,r)=>READ[r.link.k](`「${get(st,r.left.k).w}」`,`「${get(st,r.right.k).w}」`);
const ORDER='WYPABCDESXFGHINJKLMVR★';
const words=st=>st.items.filter(i=>i.k[0]!=='T').map(i=>get(st,i.k)).sort((a,b)=>ORDER.indexOf(a.L)-ORDER.indexOf(b.L)||(a.k<b.k?-1:1));
const first=(st,Ls)=>{for(const l of Ls){const a=st.items.filter(i=>get(st,i.k).L===l).sort((a,b)=>a.id-b.id),i=a.find(i=>MATS[st.mat].slots.some(s=>s.L&&s.L.includes(l)&&Math.hypot(i.x-cx(s),i.y-cy(s))<40))||a[0];if(i)return get(st,i.k).w;}return '';};
const say=st=>[['我要做一個',first(st,'BA'),''],['故事在',first(st,'C'),''],['我是',first(st,'D'),''],['要',first(st,'E'),'才算贏']];
function missing(st){const have=new Set(words(st).map(c=>c.L));const n=[];if(!have.has('A')&&!have.has('B'))n.push('遊戲類型（A 或 B）');for(const L of 'CDEP')if(!have.has(L))n.push(NM(L));return n;}

/* ---------- 畫桌面 ---------- */
function drawMat(g,st){
  const M=MATS[st.mat]; g.fillStyle=M.slots.length?'#ffffff':'#DCE8F7'; g.fillRect(0,0,M.w,M.h);
  if(!M.slots.length){g.fillStyle='#CDDCF0';for(let y=30;y<M.h;y+=60)for(let x=30;x<M.w;x+=60){g.beginPath();g.arc(x,y,2.6,0,7);g.fill();}return;}
  put(g,'還想加的卡片放這裡',X0+6,M.extra+7,22,{a:'left',c:'#777'}); g.strokeStyle='#ccc'; g.lineWidth=2; g.beginPath(); g.moveTo(X0+230,M.extra); g.lineTo(M.w-X0,M.extra); g.stroke();
  for(const [m,dx] of M.parts||[[M,0]]){
    g.save(); g.translate(dx,0);
    if(dx){g.strokeStyle='#bbb';g.lineWidth=2;g.beginPath();g.moveTo(0,20);g.lineTo(0,M.extra-20);g.stroke();}
    put(g,m.title,X0+6,62,38,{a:'left',b:1}); put(g,m.note,m.w-X0,60,20,{a:'right',c:'#555'});
    for(const s of m.slots) slot(g,s);
    for(const [x,y,t,px] of m.labels) put(g,t,x,y,px,{a:'left',b:1,c:LINK});
    if(m.tip) m.tip.lines.forEach((t,i)=>put(g,t,m.tip.x,m.tip.y+i*36,24,{a:'left',c:'#444'}));
    if(m.say){const s=m.say; put(g,'說說看',s.x,s.y,s.px*1.25,{a:'left',b:1});
      say(st).forEach(([a,b,z],i)=>{const y=s.y+(i+1)*s.gap; put(g,a,s.x,y,s.px,{a:'left'}); g.font=f(s.px); const x1=s.x+g.measureText(a).width+10,zw=z?g.measureText(z).width+10:0,x2=s.x+s.w-zw;
        g.strokeStyle='#888';g.lineWidth=1.8;g.beginPath();g.moveTo(x1,y+8);g.lineTo(x2,y+8);g.stroke(); if(b)put(g,b,(x1+x2)/2,y,s.px*1.08,{b:1,c:'#3346C4',max:x2-x1-6}); if(z)put(g,z,x2+10,y,s.px,{a:'left'});});}
    g.restore();
  }
}
function slot(g,s){
  const col=s.rel===1?LINK:s.L?CAT[s.L[0]].c:'#777'; g.save(); g.strokeStyle=col; g.lineWidth=2.6; g.setLineDash([9,7]); rr(g,s.x,s.y,s.w,s.h,14); g.stroke(); g.restore();
  const m=cx(s),y=s.y+s.h*(s.p?.34:.27); if(s.L) dot(g,m,y,22,s.L[0],col,'#fff');
  put(g,s.t,m,y+58,s.p?26:23,{b:1,c:col,max:s.w-16}); put(g,s.q,m,y+90,17,{c:'#444',max:s.w-14});
  if(s.star) put(g,'★',s.x+s.w-24,s.y+34,26,{c:'#C98A00'});
}
function drawItems(g,st,img,sel){
  for(const i of st.items){const c=get(st,i.k),[w,h]=size(c); g.save(); g.translate(i.x,i.y); g.rotate((i.r||0)*Math.PI/180);
    g.shadowColor='rgba(20,20,60,.28)'; g.shadowBlur=9; g.shadowOffsetY=4; g.fillStyle='#fff'; rr(g,-w/2+2,-h/2+2,w-4,h-4,15); g.fill(); g.shadowColor='transparent'; g.shadowBlur=0; g.shadowOffsetY=0;
    drawCard(g,c,-w/2,-h/2,1,img); g.restore();}
}

/* ---------- 照片：桌面＋給 AI 的指示 ---------- */
const PHOTO_TITLE='給 AI 的指示：請把圖片裡的卡片寫成一份「電子遊戲規格」';
const photoText=(own)=>[
'這是一組遊戲設計卡。請依據圖片中每一張卡牌的元素，寫出一份可以直接交給做遊戲 AI 工具的規格，用來建置在電腦、平板、手機的瀏覽器就能玩的電子遊戲。',
'1. 先在區塊外面列出每張卡的編號、類別和大字。看不清楚就寫「看不清楚」，不要猜。空的虛線格和「入門」「高手」標籤不用列。',
'2. 每張卡都要用到。深藍綠色的 T 卡是連接卡，從左唸到右：T-01「左，因為右」、T-02「左，所以右」、T-03「如果左，就右」，每一組都要變成玩得到的規則。有一邊空著就跳過。',
'3. 規格寫：目標、設備與操作、故事與角色、規則、畫面、美術、製作步驟、驗收條件，全部放在同一個可以一鍵複製的區塊。',
'4. 卡片上沒有、你自己多加的角色、道具、規則和數字，總共不要超過 8 個，並告訴我加了幾個。沒有遊戲名稱就幫我取一個。',
'5. 給 7–12 歲孩子玩：繁體中文、內容友善、不問個人資料、沒有廣告和付費，角色和名字都要原創。'];
function crop(st){             // 空白桌面只拍到有卡片的地方，字才會大
  const M=MATS[st.mat]; if(M.extra&&!st.items.some(i=>i.y+size(get(st,i.k))[1]/2>M.extra)) return {x:0,y:0,w:M.w,h:M.extra-14}; // 下面沒放卡就不拍
  if(M.slots.length||!st.items.length) return {x:0,y:0,w:M.w,h:M.h};
  const b=st.items.map(i=>box(st,i)), m=36, x=Math.max(0,Math.min(...b.map(b=>b.x))-m), y=Math.max(0,Math.min(...b.map(b=>b.y))-m);
  let w=Math.min(M.w,Math.max(...b.map(b=>b.x+b.w))+m)-x, h=Math.min(M.h,Math.max(...b.map(b=>b.y+b.h))+m)-y;
  const W=Math.max(w,820), X=Math.max(0,Math.min(x-(W-w)/2,M.w-W)); return {x:X,y,w:W,h};
}
function photo(mk,st,img,own){ // mk(w,h) 要回傳 canvas；own 是老師自己拍的照片
  let src=own?{x:0,y:0,w:own.width||own.naturalWidth,h:own.height||own.naturalHeight}:crop(st);
  const k=own?1200/src.w:1, W=own?1200:src.w, H=Math.round(src.h*k), u=W/1050, px=Math.max(24,Math.min(34,24*u)), pad=30, top=own?0:70;
  const t=mk(8,8).getContext('2d'); t.font=f(px); const lines=photoText().flatMap(p=>wrap(t,p,W-pad*2-20)); const lh=px*1.5, ph=Math.round(px*3.1+lines.length*lh+pad);
  const S=Math.min(1.7,2600/Math.max(W,H+ph+top)<1?2600/Math.max(W,H+ph+top):1.7), total=H+ph+top, c=mk(Math.round(W*S),Math.round(total*S)), g=c.getContext('2d');
  g.imageSmoothingQuality='high'; g.scale(S,S); g.fillStyle='#fff'; g.fillRect(0,0,W,total);
  if(top){g.fillStyle='#FFC93C';g.fillRect(0,0,W,top);put(g,'遊戲設計卡'+(st.title?'　遊戲名稱：'+st.title:''),pad,47,32,{a:'left',b:1,max:W-pad*2});}
  g.save(); g.beginPath(); g.rect(0,top,W,H); g.clip(); g.translate(0,top);
  if(own) g.drawImage(own,0,0,W,H); else {g.translate(-src.x,-src.y);drawMat(g,st);drawItems(g,st,img);}
  g.restore();
  const y=top+H; g.fillStyle='#FFF8DC'; g.fillRect(0,y,W,ph); g.fillStyle=INK; g.fillRect(0,y,W,px*2.05); put(g,PHOTO_TITLE,pad,y+px*1.42,px*1.12,{a:'left',b:1,c:'#fff',max:W-pad*2});
  g.fillStyle='#111'; g.font=f(px); g.textAlign='left'; lines.forEach((l,i)=>g.fillText(l,pad,y+px*3.05+i*lh+px*.3));
  return c;
}

/* ---------- 提示詞 ---------- */
const cardList=st=>words(st).map(c=>`${c.custom?'自訂卡':c.k} ${c.L==='★'?'自訂卡':NM(c.L)}：${c.w}${c.d?'（'+c.d+'）':''}`);
function promptSpec(st,own){
  const list=own||!st.items.length?'':'\n\n給你核對用，圖片裡的卡片是：\n'+cardList(st).map(x=>'- '+x).join('\n')+(relations(st).length?'\n卡片關係：\n'+relations(st).map(r=>'- '+relText(st,r)).join('\n'):'\n沒有卡片關係。')+(st.title?`\n遊戲名稱：${st.title}`:'');
  return `請看我上傳的圖片，裡面是一組「電子遊戲設計卡」。
請用「規格化開發」的方法，先把卡片寫成一份完整的遊戲規格，現在還不要寫程式。這份規格會貼到做遊戲的 AI 工具，做成用瀏覽器就能玩的電子遊戲，不是要印出來的桌遊。

【第一步：核對卡片，寫在程式碼區塊外面】
1. 列出每張卡片的編號、類別和大字。看不清楚就寫「看不清楚」，不要用猜的。空的虛線格不是卡片，「入門」「高手」是難度標記，都不用列。
2. 深藍綠色的連接卡（編號 T）從左唸到右：T-01 是「左卡，因為右卡」，T-02 是「左卡，所以右卡」，T-03 是「如果左卡，就右卡」。左右不能對調。沒有連接卡，或是有一邊空著，就跳過。

【第二步：寫規格】
全部放進同一個程式碼區塊，讓我一鍵複製，總共 700 到 1200 字，照這個順序寫：
# 遊戲規格：（遊戲名稱）
## 1 目標：給誰玩、玩起來是什麼感覺、玩完學到什麼。怎樣算贏、怎樣算輸，要有清楚的數字。
## 2 設備與操作：在哪些設備上玩，每一種設備怎麼操作。
## 3 故事與角色：世界、主角和能力，故事的開頭、難題和結局。
## 4 規則：編號列出，每條用「當…，就…」寫。每一組卡片關係都要變成一條看得到的規則。
## 5 畫面：開始、遊戲中、過關、失敗、重新玩，各有哪些東西和按鈕。
## 6 美術與聲音：畫風、顏色、音效。
## 7 限制：安全要求和不要做的事。
## 8 製作步驟：分成 4 到 6 步，每一步做完都能打開來試。
## 9 驗收條件：列 6 到 10 條可以打勾的檢查，都要能用玩的方式確認。

【寫的時候要遵守】
- 每張卡片的大字都要用到，不要換成別的詞，小字說明也要參考。
- 「桌遊類型」卡（編號 A）只借用玩法，發牌、擲骰、計分都由程式負責，也可以當對手。「遊戲配件」是畫面上的東西，不是真的道具。
- 「遊戲設備」卡（編號 P）決定操作和畫面方向。平板、手機和教室大螢幕只用手指也要能玩完，按鈕要大；手機是直的，平板是橫的。沒有設備卡，就做成電腦、平板、手機都能玩。
- 操作卡和設備不合時，保留玩法，換成那個設備做得到的操作，並在程式碼區塊外面用一句話告訴我換了什麼。例如手機沒有方向鍵，就在畫面上放四個大按鈕。
- 沒有「作品形式」卡，就做成一關的 2D 遊戲。規格裡要寫明是用瀏覽器打開就能玩。
- 沒有卡片的項目，遊戲需要就補，不需要就省略。卡片上沒有的新角色、新道具、新規則和新數字都算「多加」，總共不要超過 8 個。先只告訴我「我多加了幾個地方」，不要說是哪些，讓孩子自己找。等我說「對答案」再列出來。
- 「7 限制」一定要寫：給 7–12 歲孩子玩（有「玩家對象」卡就照卡片），內容安全友善，全部使用繁體中文；不問玩家的個人資料，沒有廣告和付費；角色和名字都是自己想的，不使用現有遊戲或卡通的角色。${list}`;
}
const CHECK=`對答案。請用表格列出：你多加了哪些內容、為什麼要加。
再告訴我：有沒有哪張卡片或哪一組卡片關係，你沒有用到或改掉了。`;
function liteSpec(st){         // 沒有用聊天 AI 時，直接用桌上的卡片排出簡單規格
  const by=L=>words(st).filter(c=>c.L===L).map(c=>c.w+(c.d?`（${c.d}）`:'')).join('、'), l=(n,...Ls)=>{const t=Ls.map(by).filter(Boolean).join('；');return t?`${n}：${t}`:'';}, rs=relations(st);
  const sec=(h,...a)=>{const t=a.filter(Boolean);return t.length?`## ${h}\n${t.join('\n')}`:'';};
  return [`# 遊戲規格：${st.title||'請幫我取一個名字'}`,
  sec('1 目標',l('給誰玩','W'),l('玩起來的感覺','Y'),l('遊戲類型','B','A'),l('怎樣算贏','E'),l('怎樣算輸','X'),l('學習內容','J'),'請把過關條件寫成清楚的數字。'),
  sec('2 設備與操作',l('設備','P')||'設備：電腦、平板、手機都能玩',l('操作和畫面','N'),l('回合','F')),
  sec('3 故事與角色',l('世界','C'),l('主角','D'),l('故事','S')),
  sec('4 規則',l('主要玩法','G'),l('畫面上的東西','H'),l('挑戰和獎勵','I'),...rs.map(r=>'一定要做到：'+relText(st,r))),
  sec('5 美術',l('畫風','M')||'畫風：明亮可愛'),
  sec('6 作品形式',l('形式','L')||'形式：一關就能玩完的 2D 遊戲',l('AI 夥伴','K'),l('自訂','★'),'用瀏覽器打開就能玩。'),
  sec('7 限制',l('貼心設計','V'),'給 7–12 歲孩子玩，內容安全友善，全部使用繁體中文；不問個人資料，沒有廣告和付費；角色和名字都要原創。')].filter(Boolean).join('\n\n');
}
function promptBuild(spec,mine={}){
  const d=[['保留',mine.keep],['刪掉',mine.cut],['改成',mine.change]].filter(x=>x[1]&&x[1].trim()).map(x=>`- ${x[0]}：${x[1].trim()}`).join('\n');
  return `請依照下面的「遊戲規格」，做出一個用瀏覽器就能直接玩的電子遊戲，不要做成桌遊或要列印的東西。

怎麼做：
1. 規格裡有「製作步驟」就一步一步做，每做完一步先檢查，再做下一步。
2. 如果你是用寫程式的方式製作，請做成一個 HTML 檔，不用網路也能玩。
3. 全部做完，照「驗收條件」一條一條檢查，沒有通過就先修好。至少要確認：能開始、能操作、能過關，會輸的遊戲也要試輸一次，還要能重新玩。
4. 再照「設備與操作」檢查一次：平板和手機不接鍵盤，只用手指也能玩完；文字和按鈕夠大，不會跑出畫面。
5. 如果我有附圖片，那是畫風參考。只學它的畫風，不要把卡片上的圖案和文字直接搬進遊戲。
${d?'\n孩子的決定（請優先照這裡做）：\n'+d+'\n':''}
${spec&&spec.trim()?spec.trim():'（在這裡貼上 AI 寫好的遊戲規格）'}`;
}
const promptFix=(good,card,why)=>`我們試玩過了，請修改這個遊戲。
好玩的地方，請保留：${good&&good.trim()||'（寫下來）'}
這次只改一個地方：${card?`${card.w}（${card.d}）`:'（選一張試玩修改卡）'}${why&&why.trim()?'。原因：'+why.trim():''}
其他部分都不要動。改完後，照規格的「驗收條件」再檢查一次，然後用一句話告訴我改了哪裡。`;

/* ---------- 範例和隨機 ---------- */
const DEMO=['B-11','C-06','D-05','E-03','N-03','I-08','L-01','P-04','M-06'], DEMOREL=['I-02','T-03','I-10'];
function demo(st){st.items=[];st.title=st.title||'小廚師的蛋糕雨';for(const k of DEMO)add(st,k);const M=MATS[st.mat],g=M.slots.filter(s=>s.rel!=null).slice(0,3);
  if(g.length) DEMOREL.forEach((k,i)=>add(st,k,cx(g[i]),cy(g[i]))); else {const p=freeRow(st);DEMOREL.forEach((k,i)=>add(st,k,p.x+i*240,p.y));}}
function freeRow(st){const M=MATS[st.mat];for(let y=KH/2+20;y<M.h-KH/2;y+=20)for(let x=KW/2+20;x+480<M.w-KW/2;x+=20)if(!st.items.some(i=>{const b=box(st,i);return Math.abs(i.y-y)<(b.h+KH)/2+4&&i.x+b.w/2>x-KW/2-4&&i.x-b.w/2<x+480+KW/2+4;}))return {x,y};return {x:KW/2+20,y:M.h-KH/2-20};}
function lucky(st,easy,rnd=Math.random){st.items=[];const pick=L=>{const a=D.CARDS.filter(c=>c.L===L&&(!easy||c.t===1)&&(L!=='C'||!c.p));return a.length?a[Math.floor(rnd()*a.length)].k:null;};
  for(const L of ['B','C','D','E','N','I','L','P','M']){const k=pick(L);if(k)add(st,k);}}
return {D,CAT,CARD,MATS,size,wrap,drawCard,drawMat,drawItems,newState,get,box,fits,add,settle,setMat,freeSpot,has,covered,relations,relText,words,say,missing,crop,photo,photoText,cardList,promptSpec,CHECK,liteSpec,promptBuild,promptFix,demo,lucky,cx,cy};
})();
if(typeof module!=='undefined')module.exports=Core;
