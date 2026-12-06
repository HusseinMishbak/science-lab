import { s, svgRoot, chips, readout, resetButton, animator, h } from '../../core/controls.js';
import { ar } from '../../core/ar.js';
import { PLACES, springStretch, panBalanceTilt } from './model.js';

const W = 800, H = 600;
const MARK0 = 100, STEP = 18;            // موضع التدريجة صفر والمسافة بين التدريجات
const HOOK = 212;                         // طول القضيب من المؤشر إلى الخطاف السفلي
const BAG_MASSES = [2, 4, 6, 8, 12];

const bag = (kg, scale = 1) => s('g', { transform: `scale(${scale})` },
  s('path', { d: 'M-34 6 Q-44 54 0 58 Q44 54 34 6 Q18 -2 0 2 Q-18 -2 -34 6Z', fill: '#C9A26B', stroke: '#8A6A3C', 'stroke-width': 3 }),
  s('path', { d: 'M-12 2 Q0 -12 12 2', fill: 'none', stroke: '#8A6A3C', 'stroke-width': 4 }),
  s('path', { d: 'M-20 22 Q0 28 20 22', fill: 'none', stroke: '#A9844F', 'stroke-width': 2 }),
  s('text', { y: 44, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: '#3E2C14' }, `${ar(kg)} كغم`));

function scenery() {
  const sky = (id, a, b) => s('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': a }), s('stop', { offset: 1, 'stop-color': b }));
  const defs = s('defs', {}, sky('skyV', '#9ED3EE', '#E9F6FB'), sky('skyM', '#7FB6DE', '#DCEEF8'), sky('skyL', '#0B1630', '#1F2D52'),
    s('linearGradient', { id: 'glass', x1: 0, y1: 0, x2: 1, y2: 0 }, s('stop', { offset: 0, 'stop-color': '#ffffff', 'stop-opacity': 0.9 }), s('stop', { offset: 1, 'stop-color': '#DDE9F2', 'stop-opacity': 0.9 })),
    s('linearGradient', { id: 'metal', x1: 0, y1: 0, x2: 1, y2: 0 }, s('stop', { offset: 0, 'stop-color': '#8C9BAA' }), s('stop', { offset: 0.5, 'stop-color': '#E3E9EF' }), s('stop', { offset: 1, 'stop-color': '#7D8B99' })));
  const valley = s('g', { 'data-place': 'valley' },
    s('rect', { width: W, height: H, fill: 'url(#skyV)' }),
    s('circle', { cx: 90, cy: 80, r: 34, fill: '#FFD98A' }),
    s('path', { d: `M0 470 Q160 400 330 455 T${W} 440 V${H} H0Z`, fill: '#8CC77A' }),
    s('path', { d: `M0 520 Q220 470 450 515 T${W} 500 V${H} H0Z`, fill: '#5FA65A' }));
  const mountain = s('g', { 'data-place': 'mountain' },
    s('rect', { width: W, height: H, fill: 'url(#skyM)' }),
    s('path', { d: `M-20 ${H} L250 170 L380 300 L520 120 L${W + 20} ${H}Z`, fill: '#7C8DA0' }),
    s('path', { d: 'M250 170 L292 215 L268 222 L230 196Z M520 120 L575 190 L540 186 L500 150Z', fill: '#fff' }),
    s('path', { d: `M0 520 L${W} 505 V${H} H0Z`, fill: '#6B7B8C' }));
  const stars = Array.from({ length: 40 }, (_, i) => s('circle', { cx: (i * 197) % W, cy: (i * 89) % 330, r: i % 3 ? 1.2 : 2, fill: '#fff', opacity: 0.8 }));
  const moon = s('g', { 'data-place': 'moon' },
    s('rect', { width: W, height: H, fill: 'url(#skyL)' }), ...stars,
    s('circle', { cx: 110, cy: 95, r: 30, fill: '#3C8DD8' }), s('path', { d: 'M92 85 q12 -10 22 0 q6 12 -6 20 q-14 4 -16 -20Z', fill: '#5DB36A' }),
    s('path', { d: `M0 500 Q200 470 420 495 T${W} 480 V${H} H0Z`, fill: '#B8B8B8' }),
    s('ellipse', { cx: 180, cy: 540, rx: 40, ry: 9, fill: '#9C9C9C' }), s('ellipse', { cx: 620, cy: 525, rx: 26, ry: 6, fill: '#9C9C9C' }));
  return { defs, layers: { valley, mountain, moon } };
}

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  const { defs, layers } = scenery();
  svg.append(defs, ...Object.values(layers));
  for (const g of Object.values(layers)) g.style.transition = 'opacity .6s';

  // الميزان النابضي (يمين)
  const SX = 590;
  const stand = s('g', {}, s('rect', { x: SX + 70, y: 40, width: 12, height: 470, rx: 4, fill: '#5A4632' }),
    s('rect', { x: SX - 10, y: 40, width: 92, height: 12, rx: 4, fill: '#5A4632' }), s('rect', { x: SX + 40, y: 500, width: 74, height: 14, rx: 5, fill: '#4A3828' }));
  const marks = s('g', {});
  for (let i = 0; i <= 10; i++) {
    const y = MARK0 + i * STEP;
    marks.append(s('line', { x1: SX + 12, x2: SX + (i % 5 ? 22 : 28), y1: y, y2: y, stroke: '#18314B', 'stroke-width': 2 }));
    if (i % 2 === 0) marks.append(s('text', { x: SX + 32, y: y + 7, 'text-anchor': 'end', 'font-size': 20, fill: '#18314B', 'font-weight': 600 }, ar(i)));
  }
  const coil = s('path', { fill: 'none', stroke: '#287C69', 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
  const pointer = s('path', { d: 'M0 0 L12 -5 L12 5Z', fill: '#E0712C' });
  const rod = s('line', { stroke: 'url(#metal)', 'stroke-width': 6, 'stroke-linecap': 'round' });
  const lowHook = s('path', { fill: 'none', stroke: '#6E7C8A', 'stroke-width': 4, 'stroke-linecap': 'round' });
  const sBag = s('g', {});
  const warn = s('g', { opacity: 0 }, s('rect', { x: SX - 330, y: 24, width: 300, height: 48, rx: 12, fill: '#B5462E' }),
    s('text', { x: SX - 180, y: 56, 'text-anchor': 'middle', fill: '#fff', 'font-size': 22, 'font-weight': 700 }, 'تَجَاوَزْتَ حَدَّ الْمِيزَانِ!'));
  const spring = s('g', {},
    s('path', { d: `M${SX} 52 v18 M${SX - 8} 70 h16`, stroke: '#6E7C8A', 'stroke-width': 4, fill: 'none' }),
    s('rect', { x: SX - 30, y: 76, width: 90, height: MARK0 + 10 * STEP + 16 - 76, rx: 12, fill: 'url(#glass)', stroke: '#18314B', 'stroke-width': 2.5 }),
    coil, marks, rod, pointer, lowHook, sBag);

  // الميزان ذو الكفتين (يسار)
  const BX = 220, BY = 250, ARM = 150;
  const beam = s('g', {}, s('rect', { x: -ARM - 6, y: -6, width: 2 * ARM + 12, height: 12, rx: 6, fill: '#B98B4E', stroke: '#8A6200', 'stroke-width': 2 }),
    s('circle', { r: 9, fill: '#18314B' }));
  const needle = s('path', { d: 'M0 0 L-5 -60 L5 -60Z', fill: '#E0712C' });
  const pan = (inside) => {
    const g = s('g', {});
    g.append(s('path', { d: 'M-50 120 L0 0 L50 120', fill: 'none', stroke: '#6E7C8A', 'stroke-width': 2 }),
      s('path', { d: 'M-62 120 Q0 150 62 120Z', fill: '#C7CED6', stroke: '#6E7C8A', 'stroke-width': 3 }), inside);
    return g;
  };
  const leftIn = s('g', { transform: 'translate(0 72)' });
  const rightIn = s('g', { transform: 'translate(0 120)' });
  const leftPan = pan(leftIn), rightPan = pan(rightIn);
  const level = s('g', { opacity: 0 }, s('rect', { x: BX - 150, y: 530, width: 300, height: 48, rx: 24, fill: '#287C69' }),
    s('text', { x: BX, y: 562, 'text-anchor': 'middle', fill: '#fff', 'font-size': 22, 'font-weight': 700 }, 'الْكِفَّتَانِ مُتَوَازِنَتَانِ'));
  const balance = s('g', {},
    s('path', { d: `M${BX - 70} 515 h140 l-20 -18 h-100Z`, fill: '#4A3828' }),
    s('rect', { x: BX - 7, y: BY, width: 14, height: 250, fill: '#5A4632' }),
    s('g', { transform: `translate(${BX} ${BY})` }, needle), s('g', { transform: `translate(${BX} ${BY})` }, beam), leftPan, rightPan, level);

  svg.append(stand, spring, balance, warn);
  stage.append(svg);

  // الحالة
  const st = { place: 'valley', mass: 6, weights: [], y: 0, v: 0, ang: 0, seen: {}, balancedAt: new Set() };
  const total = () => st.weights.reduce((a, b) => a + b, 0);

  function drawWeights() {
    rightIn.replaceChildren();
    let x = -44;
    st.weights.forEach((kg) => {
      const w = 12 + kg * 4, hh = 14 + kg * 3;
      rightIn.append(s('g', { transform: `translate(${x + w / 2} ${-hh})` },
        s('rect', { x: -w / 2, y: 0, width: w, height: hh, rx: 3, fill: '#5B6B7A', stroke: '#2E3B48', 'stroke-width': 1.5 }),
        s('text', { y: hh / 2 + 5, 'text-anchor': 'middle', 'font-size': 16, fill: '#fff', 'font-weight': 700 }, ar(kg))));
      x += w + 3;
    });
  }

  function placeTo(p) {
    st.place = p;
    for (const [k, g] of Object.entries(layers)) g.setAttribute('opacity', k === p ? 1 : 0);
    st.v += 2.5; // هزّة خفيفة عند الانتقال
    update();
  }

  const read = readout('قِرَاءَةُ الْمِيزَانِ النَّابِضِيِّ');
  const mread = readout('الْمِيزَانُ ذُو الْكِفَّتَيْنِ');

  function update() {
    const r = springStretch(st.mass, st.place);
    sBag.replaceChildren(bag(st.mass));
    leftIn.replaceChildren(bag(st.mass, 0.85));
    drawWeights();
    warn.setAttribute('opacity', r.overloaded ? 1 : 0);
    coil.setAttribute('stroke', r.overloaded ? '#B5462E' : '#287C69');
    read.set(r.overloaded ? 'خَارِجَ حَدِّ الْمِيزَانِ' : `${ar(Math.round(r.marks * 10) / 10)} تَدْرِيجَاتٍ`);
    const tilt = panBalanceTilt(st.mass, total());
    mread.set(tilt === 0 ? `مُتَوَازِنٌ: الْكُتْلَةُ ${ar(st.mass)} كغم` : tilt > 0 ? 'الْكِيسُ أَثْقَلُ' : 'الْأَثْقَالُ أَثْقَلُ');
    level.setAttribute('opacity', tilt === 0 ? 1 : 0);

    if (api.isTry()) {
      if (r.overloaded) api.goal('overload');
      if (!r.overloaded) st.seen[`${st.place}:${st.mass}`] = true;
      if (st.seen[`valley:${st.mass}`] && st.seen[`moon:${st.mass}`]) api.goal('less-on-moon');
      if (tilt === 0) { st.balancedAt.add(st.place); if (st.balancedAt.size >= 2) api.goal('same-mass'); }
    }
    anim.kick();
  }

  // حركة النابض (تذبذب مُخمَّد) وميل العاتق
  const anim = animator((dt) => {
    const r = springStretch(st.mass, st.place);
    const target = (r.overloaded ? 10.8 : r.marks) * STEP;
    const a = (target - st.y) * 60 - st.v * 7;
    st.v += a * dt; st.y += st.v * dt * 1;
    const tAng = panBalanceTilt(st.mass, total()) * 16;
    st.ang += (tAng - st.ang) * Math.min(1, dt * 6);
    drawSpring(r.overloaded);
    return Math.abs(target - st.y) > 0.05 || Math.abs(st.v) > 0.05 || Math.abs(tAng - st.ang) > 0.02;
  });

  function drawSpring(over) {
    const py = MARK0 + st.y;
    let d = `M${SX} 80`;
    const n = 12, top = 84, len = py - 6 - top;
    for (let i = 0; i <= n; i++) {
      const wob = over ? (i % 3 === 0 ? 1.8 : 0.6) : 1;
      d += ` L${SX + (i % 2 ? 11 : -11) * wob} ${top + (len * i) / n}`;
    }
    d += ` L${SX} ${py}`;
    coil.setAttribute('d', d);
    pointer.setAttribute('transform', `translate(${SX + 2} ${py})`);
    const hy = py + HOOK;
    rod.setAttribute('x1', SX); rod.setAttribute('y1', py); rod.setAttribute('x2', SX); rod.setAttribute('y2', hy);
    lowHook.setAttribute('d', `M${SX} ${hy} v8 a8 8 0 1 1 -8 8`);
    sBag.setAttribute('transform', `translate(${SX - 4} ${hy + 18})`);
    const rad = (st.ang * Math.PI) / 180;
    beam.setAttribute('transform', `rotate(${-st.ang})`);
    needle.setAttribute('transform', `rotate(${-st.ang})`);
    const lx = BX - ARM * Math.cos(rad), ly = BY + ARM * Math.sin(rad);
    const rx = BX + ARM * Math.cos(rad), ry = BY - ARM * Math.sin(rad);
    leftPan.setAttribute('transform', `translate(${lx} ${ly})`);
    rightPan.setAttribute('transform', `translate(${rx} ${ry})`);
  }

  // أدوات اللوحة
  const placeChips = chips({ label: 'الْمَكَانُ', value: st.place, items: Object.entries(PLACES).map(([value, p]) => ({ value, label: p.name })), onPick: placeTo });
  const massChips = chips({ label: 'كِيسُ الرَّمْلِ', value: st.mass, items: BAG_MASSES.map((m) => ({ value: m, label: `${ar(m)} كغم` })), onPick: (m) => { st.mass = m; st.v += 3; update(); } });
  const addW = (kg) => h('button', { class: 'chip', type: 'button', onclick: () => { if (total() + kg <= 20 && st.weights.length < 8) { st.weights.push(kg); update(); } } }, `+ ${ar(kg)} كغم`);
  const weightsBox = h('div', { class: 'ctl' }, h('span', { class: 'ctl-label' }, 'أَثْقَالُ الْكِفَّةِ الْأُخْرَى'),
    h('div', { class: 'chips' }, addW(1), addW(2), addW(5), h('button', { class: 'chip', type: 'button', onclick: () => { st.weights = []; update(); } }, 'أَفْرِغِ الْكِفَّةَ')));
  const reset = () => { st.place = 'valley'; st.mass = 6; st.weights = []; st.seen = {}; st.balancedAt = new Set(); placeChips.set('valley'); massChips.set(6); placeTo('valley'); };
  tools.append(placeChips, massChips, read.el, weightsBox, mread.el, resetButton(reset));

  placeTo('valley');
  st.y = springStretch(st.mass, st.place).marks * STEP; st.v = 0;
  drawSpring(false);
  return { reset, onTry: update, relayout: () => anim.kick() };
}
