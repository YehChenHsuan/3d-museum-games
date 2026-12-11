import test from 'node:test';
import assert from 'node:assert/strict';
import {sites} from '../src/world.js';
import {tools,habits} from '../src/habits-catalog.js';
test('every creature has one habit with a known tool',()=>{
  assert.deepEqual(habits.map(h=>h[0]).sort(),sites.map(s=>s.id).sort());
  for(const [id,tool,react,name,text,hint] of habits){assert.ok(tools.some(t=>t.id===tool),id);assert.ok(react&&name&&text&&hint,id);}
  for(const t of tools)assert.ok(habits.some(h=>h[1]===t.id),t.id);
});
