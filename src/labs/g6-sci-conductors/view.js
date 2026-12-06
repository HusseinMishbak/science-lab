import { s, h, svgRoot, chips, resetButton, animator } from '../../core/controls.js';
import { MATERIALS, material, circuitLit, brightness } from './model.js';

const W = 800, H = 560;
// مسار السلك: مستطيل يمر بالمصباح (أعلى) والبطارية (يسار) والمفتاح (أسفل) والفجوة (يمين)
const L = 130, R = 670, T = 140, B = 440;
const GAP_T = 245, GAP_B = 335;

// رسوم الأجسام داخل الفجوة (عمودية، طولها نحو 90)
const ART = {
  copper: () => s('g', {}, s('path', { d: 'M0 -48 C14 -36 -14 -24 0 -12 C14 0 -14 12 0 24 C14 36 -14 44 0 48', fill: 'none', stroke: '#C96A2B', 'stroke-width': 7, 'stroke-linecap': 'round' })),
  aluminium: () => s('g', {}, s('path', { d: 'M-22 -46 L18 -48 L24 -10 L16 20 L22 46 L-20 48 L-26 10 L-18 -18Z', fill: '#D9DEE4', stroke: '#8D98A3', 'stroke-width': 3 }), s('path', { d: 'M-10 -30 L8 -6 M-12 14 L10 30', stroke: '#B5BDC6', 'stroke-width': 2 })),
  iron: () => s('g', {}, s('rect', { x: -18, y: -50, width: 36, height: 10, rx: 3, fill: '#6F7880' }), s('path', { d: 'M-6 -40 H6 V36 L0 52 L-6 36Z', fill: '#8A949D', stroke: '#5A636B', 'stroke-width': 2 })),
  silver: () => s('g', {}, s('ellipse', { cx: 0, cy: -30, rx: 18, ry: 22, fill: '#E3E8EE', stroke: '#9AA4AF', 'stroke-width': 3 }), s('rect', { x: -5, y: -8, width: 10, height: 58, rx: 5, fill: '#E3E8EE', stroke: '#9AA4AF', 'stroke-width': 3 })),
  gold: () => s('g', {}, s('circle', { r: 30, fill: 'none', stroke: '#E4B43C', 'stroke-width': 11 }), s('circle', { r: 30, fill: 'none', stroke: '#F6D97A', 'stroke-width': 3 }), s('path', { d: 'M-10 -46 L0 -34 L10 -46 L0 -56Z', fill: '#9FD3E6', stroke: '#6AA9C2', 'stroke-width': 2 })),
  rubber: () => s('g', {}, s('rect', { x: -24, y: -40, width: 48, height: 80, rx: 12, fill: '#F28CA0', stroke: '#C25E73', 'stroke-width': 3 }), s('rect', { x: -24, y: 0, width: 48, height: 40, rx: 12, fill: '#6FA8DC', stroke: '#3F78AC', 'stroke-width': 3 })),
  plastic: () => s('g', {}, s('rect', { x: -16, y: -50, width: 32, height: 100, rx: 4, fill: '#9AD0F5', 'fill-opacity': 0.85, stroke: '#4E92C2', 'stroke-width': 3 }), ...[-36, -20, -4, 12, 28].map((y) => s('line', { x1: -16, x2: -4, y1: y, y2: y, stroke: '#2F6E9A', 'stroke-width': 2 }))),
  ceramic: () => s('g', {}, s('path', { d: 'M-30 -30 H30 L24 34 Q0 46 -24 34Z', fill: '#FBFBF7', stroke: '#9CA3A8', 'stroke-width': 3 }), s('path', { d: 'M30 -14 Q48 -10 44 8 Q40 22 26 18', fill: 'none', stroke: '#9CA3A8', 'stroke-width': 4 }), s('path', { d: 'M-24 -10 H24', stroke: '#287C69', 'stroke-width': 4 })),
  pottery: () => s('g', {}, s('path', { d: 'M-12 -48 H12 V-36 Q34 -20 30 10 Q26 46 0 48 Q-26 46 -30 10 Q-34 -20 -12 -36Z', fill: '#C8784A', stroke: '#8E4C26', 'stroke-width': 3 }), s('path', { d: 'M-26 0 H26', stroke: '#E3A27A', 'stroke-width': 3 })),
  glass: () => s('g', {}, s('path', { d: 'M-26 -46 H26 L18 46 H-18Z', fill: '#DFF2FA', 'fill-opacity': 0.7, stroke: '#7FB7CF', 'stroke-width': 3 }), s('path', { d: 'M-14 -34 L-10 30', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round' })),
  water: () => s('g', {}, s('path', { d: 'M-30 -46 H30 L22 48 H-22Z', fill: '#EAF6FB', 'fill-opacity': 0.8, stroke: '#7FB7CF', 'stroke-width': 3 }), s('path', { d: 'M-27 -10 Q-14 -16 0 -10 Q14 -4 27 -10 L22 48 H-22Z', fill: '#5DADE2', 'fill-opacity': 0.75 }), s('path', { d: 'M-8 -50 V10 M8 -50 V10', stroke: '#C96A2B', 'stroke-width': 4 })),
  wood: () => s('g', {}, s('path', { d: 'M-8 -50 H8 V34 L0 52 L-8 34Z', fill: '#E3B26B', stroke: '#9A6A2E', 'stroke-width': 2.5 }), s('path', { d: 'M-8 34 L0 52 L8 34Z', fill: '#F3D9B0' }), s('path', { d: 'M-3 46 L0 52 L3 46Z', fill: '#333' })),
};

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  const defs = s('defs', {},
    s('radialGradient', { id: 'glow' }, s('stop', { offset: 0, 'stop-color': '#FFF2B3', 'stop-opacity': 1 }), s('stop', { offset: 0.45, 'stop-color': '#FFD25E', 'stop-opacity': 0.55 }), s('stop', { offset: 1, 'stop-color': '#FFD25E', 'stop-opacity': 0 })),
    s('linearGradient', { id: 'bat', x1: 0, y1: 0, x2: 1, y2: 0 }, s('stop', { offset: 0, 'stop-color': '#2C3E50' }), s('stop', { offset: 0.5, 'stop-color': '#4A6378' }), s('stop', { offset: 1, 'stop-color': '#2C3E50' })));
  const board = s('rect', { x: 40, y: 40, width: 720, height: 480, rx: 26, fill: '#F4EBDD', stroke: '#E0D2BC', 'stroke-width': 3 });

  const wirePath = `M${R} ${GAP_T} V${T} H${L} V${B} H${R} V${GAP_B}`;
  const wire = s('path', { d: wirePath, fill: 'none', stroke: '#C96A2B', 'stroke-width': 9, 'stroke-linejoin': 'round' });
  const wireCore = s('path', { d: wirePath, fill: 'none', stroke: '#E8955A', 'stroke-width': 3, 'stroke-linejoin': 'round' });

  const glow = s('circle', { cx: 400, cy: T - 40, r: 120, fill: 'url(#glow)', opacity: 0 });
  const glass = s('circle', { cx: 400, cy: T - 46, r: 38, fill: '#FFFFFF', 'fill-opacity': 0.75, stroke: '#9AA4AF', 'stroke-width': 3 });
  const filament = s('path', { d: `M386 ${T - 18} L392 ${T - 52} L398 ${T - 40} L404 ${T - 52} L410 ${T - 40} L414 ${T - 18}`, fill: 'none', stroke: '#8A6A3C', 'stroke-width': 3 });
  const bulb = s('g', {}, glow, glass, filament, s('rect', { x: 382, y: T - 12, width: 36, height: 22, rx: 4, fill: '#9AA4AF', stroke: '#6E7C8A', 'stroke-width': 2 }),
    s('text', { x: 400, y: T + 44, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'المصباح'));

  const battery = s('g', { transform: `translate(${L} ${(T + B) / 2})` },
    s('rect', { x: -34, y: -70, width: 68, height: 140, rx: 12, fill: 'url(#bat)', stroke: '#18314B', 'stroke-width': 3 }),
    s('rect', { x: -14, y: -82, width: 28, height: 14, rx: 3, fill: '#9AA4AF' }),
    s('rect', { x: -34, y: -70, width: 68, height: 40, rx: 12, fill: '#F2A65A' }),
    s('text', { y: -42, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#18314B' }, '+'),
    s('text', { x: 52, y: 10, 'text-anchor': 'end', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'البطارية'));

  const arm = s('line', { x1: 0, y1: 0, x2: 96, y2: 0, stroke: '#4A5D70', 'stroke-width': 10, 'stroke-linecap': 'round' });
  const sw = s('g', { transform: `translate(${400 - 48} ${B})`, style: 'cursor:pointer' },
    s('rect', { x: -30, y: -50, width: 156, height: 90, fill: 'transparent' }),
    s('rect', { x: -16, y: -8, width: 128, height: 24, rx: 8, fill: '#F4EBDD' }),
    s('circle', { r: 10, fill: '#18314B' }), s('circle', { cx: 96, r: 10, fill: '#18314B' }), arm,
    s('text', { x: 48, y: 54, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'المفتاح'));

  const clip = (y, flip) => s('path', { d: `M${R - 16} ${y} h32 l-6 ${flip ? -14 : 14} h-20Z`, fill: '#C0392B', stroke: '#7B241C', 'stroke-width': 2 });
  const gapHolder = s('g', { transform: `translate(${R} ${(GAP_T + GAP_B) / 2})` });
  const gapLabel = s('text', { x: R - 70, y: (GAP_T + GAP_B) / 2 + 8, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'الفجوة');
  const verdict = s('g', { opacity: 0 }, s('rect', { x: 250, y: 470, width: 300, height: 44, rx: 22 }), s('text', { x: 400, y: 500, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#fff' }));

  const electrons = s('g', {});
  const ePath = s('path', { d: `M${R} ${GAP_B} V${B} H${L} V${T} H${R} V${GAP_B}` });
  svg.append(defs, board, wire, wireCore, electrons, bulb, battery, sw, clip(GAP_T - 14, false), clip(GAP_B + 14, true), gapHolder, gapLabel, verdict);
  stage.append(svg);

  const st = { closed: false, gap: null, tested: new Map(), wasLit: false, t: 0 };
  const N = 22;
  const dots = Array.from({ length: N }, () => s('circle', { r: 6, fill: '#3D8BD9', stroke: '#fff', 'stroke-width': 2 }));
  electrons.append(...dots);
  svg.append(ePath); ePath.setAttribute('fill', 'none');
  const total = () => ePath.getTotalLength();

  const anim = animator((dt) => {
    const lit = circuitLit({ switchClosed: st.closed, gap: st.gap });
    st.t = (st.t + dt * 60) % total();
    dots.forEach((d, i) => {
      if (!lit) { d.setAttribute('opacity', 0); return; }
      const p = ePath.getPointAtLength((st.t + (i * total()) / N) % total());
      d.setAttribute('cx', p.x); d.setAttribute('cy', p.y); d.setAttribute('opacity', 1);
    });
    return lit;
  });

  const tableC = h('ul', { class: 'goals', style: 'margin:0' });
  const tableI = h('ul', { class: 'goals', style: 'margin:0' });
  const table = h('div', { class: 'ctl' }, h('span', { class: 'ctl-label' }, 'جدول النتائج'),
    h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:10px' },
      h('div', { class: 'readout', style: 'flex-direction:column;align-items:stretch;gap:6px' }, h('b', {}, 'مواد موصلة'), tableC),
      h('div', { class: 'readout', style: 'flex-direction:column;align-items:stretch;gap:6px' }, h('b', {}, 'مواد عازلة'), tableI)));

  function update() {
    const lit = circuitLit({ switchClosed: st.closed, gap: st.gap });
    const b = brightness({ switchClosed: st.closed, gap: st.gap });
    arm.setAttribute('transform', st.closed ? '' : 'rotate(-32)');
    glow.setAttribute('opacity', b);
    glass.setAttribute('fill', lit ? '#FFF6CC' : '#FFFFFF');
    filament.setAttribute('stroke', lit ? '#FF9F1C' : '#8A6A3C');
    gapHolder.replaceChildren(st.gap ? ART[st.gap]() : s('g', {}));
    gapLabel.textContent = st.gap ? material(st.gap).object : 'الفجوة';
    const m = material(st.gap);
    if (m && st.closed) {
      verdict.setAttribute('opacity', 1);
      verdict.firstChild.setAttribute('fill', m.conductor ? '#287C69' : '#4A5D70');
      verdict.lastChild.textContent = m.conductor ? `${m.name} مادة موصلة` : `${m.name} مادة عازلة`;
      if (!st.tested.has(m.id)) {
        st.tested.set(m.id, m.conductor);
        (m.conductor ? tableC : tableI).append(h('li', { class: 'ok' }, m.name));
      }
    } else verdict.setAttribute('opacity', 0);
    if (api.isTry()) {
      if (lit) api.goal('closed-circuit');
      if (lit && st.gap === 'water') { api.goal('tap-water'); api.say('ماء الحنفية يوصل الكهرباء، فلا نلمس المفاتيح بأيد مبللة.'); }
      const kinds = new Set(st.tested.values());
      if (st.tested.size >= 6 && kinds.size === 2) api.goal('six-tested');
    }
    if (lit) anim.kick();
    else dots.forEach((d) => d.setAttribute('opacity', 0));
  }

  sw.addEventListener('click', () => {
    const before = circuitLit({ switchClosed: st.closed, gap: st.gap });
    st.closed = !st.closed;
    if (before && !st.closed && api.isTry()) { api.goal('switch-off'); api.say('فتحت الدارة فانطفأ المصباح.'); }
    update();
  });

  const picker = chips({ label: 'اختر جسما تضعه في الفجوة', value: null, items: MATERIALS.map((m) => ({ value: m.id, label: m.object })), onPick: (id) => { st.gap = id; update(); } });
  const swBtn = h('button', { class: 'btn ghost', type: 'button', onclick: () => sw.dispatchEvent(new Event('click')) }, 'أغلق / افتح المفتاح');
  const reset = () => { st.closed = false; st.gap = null; st.tested = new Map(); tableC.replaceChildren(); tableI.replaceChildren(); picker.set(null); update(); };
  tools.append(picker, swBtn, table, resetButton(reset));
  update();
  return { reset, onTry: update };
}
