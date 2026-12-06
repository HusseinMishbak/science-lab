import { test } from 'node:test';
import assert from 'node:assert/strict';
import { burnTime, oxygenLeft, flame, dropsOn } from '../src/labs/g6-sci-air-gases/model.js';

test('a bigger glass keeps the candle burning longer', () => assert.ok(burnTime('large') > burnTime('small')));
test('oxygen falls with time and never goes below zero', () => {
  assert.equal(oxygenLeft(0, 'small'), 1);
  assert.ok(oxygenLeft(2, 'small') < 1);
  assert.equal(oxygenLeft(1000, 'small'), 0);
});
test('flame goes out before the oxygen is all gone', () => {
  assert.ok(flame(1) > 0);
  assert.equal(flame(0.1), 0);
});
test('an uncovered candle keeps burning', () => assert.equal(oxygenLeft(1000, null), 1));
test('drops form on a cold bottle only', () => {
  assert.equal(dropsOn('room', 30), 0);
  assert.ok(dropsOn('cold', 3) > 0 && dropsOn('cold', 3) <= dropsOn('cold', 20));
  assert.ok(dropsOn('cold', 1e6) <= 1);
});
