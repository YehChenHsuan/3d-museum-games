import * as T from 'three';
import {group,oval,rod,piece,batch} from './animals.js';
import {tree} from './landscape.js';
import {eastSites,regions} from './east-catalog.js';
import {alpine,alpineIds,alpineHeights} from './alpine.js';
const black='#35322d',cream='#e6ddc5',brown='#75543d',gray='#89867a';
function tube(p,m,points,r){
 for(let i=1;i<points.length;i++){rod(p,m,points[i-1],points[i],r[i-1],r[i],9);if(i<points.length-1)oval(p,m,...points[i],r[i],r[i],r[i]);}
}
function shape(p,c,at,size){return oval(p,c,...at,...size);}
function line(p,c,a,b,r,R){rod(p,c,a,b,r,R,9);}
function paired(fn){for(const s of [-1,1])fn(s);}
function limb(p,x,y,z,len,r,m,foot=m){
 const g=group(p,x,y,z);tube(g,m,[[0,0,0],[0,-len*.48,-.045],[0,-len+.065,.025]],[r,r*.72,r*.52]);oval(g,foot,0,-len+.06,.07,r*.78,.066,r*1.16);return g;
}
const ungulates={
 bison:[1.20,.73,1.27,'#72503b'],moose:[1.62,.53,1.11,'#79614c'],oryx:[1.20,.37,.94,'#ded6bb'],camel:[1.65,.55,1.33,'#ba9868'],
 tapir:[.88,.48,.97,'#373634'],okapi:[1.55,.45,.96,'#764e3c'],anteater:[.83,.37,.94,'#867b68'],capybara:[.63,.40,.77,'#a08560']
};
function quadruped(g,id){
 const [h,w,L,m]=ungulates[id],legs=[],top=group(g),neck=group(top,0,h+.07,L*.67);
 oval(top,m,0,h,-.03,w,w*1.13,L);
 const neckLen={camel:1.19,okapi:.86,moose:.55,oryx:.43}[id]||.12;
 if(neckLen>.15)tube(neck,m,[[0,0,0],[0,.23,.22],[0,neckLen*.78,.32],[0,neckLen,.48]],[w*.77,w*.61,w*.42,w*.40]);
 const head=group(neck,0,neckLen,neckLen>.15?.48:.14);
 oval(head,m,0,0,.17,w*.72,w*.76,w*.90);
 const snout=id==='anteater'?.89:id==='moose'?.53:.32;
 tube(head,m,[[0,.03,.28],[0,-.085,.36+snout*.5],[0,-.12,.34+snout]],[w*.59,w*(id==='anteater'?.26:.48),w*(id==='anteater'?.095:.41)]);
 for(const s of [-1,1]){
  oval(head,black,s*w*.62,.072,.34,.044,.046,.040);
  const e=oval(head,m,s*w*.55,w*.69,-.01,w*.20,id==='okapi'?.23:w*.30,w*.20);e.rotation.z=-s*.45;
  for(const f of [-1,1]){
   const leg=limb(top,s*w*.62,h,f*L*.60,h,id==='bison'?.18:w*.31,id==='okapi'?cream:m,black);legs.push(leg);
   if(id==='okapi')for(let k=0;k<5;k++)oval(leg,'#5f4939',0,-.24-k*.16,0,.122-.006*k,.040,.122-.006*k);
  }
  if(id==='moose'){
   const a=s*.24;line(head,'#b89968',[a,.23,0],[s*.58,.62,-.11],.075,.064);
   const blade=oval(head,'#b89968',s*.69,.71,-.10,.29,.19,.055);blade.rotation.z=s*.40;
   for(let k=0;k<4;k++)line(head,'#b89968',[s*(.45+k*.13),.70,-.10],[s*(.48+k*.15),.91+.11*Math.sin(k),-.14],.041,.008);
  }
  if(id==='bison')tube(head,'#c5b89a',[[s*.30,.19,.10],[s*.47,.25,.10],[s*.52,.41,.07]],[.10,.067,.008]);
  if(id==='oryx')tube(head,'#534a3e',[[s*.11,.22,.05],[s*.17,.73,-.10],[s*.21,1.16,-.27]],[.053,.034,.007]);
  if(id==='okapi')line(head,'#79583e',[s*.106,.24,.01],[s*.119,.42,-.01],.048,.032);
 }
 if(id==='bison'){oval(top,'#594334',0,h+.22,L*.40,w*1.04,w*1.18,.83);oval(head,'#4a3729',0,-.25,.21,.28,.36,.24);}
 if(id==='camel')for(const z of [-.45,.42])oval(top,m,0,h+.45,z,.38,.54,.45);
 if(id==='tapir'){oval(top,'#e1dccb',0,h+.035,-.27,w*1.015,w*1.13,.61);tube(head,m,[[0,-.04,.41],[0,-.11,.57],[0,-.27,.63]],[.13,.11,.085]);}
 if(id==='oryx')paired(s=>line(head,'#4d4337',[s*.17,.12,.29],[s*.14,-.10,.55],.037,.025));
 const tail=group(top,0,h,-L*.83);
 if(id==='anteater'){const plume=oval(tail,'#514d44',0,-.11,-.61,.29,.39,.86);plume.rotation.x=-.25;
 paired(s=>{const stripe=oval(top,black,s*w*.83,h+.03,.22,.055,.28,.55);stripe.rotation.x=-.56;});}
 else if(id!=='capybara')tube(tail,m,[[0,0,0],[0,-.29,-.19],[.02,-.56,-.23]],[.062,.044,.030]);
 return(t)=>{legs.forEach((l,i)=>l.rotation.x=.24*Math.sin(t*2.2+(i===0||i===3?0:Math.PI)));neck.rotation.x=.10+(id==='anteater'?.21:.34)*Math.max(0,Math.sin(t*.89));head.rotation.y=.15*Math.sin(t*.72);tail.rotation.y=.31*Math.sin(t*1.35);};
}
function smallMammal(g,id){
 const panda=id==='panda',red=id==='redpanda',koala=id==='koala',roo=id==='kangaroo',lemur=id==='lemur';
 const m=panda?cream:red?'#aa5434':koala?'#9b9a91':roo?'#b7835b':lemur?'#a69e91':'#84674d';
 const sitter=panda||koala||roo,base=group(g),h=sitter?.85:red?.52:.39;
 const body=oval(base,m,0,h,0,roo?.38:panda?.52:.28,roo?.68:panda?.57:koala?.43:.27,roo?.45:panda?.45:koala?.30:.58);
 if(roo)body.rotation.x=.31;
 const head=group(base,0,h+(sitter?.56:.18),sitter?.27:.52),r=panda?.37:koala?.28:roo?.21:.20;
 oval(head,m,0,.035,0,r,r*.94,r*.91);
 oval(head,roo?m:cream,0,-.044,r*.84,r*.61,r*.39,roo?.255:r*.45);
 oval(head,black,0,koala?.034:-.013,r*(koala?.92:1.19)+(roo?.125:0),r*(koala?.31:.23),r*(koala?.53:.16),r*.16);
 const arms=[];
 paired(s=>{
  const e=oval(head,panda?black:red?cream:m,s*r*.81,r*.73,-.012,koala?.148:r*.38,roo?.25:koala?.154:r*.42,r*.23);e.rotation.z=-s*.29;
  if(panda||lemur)oval(head,black,s*r*.49,.063,r*.71,r*.31,r*.29,r*.14);
  oval(head,panda||lemur?'#a18e61':black,s*r*.48,.072,r*.85,r*.118,r*.12,r*.096);
  if(red)oval(head,cream,s*r*.67,.012,r*.63,.054,.098,.036);
  const arm=limb(base,s*(panda?.40:.215),h+.18,sitter?.22:.32,sitter?.48:h,panda?.14:.077,panda||red?black:m);arms.push(arm);
  if(sitter){oval(base,panda?black:m,s*(panda?.35:.21),roo?.43:.23,-.13,roo?.22:.18,roo?.36:.22,.22);
   oval(base,panda?black:m,s*.22,.09,.035,.11,.09,roo?.39:.19);}
  else arms.push(limb(base,s*.18,h,-.35,h,.09,red?black:m));
 });
 if(panda)line(arms[0],'#78905e',[0,-.33,.02],[.12,.39,.23],.04,.028);
 if(koala)line(g,'#88755a',[-.16,-.22,.44],[.15,1.92,.53],.12,.087);
 const tail=group(base,0,h-.055,-.42);
 if(red||lemur){const upright=lemur?.76:.12;for(let i=0;i<10;i++){oval(tail,i%2?(red?'#cc966a':cream):(red?'#985b3e':black),0,i*.12*upright,-i*(lemur?.066:.098),red?.13:.085,red?.13:.095,.093);}}
 if(roo||id==='otter')tube(tail,m,[[0,0,0],[0,-.20,-.35],[.03,-.30,-.70],[.12,-.32,-1.01]],[.18,.13,.076,.016]);
 return t=>{base.position.y=roo?.28*Math.max(0,Math.sin(t*3.1)):0;head.rotation.y=.28*Math.sin(t*.96);arms.forEach((a,i)=>a.rotation.x=panda||koala?-.65-.32*Math.sin(t*1.8+i):.25*Math.sin(t*2.7+i*2));tail.rotation.y=.27*Math.sin(t*1.7);};
}
function bird(g,id){
 const peng=id==='penguin',pea=id==='peafowl',m=peng?'#373d42':pea?'#326a77':'#e1dbca';
 const h=peng?.65:pea?.78:.88,body=group(g),wings=[],feet=[];
 oval(body,m,0,h,0,peng?.28:.30,peng?.49:.31,peng?.23:.52);
 if(peng)oval(body,cream,0,h-.03,.13,.225,.365,.135);
 const head=group(body,0,h+(peng?.44:.32),peng?.025:.36);
 if(!peng)tube(head,m,[[0,-.16,-.13],[0,.15,.014],[0,.37,.12]],[.15,.11,.085]);
 const y=peng?.015:.40;oval(head,m,0,y,.12,.163,.16,.20);
 oval(head,peng?black:pea?'#ad9672':'#bd9566',0,y-.035,pea||peng?.31:.58,.086,pea||peng?.047:.063,pea||peng?.13:.38);
 if(!peng&&!pea)oval(head,'#c5ac82',0,y-.113,.55,.095,.135,.34);
 paired(s=>{oval(head,black,s*.132,y+.027,.21,.03,.031,.028);
  const wing=oval(body,m,s*.244,h-.02,-.025,.082,peng?.30:.16,peng?.13:.38);wings.push(wing);
  feet.push(limb(body,s*.13,h-.12,0,h-.12,.042,peng?black:'#a08d72'));});
 const screen=group(body,0,h-.07,-.41);
 if(pea)for(let i=0;i<23;i++){
  const a=(i-11)*.098,len=1.37+.12*Math.sin(i*2);const tip=[Math.sin(a)*len,Math.cos(a)*len,-.24];
  line(screen,'#63865a',[0,0,0],tip,.049,.057);const f=shape(screen,'#829555',tip,[.096,.158,.038]);f.rotation.z=-a;
  oval(screen,'#387482',tip[0],tip[1],tip[2]+.033,.052,.076,.017);
 }
 return t=>{body.rotation.z=peng?.095*Math.sin(t*3):0;feet.forEach((l,i)=>l.rotation.x=.24*Math.sin(t*2.8+i*Math.PI));head.rotation.x=peng?.09*Math.sin(t):.4*Math.max(0,Math.sin(t));wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.14+.16*Math.sin(t*2)));screen.rotation.y=.16*Math.sin(t*.75);};
}
function low(g,id){
 const croc=id==='croc',shell=id==='tortoise',m=croc?'#69754f':shell?'#857a59':'#868e91',h=shell?.48:croc?.24:.35;
 oval(g,m,0,h,0,shell?.63:.39,shell?.48:.30,shell?.76:.93);
 const head=group(g,0,h,shell?.68:.79);
 oval(head,m,0,0,.20,shell?.17:.235,shell?.16:.216,croc?.56:.30);
 if(croc){oval(head,'#777c57',0,-.05,.58,.16,.097,.39);for(let i=0;i<12;i++)for(const s of [-1,1])oval(g,'#516041',s*.17,h+.242,-.73+i*.125,.064,.093,.088);}
 if(shell)for(let i=0;i<3;i++)for(let j=0;j<4;j++){const x=(i-1)*.30,z=(j-1.5)*.27;oval(g,'#665e47',x,h+.46*Math.sqrt(Math.max(.05,1-(x/.64)**2-(z/.78)**2)),z,.16,.034,.155);}
 paired(s=>oval(head,black,s*(shell?.14:.18),.075,.29,.036,.031,.032));
 const flippers=[];paired(s=>{for(const f of [-1,1]){const o=oval(g,m,s*(shell?.43:.34),shell?.20:.15,f*.50,shell?.13:.22,shell?.20:.076,shell?.16:.24);o.rotation.y=s*f*.45;flippers.push(o);}});
 const tail=group(g,0,h-.08,-.74);
 if(croc)tube(tail,m,[[0,0,0],[.02,-.04,-.55],[.12,-.08,-1.04],[.23,-.07,-1.45]],[.25,.19,.094,.014]);
 return t=>{tail.rotation.y=.32*Math.sin(t*1.6);head.rotation.y=.19*Math.sin(t);head.position.z=(shell?.68:.79)+.08*Math.sin(t);flippers.forEach((f,i)=>f.rotation.x=.24*Math.sin(t*2.1+i*1.8));};
}
export function eastRange(scene){
 const gallery=group(scene),targets=new Map(),actors=[];
 const deck=piece(gallery,new T.BoxGeometry(153,.16,5.3),'#ae9875',126,.049,9.67);
 const rock=new T.IcosahedronGeometry(1,0);
 for(const s of eastSites){
  const region=regions.indexOf(s.region),cx=s.center,edge=s.bank===1?12.65:6.65,cz=edge+s.bank*6;
  const wet=['otter','pelican','penguin','seal','croc','capybara','polarbear','puffin'].includes(s.id),snow=region===5;
  oval(gallery,wet?'#8ea49a':snow?'#e4e9e8':['#99a476','#c5ab7b','#889957','#a1ad79','#a3a399'][region],cx,-.07,cz,5.55,.17,6.15);
  if(wet)oval(gallery,snow?'#86aebd':'#759f9b',cx,.015,cz,4.93,.13,4.35);
  if(snow)for(let k=0;k<6;k++){const r=piece(gallery,rock,['#9aa3a6','#b4bbbd','#8f989c'][k%3],cx-5+k*2,.5,edge+s.bank*(15+2.4*Math.sin(k*1.7+cx)));r.scale.set(1.6,1.3+.7*Math.cos(cx+k),2);r.rotation.y=k;const cap=oval(gallery,'#f7fafa',r.position.x,r.position.y+r.scale.y*.72,r.position.z,r.scale.x*.75,.22,r.scale.z*.7);cap.rotation.y=k;}
  for(const side of [-1,1]){
   const x=cx+side*5.70;
   line(gallery,'#88795d',[x,0,edge],[x,2.2,edge],.077,.068);
   for(const offset of [4.33,8.67,13])line(gallery,'#88795d',[x,0,edge+s.bank*offset],[x,2.2,edge+s.bank*offset],.077,.068);
   for(const y of [.45,1.00,2.15])line(gallery,'#897d63',[x,y,edge],[x,y,edge+s.bank*13],.034,.031);
  }
  for(const y of [.43,1.0])line(gallery,'#8b795c',[cx-5.7,y,edge],[cx+5.7,y,edge],.038,.038);
  for(const y of [.45,1.00,2.15])line(gallery,'#897d63',[cx-5.7,y,edge+s.bank*13],[cx+5.7,y,edge+s.bank*13],.036,.034);
  if(region<4)tree(gallery,cx-3.6,edge+s.bank*(17.1+2*Math.sin(cx)),1.75+region*.15);
  if(region===1||region===2)tree(gallery,cx+2,edge+s.bank*22,2.1);
  if(region===4)for(let k=0;k<5;k++){
   const outcrop=piece(gallery,rock,['#948b76','#aaa18b','#a59b87'][k%3],cx-5+k*2.35,.44,edge+s.bank*(16+2*Math.sin(k+cx)));
   outcrop.scale.set(2,1.5+.65*Math.cos(cx+k),2.5);outcrop.rotation.y=k;
  }
  for(let j=0;j<4;j++){const m=piece(gallery,rock,wet?'#a9a396':'#918771',cx-4+j*2.25,.25,edge+s.bank*(9+.6*Math.sin(j+cx)));m.scale.set(.55+j*.10,.55+.21*Math.cos(j),.78);}
  if(region===0||region===2)tree(gallery,cx+3.0,edge+s.bank*10.6,1.55);
  if(region===1){for(let j=0;j<3;j++)oval(gallery,'#909958',cx-3+j*2,.32,edge+s.bank*10,.70,.46,.63);}
  if(s.id==='panda')for(let j=0;j<11;j++)line(gallery,'#86925b',[cx-3+j*.31,0,cz+3],[cx-3+j*.31+.11,2.5+.48*Math.sin(j),cz+3],.058,.046);
  if(wet)for(let j=0;j<14;j++)line(gallery,'#819259',[cx-4+j*.21,.02,cz+3],[cx-4+j*.21+.15,.78+.21*Math.cos(j),cz+3],.034,.017);
  const root=group(scene),body=group(root);root.userData.habitId=s.id;const pose=alpineIds.includes(s.id)?alpine(body,s.id):ungulates[s.id]?quadruped(body,s.id):['peafowl','pelican','penguin'].includes(s.id)?bird(body,s.id):['croc','seal','tortoise'].includes(s.id)?low(body,s.id):smallMammal(body,s.id);
  const joints=[];body.traverse(o=>{if(o.isGroup)joints.push(o);});for(const j of joints)batch(j);
  const still=['panda','koala','peafowl','puffin'].includes(s.id),target={x:cx,y:1,z:cz};targets.set(s.id,target);
  actors.push((t,viewer)=>{
   const a=t*.19+cx*.15,dx=still?0:1.44*Math.sin(a);
   root.position.set(cx+dx,.10,edge+s.bank*(4.7+.58*Math.cos(a)));root.rotation.y=still?(s.bank>0?Math.PI:0)+.28:Math.atan2(1.44*Math.cos(a),-s.bank*.58*Math.sin(a));
   target.x=root.position.x;target.z=root.position.z;target.y=alpineHeights[s.id]??ungulates[s.id]?.[0]??(s.id==='koala'||s.id==='panda'?1.12:['seal','croc','otter','tortoise'].includes(s.id)?.49:.84);
   root.visible=!viewer||Math.hypot(viewer.x-target.x,viewer.z-target.z)<46;
   if(root.visible)pose(t+cx*.07);
  });
 }
 for(const x of [50,73,96,119,142,165]){const region=regions[Math.round((x-50)/23)],c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');ctx.fillStyle='#304735';ctx.fillRect(0,0,512,112);ctx.fillStyle='#f0e4c6';ctx.font='bold 48px Microsoft JhengHei';ctx.fillText(region,24,73);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const sign=piece(gallery,new T.BoxGeometry(1.65,.41,.07),new T.MeshStandardMaterial({map}),x,1.42,6.82);line(gallery,'#7f7054',[x,0,6.82],[x,1.4,6.82],.051,.046);}
 batch(gallery,40);return {targets,update(t,p){for(const f of actors)f(t,p);}};
}
