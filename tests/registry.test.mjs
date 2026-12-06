import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LABS } from '../src/labs/registry.js';

test('registry lists the four first labs', () => {
  assert.deepEqual(LABS.map((l) => l.id), ['g6-sci-mass-weight', 'g6-sci-lever', 'g6-sci-conductors', 'g6-sci-optics']);
});
test('every lab path is labs/<id>/', () => {
  for (const l of LABS) assert.equal(l.path, `labs/${l.id}/`);
});
test('chapters follow the book', () => {
  assert.deepEqual(LABS.map((l) => l.chapter), [7, 7, 8, 9]);
});
test('titles are the agreed Arabic titles', () => {
  assert.deepEqual(LABS.map((l) => l.title), [
    'الْمِيزَانُ النَّابِضِيُّ فِي الْكَوَاكِبِ',
    'تَوَازُنُ الْعَتَلَةِ',
    'فَاحِصُ التَّوْصِيلِ',
    'مِنْضَدَةُ الْبَصْرِيَّاتِ',
  ]);
});
