import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inner, outer, state, MUSCLES } from '../src/labs/g6-sci-muscles/model.js';

test('opening the angle lengthens the inner band and shortens the outer one', () => {
  assert.ok(inner(150) > inner(90) && inner(90) > inner(60));
  assert.ok(outer(150) < outer(90) && outer(90) < outer(60));
});
test('band state against its length at a right angle', () => {
  assert.equal(state(inner(90), inner(90)), 'rest');
  assert.equal(state(inner(150), inner(90)), 'relax');
  assert.equal(state(inner(60), inner(90)), 'contract');
});
test('muscle shapes and kinds from the book', () => {
  const k = Object.fromEntries(MUSCLES.map((m) => [m.id, m]));
  assert.equal(k.legs.shape, 'طويلة');
  assert.equal(k.spine.shape, 'قصيرة');
  assert.equal(k.belly.shape, 'عريضة');
  assert.equal(k.heart.kind, 'لاإرادية');
});
