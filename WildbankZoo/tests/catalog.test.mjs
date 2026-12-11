import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sites,walkable,moveVisitor} from '../src/simulation.js';
import {eastSites,regions,eastBounds} from '../src/east-catalog.js';
import {tools,habits} from '../src/habits-catalog.js';
const south=[...readFileSync(new URL('../src/south.js',import.meta.url),'utf8').matchAll(/\['(\w+)','[^']+','[A-Z]/g)].map(m=>m[1]);
const all=[...sites.map(s=>s.id),...south,...eastSites.map(s=>s.id)];
test('36 species with unique ids, six east regions',()=>{
  assert.equal(south.length,7);assert.equal(all.length,36);assert.equal(new Set(all).size,36);
  assert.equal(regions.length,6);assert.deepEqual([...new Set(eastSites.map(s=>s.region))],regions);
  assert.equal(eastSites.filter(s=>s.region==='高山與極地').length,6);
});
test('every species has exactly one habit that uses a known tool',()=>{
  const ids=habits.map(h=>h[0]);assert.deepEqual([...ids].sort(),[...all].sort());
  for(const [id,tool,react,name,text,hint] of habits){assert.ok(tools.some(t=>t.id===tool),id);assert.ok(react&&name&&text&&hint,id);}
  for(const t of tools)assert.ok(habits.some(h=>h[1]===t.id),t.id+' 至少要被一種動物使用');
});
test('east boardwalk reaches the new alpine region',()=>{
  const last=Math.max(...eastSites.map(s=>s.center));assert.ok(last+.7<=eastBounds.end&&walkable(last+.7,9.7));
  const p={x:48,z:9.7};moveVisitor(p,200,0);assert.ok(p.x>=last&&p.x<=eastBounds.end);
});
