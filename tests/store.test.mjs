import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/core/store.js';

const fake = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
};

test('markDone then isDone is true', () => {
  const s = createStore(fake());
  assert.equal(s.isDone('g6-sci-lever'), false);
  s.markDone('g6-sci-lever');
  assert.equal(s.isDone('g6-sci-lever'), true);
});
test('all() returns an ISO date per done lab', () => {
  const s = createStore(fake());
  s.markDone('g6-sci-optics');
  assert.match(s.all()['g6-sci-optics'], /^\d{4}-\d{2}-\d{2}T/);
});
test('corrupted storage gives {} and does not throw', () => {
  const s = createStore(fake({ 'science-lab:v1': '{not json' }));
  assert.deepEqual(s.all(), {});
  assert.equal(s.isDone('x'), false);
});
test('storage that throws (private mode) does not break the lab', () => {
  const s = createStore({ getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } });
  assert.doesNotThrow(() => s.markDone('a'));
  assert.equal(s.isDone('a'), true);
});
