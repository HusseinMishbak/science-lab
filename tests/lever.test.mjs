import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forceNeeded, leverType, EXAMPLES } from '../src/labs/g6-sci-lever/model.js';

test('fulcrum in the middle: force equals load, type 1', () => {
  const p = { fulcrum: 0.5, load: 0.2, effort: 0.8 };
  assert.ok(Math.abs(forceNeeded({ ...p, loadWeight: 10 }) - 10) < 1e-9);
  assert.equal(leverType(p), 1);
});
test('fulcrum nearer the load: less force', () => {
  assert.ok(forceNeeded({ fulcrum: 0.4, load: 0.2, effort: 0.9, loadWeight: 10 }) < 10);
});
test('type 2: load between effort and fulcrum', () => assert.equal(leverType({ fulcrum: 0, load: 0.5, effort: 1 }), 2));
test('type 3: effort between load and fulcrum', () => assert.equal(leverType({ fulcrum: 0, effort: 0.5, load: 1 }), 3));
test('mirrored order gives the same type', () => assert.equal(leverType({ fulcrum: 1, load: 0.5, effort: 0 }), 2));
test('effort on the fulcrum: null, not Infinity', () => {
  assert.equal(forceNeeded({ fulcrum: 0.5, load: 0.2, effort: 0.5, loadWeight: 10 }), null);
  assert.equal(forceNeeded({ fulcrum: 0.5, load: 0.2, effort: 0.51, loadWeight: 10 }), null);
});
test('load on the fulcrum needs no force', () => assert.equal(forceNeeded({ fulcrum: 0.5, load: 0.5, effort: 0.9, loadWeight: 10 }), 0));
test('book examples and their types', () => {
  assert.deepEqual(EXAMPLES.map((e) => e.type), [1, 1, 2, 3]);
});
