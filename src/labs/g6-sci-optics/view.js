import { s, h, svgRoot, chips, draggable, readout, resetButton, animator, clamp } from '../../core/controls.js';
import { DEVICES, parallelRays, convexLensImage } from './model.js';

const W = 800, H = 520;
const F = 80;                      // البعد البؤري بالبكسل في «الصورة»
const RAY = '#FFB020';

function deviceArt(id) {
  const lensPath = id === 'convex-lens'
    ? 'M0 -150 Q46 0 0 150 Q-46 0 0 -150Z'
    : 'M-26 -150 H26 Q6 0 26 150 H-26 Q-6 0 -26 -150Z';
  if (id.endsWith('lens')) return s('path', { d: lensPath, fill: '#BFE6F5', 'fill-opacity': 0.75, stroke: '#3C8DB5', 'stroke-width': 4 });
  const curve = id === 'plane-mirror' ? 'M0 -150 V150' : id === 'concave-mirror' ? 'M-30 -150 Q30 0 -30 150' : 'M30 -150 Q-30 0 30 150';
  const g = s('g', {}, s('path', { d: curve, fill: 'none', stroke: '#9AA4AF', 'stroke-width': 14, transform: 'translate(9 0)' }),
    s('path', { d: curve, fill: 'none', stroke: '#E8F4FA', 'stroke-width': 8 }));
  for (let y = -140; y <= 140; y += 20) g.append(s('line', { x1: 14, y1: y, x2: 28, y2: y - 12, stroke: '#6E7C8A', 'stroke-width': 2 }));
  return g;
}

// مسارات الأشعة لكل أداة: الجهاز عند x=420 للعدسة، x=540 للمرآة
function rayPaths(id) {
  const ys = [-110, -55, 0, 55, 110];
  const kind = parallelRays(id);
  if (id.endsWith('lens')) {
    const X = 420;
    return ys.map((y) => {
      if (kind === 'meet') { const fx = X + 200; const k = (0 - y) / (fx - X); return `M60 ${260 + y} H${X} L${fx} 260 L780 ${260 + y + k * (780 - X)}`; }
      const k = y / 260; return `M60 ${260 + y} H${X} L780 ${260 + y + k * (780 - X)}`;
    });
  }
  const X = 540;
  return ys.map((y) => {
    if (kind === 'reflect-same') return `M60 ${260 + y} H${X} H70`;
    if (kind === 'meet') { const fx = X - 220; const k = (0 - y) / (X - fx); return `M60 ${260 + y} H${X} L${fx} 260 L60 ${260 + y + k * (X - 60)}`; }
    const k = y / 240; return `M60 ${260 + y} H${X} L60 ${260 + y + k * (X - 60)}`;
  });
}

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  const defs = s('defs', {},
    s('filter', { id: 'rayglow', x: '-20%', y: '-20%', width: '140%', height: '140%' }, s('feGaussianBlur', { stdDeviation: 4, result: 'b' }), s('feMerge', {}, s('feMergeNode', { in: 'b' }), s('feMergeNode', { in: 'SourceGraphic' }))),
    s('filter', { id: 'blur' }, s('feGaussianBlur', { stdDeviation: 0 })),
    s('radialGradient', { id: 'lampg' }, s('stop', { offset: 0, 'stop-color': '#FFF6C8' }), s('stop', { offset: 1, 'stop-color': '#FFB020', 'stop-opacity': 0 })));
  const bg = s('rect', { width: W, height: H, fill: '#16253A' });
  const raysScene = s('g', {});
  const imageScene = s('g', {});
  svg.append(defs, bg, raysScene, imageScene);
  stage.append(svg);

  const st = { tab: 'rays', device: 'convex-lens', seen: new Set(), lensX: 300, paperX: 560, sizes: new Set(), t: 1 };
  const OBJ_X = 120, AXIS = 260, BENCH = 440;

  // ── الأشعة
  const rayG = s('g', { filter: 'url(#rayglow)' });
  const devG = s('g', {});
  const devLabel = s('text', { x: 400, y: 44, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: '#fff' });
  const devFact = s('text', { x: 400, y: 494, 'text-anchor': 'middle', 'font-size': 22, fill: '#FCE9D4' });
  raysScene.append(s('circle', { cx: 40, cy: 260, r: 120, fill: 'url(#lampg)' }), s('rect', { x: 20, y: 130, width: 30, height: 260, rx: 10, fill: '#FFE08A' }), rayG, devG, devLabel, devFact);

  const anim = animator((dt) => {
    st.t = Math.min(1, st.t + dt * 0.8);
    rayG.querySelectorAll('path').forEach((p) => { const L = p.getTotalLength(); p.setAttribute('stroke-dasharray', L); p.setAttribute('stroke-dashoffset', L * (1 - st.t)); });
    return st.t < 1;
  });

  function drawRays() {
    const d = DEVICES.find((x) => x.id === st.device);
    devG.replaceChildren(deviceArt(st.device));
    devG.setAttribute('transform', `translate(${d.kind === 'lens' ? 420 : 540} 260)`);
    rayG.replaceChildren(...rayPaths(st.device).map((p) => s('path', { d: p, fill: 'none', stroke: RAY, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })));
    devLabel.textContent = d.name;
    devFact.textContent = d.fact;
    st.t = 0; anim.kick();
    if (api.isTry()) {
      st.seen.add(st.device);
      if (st.seen.has('convex-lens') && st.seen.has('concave-lens')) api.goal('two-lenses');
      if (st.seen.has('concave-mirror') && st.seen.has('convex-mirror')) api.goal('two-mirrors');
    }
  }

  // ── الصورة
  const arrowShape = (hgt, color) => s('path', { d: `M0 0 V${-hgt + 18} M-14 ${-hgt + 22} L0 ${-hgt} L14 ${-hgt + 22}`, fill: 'none', stroke: color, 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const imgOnPaper = s('g', { filter: 'url(#blur)' });
  const lens = s('g', {}, s('path', { d: 'M0 -120 Q36 0 0 120 Q-36 0 0 -120Z', fill: '#BFE6F5', 'fill-opacity': 0.8, stroke: '#3C8DB5', 'stroke-width': 4 }),
    s('rect', { x: -8, y: 120, width: 16, height: BENCH - AXIS - 120, fill: '#6E7C8A' }), s('rect', { x: -50, y: -130, width: 100, height: 320, fill: 'transparent' }),
    s('text', { y: -136, 'text-anchor': 'middle', 'font-size': 20, fill: '#fff', 'font-weight': 600 }, 'الْعَدَسَةُ'));
  const paper = s('g', {}, s('rect', { x: -8, y: -170, width: 16, height: 340, rx: 4, fill: '#FFFFFF', stroke: '#C9C2B0', 'stroke-width': 2 }),
    s('rect', { x: -6, y: 170, width: 12, height: BENCH - AXIS - 170, fill: '#6E7C8A' }), imgOnPaper, s('rect', { x: -50, y: -180, width: 100, height: 400, fill: 'transparent' }),
    s('text', { y: BENCH - AXIS + 50, 'text-anchor': 'middle', 'font-size': 20, fill: '#fff', 'font-weight': 600 }, 'الْوَرَقَةُ'));
  const status = s('text', { x: 400, y: 44, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#fff' });
  imageScene.append(
    s('rect', { x: 30, y: BENCH, width: 740, height: 14, rx: 7, fill: '#5A6B7D' }),
    s('line', { x1: 30, y1: AXIS, x2: 770, y2: AXIS, stroke: '#ffffff', 'stroke-opacity': 0.15, 'stroke-width': 2, 'stroke-dasharray': '8 10' }),
    s('circle', { cx: 58, cy: AXIS, r: 70, fill: 'url(#lampg)' }), s('rect', { x: 40, y: AXIS - 40, width: 36, height: 80, rx: 10, fill: '#FFE08A' }),
    s('g', { transform: `translate(${OBJ_X} ${AXIS})` }, s('rect', { x: -10, y: -110, width: 20, height: 220, rx: 4, fill: '#2C3E50' }), s('rect', { x: -6, y: 110, width: 12, height: BENCH - AXIS - 110, fill: '#6E7C8A' }), arrowShape(80, '#FFB020')),
    s('text', { x: OBJ_X, y: BENCH + 50, 'text-anchor': 'middle', 'font-size': 20, fill: '#fff', 'font-weight': 600 }, 'الْحَاجِزُ وَالشَّقُّ'),
    lens, paper, status);

  draggable(lens, { onMove: (p) => { st.lensX = clamp(p.x, OBJ_X + 50, 520); if (st.paperX < st.lensX + 60) st.paperX = st.lensX + 60; drawImage(); } });
  draggable(paper, { onMove: (p) => { st.paperX = clamp(p.x, st.lensX + 60, 770); drawImage(); } });

  const read = readout('صِفَاتُ الصُّورَةِ');
  function drawImage() {
    lens.setAttribute('transform', `translate(${st.lensX} ${AXIS})`);
    paper.setAttribute('transform', `translate(${st.paperX} ${AXIS})`);
    const r = convexLensImage((st.lensX - OBJ_X) / F);
    imgOnPaper.replaceChildren();
    if (!r.onPaper) {
      status.textContent = 'لَا تَتَكَوَّنُ صُورَةٌ عَلَى الْوَرَقَةِ';
      read.set('قَرِّبِ الْعَدَسَةَ مِنَ الْوَرَقَةِ');
      svg.querySelector('#blur feGaussianBlur').setAttribute('stdDeviation', 0);
      return;
    }
    const v = st.lensX + r.imageDist * F;
    const sharp = Math.exp(-(((st.paperX - v) / 35) ** 2));
    const mag = clamp((r.imageDist * F) / (st.lensX - OBJ_X), 0.2, 2.6);
    const g = s('g', { transform: 'scale(1 -1)', opacity: 0.25 + 0.75 * sharp }, arrowShape(Math.min(160, 80 * mag), '#FF8C1A'));
    imgOnPaper.append(g);
    svg.querySelector('#blur feGaussianBlur').setAttribute('stdDeviation', (1 - sharp) * 9);
    const clear = sharp > 0.85;
    const words = `${r.enlarged ? 'مُكَبَّرَةٌ' : 'مُصَغَّرَةٌ'}، مَقْلُوبَةٌ`;
    status.textContent = clear ? `صُورَةٌ وَاضِحَةٌ: ${words}` : 'حَرِّكِ الْوَرَقَةَ حَتَّى تَتَّضِحَ الصُّورَةُ';
    read.set(clear ? words : 'غَيْرُ وَاضِحَةٍ');
    if (clear && api.isTry()) {
      api.goal('sharp-image');
      st.sizes.add(r.enlarged ? 'big' : 'small');
      if (st.sizes.size === 2) api.goal('big-and-small');
    }
  }

  const devChips = chips({ label: 'الْأَدَاةُ', value: st.device, items: DEVICES.map((d) => ({ value: d.id, label: d.name })), onPick: (id) => { st.device = id; drawRays(); } });
  const tabs = chips({ label: '', value: 'rays', items: [{ value: 'rays', label: 'الْأَشِعَّةُ' }, { value: 'image', label: 'الصُّورَةُ' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    raysScene.style.display = t === 'rays' ? '' : 'none';
    imageScene.style.display = t === 'image' ? '' : 'none';
    devChips.style.display = t === 'rays' ? '' : 'none';
    read.el.style.display = t === 'image' ? '' : 'none';
    if (t === 'rays') drawRays(); else { drawImage(); api.say('اِسْحَبِ الْعَدَسَةَ وَالْوَرَقَةَ عَلَى الْمِنْضَدَةِ.'); }
  }
  const reset = () => { Object.assign(st, { device: 'convex-lens', seen: new Set(), lensX: 300, paperX: 560, sizes: new Set() }); devChips.set('convex-lens'); tabs.set('rays'); setTab('rays'); };
  tools.append(tabs, devChips, read.el, resetButton(reset));
  setTab('rays');
  return { reset, onTry: () => (st.tab === 'rays' ? drawRays() : drawImage()) };
}
