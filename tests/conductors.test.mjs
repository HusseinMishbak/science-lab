import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MATERIALS, circuitLit, brightness } from '../src/labs/g6-sci-conductors/model.js';

test('eleven book solids, five conductors, plus tap water', () => {
  assert.equal(MATERIALS.length, 12);
  assert.deepEqual(MATERIALS.filter((m) => m.conductor).map((m) => m.id).sort(), ['aluminium', 'copper', 'gold', 'iron', 'silver', 'water']);
});
test('tap water lights the bulb dimly', () => {
  assert.equal(circuitLit({ switchClosed: true, gap: 'water' }), true);
  const w = brightness({ switchClosed: true, gap: 'water' });
  assert.ok(w > 0 && w < brightness({ switchClosed: true, gap: 'copper' }));
  assert.equal(brightness({ switchClosed: true, gap: 'copper' }), 1);
  assert.equal(brightness({ switchClosed: false, gap: 'water' }), 0);
  assert.equal(brightness({ switchClosed: true, gap: 'glass' }), 0);
});
test('copper with switch closed lights', () => assert.equal(circuitLit({ switchClosed: true, gap: 'copper' }), true));
test('copper with switch open does not light', () => assert.equal(circuitLit({ switchClosed: false, gap: 'copper' }), false));
test('glass with switch closed does not light', () => assert.equal(circuitLit({ switchClosed: true, gap: 'glass' }), false));
test('empty gap does not light', () => assert.equal(circuitLit({ switchClosed: true, gap: null }), false));
test('unknown id does not light and does not throw', () => assert.equal(circuitLit({ switchClosed: true, gap: 'plutonium' }), false));
