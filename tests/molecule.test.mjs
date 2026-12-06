import { test } from 'node:test';
import assert from 'node:assert/strict';
import { identify, kindOf } from '../src/labs/g6-sci-molecule/model.js';

test('same atoms make an element molecule', () => {
  assert.equal(kindOf(['H', 'H']), 'element');
  assert.equal(identify(['H', 'H']).id, 'h2');
});
test('different atoms make a compound molecule', () => {
  assert.equal(kindOf(['H', 'O', 'H']), 'compound');
  assert.equal(identify(['O', 'H', 'H']).id, 'water');
  assert.equal(identify(['Cl', 'H']).id, 'hcl');
  assert.equal(identify(['O', 'C', 'O']).id, 'co2');
});
test('one atom alone is not a molecule; unknown mixes are still classified', () => {
  assert.equal(kindOf(['H']), null);
  assert.equal(identify(['H']), null);
  assert.equal(identify(['C', 'H']), null);
  assert.equal(kindOf(['C', 'H']), 'compound');
});
