import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MATERIALS, circuitLit } from '../src/labs/g6-sci-conductors/model.js';

test('eleven book materials, five conductors', () => {
  assert.equal(MATERIALS.length, 11);
  assert.deepEqual(MATERIALS.filter((m) => m.conductor).map((m) => m.id).sort(), ['aluminium', 'copper', 'gold', 'iron', 'silver']);
});
test('copper with switch closed lights', () => assert.equal(circuitLit({ switchClosed: true, gap: 'copper' }), true));
test('copper with switch open does not light', () => assert.equal(circuitLit({ switchClosed: false, gap: 'copper' }), false));
test('glass with switch closed does not light', () => assert.equal(circuitLit({ switchClosed: true, gap: 'glass' }), false));
test('empty gap does not light', () => assert.equal(circuitLit({ switchClosed: true, gap: null }), false));
test('unknown id does not light and does not throw', () => assert.equal(circuitLit({ switchClosed: true, gap: 'plutonium' }), false));
