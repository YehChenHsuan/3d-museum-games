// 高山與極地展區：馴鹿、羊駝、北極熊、雪豹、北極狐、北極海鸚
import {group,oval,rod} from './animals.js';
const black='#2b2926',paired=fn=>{for(const s of [-1,1])fn(s);};
function tube(p,m,pts,r){for(let i=1;i<pts.length;i++){rod(p,m,pts[i-1],pts[i],r[i-1],r[i],12);if(i<pts.length-1)oval(p,m,...pts[i],r[i],r[i],r[i]);}}
function leg(p,x,y,z,len,r,m,foot,paw=false){
  const g=group(p,x,y,z),knee=group(g,0,-len*.5,-.02);
  tube(g,m,[[0,0,0],[0,-len*.5,-.02]],[r*1.25,r*.86]);
  tube(knee,m,[[0,0,0],[0,-len*.5+.05,.03]],[r*.86,r*.62]);
  oval(knee,foot,0,-len*.5+.05,paw?.07:.03,paw?r*1.05:r*.72,paw?r*.55:.06,paw?r*1.35:r*.85);
  return {g,knee};
}
function eye(head,s,x,y,z,r){oval(head,black,s*x,y,z,r,r*1.05,r*.8);oval(head,'#ffffff',s*(x+r*.25),y+r*.4,z+r*.55,r*.28,r*.28,r*.2);}
function spots(p,m,h,w,ry,L,n,size,seed=3){
  let k=seed;const rnd=()=>(k=(k*9301+49297)%233280)/233280;
  for(let i=0;i<n;i++){const z=(rnd()*1.7-.85)*L,f=Math.sqrt(Math.max(0,1-(z/L)**2)),u=(rnd()*2.4-1.2);
    const o=oval(p,m,w*1.01*Math.sin(u)*f,h+ry*1.01*Math.cos(u)*f,z,size*(.7+rnd()*.6),size*(.5+rnd()*.4),size*(.8+rnd()*.5));o.rotation.z=-u;}
}
function quad(g,o){
  const {h,w,L,m,belly=m,legM=m,foot=black,neck=.35,neckUp=.4,head=.22,snout=.18,paw=false,ry=w*1.08}=o;
  const top=group(g),legs=[];
  oval(top,m,0,h,0,w,ry,L);
  oval(top,belly,0,h-ry*.35,.05,w*.86,ry*.7,L*.82);
  oval(top,m,0,h+ry*.12,L*.55,w*1.02,ry*1.02,L*.5);
  oval(top,m,0,h+ry*.02,-L*.55,w*.98,ry*.98,L*.48);
  paired(s=>{for(const f of [-1,1]){const l=leg(top,s*w*.6,h-ry*.25,f*L*.62,h-ry*.25,o.legR??w*.2,legM,foot,paw);legs.push(l);}});
  const nk=group(top,0,h+ry*.35,L*.82);
  tube(nk,m,[[0,0,0],[0,neck*neckUp,neck*.55],[0,neck*(neckUp+.25),neck*.85]],[w*.62,w*.5,w*.42]);
  const hd=group(nk,0,neck*(neckUp+.25),neck*.85);
  oval(hd,m,0,0,head*.2,head*.78,head*.82,head);
  oval(hd,o.snoutM||m,0,-head*.18,head*.7+snout*.5,head*.5,head*.46,snout+head*.2);
  oval(hd,black,0,-head*.12,head*.8+snout*1.05,head*.2,head*.15,head*.12);
  paired(s=>eye(hd,s,head*.55,head*.2,head*.55,head*.13));
  const tail=group(top,0,h+ry*.2,-L*1.02);
  return {top,legs,nk,hd,tail};
}
function walkPose(r,{speed=2,swing=.3,bob=.02,tailAmp=.3,headAmp=.15}={}){
  return t=>{r.legs.forEach((l,i)=>{const ph=t*speed+(i===0||i===3?0:Math.PI);l.g.rotation.x=swing*Math.sin(ph);l.knee.rotation.x=Math.max(0,-swing*1.3*Math.sin(ph+.7));});
    r.top.position.y=bob*Math.abs(Math.sin(t*speed));r.hd.rotation.y=headAmp*Math.sin(t*.7);r.nk.rotation.x=.12*Math.max(0,Math.sin(t*.45));r.tail.rotation.y=tailAmp*Math.sin(t*1.6);};
}
const builders={
  reindeer(g){
    const r=quad(g,{h:1.02,w:.36,L:.82,m:'#7b6551',belly:'#a99a84',legM:'#5d4c3d',foot:'#2c2620',neck:.6,neckUp:.55,head:.2,snout:.2,snoutM:'#6c5a49'});
    oval(r.nk,'#e7ddc8',0,.08,.22,.34,.36,.36);oval(r.top,'#efe7d6',0,1.06,-.82,.28,.28,.12);
    const ant='#d8c49a';
    paired(s=>{oval(r.hd,'#6d5a48',s*.16,.18,-.02,.06,.12,.04).rotation.z=-s*.6;
      const a=group(r.hd,s*.08,.16,-.02);tube(a,ant,[[0,0,0],[s*.18,.32,-.16],[s*.36,.6,-.12],[s*.42,.86,.08],[s*.34,1.02,.24]],[.034,.03,.026,.02,.012]);
      tube(a,ant,[[s*.18,.32,-.16],[s*.18,.5,.12],[s*.1,.62,.2]],[.024,.018,.01]);tube(a,ant,[[s*.38,.64,-.12],[s*.56,.84,-.2]],[.02,.008]);tube(a,ant,[[0,.06,0],[s*.04,.18,.22],[0,.2,.3]],[.024,.016,.008]);});
    tube(r.tail,'#efe7d6',[[0,0,0],[0,-.12,-.06]],[.06,.04]);
    return walkPose(r,{speed:2,swing:.28});
  },
  alpaca(g){
    const wool='#efe3cb',r=quad(g,{h:.82,w:.34,L:.6,m:wool,legM:'#e6d7bb',foot:'#4b3f33',neck:.95,neckUp:1.05,head:.16,snout:.09,snoutM:'#e2d2b4',legR:.09});
    for(let i=0;i<22;i++){const a=i*2.4,z=-.5+(i%7)*.17;oval(r.top,i%3?wool:'#f6edd9',.3*Math.cos(a),.82+.3*Math.sin(a),z,.17,.16,.17);}
    for(let i=0;i<7;i++)oval(r.nk,'#f3e8d2',0,.15+i*.15,.1+i*.06,.17,.13,.15);
    oval(r.hd,'#f6eedb',0,.14,0,.17,.12,.15);
    paired(s=>{const e=group(r.hd,s*.09,.16,-.03);tube(e,'#e2d2b4',[[0,0,0],[s*.04,.13,.01],[s*.02,.22,.05]],[.032,.028,.006]);});
    oval(r.tail,wool,0,-.02,-.02,.1,.12,.1);
    const run=walkPose(r,{speed:1.8,swing:.24,headAmp:.25});
    return t=>{run(t);r.hd.rotation.x=.12*Math.sin(t*1.1);};
  },
  polarbear(g){
    const fur='#f1ede1',r=quad(g,{h:.78,w:.56,L:.98,m:fur,belly:'#e6e0cf',legM:fur,foot:'#ece6d6',neck:.42,neckUp:.12,head:.26,snout:.2,paw:true,legR:.16,ry:.6});
    oval(r.top,fur,0,.98,-.35,.6,.62,.6);
    paired(s=>oval(r.hd,fur,s*.2,.2,-.06,.08,.08,.05));
    oval(r.tail,fur,0,-.06,.04,.1,.1,.08);
    return walkPose(r,{speed:1.4,swing:.22,headAmp:.35,tailAmp:.1});
  },
  snowleopard(g){
    const fur='#ddd6c6',r=quad(g,{h:.55,w:.24,L:.62,m:fur,belly:'#f1ece1',legM:fur,foot:'#e5dfd0',neck:.22,neckUp:.3,head:.16,snout:.07,paw:true,legR:.075,ry:.26});
    spots(r.top,'#5b5348',.55,.24,.26,.62,46,.045,7);
    paired(s=>{oval(r.hd,fur,s*.12,.13,-.04,.05,.05,.025);oval(r.hd,'#58504a',s*.12,.13,-.055,.03,.03,.01);});
    oval(r.hd,'#b98e86',0,-.04,.26,.035,.025,.02);
    const segs=[];let prev=r.tail;
    for(let i=0;i<9;i++){const sg=group(prev,0,i?0:0,i?-.12:0);oval(sg,i%3===2?'#5b5348':fur,0,0,-.06,.075+(i>6?.012:0),.075+(i>6?.012:0),.08);segs.push(sg);prev=sg;}
    const run=walkPose(r,{speed:2.2,swing:.3,headAmp:.2,tailAmp:0});
    return t=>{run(t);segs.forEach((s,i)=>{s.rotation.y=.16*Math.sin(t*1.3-i*.5);s.rotation.x=i===0?-.5:.06;});};
  },
  arcticfox(g){
    const fur='#f6f4ee',r=quad(g,{h:.3,w:.15,L:.28,m:fur,legM:'#ece8df',foot:'#d9d3c6',neck:.14,neckUp:.4,head:.11,snout:.09,legR:.04,ry:.16});
    for(let i=0;i<10;i++)oval(r.top,fur,.13*Math.cos(i*2.1),.3+.13*Math.sin(i*2.1),-.2+(i%5)*.1,.08,.08,.09);
    oval(r.nk,'#ffffff',0,.06,.08,.13,.12,.12);
    paired(s=>{const e=oval(r.hd,fur,s*.065,.1,-.02,.035,.05,.02);e.rotation.z=-s*.4;});
    const tail=group(r.tail,0,0,0);tube(tail,fur,[[0,0,0],[0,-.06,-.18],[0,-.12,-.34]],[.06,.11,.07]);oval(tail,fur,0,-.13,-.38,.07,.07,.08);
    const run=walkPose(r,{speed:3.4,swing:.32,headAmp:.35,tailAmp:.25});
    return t=>{run(t);r.hd.rotation.z=.25*Math.sin(t*.6);};
  },
  puffin(g){
    const body=group(g),h=.3,feet=[],wings=[];
    oval(body,'#1e1f22',0,h,-.02,.13,.17,.13);oval(body,'#f4f2ec',0,h-.02,.06,.11,.15,.08);
    const head=group(body,0,h+.17,.03);
    oval(head,'#1e1f22',0,0,0,.09,.09,.09);paired(s=>oval(head,'#e9e8e2',s*.055,-.005,.035,.035,.055,.05));
    const beak=group(head,0,-.01,.08);
    oval(beak,'#e2582c',0,0,.03,.03,.055,.05);oval(beak,'#f0b43a',0,.01,.06,.026,.042,.03);oval(beak,'#7c8a92',0,0,-.004,.034,.06,.012);
    paired(s=>{oval(head,black,s*.06,.02,.04,.014,.014,.01);oval(head,'#e2582c',s*.06,.022,.043,.018,.004,.008);
      const w=oval(body,'#1e1f22',s*.12,h+.02,-.03,.03,.13,.08);wings.push(w);
      const f=group(body,s*.05,h-.15,.01);rod(f,'#f07b35',[0,0,0],[0,-.08,.01],.015,.012,6);oval(f,'#f07b35',0,-.09,.04,.035,.008,.05);feet.push(f);});
    oval(body,'#1e1f22',0,h-.04,-.15,.05,.04,.07);
    return t=>{body.rotation.z=.08*Math.sin(t*3);feet.forEach((f,i)=>f.rotation.x=.3*Math.sin(t*3+i*Math.PI));head.rotation.y=.4*Math.sin(t*.8);wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.08+.06*Math.sin(t*4)));};
  }
};
export const alpineIds=Object.keys(builders);
export function alpine(g,id){return builders[id](g);}
export const alpineHeights={reindeer:1.5,alpaca:1.7,polarbear:1.1,snowleopard:.7,arcticfox:.42,puffin:.5};
