import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bulbLight } from '../src/labs/g6-sci-circuit/model.js';

const on = { batteries: 1, bulbs: 1, closed: true, connected: true };
test('one battery, one bulb, closed switch: normal light', () => assert.equal(bulbLight(on), 1));
test('open switch: dark', () => assert.equal(bulbLight({ ...on, closed: false }), 0));
test('battery disconnected: dark', () => assert.equal(bulbLight({ ...on, connected: false }), 0));
test('two batteries: brighter', () => assert.ok(bulbLight({ ...on, batteries: 2 }) > 1));
test('two bulbs on one battery: both light, dimmer', () => {
  const b = bulbLight({ ...on, bulbs: 2 });
  assert.ok(b > 0 && b < 1);
});
test('no batteries: dark, never NaN', () => assert.equal(bulbLight({ ...on, batteries: 0 }), 0));
