import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { LABS } from '../src/labs/registry.js';
import { ICONS } from '../src/core/icons.js';

test('the first four labs keep their ids and titles', () => {
  const byId = Object.fromEntries(LABS.map((l) => [l.id, l.title]));
  assert.equal(byId['g6-sci-mass-weight'], 'الميزان النابضي في الكواكب');
  assert.equal(byId['g6-sci-lever'], 'توازن العتلة');
  assert.equal(byId['g6-sci-conductors'], 'فاحص التوصيل');
  assert.equal(byId['g6-sci-optics'], 'منضدة البصريات');
});
test('ids are unique and every lab path is labs/<id>/', () => {
  assert.equal(new Set(LABS.map((l) => l.id)).size, LABS.length);
  for (const l of LABS) assert.equal(l.path, `labs/${l.id}/`);
});
test('labs follow the book order (intro is chapter 0)', () => {
  const ch = LABS.map((l) => l.chapter);
  assert.deepEqual(ch, [...ch].sort((a, b) => a - b));
});
test('every lab has a page, a known icon and matching content', async () => {
  for (const l of LABS) {
    assert.ok(existsSync(new URL(`../labs/${l.id}/index.html`, import.meta.url)), l.id);
    assert.ok(ICONS[l.icon], `${l.id} icon ${l.icon}`);
    const { default: c } = await import(`../src/labs/${l.id}/content.js`);
    assert.equal(c.id, l.id);
    assert.ok(c.goals.length >= 2 && c.predict.options.length >= 2 && c.conclude.options.length >= 2);
    assert.ok(c.predict.answer < c.predict.options.length && c.conclude.answer < c.conclude.options.length);
    assert.doesNotMatch(JSON.stringify(c), /[ً-ْٰ]/, `${l.id} has tashkeel`);
  }
});
