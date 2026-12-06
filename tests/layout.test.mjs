import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { watchLayout } from '../src/core/layout.js';

const fakeMql = (matches) => {
  const ls = new Set();
  return { matches, addEventListener: (_, f) => ls.add(f), removeEventListener: (_, f) => ls.delete(f), fire(m) { this.matches = m; ls.forEach((f) => f({ matches: m })); } };
};

test('layout switches on aspect change keeps state', () => {
  const mql = fakeMql(false);
  const calls = [];
  const w = watchLayout(mql, (l) => calls.push(l));
  assert.equal(w.landscape(), false);
  mql.fire(true);
  assert.deepEqual(calls, [true]);
  assert.equal(w.landscape(), true);
  w.stop();
  mql.fire(false);
  assert.deepEqual(calls, [true]);
});
test('stage blocks touch scroll', () => {
  const css = readFileSync(new URL('../src/core/frame.css', import.meta.url), 'utf8');
  const rule = (sel) => (css.match(new RegExp(`\\${sel}\\s*\\{([^}]*)\\}`)) || [])[1] || '';
  assert.match(rule('.lab-stage'), /touch-action:\s*none/);
  assert.doesNotMatch(rule('.lab-panel'), /touch-action:\s*none/);
});
