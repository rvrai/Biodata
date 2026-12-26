import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inkContours} from '../src/utils/inkTransition.mjs';
test('ink expands irregularly from pointer and covers all corners',()=>{
  const shapes=inkContours(1100,48,1440,900);
  assert.equal(shapes.length,4);
  const read=s=>[...s.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map(m=>[+m[1],+m[2]]);
  assert.equal(read(shapes[0]).length,84);
  assert.ok(read(shapes[0]).every(([x,y])=>x===1100&&y===48));
  const points=read(shapes[3]);
  const radii=points.map(([x,y])=>Math.hypot(x-1100,y-48));
  assert.ok(Math.max(...radii)-Math.min(...radii)>100);
  assert.ok(Math.min(...radii)>Math.hypot(1100,852));
});
