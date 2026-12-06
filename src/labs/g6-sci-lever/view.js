import { s, h, svgRoot, draggable, readout, resetButton, animator, clamp, chips } from '../../core/controls.js';
import { forceNeeded, leverType, EXAMPLES } from './model.js';

const W = 800, H = 520;
const X0 = 70, X1 = 730, BAR_Y = 300;               // الساق
const LOAD_W = 1;                                     // ثقل المقاومة (مرجع المقياس)
const TYPE_NAME = { 1: 'الأول', 2: 'الثاني', 3: 'الثالث' };
const MIN_GAP = 0.07;
const px = (t) => X0 + t * (X1 - X0);
const pt = (x) => clamp((x - X0) / (X1 - X0), 0, 1);

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  const defs = s('defs', {},
    s('linearGradient', { id: 'wood', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#D9A86C' }), s('stop', { offset: 1, 'stop-color': '#A87439' })),
    s('linearGradient', { id: 'boxg', x1: 0, y1: 0, x2: 1, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#7F93A8' }), s('stop', { offset: 1, 'stop-color': '#4E6176' })),
    s('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 5, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto-start-reverse' }, s('path', { d: 'M0 0 L10 5 L0 10Z', fill: '#E0712C' })));
  const ground = s('g', {}, s('rect', { x: 0, y: 420, width: W, height: 100, fill: '#CFE3C4' }), s('rect', { x: 0, y: 420, width: W, height: 6, fill: '#B3D0A3' }));

  const st = { fulcrum: 0.5, load: 0.15, effort: 0.85, lift: 0, liftTarget: 0, types: new Set(), len: 1, lens: new Set() };

  const fulcrum = s('g', {},
    s('path', { d: 'M0 0 L-46 120 L46 120Z', fill: '#287C69', stroke: '#1D5C4E', 'stroke-width': 3, 'stroke-linejoin': 'round' }),
    s('rect', { x: -40, y: 116, width: 80, height: 10, rx: 4, fill: '#1D5C4E' }),
    s('text', { y: 158, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' }, 'المرتكز'),
    s('rect', { x: -60, y: -10, width: 120, height: 180, fill: 'transparent' }));
  const barRect = s('rect', { x: X0 - 20, y: BAR_Y - 14, width: X1 - X0 + 40, height: 28, rx: 10, fill: 'url(#wood)', stroke: '#7A4E1E', 'stroke-width': 3 });
  const barLine = s('path', { d: `M${X0} ${BAR_Y - 4} H${X1}`, stroke: '#E8C08E', 'stroke-width': 3, opacity: 0.6 });
  const bar = s('g', {}, barRect, barLine);
  const load = s('g', {},
    s('rect', { x: -52, y: -100, width: 104, height: 86, rx: 10, fill: 'url(#boxg)', stroke: '#2E3B48', 'stroke-width': 3 }),
    s('path', { d: 'M-52 -70 H52 M-52 -44 H52', stroke: '#9FB0C2', 'stroke-width': 2 }),
    s('text', { y: -112, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' }, 'المقاومة'),
    s('rect', { x: -60, y: -150, width: 120, height: 150, fill: 'transparent' }));
  const effArrow = s('line', { x1: 0, x2: 0, stroke: '#E0712C', 'stroke-width': 12, 'stroke-linecap': 'round', 'marker-end': 'url(#arr)' });
  const effLabel = s('text', { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#B5562A' }, 'القوة');
  const effort = s('g', {}, effArrow, effLabel, s('rect', { x: -55, y: -160, width: 110, height: 320, fill: 'transparent' }));

  // مقياس القوة (أفقي أعلى اليسار)
  const MX = 30, MY = 44, MW = 360, MH = 34;
  const fill = s('rect', { x: MX, y: MY, height: MH, rx: 10, fill: '#287C69' });
  const meterWord = s('text', { x: MX + MW / 2, y: MY + MH + 34, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' });
  const meter = s('g', {},
    s('text', { x: MX + MW * 0.25, y: MY - 10, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 600, fill: '#4A5D70' }, 'القوة اللازمة'),
    s('rect', { x: MX, y: MY, width: MW, height: MH, rx: 10, fill: '#fff', stroke: '#18314B', 'stroke-width': 2.5 }), fill,
    s('line', { x1: MX + MW / 2, x2: MX + MW / 2, y1: MY - 6, y2: MY + MH + 6, stroke: '#18314B', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }),
    s('text', { x: MX + MW * 0.75, y: MY - 10, 'text-anchor': 'middle', 'font-size': 16, fill: '#4A5D70' }, 'ثقل المقاومة'),
    meterWord);
  const typeBadge = s('g', {}, s('rect', { x: 420, y: 30, width: 360, height: 54, rx: 27, fill: '#18314B' }),
    s('text', { x: 600, y: 66, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#fff' }));

  const lever = s('g', {}, bar, load, effort);
  svg.append(defs, ground, fulcrum, lever, meter, typeBadge);
  stage.append(svg);

  // السحب: يمنع تداخل القطع الثلاث
  const others = (k) => ['fulcrum', 'load', 'effort'].filter((x) => x !== k).map((x) => st[x]);
  const place = (k, t) => {
    t = clamp(t, 0.03, st.len - 0.03);
    if (others(k).some((o) => Math.abs(o - t) < MIN_GAP)) return;
    st[k] = t; st.lift = 0; st.liftTarget = 0; update();
  };
  draggable(fulcrum, { onMove: (p) => place('fulcrum', pt(p.x)) });
  draggable(load, { onMove: (p) => place('load', pt(p.x)) });
  draggable(effort, { onMove: (p) => place('effort', pt(p.x)) });

  const read = readout('نوع العتلة');
  function update() {
    const f = forceNeeded({ ...st, loadWeight: LOAD_W });
    const type = leverType(st);
    const ratio = f == null ? 2 : clamp(f / LOAD_W, 0, 2);
    fill.setAttribute('width', Math.max(6, (ratio / 2) * MW));
    fill.setAttribute('fill', f == null || ratio > 1.2 ? '#B5462E' : ratio < 0.6 ? '#287C69' : '#F2A65A');
    meterWord.textContent = f == null ? 'لا يمكن الرفع' : ratio < 0.6 ? 'قليلة' : ratio <= 1.2 ? 'متوسطة' : 'كبيرة';
    const name = `عتلة من النوع ${TYPE_NAME[type]}`;
    typeBadge.lastChild.textContent = name;
    read.set(name);
    if (api.isTry()) {
      st.types.add(type);
      if (st.types.size === 3) api.goal('all-types');
    }
    draw();
  }

  function draw() {
    // الدفع إلى الأسفل في النوع الأول، والسحب إلى الأعلى في الثاني والثالث
    const down = leverType(st) === 1;
    const fx = px(st.fulcrum);
    barRect.setAttribute('width', st.len * (X1 - X0) + 40);
    barLine.setAttribute('d', `M${X0} ${BAR_Y - 4} H${px(st.len)}`);
    lever.setAttribute('transform', `rotate(${st.lift} ${fx} ${BAR_Y + 14})`);
    fulcrum.setAttribute('transform', `translate(${fx} ${BAR_Y + 14})`);
    load.setAttribute('transform', `translate(${px(st.load)} ${BAR_Y - 14})`);
    const ex = px(st.effort);
    effort.setAttribute('transform', `translate(${ex} ${BAR_Y})`);
    if (down) { effArrow.setAttribute('y1', -150); effArrow.setAttribute('y2', -26); effLabel.setAttribute('y', -164); }
    else { effArrow.setAttribute('y1', 150); effArrow.setAttribute('y2', 26); effLabel.setAttribute('y', 182); }
  }

  const anim = animator((dt) => {
    st.lift += (st.liftTarget - st.lift) * Math.min(1, dt * 5);
    draw();
    return Math.abs(st.liftTarget - st.lift) > 0.01;
  });

  const liftBtn = h('button', { class: 'btn', type: 'button' }, 'ارفع المقاومة ↑');
  liftBtn.addEventListener('click', () => {
    const f = forceNeeded({ ...st, loadWeight: LOAD_W });
    if (f == null) { api.say('القوة على المرتكز لا تحرك الساق. حركها بعيدا عنه.'); return; }
    st.liftTarget = st.load < st.fulcrum ? 7 : -7;
    anim.kick();
    if (api.isTry()) { st.lens.add(st.len); if (st.lens.size === 3) api.goal('ruler-length'); }
    if (f < 0.5 * LOAD_W) { api.goal('less-force'); api.say('رفعتها بسهولة!'); }
    else api.say(f <= 1.2 ? 'رفعت، لكن بجهد.' : 'رفعت بجهد كبير! جرب تغيير موضع المرتكز.');
  });

  // تصنيف الأمثلة
  const solved = new Set();
  const exBox = h('div', { class: 'ctl' });
  const buildExamples = () => {
  solved.clear();
  exBox.replaceChildren(h('span', { class: 'ctl-label' }, 'صنف: من أي نوع هذه العتلة؟'));
  EXAMPLES.forEach((ex, i) => {
    const row = h('div', { class: 'chips', style: 'align-items:center' }, h('span', { style: 'flex:1 1 100%;font-size:15px;font-weight:600' }, ex.name));
    [1, 2, 3].forEach((t) => {
      const b = h('button', { class: 'chip', type: 'button' }, `النوع ${TYPE_NAME[t]}`);
      b.addEventListener('click', () => {
        if (t === ex.type) {
          row.querySelectorAll('.chip').forEach((c) => { c.disabled = true; });
          b.classList.add('on'); b.textContent += ' ✓';
          solved.add(i);
          if (api.isTry() && solved.size === EXAMPLES.length) api.goal('examples');
        } else { b.classList.add('wrong'); api.say('ليس هذا. انظر: أين المرتكز؟ وأين المقاومة؟ وأين القوة؟'); }
      });
      row.append(b);
    });
    exBox.append(row);
  });
  };
  buildExamples();

  const reset = () => { Object.assign(st, { fulcrum: 0.5, load: 0.15, effort: 0.85, lift: 0, liftTarget: 0, types: new Set(), len: 1, lens: new Set() }); lenChips.set(1); buildExamples(); update(); };
  // الاستقصاء في الكتاب: مساطر بأطوال مختلفة
  const lenChips = chips({ label: 'طول المسطرة', value: 1, items: [{ value: 0.6, label: 'قصيرة' }, { value: 0.8, label: 'متوسطة' }, { value: 1, label: 'طويلة' }], onPick: (v) => {
    st.len = v; st.lift = 0; st.liftTarget = 0;
    for (const k of ['fulcrum', 'load', 'effort']) st[k] = Math.min(st[k], v - 0.03);
    if (st.effort > st.fulcrum) st.effort = v - 0.03;
    update(); api.say('اضغط «ارفع المقاومة» وقارن القوة اللازمة.');
  } });
  tools.append(lenChips, liftBtn, read.el, exBox, resetButton(reset));
  update();
  return { reset, onTry: update };
}
