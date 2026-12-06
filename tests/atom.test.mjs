import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLES, pieceSize, scissorsCan, charge, isHydrogen } from '../src/labs/g6-sci-atom/model.js';

test('book samples: aluminium foil, copper sheet, iron piece, iron filings', () => {
  assert.deepEqual(SAMPLES.map((x) => x.id), ['aluminium', 'copper', 'iron', 'filings']);
  assert.equal(SAMPLES.find((x) => x.id === 'iron').element, SAMPLES.find((x) => x.id === 'filings').element);
});
test('each cut halves the piece; scissors stop after a few cuts', () => {
  assert.ok(pieceSize(1) < pieceSize(0) && pieceSize(5) > 0);
  assert.equal(scissorsCan(0), true);
  assert.equal(scissorsCan(6), false);
});
test('atom charge: equal electrons and protons is neutral', () => {
  assert.equal(charge(1, 1), 'neutral');
  assert.equal(charge(2, 1), 'positive');
  assert.equal(charge(1, 2), 'negative');
});
test('hydrogen: one proton, one electron', () => {
  assert.equal(isHydrogen(1, 0, 1), true);
  assert.equal(isHydrogen(1, 0, 0), false);
  assert.equal(isHydrogen(2, 0, 2), false);
});
