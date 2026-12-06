import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLACES, springStretch, panBalanceTilt } from '../src/labs/g6-sci-mass-weight/model.js';

test('valley: marks equal mass', () => assert.equal(springStretch(6, 'valley').marks, 6));
test('moon reads less than valley for same mass', () => assert.ok(springStretch(6, 'moon').marks < springStretch(6, 'valley').marks));
test('mountain is between moon and valley', () => {
  const m = springStretch(6, 'mountain').marks;
  assert.ok(m < 6 && m > springStretch(6, 'moon').marks);
});
test('over capacity: overloaded and pinned at 10', () => {
  const r = springStretch(12, 'valley');
  assert.equal(r.overloaded, true);
  assert.equal(r.marks, 10);
});
test('12 kg on the moon is within the scale', () => assert.equal(springStretch(12, 'moon').overloaded, false));
test('zero mass gives zero, not NaN', () => assert.deepEqual(springStretch(0, 'moon'), { marks: 0, overloaded: false }));
test('unknown place falls back to valley', () => assert.equal(springStretch(4, 'mars').marks, 4));
test('pan balance level when equal, any place', () => {
  assert.equal(panBalanceTilt(6, 6), 0);
  for (const p of Object.keys(PLACES)) assert.equal(panBalanceTilt(6, 6, p), 0);
});
test('pan balance tips toward heavier side', () => {
  assert.ok(panBalanceTilt(8, 4) > 0);
  assert.ok(panBalanceTilt(2, 4) < 0);
  assert.ok(Math.abs(panBalanceTilt(100, 0)) <= 1);
});
