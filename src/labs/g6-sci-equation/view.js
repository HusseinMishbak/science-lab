import { s, h, svgRoot, chips, readout, resetButton } from '../../core/controls.js';
import { REACTIONS, words, isCorrect, swapParts } from './model.js';

const W = 800, H = 520;
const PLACES = [{ value: 'r', label: 'متفاعلة' }, { value: 'p', label: 'ناتجة' }, { value: 'above', label: 'فوق السهم' }];

const box = (x, y, w, text, fill) => s('g', {},
  s('rect', { x: x - w / 2, y: y - 30, width: w, height: 60, rx: 14, fill, stroke: '#18314B', 'stroke-width': 2 }),
  s('text', { x, y: y + 9, 'text-anchor': 'middle', 'font-size': text.length > 12 ? 20 : 25, 'font-weight': 700, fill: '#18314B' }, text));

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#FFF9EF' }));
  const art = s('g', {});
  svg.append(art);
  stage.append(svg);
  const st = { tab: 'write', form: 'bear', rid: 'water', place: {}, cut: false, swapped: false };
  const read = readout('المعادلة');
  const R = () => REACTIONS.find((r) => r.id === st.rid);

  function drawBear() {
    const r = R();
    const at = (k) => words(r).filter((w) => st.place[w] === k);
    art.replaceChildren(
      s('circle', { cx: 250, cy: 130, r: 78, fill: '#B07A4A' }), s('circle', { cx: 550, cy: 130, r: 78, fill: '#B07A4A' }),
      s('circle', { cx: 250, cy: 130, r: 52, fill: '#E9C89E' }), s('circle', { cx: 550, cy: 130, r: 52, fill: '#E9C89E' }),
      s('ellipse', { cx: 400, cy: 310, rx: 210, ry: 175, fill: '#B07A4A' }),
      s('ellipse', { cx: 400, cy: 360, rx: 140, ry: 95, fill: '#E9C89E' }),
      s('circle', { cx: 330, cy: 250, r: 12, fill: '#18212E' }), s('circle', { cx: 470, cy: 250, r: 12, fill: '#18212E' }),
      s('text', { x: 400, y: 32, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'الأذنان: المواد المتفاعلة · الوجه: المواد الناتجة'));
    const ears = at('r');
    ears.slice(0, 2).forEach((w, i) => art.append(s('text', { x: i ? 550 : 250, y: 138, 'text-anchor': 'middle', 'font-size': w.length > 8 ? 17 : 22, 'font-weight': 700, fill: '#18314B' }, w)));
    at('p').forEach((w, i, a) => art.append(s('text', { x: 400, y: 365 + (i - (a.length - 1) / 2) * 40, 'text-anchor': 'middle', 'font-size': w.length > 12 ? 22 : 28, 'font-weight': 700, fill: '#18314B' }, w)));
    at('above').forEach((w) => art.append(s('rect', { x: 340, y: 176, width: 120, height: 36, rx: 18, fill: '#FFF9EF' }), s('text', { x: 400, y: 202, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#B5562A' }, w)));
  }

  function drawArrow() {
    const r = R();
    const left = words(r).filter((w) => st.place[w] === 'r'), right = words(r).filter((w) => st.place[w] === 'p');
    const above = words(r).filter((w) => st.place[w] === 'above');
    const g = s('g', {});
    // يسار السهم: المتفاعلة، يمينه: الناتجة (كما في الكتاب)
    const lw = left.length > 1 ? 130 : 200, rw = right.length > 1 ? 130 : 220;
    left.forEach((w, i) => { const x = left.length > 1 ? 90 + i * 170 : 150; g.append(box(x, 260, lw, w, '#DCEFF8')); if (i) g.append(s('text', { x: 175, y: 272, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700 }, '+')); });
    right.forEach((w, i) => { const x = right.length > 1 ? 560 + i * 170 : 640; g.append(box(x, 260, rw, w, '#FCE9D4')); if (i) g.append(s('text', { x: 645, y: 272, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700 }, '+')); });
    g.append(s('path', { d: 'M335 260 H455 M435 244 L460 260 L435 276', stroke: '#18314B', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }));
    above.forEach((w) => g.append(s('text', { x: 397, y: 236, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#B5562A' }, w)));
    g.append(s('text', { x: 160, y: 360, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'المواد المتفاعلة'),
      s('text', { x: 640, y: 360, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'المواد الناتجة'));
    art.replaceChildren(g);
  }

  function drawCards() {
    const parts = st.swapped ? swapParts(['كبريتيد', 'الهيدروجين'], ['كلوريد', 'الصوديوم']) : ['كبريتيد الهيدروجين', 'كلوريد الصوديوم'];
    const card = (x, y, text, color, cut) => s('g', {},
      s('rect', { x: x - 150, y: y - 40, width: 300, height: 80, rx: 12, fill: '#fff', stroke: color, 'stroke-width': 4 }),
      cut ? s('line', { x1: x - 8, x2: x - 8, y1: y - 46, y2: y + 46, stroke: '#4A5D70', 'stroke-width': 3, 'stroke-dasharray': '6 6' }) : s('g', {}),
      s('text', { x, y: y + 10, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: color }, text));
    const g = s('g', {}, card(220, 150, 'كبريتيد الهيدروجين', '#C0392B', st.cut && !st.swapped), card(580, 150, 'كلوريد الصوديوم', '#2C6FB5', st.cut && !st.swapped));
    if (st.swapped) g.append(
      s('path', { d: 'M400 230 V290 M384 274 L400 296 L416 274', stroke: '#18314B', 'stroke-width': 5, fill: 'none' }),
      box(220, 360, 280, parts[0], '#FCE9D4'), box(580, 360, 280, parts[1], '#FCE9D4'),
      s('text', { x: 400, y: 460, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'مواد ناتجة جديدة'));
    art.replaceChildren(g);
  }

  function draw() {
    if (st.tab === 'cards') { drawCards(); read.set(st.swapped ? 'نتجت مادتان جديدتان: كبريتيد الصوديوم وكلوريد الهيدروجين' : 'قص البطاقتين أولا'); return; }
    st.form === 'bear' ? drawBear() : drawArrow();
    const r = R(), ok = isCorrect(r, st.place);
    read.set(ok ? `صحيحة: ${r.name}` : 'لم تكتمل بعد');
  }
  function check() {
    const r = R();
    if (!isCorrect(r, st.place)) {
      const wrong = words(r).find((w) => !st.place[w]) ? 'ضع كل كلمة في مكان.' : 'راجع: المواد الأولية متفاعلة، والمواد الجديدة ناتجة، والطاقة أو الحرارة فوق السهم.';
      api.say(wrong); return;
    }
    api.say('معادلة صحيحة!');
    if (!api.isTry()) return;
    if (r.id === 'water' && st.form === 'bear') api.goal('bear');
    if (r.id === 'salt' && st.form === 'arrow') api.goal('arrow');
    if (r.condition) api.goal('energy');
  }

  // أدوات الكلمات: لكل كلمة اختيار مكانها
  const wordsBox = h('div', {});
  function buildWords() {
    const r = R();
    wordsBox.replaceChildren(...words(r).map((w) => chips({ label: w, value: st.place[w] ?? null, items: PLACES, onPick: (v) => { st.place[w] = v; draw(); } })));
  }
  const rChips = chips({ label: 'التفاعل', value: 'water', items: REACTIONS.map((r) => ({ value: r.id, label: r.name })), onPick: (v) => { st.rid = v; st.place = {}; buildWords(); draw(); } });
  const formChips = chips({ label: 'طريقة الكتابة', value: 'bear', items: [{ value: 'bear', label: 'رأس الدب' }, { value: 'arrow', label: 'السهم' }], onPick: (v) => { st.form = v; draw(); } });
  const checkBtn = h('button', { class: 'btn', type: 'button' }, 'تحقق من المعادلة');
  checkBtn.addEventListener('click', check);
  const writeTools = h('div', { class: 'ctl' }, rChips, formChips, wordsBox, checkBtn);
  const cutBtn = h('button', { class: 'btn ghost', type: 'button' }, 'قص كل بطاقة إلى جزأين');
  cutBtn.addEventListener('click', () => { st.cut = true; draw(); });
  const swapBtn = h('button', { class: 'btn', type: 'button' }, 'بدل الجزأين الثانيين');
  swapBtn.addEventListener('click', () => {
    if (!st.cut) { api.say('قص البطاقتين أولا.'); return; }
    st.swapped = true; draw();
    if (api.isTry()) api.goal('cards');
  });
  const cardTools = h('div', { class: 'ctl' }, cutBtn, swapBtn);
  const tabs = chips({ label: '', value: 'write', items: [{ value: 'write', label: 'اكتب المعادلة' }, { value: 'cards', label: 'البطاقات' }], onPick: (t) => { st.tab = t; writeTools.style.display = t === 'write' ? '' : 'none'; cardTools.style.display = t === 'cards' ? '' : 'none'; draw(); } });
  const reset = () => {
    Object.assign(st, { tab: 'write', form: 'bear', rid: 'water', place: {}, cut: false, swapped: false });
    rChips.set('water'); formChips.set('bear'); tabs.set('write'); writeTools.style.display = ''; cardTools.style.display = 'none'; buildWords(); draw();
  };
  tools.append(tabs, writeTools, cardTools, read.el, resetButton(reset));
  cardTools.style.display = 'none';
  buildWords(); draw();
  return { reset, onTry: draw };
}
