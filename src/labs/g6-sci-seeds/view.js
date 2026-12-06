import { s, h, svgRoot, chips, readout, resetButton } from '../../core/controls.js';
import { ar } from '../../core/ar.js';
import { SEEDS, sprout, height } from './model.js';

const W = 800, H = 520;
const SEED_COLOR = { bean: '#C98B6B', pea: '#9CC46B', chickpea: '#E3C48E' };

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#F4F8EE' }));
  const jarScene = s('g', {}), plotScene = s('g', {});
  svg.append(jarScene, plotScene);
  stage.append(svg);
  const st = { tab: 'jar', seed: 'bean', day: 0, water: true, seen: {}, week: 0 };
  const read = readout('ملاحظتي');

  function drawJar() {
    const g = jarScene; g.replaceChildren();
    const p = sprout(st.day, st.seed, st.water);
    const cx = 330, cy = 300;
    g.append(
      s('path', { d: 'M180 80 L200 460 H460 L480 80', fill: '#E8F6FF', 'fill-opacity': 0.6, stroke: '#7FB7CF', 'stroke-width': 5 }),
      s('path', { d: 'M196 90 L212 450 H448 L464 90Z', fill: '#F7D9E3', opacity: 0.55 }),
      ...(st.water ? [s('path', { d: 'M207 400 L210 450 H450 L453 400Z', fill: '#5DADE2', opacity: 0.6 })] : []));
    // الجذير إلى الأسفل والرويشة إلى الأعلى
    if (p.radicle) {
      const len = 130 * p.radicle;
      g.append(s('path', { d: `M${cx} ${cy + 18} q-8 ${len / 2} 6 ${len}`, stroke: '#F4EBD0', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }));
      for (let i = 1; i <= Math.floor(p.radicle * 5); i++) g.append(s('path', { d: `M${cx + 2} ${cy + 18 + i * len / 6} l${i % 2 ? -18 : 18} 10`, stroke: '#F4EBD0', 'stroke-width': 3 }));
    }
    if (p.plumule) {
      const len = 150 * p.plumule;
      g.append(s('path', { d: `M${cx} ${cy - 16} q10 ${-len / 2} -4 ${-len}`, stroke: '#7BB661', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }));
      if (p.leaves) g.append(s('ellipse', { cx: cx - 30, cy: cy - 16 - len, rx: 32 * p.leaves, ry: 14 * p.leaves, fill: '#5E9E45', transform: `rotate(-20 ${cx - 30} ${cy - 16 - len})` }),
        s('ellipse', { cx: cx + 26, cy: cy - 16 - len, rx: 32 * p.leaves, ry: 14 * p.leaves, fill: '#5E9E45', transform: `rotate(20 ${cx + 26} ${cy - 16 - len})` }));
    }
    const k = 1 + 0.35 * p.swell;
    g.append(s('ellipse', { cx, cy, rx: 30 * k, ry: 20 * k, fill: SEED_COLOR[st.seed], stroke: '#8A5A26', 'stroke-width': 3 }));
    // جدول الأيام
    const rows = st.seen[st.seed] || new Set();
    g.append(s('text', { x: 640, y: 70, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'جدول الملاحظة'));
    for (let d = 1; d <= 5; d++) {
      const q = sprout(d, st.seed, st.water), y = 90 + (d - 1) * 66;
      const word = !st.water ? 'لا تغير' : q.leaves ? 'أوراق' : q.plumule ? 'رويشة' : q.radicle ? 'جذير' : 'انتفخت';
      g.append(s('rect', { x: 540, y, width: 200, height: 56, rx: 10, fill: d === st.day ? '#FCE9D4' : '#fff', stroke: '#C9C2B0', 'stroke-width': 2 }),
        s('text', { x: 730, y: y + 36, 'text-anchor': 'start', 'font-size': 18, fill: '#4A5D70' }, `اليوم ${ar(d)}`),
        s('text', { x: 610, y: y + 36, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, rows.has(d) ? word : '…'));
    }
    const now = !st.water ? 'بلا ماء لا تنبت البذرة' : st.day === 0 ? 'بذرة جافة' : p.leaves ? 'ظهرت الأوراق' : p.plumule ? 'نمت الرويشة إلى الأعلى' : p.radicle ? 'خرج الجذير إلى الأسفل' : 'انتفخت البذرة بالماء';
    read.set(`${SEEDS.find((x) => x.id === st.seed).name}، اليوم ${ar(st.day)}: ${now}`);
  }
  function setDay(d) {
    st.day = d;
    (st.seen[st.seed] ||= new Set()).add(d);
    drawJar();
    if (!api.isTry() || !st.water) return;
    if (st.seed === 'bean' && st.seen.bean.size >= 5) api.goal('five-days');
    if (st.seed !== 'bean' && d >= 3) api.goal('other-seeds');
  }

  function drawPlot() {
    const g = plotScene; g.replaceChildren();
    g.append(s('rect', { x: 0, y: 360, width: W, height: 160, fill: '#8A6239' }), s('circle', { cx: 720, cy: 70, r: 40, fill: '#F2C230' }));
    [['canned', 250, 'بذور معلبة'], ['fresh', 550, 'بذور طازجة']].forEach(([kind, x, name]) => {
      const hgt = height(kind, st.week) * 12;
      if (hgt) g.append(s('path', { d: `M${x} 360 V${360 - hgt}`, stroke: '#5E9E45', 'stroke-width': 8 }),
        s('ellipse', { cx: x - 22, cy: 360 - hgt, rx: 24, ry: 10, fill: '#5E9E45' }), s('ellipse', { cx: x + 22, cy: 360 - hgt + 12, rx: 24, ry: 10, fill: '#5E9E45' }));
      else g.append(s('ellipse', { cx: x, cy: 368, rx: 14, ry: 9, fill: '#C98B6B' }));
      g.append(s('rect', { x: x + 50, y: 140, width: 18, height: 220, fill: '#FFF9EF', stroke: '#C9C2B0' }),
        ...[0, 1, 2, 3].map((i) => s('line', { x1: x + 50, x2: x + 60, y1: 360 - i * 72, y2: 360 - i * 72, stroke: '#18314B', 'stroke-width': 2 })),
        s('text', { x, y: 410, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#fff' }, name),
        s('text', { x, y: 450, 'text-anchor': 'middle', 'font-size': 20, fill: '#FCE9D4' }, `${ar(height(kind, st.week))} سم`));
    });
    read.set(st.week === 0 ? 'زرعت البذور الآن' : `بعد ${st.week === 1 ? 'أسبوع' : st.week === 2 ? 'أسبوعين' : 'ثلاثة أسابيع'}: الطازجة نمت والمعلبة لم تنم`);
    if (st.week === 3 && api.isTry()) api.goal('canned');
  }

  const seedChips = chips({ label: 'البذرة', value: 'bean', items: SEEDS.map((x) => ({ value: x.id, label: x.name })), onPick: (v) => { st.seed = v; st.day = 0; dayChips.set(0); drawJar(); } });
  const dayChips = chips({ label: 'اليوم', value: 0, items: [0, 1, 2, 3, 4, 5].map((d) => ({ value: d, label: d ? ar(d) : 'البداية' })), onPick: setDay });
  const waterChips = chips({ label: 'الماء في الكأس', value: true, items: [{ value: true, label: 'قليل من الماء' }, { value: false, label: 'بلا ماء' }], onPick: (v) => { st.water = v; drawJar(); } });
  const weekChips = chips({ label: 'الزمن', value: 0, items: [0, 1, 2, 3].map((w) => ({ value: w, label: w ? `الأسبوع ${ar(w)}` : 'البداية' })), onPick: (v) => { st.week = v; drawPlot(); } });
  const jarTools = h('div', { class: 'ctl' }, seedChips, waterChips, dayChips);
  const tabs = chips({ label: '', value: 'jar', items: [{ value: 'jar', label: 'الكأس الزجاجي' }, { value: 'plot', label: 'معلبة وطازجة' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    jarScene.style.display = jarTools.style.display = t === 'jar' ? '' : 'none';
    plotScene.style.display = weekChips.style.display = t === 'plot' ? '' : 'none';
    (t === 'jar' ? drawJar : drawPlot)();
  }
  const reset = () => { Object.assign(st, { seed: 'bean', day: 0, water: true, seen: {}, week: 0 }); seedChips.set('bean'); dayChips.set(0); waterChips.set(true); weekChips.set(0); tabs.set('jar'); setTab('jar'); };
  tools.append(tabs, jarTools, weekChips, read.el, resetButton(reset));
  setTab('jar');
  return { reset, onTry: () => (st.tab === 'jar' ? drawJar() : drawPlot()) };
}
