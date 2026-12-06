import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { bulbLight, lightWord } from './model.js';

const W = 800, H = 520;
const L = 110, R = 690, T = 120, B = 400;          // إطار الدارة

function battery(y, label = true) {
  return s('g', { transform: `translate(0 ${y})` },
    s('rect', { x: -34, y: -62, width: 68, height: 124, rx: 12, fill: '#2C3E50', stroke: '#18314B', 'stroke-width': 3 }),
    s('rect', { x: -34, y: -62, width: 68, height: 30, rx: 10, fill: '#F2A65A' }),
    s('rect', { x: -12, y: -74, width: 24, height: 14, rx: 3, fill: '#9AA4AF' }),
    s('text', { y: -40, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' }, '+'),
    s('text', { y: 50, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#fff' }, '−'),
    label ? s('text', { x: 52, y: 8, 'text-anchor': 'end', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'البطارية') : s('g', {}));
}

function bulb(x) {
  const glow = s('circle', { cx: x, cy: T - 44, r: 90, fill: 'url(#glow)', opacity: 0 });
  const glass = s('circle', { cx: x, cy: T - 44, r: 34, fill: '#fff', stroke: '#9AA4AF', 'stroke-width': 3 });
  const fil = s('path', { d: `M${x - 14} ${T - 22} L${x - 8} ${T - 56} L${x - 2} ${T - 44} L${x + 4} ${T - 56} L${x + 10} ${T - 44} L${x + 14} ${T - 22}`, fill: 'none', stroke: '#8A6A3C', 'stroke-width': 3 });
  const g = s('g', {}, glow, glass, fil, s('rect', { x: x - 18, y: T - 14, width: 36, height: 22, rx: 4, fill: '#9AA4AF', stroke: '#6E7C8A', 'stroke-width': 2 }));
  return { g, set(l) {
    glow.setAttribute('opacity', Math.min(1, l));
    glow.setAttribute('r', 60 + 40 * Math.min(2, l));
    glass.setAttribute('fill', l > 0 ? '#FFF6CC' : '#fff');
    fil.setAttribute('stroke', l > 0 ? '#FF9F1C' : '#8A6A3C');
  } };
}

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('defs', {}, s('radialGradient', { id: 'glow' },
    s('stop', { offset: 0, 'stop-color': '#FFF2B3' }), s('stop', { offset: 0.45, 'stop-color': '#FFD25E', 'stop-opacity': 0.55 }), s('stop', { offset: 1, 'stop-color': '#FFD25E', 'stop-opacity': 0 }))),
    s('rect', { x: 30, y: 30, width: 740, height: 460, rx: 24, fill: '#FBF4E6', stroke: '#E3D5BC', 'stroke-width': 3 }));
  stage.append(svg);

  const st = { batteries: 1, bulbs: 1, closed: false, connected: true, flow: 0, wasLit: false };
  const wire = s('path', { fill: 'none', stroke: '#C96A2B', 'stroke-width': 9, 'stroke-linejoin': 'round' });
  const current = s('path', { fill: 'none', stroke: '#FFE08A', 'stroke-width': 4, 'stroke-dasharray': '6 22', 'stroke-linecap': 'round', opacity: 0 });
  const batG = s('g', {});
  const bulbsG = s('g', {});
  const arm = s('line', { x1: 0, y1: 0, x2: 64, y2: 0, stroke: '#2C3E50', 'stroke-width': 9, 'stroke-linecap': 'round' });
  const sw = s('g', { transform: `translate(${400 - 32} ${B})`, style: 'cursor:pointer' },
    s('circle', { r: 9, fill: '#2C3E50' }), s('circle', { cx: 64, r: 9, fill: '#2C3E50' }), arm,
    s('text', { x: 32, y: 54, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'المفتاح'),
    s('rect', { x: -30, y: -60, width: 124, height: 130, fill: 'transparent' }));
  const bulbLabel = s('text', { x: 400, y: T + 50, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' });
  svg.append(wire, current, batG, bulbsG, sw, bulbLabel);
  let bulbObjs = [];

  const read = readout('إضاءة المصباح');
  const anim = animator((dt) => {
    st.flow = (st.flow - dt * 60) % 28;
    current.setAttribute('stroke-dashoffset', st.flow);
    return bulbLight(st) > 0;
  });

  function update() {
    const gapX = st.connected ? L : L - 70;
    // السلك: يبدأ من أعلى البطارية ويدور حول اللوحة وينتهي عند أسفلها
    const top = st.batteries === 2 ? 170 : 210, bot = st.batteries === 2 ? 350 : 310;
    const d = `M${L} ${top} V${T} H${R} V${B} H${L} V${bot}`;
    wire.setAttribute('d', d);
    current.setAttribute('d', d);
    batG.replaceChildren(...(st.batteries === 2 ? [battery(195), battery(325, false)] : [battery(260)]));
    batG.setAttribute('transform', `translate(${gapX} 0)`);
    if (!st.connected) batG.append(s('text', { x: 0, y: 470, 'text-anchor': 'middle', 'font-size': 20, fill: '#B5462E', 'font-weight': 700 }, 'مفصولة'));
    if (bulbObjs.length !== st.bulbs) {
      bulbObjs = st.bulbs === 2 ? [bulb(300), bulb(500)] : [bulb(400)];
      bulbsG.replaceChildren(...bulbObjs.map((b) => b.g));
    }
    bulbLabel.textContent = st.bulbs === 2 ? 'مصباحان' : 'المصباح';
    arm.setAttribute('transform', st.closed ? '' : 'rotate(-32)');
    const l = bulbLight(st);
    bulbObjs.forEach((b) => b.set(l));
    current.setAttribute('opacity', l > 0 ? 1 : 0);
    if (l > 0) anim.kick();
    read.set(lightWord(l));
    swBtn.textContent = st.closed ? 'افتح المفتاح' : 'أغلق المفتاح';
    conBtn.textContent = st.connected ? 'افصل البطارية' : 'اربط البطارية';
    if (api.isTry()) {
      if (l > 0) api.goal('lights');
      if (!st.connected && st.closed && st.wasLit) { api.goal('no-battery'); api.say('بلا بطارية لا يسري تيار، فلا يضيء المصباح.'); }
      if (l > 0 && st.bulbs === 2) api.goal('two-bulbs');
      if (l > 1 && st.bulbs === 1) { api.goal('two-batteries'); api.say('مع بطاريتين أضاء المصباح أشد.'); }
      if (l > 0) st.wasLit = true;
    }
  }

  const swBtn = h('button', { class: 'btn', type: 'button' });
  swBtn.addEventListener('click', () => { st.closed = !st.closed; update(); });
  sw.addEventListener('click', () => { st.closed = !st.closed; update(); });
  const conBtn = h('button', { class: 'btn ghost', type: 'button' });
  conBtn.addEventListener('click', () => { st.connected = !st.connected; update(); });
  const batChips = chips({ label: 'عدد البطاريات', value: 1, items: [{ value: 1, label: 'بطارية' }, { value: 2, label: 'بطاريتان' }], onPick: (v) => { st.batteries = v; update(); } });
  const bulbChips = chips({ label: 'عدد المصابيح', value: 1, items: [{ value: 1, label: 'مصباح' }, { value: 2, label: 'مصباحان' }], onPick: (v) => { st.bulbs = v; update(); } });

  const reset = () => { Object.assign(st, { batteries: 1, bulbs: 1, closed: false, connected: true, wasLit: false }); batChips.set(1); bulbChips.set(1); update(); };
  tools.append(swBtn, conBtn, batChips, bulbChips, read.el, resetButton(reset));
  update();
  return { reset, onTry: update };
}
