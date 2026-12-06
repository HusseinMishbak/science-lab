import { test } from 'node:test';
import assert from 'node:assert/strict';
import { breaks, PAIRS, PROTECTS } from '../src/labs/g6-sci-skeleton/model.js';

test('the walnut shell resists the hand, opens with the cracker', () => {
  assert.equal(breaks('hand'), false);
  assert.equal(breaks('cracker'), true);
  assert.equal(breaks('nothing'), false);
});
test('bone pairs compare chicken and human bones', () => {
  assert.ok(PAIRS.length >= 2);
  for (const p of PAIRS) assert.ok(p.chicken && p.human && p.job);
});
test('what the axial skeleton protects (book p60)', () => {
  assert.equal(PROTECTS.skull.organ, 'الدماغ');
  assert.equal(PROTECTS.spine.organ, 'الحبل الشوكي');
  assert.equal(PROTECTS.ribs.organ, 'القلب والرئتين');
});
