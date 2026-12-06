import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { inner, outer, state, STATE_NAME, MUSCLES } from './model.js';

const W = 800, H = 520;
const HX = 400, HY = 430, LEN = 300, NAIL = 220, OUT = 110;   // المفصل وطول القطعتين وموضع المسمارين
const rad = (d) => (d * Math.PI) / 180;

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#F7EEDC' }));
  const scenes = { model: s('g', {}), arm: s('g', {}), shapes: s('g', {}) };
  svg.append(scenes.model, scenes.arm, scenes.shapes);
  stage.append(svg);
  const st = { tab: 'model', target: 90, angle: 90, outerBand: false, seen: new Set(), outerSeen: new Set(), bent: false, armSeen: new Set(), shape: null, shapes: new Set() };
  const read = readout('الحزام المطاطي (العضلة)');

  // ── الأنموذج: قطعة أفقية ثابتة، وقطعة تدور حول المفصل
  const g = scenes.model;
  function drawModel() {
    const a = st.angle;
    const u = [Math.cos(rad(a)), -Math.sin(rad(a))];          // اتجاه القطعة المتحركة
    const perp = [u[1], -u[0]];                                // نحو خارج الزاوية
    const at = (d, off = [0, 0]) => [HX + u[0] * d + off[0], HY + u[1] * d + off[1]];
    const end = at(LEN);
    const n1 = [HX + NAIL, HY - 14], n2 = at(NAIL, [-perp[0] * 14, -perp[1] * 14]);
    const bis = [1 + u[0], u[1]], bl = Math.hypot(...bis) || 1;
    const c = [HX - (bis[0] / bl) * 95, HY - (bis[1] / bl) * 95];
    const p1 = [HX + OUT, HY + 16], p2 = at(OUT, [perp[0] * 16, perp[1] * 16]);
    const k = (len, rest) => Math.max(5, 16 * (rest / len) ** 2);
    g.replaceChildren(
      s('rect', { x: HX - 10, y: HY - 14, width: LEN + 20, height: 28, rx: 8, fill: '#D9A86C', stroke: '#8A5A26', 'stroke-width': 3 }),
      s('line', { x1: HX, y1: HY, x2: end[0], y2: end[1], stroke: '#C08B4F', 'stroke-width': 28, 'stroke-linecap': 'round' }),
      s('circle', { cx: HX, cy: HY, r: 16, fill: '#6E7C8A', stroke: '#3B4652', 'stroke-width': 3 }),
      s('line', { x1: n1[0], y1: n1[1], x2: n2[0], y2: n2[1], stroke: '#E2453C', 'stroke-width': k(inner(a), inner(90)), 'stroke-linecap': 'round' }),
      ...(st.outerBand ? [s('path', { d: `M${p1[0]} ${p1[1]} Q${c[0]} ${c[1]} ${p2[0]} ${p2[1]}`, fill: 'none', stroke: '#2C6FB5', 'stroke-width': k(outer(a), outer(90)), 'stroke-linecap': 'round' })] : []),
      s('circle', { cx: n1[0], cy: n1[1], r: 7, fill: '#333' }), s('circle', { cx: n2[0], cy: n2[1], r: 7, fill: '#333' }),
      s('text', { x: HX + LEN / 2, y: HY + 50, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'قطعتا خشب = عظمان، والحزام = عضلة'));
    const si = state(inner(a), inner(90)), so = state(outer(a), outer(90));
    read.set(`الداخلي ${STATE_NAME[si]}${st.outerBand ? ` · الخارجي ${STATE_NAME[so]}` : ''}`);
  }

  // ── الذراع
  function drawArm() {
    const ga = scenes.arm; ga.replaceChildren();
    const fa = st.bent ? -70 : -5;   // زاوية الساعد
    const sx = 300, sy = 140, ex = 300, ey = 330;
    const hx = ex + 230 * Math.cos(rad(fa)), hy = ey + 230 * Math.sin(rad(fa));
    const front = st.bent ? 46 : 26, back = st.bent ? 20 : 34;
    ga.append(
      s('line', { x1: sx, y1: sy, x2: ex, y2: ey, stroke: '#EDE6D6', 'stroke-width': 26, 'stroke-linecap': 'round' }),
      s('line', { x1: ex, y1: ey, x2: hx, y2: hy, stroke: '#EDE6D6', 'stroke-width': 22, 'stroke-linecap': 'round' }),
      s('ellipse', { cx: sx + 32, cy: (sy + ey) / 2, rx: front, ry: st.bent ? 70 : 92, fill: '#E2453C', opacity: 0.85 }),
      s('ellipse', { cx: sx - 30, cy: (sy + ey) / 2 + 10, rx: back, ry: st.bent ? 96 : 84, fill: '#C0392B', opacity: 0.7 }),
      s('circle', { cx: hx, cy: hy, r: 26, fill: '#F2D6C0' }),
      s('text', { x: sx + 120, y: 120, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, st.bent ? 'العضلة الأمامية تنقبض' : 'العضلة الأمامية تنبسط'),
      s('text', { x: sx - 150, y: 470, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, st.bent ? 'الخلفية تنبسط' : 'الخلفية تنقبض'));
    read.set(st.bent ? 'ثنيت ذراعك: انقبضت العضلة الأمامية وانبسطت الخلفية' : 'مددت ذراعك: انبسطت العضلة الأمامية وانقبضت الخلفية');
  }

  // ── أشكال العضلات
  function drawShapes() {
    const gs = scenes.shapes; gs.replaceChildren();
    const body = s('g', {}, s('circle', { cx: 400, cy: 70, r: 40, fill: '#F2D6C0' }), s('rect', { x: 340, y: 120, width: 120, height: 190, rx: 30, fill: '#F2D6C0' }),
      s('rect', { x: 290, y: 130, width: 40, height: 170, rx: 20, fill: '#F2D6C0' }), s('rect', { x: 470, y: 130, width: 40, height: 170, rx: 20, fill: '#F2D6C0' }),
      s('rect', { x: 350, y: 300, width: 44, height: 190, rx: 22, fill: '#F2D6C0' }), s('rect', { x: 406, y: 300, width: 44, height: 190, rx: 22, fill: '#F2D6C0' }));
    gs.append(body);
    const hl = { legs: [s('rect', { x: 352, y: 320, width: 40, height: 150, rx: 20 }), s('rect', { x: 408, y: 320, width: 40, height: 150, rx: 20 }), s('rect', { x: 292, y: 150, width: 36, height: 130, rx: 18 }), s('rect', { x: 472, y: 150, width: 36, height: 130, rx: 18 })],
      spine: [s('rect', { x: 392, y: 130, width: 16, height: 170, rx: 8 })], belly: [s('rect', { x: 352, y: 220, width: 96, height: 80, rx: 14 })],
      heart: [s('path', { d: 'M385 160 c-20 -25 -45 0 0 30 c45 -30 20 -55 0 -30z' })] };
    if (st.shape) hl[st.shape].forEach((el) => { el.setAttribute('fill', '#E2453C'); el.setAttribute('opacity', 0.8); gs.append(el); });
    const m = MUSCLES.find((x) => x.id === st.shape);
    read.set(m ? `${m.name}: ${m.shape}، ${m.kind}` : 'اختر مجموعة عضلات');
  }

  const anim = animator((dt) => {
    st.angle += (st.target - st.angle) * Math.min(1, dt * 6);
    drawModel();
    if (Math.abs(st.target - st.angle) < 0.5) { st.angle = st.target; drawModel(); return false; }
    return true;
  });
  const angleChips = chips({ label: 'قطعتا الخشب', value: 90, items: [{ value: 60, label: 'قربهما' }, { value: 90, label: 'زاوية قائمة' }, { value: 150, label: 'أبعدهما' }], onPick: (v) => {
    st.target = v; anim.kick();
    if (!api.isTry() || v === 90) return;
    st.seen.add(v); if (st.seen.size === 2) api.goal('move');
    if (st.outerBand) { st.outerSeen.add(v); if (st.outerSeen.size >= 1) api.goal('outer'); }
  } });
  const outerBtn = h('button', { class: 'btn ghost', type: 'button' }, 'أضف حزاما من الخارج');
  outerBtn.addEventListener('click', () => { st.outerBand = !st.outerBand; outerBtn.textContent = st.outerBand ? 'انزع الحزام الخارجي' : 'أضف حزاما من الخارج'; drawModel(); });
  const armChips = chips({ label: 'ذراعي', value: 'straight', items: [{ value: 'bent', label: 'اثن ذراعك' }, { value: 'straight', label: 'مد ذراعك' }], onPick: (v) => { st.bent = v === 'bent'; drawArm(); if (api.isTry()) { st.armSeen.add(v); if (st.armSeen.size === 2) api.goal('arm'); } } });
  const shapeChips = chips({ label: 'العضلات', value: null, items: MUSCLES.map((m) => ({ value: m.id, label: m.name })), onPick: (v) => { st.shape = v; drawShapes(); if (api.isTry()) { st.shapes.add(v); if (st.shapes.size >= 3) api.goal('shapes'); } } });
  const panels = { model: h('div', { class: 'ctl' }, angleChips, outerBtn), arm: armChips, shapes: shapeChips };
  const draws = { model: drawModel, arm: drawArm, shapes: drawShapes };
  const tabs = chips({ label: '', value: 'model', items: [{ value: 'model', label: 'الأنموذج' }, { value: 'arm', label: 'ذراعي' }, { value: 'shapes', label: 'أشكال العضلات' }], onPick: (t) => setTab(t) });
  function setTab(t) { st.tab = t; for (const k of Object.keys(scenes)) scenes[k].style.display = panels[k].style.display = k === t ? '' : 'none'; draws[t](); }
  const reset = () => {
    Object.assign(st, { target: 90, angle: 90, outerBand: false, seen: new Set(), outerSeen: new Set(), bent: false, armSeen: new Set(), shape: null, shapes: new Set() });
    outerBtn.textContent = 'أضف حزاما من الخارج'; angleChips.set(90); armChips.set('straight'); shapeChips.set(null); tabs.set('model'); setTab('model');
  };
  tools.append(tabs, ...Object.values(panels), read.el, resetButton(reset));
  setTab('model');
  return { reset, onTry: () => draws[st.tab]() };
}
