import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REACTIONS, isCorrect, swapParts } from '../src/labs/g6-sci-equation/model.js';

const water = REACTIONS.find((r) => r.id === 'water');
test('book reactions are present', () => {
  assert.deepEqual(water.reactants, ['هيدروجين', 'أوكسجين']);
  assert.deepEqual(water.products, ['ماء']);
  assert.equal(water.condition, 'طاقة');
  assert.ok(REACTIONS.find((r) => r.id === 'salt'));
});
test('correct placement: reactants, products, energy above the arrow', () => {
  assert.equal(isCorrect(water, { 'هيدروجين': 'r', 'أوكسجين': 'r', 'ماء': 'p', 'طاقة': 'above' }), true);
  assert.equal(isCorrect(water, { 'هيدروجين': 'r', 'أوكسجين': 'r', 'ماء': 'p', 'طاقة': 'r' }), false);
  assert.equal(isCorrect(water, { 'هيدروجين': 'p', 'أوكسجين': 'r', 'ماء': 'r', 'طاقة': 'above' }), false);
  assert.equal(isCorrect(water, {}), false);
});
test('swapping the card halves gives the two new products', () => {
  assert.deepEqual(swapParts(['كبريتيد', 'الهيدروجين'], ['كلوريد', 'الصوديوم']), ['كبريتيد الصوديوم', 'كلوريد الهيدروجين']);
});
