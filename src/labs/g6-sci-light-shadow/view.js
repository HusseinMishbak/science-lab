import { s, svgRoot, chips, readout, resetButton } from '../../core/controls.js';
import { MATERIALS, KIND_NAME, lightPass, shadowRadius } from './model.js';

const W = 800, H = 520;
const LAMP = 80, SCREEN = 720, MID = 250, BALL_R = 34;
const COLORS = [
  { id: 'red', name: 'أحمر', c: '#E2453C' },
  { id: 'blue', name: 'أزرق', c: '#3C7BE2' },
  { id: 'green', name: 'أخضر', c: '#2FA35B' },
  { id: 'yellow', name: 'أصفر', c: '#F2C230' },
];
const BALL_AT = { near: 190, mid: 400, far: 600 };

function torch(x, y) {
  return s('g', { transform: `translate(${x} ${y})` },
    s('rect', { x: -60, y: -18, width: 70, height: 36, rx: 8, fill: '#4E6176' }),
    s('path', { d: 'M10 -26 L34 -34 V34 L10 26Z', fill: '#7F93A8' }),
    s('ellipse', { cx: 34, cy: 0, rx: 6, ry: 34, fill: '#FFF2B3' }));
}

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('defs', {},
    s('filter', { id: 'fog' }, s('feGaussianBlur', { stdDeviation: 7 })),
    s('linearGradient', { id: 'beam', x1: 0, x2: 1 }, s('stop', { offset: 0, 'stop-color': '#FFF2B3', 'stop-opacity': 0.9 }), s('stop', { offset: 1, 'stop-color': '#FFF2B3', 'stop-opacity': 0.35 }))),
    s('rect', { width: W, height: H, fill: '#1E2C40' }));
  const scenes = { materials: s('g', {}), colors: s('g', {}), shadow: s('g', {}) };
  svg.append(scenes.materials, scenes.colors, scenes.shadow);
  stage.append(svg);
  const st = { tab: 'materials', mat: null, kinds: new Set(), color: null, colors: new Set(), ball: 'mid', sizes: new Set() };
  const read = readout('النتيجة');

  // ── المواد: أنظر إلى الكتاب من خلال المادة
  const book = s('g', {},
    s('rect', { x: 250, y: 90, width: 300, height: 360, rx: 14, fill: '#287C69' }),
    s('rect', { x: 270, y: 110, width: 260, height: 70, rx: 10, fill: '#FFF9EF' }),
    s('text', { x: 400, y: 158, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: '#18314B' }, 'العلوم'),
    s('circle', { cx: 400, cy: 300, r: 70, fill: '#F2A65A' }),
    s('path', { d: 'M400 380 V270 M400 320 Q360 290 350 250 M400 300 Q440 270 455 235', stroke: '#18314B', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }),
    s('text', { x: 400, y: 425, 'text-anchor': 'middle', 'font-size': 22, fill: '#FFF9EF' }, 'للصف السادس'));
  const bookWrap = s('g', {}, book);
  const sheet = s('rect', { x: 200, y: 60, width: 400, height: 420, rx: 18, 'stroke-width': 6 });
  const matLabel = s('text', { x: 400, y: 44, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#fff' });
  scenes.materials.append(bookWrap, sheet, matLabel);

  function drawMaterials() {
    const m = MATERIALS.find((x) => x.id === st.mat);
    if (!m) {
      sheet.setAttribute('fill', 'none'); sheet.setAttribute('stroke', 'none');
      bookWrap.removeAttribute('filter');
      matLabel.textContent = 'اختر مادة وضعها أمام الكتاب';
      read.set('—');
      return;
    }
    const pass = lightPass(m.kind);
    const fills = { clearSheet: '#E8F6FF', clearGlass: '#DFF2FA', frosted: '#EEF3F6', bottle: '#D7ECF5', iron: '#8A949D', card: '#C9A777', wood: '#A97B46' };
    sheet.setAttribute('fill', fills[m.id]);
    sheet.setAttribute('fill-opacity', 1 - pass * 0.85);
    sheet.setAttribute('stroke', m.kind === 'opaque' ? '#5A636B' : '#9FC3D6');
    if (m.kind === 'translucent') bookWrap.setAttribute('filter', 'url(#fog)'); else bookWrap.removeAttribute('filter');
    matLabel.textContent = m.name;
    const seen = { transparent: 'أرى الكتاب بوضوح', translucent: 'أرى الكتاب بصورة غير واضحة', opaque: 'لا أرى الكتاب' }[m.kind];
    read.set(`${KIND_NAME[m.kind]}: ${seen}`);
    if (api.isTry()) {
      st.kinds.add(m.kind);
      if (st.kinds.size === 3) api.goal('three-kinds');
    }
  }

  // ── الألوان: ضوء أبيض خلال لوح زجاجي ملون
  const beamIn = s('path', { d: `M${LAMP + 34} 226 L380 160 V360 L${LAMP + 34} 294Z`, fill: 'url(#beam)' });
  const beamOut = s('path', { d: `M392 160 L${SCREEN} 120 V400 L392 360Z` });
  const plate = s('rect', { x: 372, y: 150, width: 26, height: 220, rx: 6, stroke: '#fff', 'stroke-width': 3 });
  const spot = s('ellipse', { cx: SCREEN - 6, cy: 260, rx: 18, ry: 140 });
  scenes.colors.append(beamIn, beamOut, plate, s('rect', { x: SCREEN, y: 90, width: 26, height: 340, rx: 6, fill: '#F4F1EA' }), spot, torch(LAMP, 260),
    s('text', { x: SCREEN + 12, y: 470, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#fff' }, 'الحاجز'),
    s('text', { x: 385, y: 410, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#fff' }, 'لوح زجاجي'));
  function drawColors() {
    const c = COLORS.find((x) => x.id === st.color);
    const col = c ? c.c : '#FFF2B3';
    plate.setAttribute('fill', col); plate.setAttribute('fill-opacity', c ? 0.75 : 0.25);
    beamOut.setAttribute('fill', col); beamOut.setAttribute('fill-opacity', 0.45);
    spot.setAttribute('fill', col);
    read.set(c ? `يمر الضوء ${c.name} فقط، فيظهر الحاجز ${c.name}` : 'زجاج صاف: يمر الضوء الأبيض');
    if (c && api.isTry()) {
      st.colors.add(c.id);
      if (st.colors.size >= 2) api.goal('colored-glass');
    }
  }

  // ── الظل: كرة بين المصباح والحاجز
  const lightCone = s('path', { fill: 'url(#beam)' });
  const shade = s('path', { fill: '#0E1726', 'fill-opacity': 0.85 });
  const ball = s('circle', { r: BALL_R, cy: 260, fill: '#E2453C', stroke: '#9E2A23', 'stroke-width': 4 });
  const onScreen = s('ellipse', { cx: SCREEN + 13, cy: 260, rx: 12, fill: '#18212E' });
  const litPatch = s('ellipse', { cx: SCREEN + 13, cy: 260, rx: 12, ry: 220, fill: '#FFF2B3' });
  scenes.shadow.append(lightCone, shade, s('rect', { x: SCREEN, y: 30, width: 26, height: 460, rx: 6, fill: '#F4F1EA' }), litPatch, onScreen, ball, torch(LAMP, 260),
    s('text', { x: SCREEN + 12, y: 506, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#fff' }, 'الحاجز'));
  function drawShadow() {
    const bx = BALL_AT[st.ball];
    const r = Math.min(165, shadowRadius(BALL_R, LAMP + 34, bx, SCREEN));
    ball.setAttribute('cx', bx);
    lightCone.setAttribute('d', `M${LAMP + 34} 230 L${SCREEN} 40 V480 L${LAMP + 34} 290Z`);
    shade.setAttribute('d', `M${bx} ${260 - BALL_R} L${SCREEN} ${260 - r} V${260 + r} L${bx} ${260 + BALL_R}Z`);
    onScreen.setAttribute('ry', r);
    const size = st.ball === 'near' ? 'كبير' : st.ball === 'far' ? 'صغير' : 'متوسط';
    read.set(`الظل ${size}`);
    if (api.isTry() && st.ball !== 'mid') {
      st.sizes.add(st.ball);
      if (st.sizes.size === 2) api.goal('shadow-size');
    }
  }

  const draw = () => ({ materials: drawMaterials, colors: drawColors, shadow: drawShadow })[st.tab]();
  const matChips = chips({ label: 'المادة أمام الكتاب', value: null, items: MATERIALS.map((m) => ({ value: m.id, label: m.name })), onPick: (v) => { st.mat = v; draw(); } });
  const colChips = chips({ label: 'لون اللوح الزجاجي', value: null, items: COLORS.map((c) => ({ value: c.id, label: c.name })), onPick: (v) => { st.color = v; draw(); } });
  const ballChips = chips({ label: 'مكان الكرة', value: 'mid', items: [{ value: 'near', label: 'قرب المصباح' }, { value: 'mid', label: 'في الوسط' }, { value: 'far', label: 'قرب الحاجز' }], onPick: (v) => { st.ball = v; draw(); } });
  const panels = { materials: matChips, colors: colChips, shadow: ballChips };
  const tabs = chips({ label: '', value: 'materials', items: [{ value: 'materials', label: 'المواد' }, { value: 'colors', label: 'الألوان' }, { value: 'shadow', label: 'الظل' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    for (const k of Object.keys(scenes)) { scenes[k].style.display = k === t ? '' : 'none'; panels[k].style.display = k === t ? '' : 'none'; }
    draw();
  }
  const reset = () => {
    Object.assign(st, { mat: null, kinds: new Set(), color: null, colors: new Set(), ball: 'mid', sizes: new Set() });
    matChips.set(null); colChips.set(null); ballChips.set('mid'); tabs.set('materials'); setTab('materials');
  };
  tools.append(tabs, matChips, colChips, ballChips, read.el, resetButton(reset));
  setTab('materials');
  return { reset, onTry: draw };
}
