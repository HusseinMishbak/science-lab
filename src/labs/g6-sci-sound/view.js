import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { loudness, fade, WORD } from './model.js';

const W = 800, H = 520;
const EAR_X = 555, EAR_Y = 230;
const FORK_X = { far: 160, near: 470, card: 400 };

function ear() {
  return s('g', { transform: `translate(${EAR_X} ${EAR_Y})` },
    s('path', { d: 'M40 -110 C120 -110 130 0 90 40 C60 70 70 110 30 120 C0 125 -10 100 10 80', fill: '#F2D6C0', stroke: '#C9A68B', 'stroke-width': 6 }),
    s('path', { d: 'M50 -60 C90 -60 95 0 60 20', fill: 'none', stroke: '#C9A68B', 'stroke-width': 5 }),
    s('circle', { cx: 30, cy: 0, r: 10, fill: '#8A5A26' }));
}

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#F7EEDC' }));
  const forkScene = s('g', {}), waterScene = s('g', {});
  svg.append(forkScene, waterScene);
  stage.append(svg);
  const st = { tab: 'fork', where: 'far', level: 0, t: 0, heard: new Set(), medium: 'air', wheard: new Set() };
  const read = readout('ما أسمعه');

  const meterFill = s('rect', { x: 725, width: 40, rx: 8, fill: '#287C69' });
  const meter = s('g', {}, s('text', { x: 745, y: 60, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: '#18314B' }, 'شدة الصوت'),
    s('rect', { x: 725, y: 75, width: 40, height: 300, rx: 8, fill: '#fff', stroke: '#18314B', 'stroke-width': 2 }), meterFill);
  function setMeter(l) { meterFill.setAttribute('y', 75 + 300 * (1 - l)); meterFill.setAttribute('height', 300 * l); meterFill.setAttribute('fill', l > 0.7 ? '#287C69' : l > 0.25 ? '#F2A65A' : '#B5462E'); }

  // ── الشوكة الرنانة
  const waves = s('g', {});
  const fork = s('g', {});
  forkScene.append(s('rect', { x: 0, y: 420, width: 560, height: 30, fill: '#B98A55' }), waves, fork, ear(), meter);
  const cardEl = s('rect', { x: 520, y: 110, width: 20, height: 240, rx: 4, fill: '#C9A777', stroke: '#8A6239', 'stroke-width': 3 });
  function drawFork() {
    const x = FORK_X[st.where], l = fade(loudness(st.where), st.t);
    const j = st.level > 0 ? Math.sin(st.t * 90) * 6 * fade(1, st.t) : 0;
    fork.replaceChildren(
      s('path', { d: `M${x - 22 - j} 120 V250 Q${x} 290 ${x + 22 + j} 250 V120`, fill: 'none', stroke: '#9AA4AF', 'stroke-width': 12, 'stroke-linecap': 'round' }),
      s('rect', { x: x - 7, y: 280, width: 14, height: 120, rx: 6, fill: '#6E7C8A' }),
      ...(st.where === 'card' ? [cardEl] : []));
    waves.replaceChildren();
    if (st.level > 0) for (let i = 0; i < 4; i++) {
      const r = ((st.t * 120 + i * 50) % 200) + 20;
      const op = Math.max(0, 1 - r / 220) * fade(1, st.t);
      waves.append(s('path', { d: `M${x + r} ${200 - r * 0.7} A${r} ${r} 0 0 1 ${x + r} ${200 + r * 0.7}`, fill: 'none', stroke: '#3C7BE2', 'stroke-width': 4, opacity: op }));
    }
    setMeter(st.level ? l : 0);
    read.set(st.level ? WORD(l) : 'اطرق الشوكة أولا');
  }

  // ── تحت الماء
  const pieces = s('g', {});
  waterScene.append(s('rect', { x: 60, y: 260, width: 480, height: 200, rx: 16, fill: '#BFE3F5', stroke: '#7FB7CF', 'stroke-width': 5 }),
    s('text', { x: 300, y: 490, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'إناء عميق مملوء بالماء'), pieces, ear(), meter.cloneNode(true));
  const wMeter = waterScene.lastChild.querySelectorAll('rect')[1] ? waterScene.lastChild : null;
  function drawWater() {
    const y = st.medium === 'air' ? 170 : 360, j = st.level > 0 ? Math.sin(st.t * 60) * 8 * fade(1, st.t) : 0;
    pieces.replaceChildren(
      s('rect', { x: 230 - j, y, width: 60, height: 26, rx: 5, fill: '#6E7C8A' }), s('rect', { x: 310 + j, y, width: 60, height: 26, rx: 5, fill: '#6E7C8A' }),
      s('text', { x: 300, y: y - 20, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, st.medium === 'air' ? 'في الهواء' : 'تحت الماء'));
    const l = fade(loudness(st.medium), st.t);
    const bar = wMeter.querySelectorAll('rect')[1];
    bar.setAttribute('y', 75 + 300 * (1 - (st.level ? l : 0))); bar.setAttribute('height', 300 * (st.level ? l : 0));
    read.set(st.level ? `${WORD(l)}${st.medium === 'water' ? ' (مكتوم)' : ''}` : 'اطرق القطعتين أولا');
  }

  const anim = animator((dt) => { st.t += dt; (st.tab === 'fork' ? drawFork : drawWater)(); return st.level > 0 && st.t < 6; });
  function strike() {
    st.level = 1; st.t = 0; anim.kick();
    if (!api.isTry()) return;
    if (st.tab === 'fork') {
      st.heard.add(st.where);
      if (st.heard.has('far') && st.heard.has('near')) api.goal('far-near');
      if (st.where === 'card') api.goal('card');
    } else { st.wheard.add(st.medium); if (st.wheard.size === 2) api.goal('water'); }
  }
  const btn = (t, f, cls = 'btn') => { const b = h('button', { class: cls, type: 'button' }, t); b.addEventListener('click', f); return b; };
  const whereChips = chips({ label: 'مكان الشوكة', value: 'far', items: [{ value: 'far', label: 'بعيدة عن أذني' }, { value: 'near', label: 'قريبة من أذني' }, { value: 'card', label: 'بينهما ورق مقوى' }], onPick: (v) => { st.where = v; st.level = 0; drawFork(); } });
  const forkTools = h('div', { class: 'ctl' }, whereChips, btn('اطرق الشوكة بطرف المنضدة', strike));
  const medChips = chips({ label: 'مكان القطعتين', value: 'air', items: [{ value: 'air', label: 'في الهواء' }, { value: 'water', label: 'تحت الماء' }], onPick: (v) => { st.medium = v; st.level = 0; drawWater(); } });
  const waterTools = h('div', { class: 'ctl' }, medChips, btn('اطرق القطعتين ببعضهما', strike));
  const tabs = chips({ label: '', value: 'fork', items: [{ value: 'fork', label: 'الشوكة الرنانة' }, { value: 'water', label: 'الصوت والماء' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t; st.level = 0;
    forkScene.style.display = forkTools.style.display = t === 'fork' ? '' : 'none';
    waterScene.style.display = waterTools.style.display = t === 'water' ? '' : 'none';
    (t === 'fork' ? drawFork : drawWater)();
  }
  const reset = () => { Object.assign(st, { where: 'far', level: 0, t: 0, heard: new Set(), medium: 'air', wheard: new Set() }); whereChips.set('far'); medChips.set('air'); tabs.set('fork'); setTab('fork'); };
  tools.append(tabs, forkTools, waterTools, read.el, resetButton(reset));
  setTab('fork');
  return { reset, onTry: () => (st.tab === 'fork' ? drawFork() : drawWater()) };
}
