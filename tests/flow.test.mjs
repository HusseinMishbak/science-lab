import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFlow } from '../src/core/flow.js';

const content = {
  id: 't', title: 'ت',
  predict: { ask: 'س', options: ['أ', 'ب'], answer: 1, why: 'لأن' },
  task: 'مهمة',
  goals: [{ id: 'g1', text: 'هدف ١' }, { id: 'g2', text: 'هدف ٢' }],
  conclude: { ask: 'س٢', options: ['أ', 'ب', 'ج'], answer: 2, why: 'لأن٢' },
};

test('predict moves to try after any option', () => {
  const f = createFlow(content);
  assert.equal(f.stage, 'predict');
  const r = f.choosePredict(0);
  assert.equal(r.correct, false);
  assert.equal(r.why, 'لأن');
  assert.equal(f.stage, 'try');
});
test('conclude locked until all goals', () => {
  const f = createFlow(content);
  f.choosePredict(1);
  assert.equal(f.toConclude(), false);
  f.reachGoal('g1');
  f.reachGoal('g1');
  assert.equal(f.toConclude(), false);
  f.reachGoal('g2');
  assert.deepEqual([...f.goalsReached].sort(), ['g1', 'g2']);
  assert.equal(f.toConclude(), true);
  assert.equal(f.stage, 'conclude');
});
test('unknown goal id is ignored', () => {
  const f = createFlow(content);
  f.choosePredict(1);
  f.reachGoal('nope');
  assert.equal(f.goalsReached.size, 0);
});
test('goals before try stage do not count', () => {
  const f = createFlow(content);
  f.reachGoal('g1');
  assert.equal(f.goalsReached.size, 0);
});
test('wrong conclude shows why and stays', () => {
  let done = 0;
  const f = createFlow(content, { onDone: () => done++ });
  f.choosePredict(1); f.reachGoal('g1'); f.reachGoal('g2'); f.toConclude();
  const r = f.chooseConclude(0);
  assert.deepEqual(r, { correct: false, why: 'لأن٢' });
  assert.equal(f.stage, 'conclude');
  assert.equal(done, 0);
  assert.equal(f.chooseConclude(2).correct, true);
  assert.equal(f.stage, 'done');
  f.chooseConclude(2);
  assert.equal(done, 1);
});
test('done lab reopens at predict and keeps star', () => {
  const f = createFlow(content, { starred: true });
  assert.equal(f.stage, 'predict');
  assert.equal(f.starred, true);
  f.choosePredict(0); f.reachGoal('g1');
  f.restart();
  assert.equal(f.stage, 'predict');
  assert.equal(f.goalsReached.size, 0);
  assert.equal(f.starred, true);
});

test('missingGoals lists unfinished goals in task order', () => {
  const f = createFlow(content);
  f.choosePredict(1);
  assert.deepEqual(f.missingGoals(), ['g1', 'g2']);
  f.reachGoal('g2');
  assert.deepEqual(f.missingGoals(), ['g1']);
  f.reachGoal('g1');
  assert.deepEqual(f.missingGoals(), []);
});
