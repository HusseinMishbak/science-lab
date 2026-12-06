import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { bulbOn, CARDS, TARGETS, labelsRight, DEVICES, running } from './model.js';

const W = 800, H = 520;
const CARD_AT = { battery: [150, 120], wires: [400, 460], bulb: [650, 120] };

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('defs', {}, s('radialGradient', { id: 'glow' }, s('stop', { offset: 0, 'stop-color': '#FFF2B3' }), s('stop', { offset: 1, 'stop-color': '#FFD25E', 'stop-opacity': 0 }))),
    s('rect', { width: W, height: H, fill: '#FBF4E6' }));
  const circuit = s('g', {}), strip = s('g', {});
  svg.append(circuit, strip);
  stage.append(svg);
  const st = { tab: 'circuit', closed: false, wired: true, place: {}, plugged: new Set(), on: false, spin: 0 };
  const read = readout('ملاحظتي');

  // ── الدارة: البطارية يسارا والمصباح يمينا
  const wire = s('path', { d: 'M150 230 V340 H360 M440 340 H650 V230', fill: 'none', stroke: '#C96A2B', 'stroke-width': 9 });
  const wireTop = s('path', { d: 'M150 230 V190 H650 V230', fill: 'none', stroke: '#C96A2B', 'stroke-width': 9 });
  const arm = s('line', { x1: 360, y1: 340, x2: 440, y2: 340, stroke: '#2C3E50', 'stroke-width': 9, 'stroke-linecap': 'round' });
  const glow = s('circle', { cx: 650, cy: 260, r: 90, fill: 'url(#glow)', opacity: 0 });
  const glass = s('circle', { cx: 650, cy: 260, r: 34, fill: '#fff', stroke: '#9AA4AF', 'stroke-width': 3 });
  const cardsG = s('g', {});
  circuit.append(wireTop, wire, arm, s('circle', { cx: 360, cy: 340, r: 9, fill: '#2C3E50' }), s('circle', { cx: 440, cy: 340, r: 9, fill: '#2C3E50' }),
    s('rect', { x: 116, y: 200, width: 68, height: 110, rx: 12, fill: '#2C3E50' }), s('rect', { x: 116, y: 200, width: 68, height: 28, rx: 10, fill: '#F2A65A' }),
    glow, glass, s('rect', { x: 632, y: 292, width: 36, height: 20, rx: 4, fill: '#9AA4AF' }),
    s('text', { x: 150, y: 374, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, 'البطارية'),
    s('text', { x: 400, y: 380, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, 'المفتاح'),
    s('text', { x: 650, y: 374, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, 'المصباح'), cardsG);

  function drawCircuit() {
    const lit = bulbOn(st);
    arm.setAttribute('transform', st.closed ? '' : 'rotate(-30 360 340)');
    wireTop.setAttribute('stroke-dasharray', st.wired ? '' : '14 40');
    wireTop.setAttribute('opacity', st.wired ? 1 : 0.35);
    glow.setAttribute('opacity', lit ? 1 : 0); glass.setAttribute('fill', lit ? '#FFF6CC' : '#fff');
    cardsG.replaceChildren();
    const byTarget = {};
    for (const c of CARDS) if (st.place[c.id]) (byTarget[st.place[c.id]] ||= []).push(c);
    for (const [t, cs] of Object.entries(byTarget)) cs.forEach((c, i) => {
      const [x, y] = CARD_AT[t];
      cardsG.append(s('g', { transform: `translate(${x} ${y - i * 50})` },
        s('rect', { x: -80, y: -22, width: 160, height: 44, rx: 10, fill: '#fff', stroke: '#287C69', 'stroke-width': 3 }),
        s('text', { y: 8, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#287C69' }, c.name)));
    });
    read.set(lit ? 'أضاء المصباح: سرى التيار من البطارية عبر الأسلاك' : st.closed && !st.wired ? 'لا يضيء: الأسلاك غير موصولة' : 'المصباح مطفأ');
    swBtn.textContent = st.closed ? 'افتح المفتاح' : 'أغلق المفتاح';
    wBtn.textContent = st.wired ? 'افصل الأسلاك' : 'صل الأسلاك';
    if (!api.isTry()) return;
    if (lit) api.goal('closed');
    if (st.closed && !st.wired) api.goal('no-wire');
    if (labelsRight(st.place)) api.goal('labels');
  }

  // ── السيار الكهربائي وعدة أجهزة
  const devG = s('g', {});
  const stripBox = s('rect', { x: 160, y: 380, width: 480, height: 60, rx: 14, fill: '#E9ECEF', stroke: '#6E7C8A', 'stroke-width': 3 });
  const swLed = s('circle', { cx: 600, cy: 410, r: 12 });
  strip.append(stripBox, swLed, devG,
    s('text', { x: 380, y: 418, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'سيار كهربائي (الدماغ)'),
    s('text', { x: 400, y: 490, 'text-anchor': 'middle', 'font-size': 18, fill: '#4A5D70' }, 'الأسلاك = الأعصاب · الأجهزة = أعضاء الجسم'));
  const ART = {
    fan: (on) => s('g', {}, s('circle', { r: 46, fill: '#DCEFF8', stroke: '#4E6176', 'stroke-width': 4 }),
      s('g', { transform: `rotate(${on ? st.spin * 400 : 0})` }, ...[0, 120, 240].map((a) => s('ellipse', { rx: 10, ry: 34, cy: -20, fill: '#3C7BE2', transform: `rotate(${a})` })))),
    lamp: (on) => s('g', {}, s('circle', { r: on ? 70 : 0, fill: 'url(#glow)' }), s('path', { d: 'M-30 -10 L30 -10 L18 -46 H-18Z', fill: on ? '#FFD25E' : '#C9C2B0', stroke: '#4E6176', 'stroke-width': 3 }), s('rect', { x: -4, y: -10, width: 8, height: 50, fill: '#4E6176' })),
    charger: (on) => s('g', {}, s('rect', { x: -26, y: -46, width: 52, height: 88, rx: 10, fill: '#2C3E50' }), s('rect', { x: -20, y: -38, width: 40, height: 70, rx: 4, fill: on ? '#7DCE8B' : '#4E6176' }), s('path', { d: 'M2 -22 L-8 0 H4 L-4 20', stroke: '#fff', 'stroke-width': 4, fill: 'none', opacity: on ? 1 : 0 })),
  };
  function drawStrip() {
    const live = running(st.on, [...st.plugged]);
    swLed.setAttribute('fill', st.on ? '#2FA35B' : '#B5462E');
    devG.replaceChildren();
    DEVICES.forEach((d, i) => {
      const x = 220 + i * 180, plugged = st.plugged.has(d.id);
      if (!plugged) return;
      devG.append(s('path', { d: `M${x} 330 V380`, stroke: '#C96A2B', 'stroke-width': 6 }),
        s('g', { transform: `translate(${x} 250)` }, ART[d.id](live.includes(d.id))),
        s('text', { x, y: 350, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: '#18314B' }, d.name));
    });
    read.set(live.length > 1 ? 'تعمل الأجهزة كلها معا بمفتاح واحد' : live.length ? 'يعمل جهاز واحد' : st.on ? 'لا جهاز موصولا' : 'المفتاح مطفأ');
    onBtn.textContent = st.on ? 'أطفئ المفتاح' : 'شغل المفتاح';
    if (live.length > 1 && api.isTry()) api.goal('many');
  }
  const anim = animator((dt) => { st.spin += dt; if (st.tab === 'strip') drawStrip(); return st.tab === 'strip' && st.on && st.plugged.has('fan'); });

  const btn = (t, f, cls = 'btn ghost') => { const b = h('button', { class: cls, type: 'button' }, t); b.addEventListener('click', f); return b; };
  const swBtn = btn('', () => { st.closed = !st.closed; drawCircuit(); }, 'btn');
  const wBtn = btn('', () => { st.wired = !st.wired; drawCircuit(); });
  const cardChips = CARDS.map((c) => chips({ label: `بطاقة «${c.name}» قرب`, value: null, items: TARGETS, onPick: (v) => { st.place[c.id] = v; drawCircuit(); } }));
  const circuitTools = h('div', { class: 'ctl' }, swBtn, wBtn, ...cardChips);
  const onBtn = btn('', () => { st.on = !st.on; drawStrip(); anim.kick(); }, 'btn');
  const plugChips = h('div', { class: 'chips' }, ...DEVICES.map((d) => btn(`صل ${d.name}`, () => { st.plugged.has(d.id) ? st.plugged.delete(d.id) : st.plugged.add(d.id); drawStrip(); anim.kick(); })));
  const stripTools = h('div', { class: 'ctl' }, plugChips, onBtn);
  const tabs = chips({ label: '', value: 'circuit', items: [{ value: 'circuit', label: 'الدارة والجهاز العصبي' }, { value: 'strip', label: 'أكثر من عضو' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    circuit.style.display = circuitTools.style.display = t === 'circuit' ? '' : 'none';
    strip.style.display = stripTools.style.display = t === 'strip' ? '' : 'none';
    if (t === 'circuit') drawCircuit(); else { drawStrip(); anim.kick(); }
  }
  const reset = () => { Object.assign(st, { closed: false, wired: true, place: {}, plugged: new Set(), on: false }); cardChips.forEach((c) => c.set(null)); tabs.set('circuit'); setTab('circuit'); };
  tools.append(tabs, circuitTools, stripTools, read.el, resetButton(reset));
  setTab('circuit');
  return { reset, onTry: () => (st.tab === 'circuit' ? drawCircuit() : drawStrip()) };
}
