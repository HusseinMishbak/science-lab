import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sprout, height, SEEDS } from '../src/labs/g6-sci-seeds/model.js';

test('without water the seed does not germinate', () => {
  assert.deepEqual(sprout(5, 'bean', false), { swell: 0, radicle: 0, plumule: 0, leaves: 0 });
});
test('the radicle comes out before the plumule, leaves last', () => {
  const d2 = sprout(2, 'bean', true), d4 = sprout(4, 'bean', true), d5 = sprout(5, 'bean', true);
  assert.ok(d2.radicle > 0 && d2.plumule === 0);
  assert.ok(d4.plumule > 0 && d4.leaves === 0);
  assert.ok(d5.leaves > 0);
});
test('beans grow faster than chickpeas', () => {
  assert.ok(sprout(3, 'bean', true).radicle > sprout(3, 'chickpea', true).radicle);
  assert.deepEqual(SEEDS.map((x) => x.id), ['bean', 'pea', 'chickpea']);
});
test('fresh seeds grow week by week; canned seeds do not', () => {
  assert.equal(height('canned', 3), 0);
  assert.ok(height('fresh', 3) > height('fresh', 1) && height('fresh', 0) === 0);
});
