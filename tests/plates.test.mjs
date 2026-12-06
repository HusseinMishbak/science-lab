import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLATES, converge } from '../src/labs/g6-sci-plates/model.js';

test('the two book plates are continental; an oceanic plate exists too', () => {
  const k = Object.fromEntries(PLATES.map((p) => [p.id, p.kind]));
  assert.equal(k.arabian, 'continental');
  assert.equal(k.african, 'continental');
  assert.ok(PLATES.some((p) => p.kind === 'oceanic'));
});
test('pushing closes the gap first, then lifts a mountain', () => {
  const a = converge(0), b = converge(1), c = converge(2);
  assert.ok(a.gap > b.gap && b.gap > c.gap);
  assert.equal(a.uplift, 0);
  assert.equal(b.uplift, 0);
  assert.ok(c.uplift > 0 && c.gap === 0);
});
test('out-of-range steps are clamped', () => {
  assert.deepEqual(converge(-3), converge(0));
  assert.deepEqual(converge(9), converge(2));
});
