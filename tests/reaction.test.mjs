import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sugarStage, appleBrown, bubbles, waterLevel } from '../src/labs/g6-sci-reaction/model.js';

test('heated sugar: white, melts with vapour, browns, turns black', () => {
  assert.equal(sugarStage(0).id, 'white');
  assert.equal(sugarStage(2).id, 'melt');
  assert.ok(sugarStage(2).vapour);
  assert.equal(sugarStage(4).id, 'brown');
  assert.equal(sugarStage(9).id, 'black');
  assert.equal(sugarStage(-1).id, 'white');
});
test('a cut apple browns in the air over hours', () => {
  assert.equal(appleBrown(0), 0);
  assert.ok(appleBrown(1) > 0 && appleBrown(3) > appleBrown(1) && appleBrown(30) <= 1);
});
test('electrolysis: bubbles only with the battery connected, more at one lead', () => {
  assert.deepEqual(bubbles(false, 5), [0, 0]);
  const [a, b] = bubbles(true, 5);
  assert.ok(a > 0 && b > 0 && a > b);
});
test('water level falls slowly while current flows, never below a floor', () => {
  assert.equal(waterLevel(false, 100), 1);
  assert.ok(waterLevel(true, 10) < 1 && waterLevel(true, 1e6) >= 0.7);
});
