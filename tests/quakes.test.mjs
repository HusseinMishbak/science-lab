import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pull, trace } from '../src/labs/g6-sci-quakes/model.js';

test('pulling both blocks the same way builds no stress', () => {
  let s = { stress: 0, offset: 0 };
  for (let i = 0; i < 50; i++) s = pull(s, 'same', 0.1);
  assert.equal(s.stress, 0);
  assert.equal(s.shake, 0);
});
test('pulling opposite ways locks, then slips suddenly with a shake', () => {
  let s = { stress: 0, offset: 0 }, slips = 0, maxShake = 0;
  for (let i = 0; i < 60; i++) { s = pull(s, 'opposite', 0.05); if (s.shake > 0) { slips++; maxShake = Math.max(maxShake, s.shake); } }
  assert.ok(slips >= 1 && maxShake > 0.5);
  assert.ok(s.stress >= 0 && s.stress <= 1);
});
test('seismograph line: flat when calm, taller for a stronger quake', () => {
  assert.equal(trace(1.3, 0), 0);
  const peak = (k) => Math.max(...Array.from({ length: 200 }, (_, i) => Math.abs(trace(i / 50, k))));
  assert.ok(peak(1) > peak(0.4) && peak(0.4) > 0);
  assert.ok(peak(1) <= 1);
});
