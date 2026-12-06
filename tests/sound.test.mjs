import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loudness, fade } from '../src/labs/g6-sci-sound/model.js';

test('near the ear is louder than far; a card in between weakens it', () => {
  assert.ok(loudness('near') > loudness('far'));
  assert.ok(loudness('card') < loudness('near'));
});
test('metal pieces struck under water sound weaker to an ear in the air', () => {
  assert.ok(loudness('water') < loudness('air'));
});
test('the sound fades after the strike and is never negative', () => {
  assert.equal(fade(1, 0), 1);
  assert.ok(fade(1, 2) < 1 && fade(1, 100) >= 0);
  assert.equal(loudness('unknown'), 0);
});
