import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bulbOn, labelsRight, running } from '../src/labs/g6-sci-nerves/model.js';

test('bulb lights only with the switch closed and the wires connected', () => {
  assert.equal(bulbOn({ closed: true, wired: true }), true);
  assert.equal(bulbOn({ closed: false, wired: true }), false);
  assert.equal(bulbOn({ closed: true, wired: false }), false);
});
test('cards: brain at the battery, nerves at the wires, body at the bulb', () => {
  assert.equal(labelsRight({ brain: 'battery', nerves: 'wires', body: 'bulb' }), true);
  assert.equal(labelsRight({ brain: 'bulb', nerves: 'wires', body: 'battery' }), false);
  assert.equal(labelsRight({}), false);
});
test('one switch runs every connected device at the same time', () => {
  assert.deepEqual(running(true, ['fan', 'lamp']), ['fan', 'lamp']);
  assert.deepEqual(running(false, ['fan', 'lamp']), []);
});
