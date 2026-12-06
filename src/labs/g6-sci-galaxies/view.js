import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { STARS, SHAPES, place, rise } from './model.js';

const W = 800, H = 520, CX = 400, CY = 260, SC = 300;
const BEADS = [[-0.5, -0.25], [0.1, -0.5], [0.55, -0.15], [-0.25, -0.05], [0.35, -0.35], [-0.55, -0.4], [0.05, -0.2]];

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#101A2B' }));
  const filings = s('g', {}), dough = s('g', {});
  svg.append(filings, dough);
  stage.append(svg);
  const st = { tab: 'filings', shape: 'irregular', from: null, k: 1, hours: 0, scale: 1 };
  const read = readout('الشكل');

  // ── البرادة على الورقة المقواة
  const card = s('rect', { x: 40, y: 30, width: 720, height: 460, rx: 20, fill: '#E9DFC9', stroke: '#C9B48E', 'stroke-width': 4 });
  const dots = Array.from({ length: STARS }, (_, i) => s('circle', { r: i % 7 === 0 ? 6 : i % 3 === 0 ? 3.6 : 2.2, fill: i % 7 === 0 ? '#3B4652' : '#5C6773' }));
  const magnet = s('g', { opacity: 0 }, s('rect', { x: -36, y: -16, width: 36, height: 32, rx: 4, fill: '#C0392B' }), s('rect', { x: 0, y: -16, width: 36, height: 32, rx: 4, fill: '#2C6FB5' }));
  const labelBg = s('rect', { x: CX - 150, y: 448, width: 300, height: 40, rx: 20, fill: '#18314B' });
  const label = s('text', { x: CX, y: 476, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#fff' });
  filings.append(card, ...dots, magnet, labelBg, label);
  const pos = (shape, i) => { const p = place(shape, i); return { x: CX + p.x * SC, y: CY + p.y * SC }; };
  let cur = dots.map((_, i) => pos('irregular', i));
  function drawDots() { dots.forEach((d, i) => { d.setAttribute('cx', cur[i].x); d.setAttribute('cy', cur[i].y); }); }

  const anim = animator((dt) => {
    if (st.tab === 'filings' && st.from) {
      st.k = Math.min(1, st.k + dt * 0.7);
      const e = st.k * st.k * (3 - 2 * st.k);
      cur = dots.map((_, i) => { const a = st.from[i], b = pos(st.shape, i); return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }; });
      drawDots();
      const t = st.k * Math.PI * 6;
      magnet.setAttribute('transform', st.shape === 'spiral' ? `translate(${CX + Math.cos(t) * 60} ${CY + Math.sin(t) * 60}) rotate(${t * 57})` : st.shape === 'elliptical' ? `translate(${CX + Math.cos(t / 2) * 150} ${CY + Math.sin(t / 2) * 80})` : `translate(${CX} ${CY})`);
      magnet.setAttribute('opacity', st.shape === 'irregular' ? 0 : 0.9 * (1 - e * 0.6));
      if (st.k >= 1) { st.from = null; done(); }
      return st.k < 1;
    }
    if (st.tab === 'dough') {
      st.scale += (rise(st.hours) - st.scale) * Math.min(1, dt * 3);
      drawDough();
      return Math.abs(rise(st.hours) - st.scale) > 0.002;
    }
    return false;
  });
  function move(shape) { st.from = cur.map((p) => ({ ...p })); st.shape = shape; st.k = 0; label.textContent = ''; anim.kick(); }
  function done() {
    label.textContent = `تشبه ${SHAPES[st.shape]}`;
    read.set(SHAPES[st.shape]);
    if (!api.isTry()) return;
    if (st.shape === 'elliptical') api.goal('oval');
    if (st.shape === 'spiral') api.goal('spiral');
  }

  // ── العجينة والخرز
  const doughBody = s('ellipse', { cx: CX, cy: 300, fill: '#F3DDB3', stroke: '#C9A46B', 'stroke-width': 4 });
  const beads = BEADS.map(() => s('circle', { r: 11, fill: '#18212E' }));
  const bowl = s('path', { d: 'M150 300 Q150 470 400 470 Q650 470 650 300Z', fill: '#7F93A8', stroke: '#4E6176', 'stroke-width': 4 });
  const doughLabel = s('text', { x: CX, y: 60, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#fff' });
  dough.append(doughBody, ...beads, bowl, doughLabel);
  function drawDough() {
    const k = st.scale;
    doughBody.setAttribute('rx', 230 * k); doughBody.setAttribute('ry', 110 * k);
    doughBody.setAttribute('cy', 300 - 40 * (k - 1));
    BEADS.forEach(([x, y], i) => { beads[i].setAttribute('cx', CX + x * 300 * k); beads[i].setAttribute('cy', 300 - 40 * (k - 1) + y * 150 * k); });
    doughLabel.textContent = st.hours === 0 ? 'عجينة طازجة فيها خرز' : `بعد ${st.hours === 1 ? 'ساعة' : 'ساعتين'} من التخمر`;
    read.set(st.hours === 0 ? 'الخرز متقارب' : st.hours === 1 ? 'الخرز يتباعد' : 'الخرز أبعد عن بعضه');
    if (st.hours === 2 && api.isTry() && k > rise(2) - 0.02) api.goal('dough');
  }

  const btn = (t, f, cls = 'btn ghost') => { const b = h('button', { class: cls, type: 'button' }, t); b.addEventListener('click', f); return b; };
  const filingTools = h('div', { class: 'ctl' },
    btn('انثر البرادة على الورقة', () => move('irregular')),
    btn('حرك المغناطيس حركة بيضوية', () => move('elliptical')),
    btn('دور المغناطيس بسرعة', () => move('spiral'), 'btn'));
  const hourChips = chips({ label: 'زمن التخمر في مكان دافئ', value: 0, items: [{ value: 0, label: 'البداية' }, { value: 1, label: 'ساعة' }, { value: 2, label: 'ساعتان' }], onPick: (v) => { st.hours = v; anim.kick(); } });
  const tabs = chips({ label: '', value: 'filings', items: [{ value: 'filings', label: 'البرادة والمغناطيس' }, { value: 'dough', label: 'الكون يتمدد' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    filings.style.display = filingTools.style.display = t === 'filings' ? '' : 'none';
    dough.style.display = hourChips.style.display = t === 'dough' ? '' : 'none';
    if (t === 'filings') { drawDots(); label.textContent = `تشبه ${SHAPES[st.shape]}`; read.set(SHAPES[st.shape]); } else { drawDough(); anim.kick(); }
  }
  const reset = () => {
    Object.assign(st, { shape: 'irregular', from: null, k: 1, hours: 0, scale: 1 });
    cur = dots.map((_, i) => pos('irregular', i));
    hourChips.set(0); tabs.set('filings'); setTab('filings');
  };
  tools.append(tabs, filingTools, hourChips, read.el, resetButton(reset));
  setTab('filings');
  return { reset, onTry: () => (st.tab === 'filings' ? done() : drawDough()) };
}
