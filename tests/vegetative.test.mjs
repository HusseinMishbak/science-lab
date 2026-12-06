import { test } from 'node:test';
import assert from 'node:assert/strict';
import { potato, onion } from '../src/labs/g6-sci-vegetative/model.js';

test('a potato with eyes grows a stem and new tubers by week 4', () => {
  const w4 = potato('whole', 4);
  assert.ok(w4.stem > potato('whole', 1).stem && w4.tubers >= 3);
  assert.equal(potato('whole', 0).stem, 0);
});
test('a piece with eyes grows; a piece without eyes does not', () => {
  assert.ok(potato('eyes', 4).stem > 0);
  assert.deepEqual(potato('noeyes', 4), { stem: 0, tubers: 0 });
});
test('the onion bulb grows roots, leaves, then new lobes', () => {
  assert.ok(onion(1).roots > 0 && onion(1).lobes === 0);
  assert.ok(onion(3).leaves > onion(1).leaves && onion(3).lobes > 0);
});
