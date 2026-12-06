// يركب إطار التجربة: الرأس، شريط المراحل، مساحة التجربة، اللوحة.
import { createFlow } from './flow.js';
import { store } from './store.js';
import * as bridge from './bridge.js';
import { watchLayout, landscapeQuery } from './layout.js';
import { h } from './controls.js';

const STEPS = [['predict', 'توقع'], ['try', 'جرب'], ['conclude', 'استنتج']];

export function createLab({ root, content, mount, homeHref = '../../' }) {
  const flow = createFlow(content, {
    starred: store.isDone(content.id),
    onDone: () => { store.markDone(content.id); bridge.complete(content.id); },
  });

  const star = h('span', { class: 'lab-star' + (flow.starred ? ' on' : ''), 'aria-hidden': 'true' }, '★');
  const back = bridge.inApp()
    ? h('button', { class: 'lab-back', type: 'button', 'aria-label': 'عودة', onclick: () => bridge.close(content.id) }, '→')
    : h('a', { class: 'lab-back', href: homeHref, 'aria-label': 'المختبر' }, '→');
  const steps = h('div', { class: 'lab-steps' }, STEPS.map(([k, t], i) => h('button', { class: 'lab-step', type: 'button', 'data-k': k, onclick: () => { if (k === 'conclude' && flow.stage === 'try') tryConclude(); } }, h('i', {}, String(i + 1)), t)));
  const stage = h('div', { class: 'lab-stage' });
  const toast = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
  const panel = h('div', { class: 'lab-panel' });
  const tools = h('div', { class: 'lab-tools card-box' });
  root.replaceChildren(h('div', { class: 'lab' },
    h('header', { class: 'lab-head' }, back, h('h1', { class: 'lab-title' }, content.title), star),
    steps,
    h('div', { class: 'lab-body' }, stage, panel)));

  let toastTimer = 0;
  const api = {
    goal(id) {
      if (!flow.reachGoal(id)) return;
      const g = content.goals.find((x) => x.id === id);
      say(flow.allGoals() ? '✓ أحسنت! أنجزت كل المهام. اضغط «استنتج»' : '✓ ' + g.text);
      render(id);
    },
    isTry: () => flow.stage === 'try',
    say,
    landscape: () => layout.landscape(),
  };
  function say(text, ms = 2600) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), ms);
  }

  const view = mount(stage, tools, api) || {};
  root.firstChild.append(toast);
  const layout = watchLayout(landscapeQuery(), (l) => view.relayout?.(l));

  const options = (q, onPick) => h('div', { class: 'options' }, q.options.map((o, i) => {
    const b = h('button', { class: 'opt', type: 'button' }, o);
    b.addEventListener('click', () => onPick(i, b));
    return b;
  }));

  // «استنتج» من الزر أو من شريط المراحل: يفتح إن اكتملت المهام، وإلا يقول ما الذي بقي.
  function tryConclude() {
    if (flow.toConclude()) { toast.classList.remove('show'); render(); globalThis.scrollTo?.({ top: 0, behavior: 'smooth' }); return; }
    const miss = flow.missingGoals();
    const first = content.goals.find((g) => g.id === miss[0]);
    say(`أكمل المهمة أولا: ${first.text}`, 3600);
    panel.querySelectorAll('.goals li').forEach((li, i) => li.classList.toggle('need', miss.includes(content.goals[i].id)));
  }

  function render(freshGoal) {
    steps.querySelectorAll('.lab-step').forEach((el, i) => {
      const at = STEPS.findIndex(([k]) => k === flow.stage);
      el.classList.toggle('now', i === at);
      el.classList.toggle('past', at === -1 || i < at);
    });
    star.classList.toggle('on', flow.starred);
    stage.classList.toggle('inert', flow.stage === 'predict');

    if (flow.stage === 'predict') {
      panel.replaceChildren(h('div', { class: 'card-box' },
        h('h3', {}, 'قبل أن تجرب… ما توقعك؟'),
        h('p', { class: 'ask' }, content.predict.ask),
        options(content.predict, (i) => { flow.choosePredict(i); render(); view.onTry?.(); say('هيا نجرب لنعرف!'); })));
    } else if (flow.stage === 'try') {
      const go = h('button', { class: 'btn' + (flow.allGoals() ? ' ready' : ' wait'), type: 'button', 'aria-disabled': String(!flow.allGoals()) }, 'استنتج ←');
      go.addEventListener('click', tryConclude);
      panel.replaceChildren(
        h('div', { class: 'card-box' },
          h('h3', {}, 'مهمتك'),
          h('p', {}, content.task),
          h('ul', { class: 'goals' }, content.goals.map((g) => h('li', { class: (flow.goalsReached.has(g.id) ? 'ok' : '') + (g.id === freshGoal ? ' fresh' : '') }, g.text)))),
        tools,
        go);
    } else if (flow.stage === 'conclude') {
      const box = h('div', { class: 'card-box' }, h('h3', {}, 'ماذا تعلمت؟'), h('p', { class: 'ask' }, content.conclude.ask));
      let why = null;
      box.append(options(content.conclude, (i, b) => {
        const r = flow.chooseConclude(i);
        if (r.correct) { b.classList.add('right'); setTimeout(render, 450); return; }
        b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
        if (!why) box.append((why = h('div', { class: 'why' }, 'فكر مرة أخرى: ', content.conclude.why)));
      }));
      panel.replaceChildren(box, tools);
    } else {
      const guessed = content.predict.options[flow.prediction];
      const right = flow.prediction === content.predict.answer;
      panel.replaceChildren(h('div', { class: 'card-box' },
        h('div', { class: 'done-star' }, '★'),
        h('p', { class: 'done-title' }, 'أحسنت! أنجزت التجربة'),
        h('div', { class: 'why' }, guessed != null ? (right ? `توقعك «${guessed}» كان صحيحا. ` : `توقعت «${guessed}»، والتجربة أظهرت غير ذلك. `) : '', content.predict.why)),
        h('div', { class: 'row' },
          h('button', { class: 'btn ghost', type: 'button', onclick: () => { flow.restart(); view.reset?.(); render(); } }, '↺ أعد التجربة'),
          bridge.inApp()
            ? h('button', { class: 'btn', type: 'button', onclick: () => bridge.close(content.id) }, 'عودة')
            : h('a', { class: 'btn', href: homeHref, style: 'text-align:center;text-decoration:none;display:grid;place-items:center' }, 'المختبر')));
    }
  }
  render();
  return { flow, stage: () => flow.stage };
}
