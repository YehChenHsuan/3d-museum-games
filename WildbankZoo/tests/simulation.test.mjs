import test from 'node:test';
import assert from 'node:assert/strict';
import {createHerd,tickHerd,moveVisitor,walkable,sites,pond,browse,verbs} from '../src/simulation.js';
test('twelve individuals across three habitats use reproducible initial conditions',()=>{
  const h=createHerd();assert.deepEqual(h.animals,createHerd().animals);
  assert.deepEqual(sites.map(s=>h.animals.filter(a=>s===a.site).length),[5,4,3]);
});
test('visitors stay on deck, slide along rails, and reach all four sides',()=>{
  const p={x:0,z:9.6};moveVisitor(p,0,-100);assert.ok(p.z>=7.65&&p.z<7.86);
  moveVisitor(p,5,-8);assert.ok(p.x>4.9&&walkable(p.x,p.z));
  moveVisitor(p,43,0);moveVisitor(p,0,-38);assert.ok(p.z< -28.65);
  moveVisitor(p,-96,0);assert.ok(p.x< -46.5);moveVisitor(p,0,40);assert.ok(p.z>7.65);
  moveVisitor(p,-80,80);assert.ok(walkable(p.x,p.z)&&p.x>=-49.5&&p.z<=11.8);
});
test('all species complete each behavior, forage and drink at resources, keep inside their habitat',()=>{
  const h=createHerd(),seen=sites.map(()=>new Set());
  for(let frame=0;frame<30*360;frame++){
    tickHerd(h,1/30);
    for(const a of h.animals){
      assert.ok(Number.isFinite(a.angle)&&Math.abs(a.x-a.site.center)<=12.001&&a.z>=-24.001&&a.z<=4.001);
      const w=pond(a.site);assert.ok(((a.x-w.x)/w.rx)**2+((a.z-w.z)/w.rz)**2>=.99,'animal enters pond');
      if(!a.arrived)continue;seen[a.zone].add(a.activity);
      if(a.activity==='drink')assert.ok(Math.hypot(a.x-w.x,a.z-w.z)<7);
      if(a.activity==='feed'){const b=browse(a.site);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<3.1);}
    }
  }
  for(const [i,set] of seen.entries())assert.deepEqual([...set].sort(),Object.keys(verbs).sort(),sites[i].name);
  for(const a of h.animals)assert.ok(a.steps>8);
});

