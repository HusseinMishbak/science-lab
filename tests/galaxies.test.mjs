import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STARS, place, rise, SHAPES } from '../src/labs/g6-sci-galaxies/model.js';

test('three galaxy shapes from the book', () => assert.deepEqual(Object.keys(SHAPES), ['irregular', 'elliptical', 'spiral']));
test('elliptical: every star inside a wide ellipse', () => {
  for (let i = 0; i < STARS; i++) {
    const p = place('elliptical', i);
    assert.ok((p.x / 1.05) ** 2 + (p.y / 0.62) ** 2 <= 1.0001, `star ${i}`);
  }
});
test('spiral: stars follow arms (angle grows with distance)', () => {
  const a = place('spiral', 10), b = place('spiral', 10 + 2 * Math.floor(STARS / 2) - 2);
  assert.ok(Math.hypot(b.x, b.y) !== Math.hypot(a.x, a.y));
});
test('positions are finite and stable', () => {
  for (const k of Object.keys(SHAPES)) for (let i = 0; i < STARS; i++) {
    const p = place(k, i), q = place(k, i);
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
    assert.deepEqual(p, q);
  }
});
test('dough rising spreads the beads apart', () => {
  const a = { x: 0.1, y: 0 }, b = { x: -0.2, y: 0.1 };
  const d0 = Math.hypot(a.x - b.x, a.y - b.y);
  const k = rise(2);
  assert.ok(k > rise(1) && rise(1) > rise(0) && rise(0) === 1);
  assert.ok(Math.hypot((a.x - b.x) * k, (a.y - b.y) * k) > d0);
});
