import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MATERIALS, lightPass, shadowRadius } from '../src/labs/g6-sci-light-shadow/model.js';

test('book materials sorted into the three kinds', () => {
  const kinds = Object.fromEntries(MATERIALS.map((m) => [m.id, m.kind]));
  assert.equal(kinds.clearGlass, 'transparent');
  assert.equal(kinds.frosted, 'translucent');
  assert.equal(kinds.bottle, 'translucent');
  assert.equal(kinds.iron, 'opaque');
  assert.equal(kinds.card, 'opaque');
  assert.deepEqual(new Set(MATERIALS.map((m) => m.kind)), new Set(['transparent', 'translucent', 'opaque']));
});
test('light passes fully, partly or not at all', () => {
  assert.equal(lightPass('transparent'), 1);
  assert.ok(lightPass('translucent') > 0 && lightPass('translucent') < 1);
  assert.equal(lightPass('opaque'), 0);
  assert.equal(lightPass('nothing'), 0);
});
test('shadow grows as the ball nears the lamp', () => {
  const near = shadowRadius(30, 80, 180, 720), far = shadowRadius(30, 80, 580, 720);
  assert.ok(near > far && far > 30);
});
test('ball at the lamp never gives Infinity', () => assert.ok(Number.isFinite(shadowRadius(30, 80, 80, 720))));
