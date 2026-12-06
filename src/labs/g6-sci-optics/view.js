import { s, h, svgRoot, chips, draggable, readout, resetButton, animator, clamp } from '../../core/controls.js';
import { DEVICES, parallelRays, convexLensImage, mirrorImage } from './model.js';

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
  const mirrorScene = s('g', {});
  svg.append(defs, bg, raysScene, imageScene, mirrorScene);
  stage.append(svg);

  const st = { tab: 'rays', device: 'convex-lens', seen: new Set(), lensX: 300, paperX: 560, sizes: new Set(), t: 1, mkind: 'plane', mdist: 1.5, mseen: new Set() };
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
    s('text', { y: -136, 'text-anchor': 'middle', 'font-size': 20, fill: '#fff', 'font-weight': 600 }, 'العدسة'));
  const paper = s('g', {}, s('rect', { x: -8, y: -170, width: 16, height: 340, rx: 4, fill: '#FFFFFF', stroke: '#C9C2B0', 'stroke-width': 2 }),
    s('rect', { x: -6, y: 170, width: 12, height: BENCH - AXIS - 170, fill: '#6E7C8A' }), imgOnPaper, s('rect', { x: -50, y: -180, width: 100, height: 400, fill: 'transparent' }),
    s('text', { y: BENCH - AXIS + 50, 'text-anchor': 'middle', 'font-size': 20, fill: '#fff', 'font-weight': 600 }, 'الورقة'));
  const status = s('text', { x: 400, y: 44, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#fff' });
  imageScene.append(
    s('rect', { x: 30, y: BENCH, width: 740, height: 14, rx: 7, fill: '#5A6B7D' }),
    s('line', { x1: 30, y1: AXIS, x2: 770, y2: AXIS, stroke: '#ffffff', 'stroke-opacity': 0.15, 'stroke-width': 2, 'stroke-dasharray': '8 10' }),
    s('circle', { cx: 58, cy: AXIS, r: 70, fill: 'url(#lampg)' }), s('rect', { x: 40, y: AXIS - 40, width: 36, height: 80, rx: 10, fill: '#FFE08A' }),
    s('g', { transform: `translate(${OBJ_X} ${AXIS})` }, s('rect', { x: -10, y: -110, width: 20, height: 220, rx: 4, fill: '#2C3E50' }), s('rect', { x: -6, y: 110, width: 12, height: BENCH - AXIS - 110, fill: '#6E7C8A' }), arrowShape(80, '#FFB020')),
    s('text', { x: OBJ_X, y: BENCH + 50, 'text-anchor': 'middle', 'font-size': 20, fill: '#fff', 'font-weight': 600 }, 'الحاجز والشق'),
    lens, paper, status);

  draggable(lens, { onMove: (p) => { st.lensX = clamp(p.x, OBJ_X + 50, 520); if (st.paperX < st.lensX + 60) st.paperX = st.lensX + 60; drawImage(); } });
  draggable(paper, { onMove: (p) => { st.paperX = clamp(p.x, st.lensX + 60, 770); drawImage(); } });

  const read = readout('صفات الصورة');
  function drawImage() {
    lens.setAttribute('transform', `translate(${st.lensX} ${AXIS})`);
    paper.setAttribute('transform', `translate(${st.paperX} ${AXIS})`);
    const r = convexLensImage((st.lensX - OBJ_X) / F);
    imgOnPaper.replaceChildren();
    if (!r.onPaper) {
      status.textContent = 'لا تتكون صورة على الورقة';
      read.set('قرب العدسة من الورقة');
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
    const words = `${r.enlarged ? 'مكبرة' : 'مصغرة'}، مقلوبة`;
    status.textContent = clear ? `صورة واضحة: ${words}` : 'حرك الورقة حتى تتضح الصورة';
    read.set(clear ? words : 'غير واضحة');
    if (clear && api.isTry()) {
      api.goal('sharp-image');
      st.sizes.add(r.enlarged ? 'big' : 'small');
      if (st.sizes.size === 2) api.goal('big-and-small');
    }
  }

  // ── المرآة: صفات الصورة (ص١٦٩ والاستقصاء)
  const MIR_X = 600, MIR_Y = 220;
  const card = (fill) => s('g', {},
    s('rect', { x: -110, y: -62, width: 220, height: 124, rx: 12, fill: '#FFFDF6', stroke: '#C9C2B0', 'stroke-width': 4 }),
    s('text', { x: 18, y: 22, 'text-anchor': 'middle', 'font-size': 58, 'font-weight': 700, fill }, 'اسمي'),
    s('path', { d: 'M-80 30 V-30 M-94 -14 L-80 -32 L-66 -14', fill: 'none', stroke: '#287C69', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  const mirrorFace = s('rect', { x: MIR_X - 175, y: MIR_Y - 170, width: 350, height: 340, rx: 26, 'stroke-width': 10 });
  const shine = s('path', { fill: 'none', stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 8, 'stroke-linecap': 'round' });
  const reflection = s('g', {});
  const clip = s('clipPath', { id: 'mirclip' }, s('rect', { x: MIR_X - 170, y: MIR_Y - 165, width: 340, height: 330, rx: 22 }));
  defs.append(clip);
  const bench = s('g', {});
  const mStatus = s('text', { x: 400, y: 498, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#fff' });
  mirrorScene.append(
    s('text', { x: 200, y: 44, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#FCE9D4' }, 'البطاقة أمام المرآة'),
    s('text', { x: MIR_X, y: 34, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#FCE9D4' }, 'ما أراه في المرآة'),
    s('g', { transform: 'translate(200 190)' }, card('#18314B')),
    bench, mirrorFace, s('g', { 'clip-path': 'url(#mirclip)' }, reflection), shine, mStatus);

  function drawMirror() {
    const kind = st.mkind;
    mirrorFace.setAttribute('fill', kind === 'plane' ? '#C9DCE6' : kind === 'concave' ? '#B8D2DF' : '#D5E6EE');
    mirrorFace.setAttribute('stroke', '#7A8C99');
    shine.setAttribute('d', kind === 'plane' ? `M${MIR_X - 140} ${MIR_Y - 120} L${MIR_X - 90} ${MIR_Y - 150}`
      : kind === 'concave' ? `M${MIR_X - 150} ${MIR_Y - 120} Q${MIR_X - 120} ${MIR_Y} ${MIR_X - 150} ${MIR_Y + 120}`
      : `M${MIR_X - 120} ${MIR_Y - 140} Q${MIR_X - 160} ${MIR_Y} ${MIR_X - 120} ${MIR_Y + 140}`);
    // المنضدة: المرآة وبعد البطاقة عنها
    const near = { 0.5: 300, 1.5: 200, 3: 70 }[st.mdist];
    bench.replaceChildren(
      s('rect', { x: 40, y: 360, width: 330, height: 10, rx: 5, fill: '#5A6B7D' }),
      s('rect', { x: 356, y: 300, width: 12, height: 64, rx: 4, fill: '#9FC3D6' }),
      s('rect', { x: near - 4, y: 318, width: 8, height: 44, rx: 3, fill: '#FFFDF6' }),
      s('path', { d: `M${near + 8} 392 H350`, stroke: '#FFB020', 'stroke-width': 4, 'stroke-dasharray': '8 6' }),
      s('text', { x: (near + 356) / 2, y: 424, 'text-anchor': 'middle', 'font-size': 20, fill: '#FCE9D4' }, 'بعد البطاقة عن المرآة'));
    const r = mirrorImage(kind, st.mdist);
    reflection.replaceChildren();
    if (!r) {
      mStatus.textContent = 'لا تظهر صورة واضحة. قرب البطاقة أو أبعدها.';
      read.set('غير واضحة');
      return;
    }
    const k = Math.min(1.9, r.size) * 0.8;
    reflection.append(s('g', { transform: `translate(${MIR_X} ${MIR_Y}) scale(${-k} ${r.upright ? k : -k})`, opacity: 0.92 }, card('#18314B')));
    const size = r.size > 1.05 ? 'مكبرة' : r.size < 0.95 ? 'مصغرة' : 'مساوية للجسم';
    const words = `${size}، ${r.upright ? 'معتدلة' : 'مقلوبة'}، معكوسة يمينا ويسارا`;
    mStatus.textContent = words;
    read.set(words);
    if (api.isTry()) {
      st.mseen.add(`${kind}:${st.mdist}`);
      const plane = [...st.mseen].filter((x) => x.startsWith('plane:')).length;
      const concave = [...st.mseen].filter((x) => x.startsWith('concave:')).length;
      if (plane >= 2 && concave >= 2) api.goal('mirror-image');
    }
  }
  const mkChips = chips({ label: 'نوع المرآة', value: 'plane', items: [{ value: 'plane', label: 'مستوية' }, { value: 'concave', label: 'مقعرة' }, { value: 'convex', label: 'محدبة' }], onPick: (v) => { st.mkind = v; drawMirror(); } });
  const mdChips = chips({ label: 'بعد البطاقة', value: 1.5, items: [{ value: 0.5, label: 'قريبة' }, { value: 1.5, label: 'متوسطة' }, { value: 3, label: 'بعيدة' }], onPick: (v) => { st.mdist = v; drawMirror(); } });

  const devChips = chips({ label: 'الأداة', value: st.device, items: DEVICES.map((d) => ({ value: d.id, label: d.name })), onPick: (id) => { st.device = id; drawRays(); } });
  const tabs = chips({ label: '', value: 'rays', items: [{ value: 'rays', label: 'الأشعة' }, { value: 'image', label: 'الصورة' }, { value: 'mirror', label: 'المرآة' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    raysScene.style.display = t === 'rays' ? '' : 'none';
    imageScene.style.display = t === 'image' ? '' : 'none';
    mirrorScene.style.display = t === 'mirror' ? '' : 'none';
    devChips.style.display = t === 'rays' ? '' : 'none';
    mkChips.style.display = mdChips.style.display = t === 'mirror' ? '' : 'none';
    read.el.style.display = t === 'rays' ? 'none' : '';
    if (t === 'rays') drawRays();
    else if (t === 'image') { drawImage(); api.say('اسحب العدسة والورقة على المنضدة.'); }
    else { drawMirror(); api.say('غير نوع المرآة وبعد البطاقة، وانظر الصورة.'); }
  }
  const reset = () => { Object.assign(st, { device: 'convex-lens', seen: new Set(), lensX: 300, paperX: 560, sizes: new Set(), mkind: 'plane', mdist: 1.5, mseen: new Set() }); devChips.set('convex-lens'); mkChips.set('plane'); mdChips.set(1.5); tabs.set('rays'); setTab('rays'); };
  tools.append(tabs, devChips, mkChips, mdChips, read.el, resetButton(reset));
  setTab('rays');
  return { reset, onTry: () => (st.tab === 'rays' ? drawRays() : st.tab === 'image' ? drawImage() : drawMirror()) };
}
