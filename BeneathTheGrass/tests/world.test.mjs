import test from 'node:test';import assert from 'node:assert/strict';
import {allowed,start,move,nearby,sites,height,habitat,pond,rocks,antPose,bugPose,leafPoint,wormPoint,snailPose} from '../src/world.js';
test('continuous walking route reaches every observation, descends and exits',()=>{
  const p={...start},visited=new Set(),habitats=new Set();let low=0;
  for(let i=0;i<1980;i++){move(p,0,-.05);const s=nearby(p);if(s)visited.add(s.id);low=Math.min(low,height(p.x,p.z));habitats.add(habitat(p.z));}
  assert.equal(visited.size,30);assert.equal(sites.length,30);assert.equal(new Set(sites.map(s=>s.latin)).size,30);assert.equal(habitats.size,8);assert.ok(low< -3.4&&height(p.x,p.z)>-.5);assert.ok(p.z>=-82.801&&p.z< -82.7);
});
test('water, rock, cave walls and animal lanes constrain player movement',()=>{
  for(const r of [pond,...rocks])assert.equal(allowed(r.x,r.z),false);
  const p={x:0,z:-22};move(p,20,0);assert.ok(p.x<.88);move(p,-20,0);assert.ok(p.x> -3.1);assert.ok(allowed(p.x,p.z));
  for(const s of sites)assert.ok(!allowed(s.x,s.z));
});
test('trajectories stay in their habitats and the ladybird tracks the host leaf',()=>{
  for(let t=0;t<130;t+=.18){
    for(let i=0;i<6;i++){const a=antPose(t,i);assert.ok(!allowed(a.x,a.z));}
    const b=bugPose(t);assert.ok(Math.abs(b.y-leafPoint(b.z-1.75,b.x-3.1).y)<1e-10);assert.ok(Math.abs(b.x-3.1)<=.49);
    const s=snailPose(t);assert.ok(!allowed(s.x,s.z));for(const u of [0,.4,1]){const w=wormPoint(t,u);assert.ok(height(w.x,w.z)< -3&& !allowed(w.x,w.z));}
  }
});

