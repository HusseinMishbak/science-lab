import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICES, parallelRays, convexLensImage, planeMirrorImageDist } from '../src/labs/g6-sci-optics/model.js';

test('five devices from the book', () => assert.deepEqual(DEVICES.map((d) => d.id), ['plane-mirror', 'concave-mirror', 'convex-mirror', 'convex-lens', 'concave-lens']));
test('what each device does to parallel rays', () => {
  assert.equal(parallelRays('convex-lens'), 'meet');
  assert.equal(parallelRays('concave-mirror'), 'meet');
  assert.equal(parallelRays('concave-lens'), 'spread');
  assert.equal(parallelRays('convex-mirror'), 'spread');
  assert.equal(parallelRays('plane-mirror'), 'reflect-same');
});
test('far object: image on paper, inverted, reduced', () => {
  const r = convexLensImage(3);
  assert.equal(r.onPaper, true); assert.equal(r.inverted, true); assert.equal(r.enlarged, false);
  assert.ok(Math.abs(r.imageDist - 1.5) < 1e-9);
});
test('object between f and 2f: enlarged', () => {
  const r = convexLensImage(1.5);
  assert.equal(r.onPaper, true); assert.equal(r.enlarged, true);
});
test('object at or inside focus: no image on paper, no Infinity', () => {
  for (const u of [1, 1.01, 0.5]) {
    const r = convexLensImage(u);
    assert.deepEqual(r, { onPaper: false, enlarged: null, inverted: null, imageDist: null });
  }
});
test('plane mirror: image distance equals object distance', () => assert.equal(planeMirrorImageDist(4), 4));

test('plane mirror: same size, upright, reversed, at any distance', async () => {
  const { mirrorImage } = await import('../src/labs/g6-sci-optics/model.js');
  for (const u of [0.5, 1.5, 3]) assert.deepEqual(mirrorImage('plane', u), { size: 1, upright: true, reversed: true });
});
test('concave mirror: near enlarged upright, farther inverted, far smaller', async () => {
  const { mirrorImage } = await import('../src/labs/g6-sci-optics/model.js');
  const near = mirrorImage('concave', 0.5), mid = mirrorImage('concave', 1.5), far = mirrorImage('concave', 3);
  assert.ok(near.upright && near.size > 1);
  assert.ok(!mid.upright && mid.size > 1);
  assert.ok(!far.upright && far.size < 1);
  assert.equal(mirrorImage('concave', 1), null, 'at the focus no image forms');
});
test('convex mirror: always smaller and upright', async () => {
  const { mirrorImage } = await import('../src/labs/g6-sci-optics/model.js');
  for (const u of [0.5, 1.5, 3]) { const r = mirrorImage('convex', u); assert.ok(r.upright && r.size < 1 && r.size > 0); }
});
