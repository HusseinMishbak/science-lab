import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { PLATES, KIND_NAME, converge } from './model.js';

const W = 800, H = 520;
// رسم مبسط للصفيحتين (ليس خريطة دقيقة)
const SHAPE = {
  african: 'M120 120 L330 100 L380 150 L420 230 L400 330 L340 420 L270 470 L220 430 L190 340 L130 280 L100 200Z',
  arabian: 'M430 140 L560 150 L640 230 L600 300 L520 330 L460 290 L425 220Z',
};

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#BFE0EF' }));
  const mapScene = s('g', {}), typeScene = s('g', {}), pushScene = s('g', {});
  svg.append(mapScene, typeScene, pushScene);
  stage.append(svg);
  const st = { tab: 'map', cut: new Set(), kinds: new Set(), kind: null, step: 0, gap: 140, uplift: 0 };
  const read = readout('ملاحظتي');

  // ── الخريطة على الورق المقوى
  const pieces = {};
  mapScene.append(s('rect', { x: 50, y: 60, width: 700, height: 440, rx: 16, fill: '#E9DFC9', stroke: '#C9B48E', 'stroke-width': 4 }),
    s('rect', { x: 70, y: 80, width: 660, height: 400, rx: 10, fill: '#9CCFE6' }));
  for (const id of ['african', 'arabian']) {
    const hole = s('path', { d: SHAPE[id], fill: '#C9B48E', opacity: 0 });
    const piece = s('g', { style: 'cursor:pointer' },
      s('path', { d: SHAPE[id], fill: id === 'arabian' ? '#F2A65A' : '#8BC48A', stroke: '#5A4A2E', 'stroke-width': 3, 'stroke-dasharray': '10 6' }),
      s('text', { x: id === 'arabian' ? 530 : 260, y: id === 'arabian' ? 240 : 280, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' }, id === 'arabian' ? 'العربية' : 'الأفريقية'));
    piece.addEventListener('click', () => cut(id));
    pieces[id] = { hole, piece };
    mapScene.append(hole, piece);
  }
  const mapNote = s('text', { x: 400, y: 40, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' });
  mapScene.append(mapNote);
  function drawMap() {
    for (const id of ['african', 'arabian']) {
      const done = st.cut.has(id);
      pieces[id].hole.setAttribute('opacity', done ? 1 : 0);
      pieces[id].piece.setAttribute('transform', done ? (id === 'arabian' ? 'translate(60 -40) rotate(6 530 240)' : 'translate(-30 -30) rotate(-5 260 280)') : '');
      pieces[id].piece.firstChild.setAttribute('stroke-dasharray', done ? '' : '10 6');
    }
    mapNote.textContent = st.cut.size === 2 ? 'القشرة الأرضية مقسمة إلى صفائح' : 'المس الصفيحة لقصها من حدودها';
    read.set(st.cut.size === 2 ? 'قطعتان منفصلتان: صفيحتان أرضيتان' : `قصصت ${st.cut.size === 1 ? 'صفيحة واحدة' : 'لا شيء بعد'}`);
  }
  function cut(id) {
    st.cut.add(id);
    drawMap();
    api.say(`قصصت ${PLATES.find((p) => p.id === id).name}`);
    if (st.cut.size === 2 && api.isTry()) api.goal('cut-plates');
  }

  // ── أنواع الصفائح: مقطع في القشرة الأرضية
  const contPlate = s('path', { d: 'M40 250 H400 L410 330 H40Z', fill: '#B98A55', stroke: '#18314B', 'stroke-width': 2 });
  const oceanPlate = s('path', { d: 'M400 290 H760 V350 H410Z', fill: '#7F93A8', stroke: '#18314B', 'stroke-width': 2 });
  typeScene.append(
    s('rect', { y: 0, width: W, height: 250, fill: '#DCEFF8' }),
    s('path', { d: 'M40 250 Q120 200 200 230 Q280 190 400 250Z', fill: '#8BC48A' }),
    s('rect', { x: 400, y: 230, width: 360, height: 60, fill: '#3C8DB5' }),
    contPlate, oceanPlate,
    s('rect', { x: 40, y: 330, width: 720, height: 150, fill: '#E0712C', opacity: 0.55 }),
    s('text', { x: 400, y: 420, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#fff' }, 'الغلاف المائع'),
    s('text', { x: 200, y: 180, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' }, 'يابسة'),
    s('text', { x: 580, y: 215, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' }, 'محيط'));
  function drawTypes() {
    contPlate.setAttribute('stroke-width', st.kind === 'continental' ? 7 : 2);
    oceanPlate.setAttribute('stroke-width', st.kind === 'oceanic' ? 7 : 2);
    contPlate.setAttribute('stroke', st.kind === 'continental' ? '#F2A65A' : '#18314B');
    oceanPlate.setAttribute('stroke', st.kind === 'oceanic' ? '#F2A65A' : '#18314B');
    read.set(st.kind ? KIND_NAME[st.kind] : 'اختر نوع الصفيحة');
    if (st.kind && api.isTry()) { st.kinds.add(st.kind); if (st.kinds.size === 2) api.goal('plate-types'); }
  }

  // ── الحركة التقاربية: بسكويت فوق الجبنة
  const cream = s('rect', { x: 60, y: 330, width: 680, height: 50, rx: 25, fill: '#FFF8E7', stroke: '#E3D5BC', 'stroke-width': 3 });
  const left = s('path', { fill: '#D9A86C', stroke: '#8A5A26', 'stroke-width': 3 });
  const right = s('path', { fill: '#D9A86C', stroke: '#8A5A26', 'stroke-width': 3 });
  const pushNote = s('text', { x: 400, y: 70, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#18314B' });
  pushScene.append(s('rect', { width: W, height: H, fill: '#F7EEDC' }), s('rect', { x: 30, y: 380, width: 740, height: 30, rx: 8, fill: '#C9A46B' }), cream, left, right, pushNote,
    s('text', { x: 200, y: 450, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'قطعة بسكويت = صفيحة'),
    s('text', { x: 600, y: 450, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'الجبنة = الغلاف المائع'));
  const anim = animator((dt) => {
    const target = converge(st.step);
    st.gap += (target.gap - st.gap) * Math.min(1, dt * 4);
    st.uplift += (target.uplift - st.uplift) * Math.min(1, dt * 4);
    drawPush();
    return Math.abs(target.gap - st.gap) + Math.abs(target.uplift - st.uplift) > 0.5;
  });
  function drawPush() {
    const g = st.gap / 2, u = st.uplift;
    left.setAttribute('d', `M90 330 H${400 - g - 10} Q${400 - g} ${330 - u * 0.5} ${400 - g} ${300 - u} L${400 - g - 60} ${300 - u * 0.45} Q${200} 296 90 300Z`);
    right.setAttribute('d', `M710 330 H${400 + g + 10} Q${400 + g} ${330 - u * 0.5} ${400 + g} ${300 - u} L${400 + g + 60} ${300 - u * 0.45} Q${600} 296 710 300Z`);
    pushNote.textContent = ['قطعتان متباعدتان', 'تتقاربان', 'تصادمتا فارتفعت حافتاهما: جبل'][st.step];
    read.set(pushNote.textContent);
    if (st.step === 2 && u > 60 && api.isTry()) api.goal('converge');
  }

  const kindChips = chips({ label: 'نوع الصفيحة', value: null, items: [{ value: 'continental', label: 'قارية' }, { value: 'oceanic', label: 'محيطية' }], onPick: (v) => { st.kind = v; drawTypes(); } });
  const pushChips = chips({ label: 'ادفع القطعتين', value: 0, items: [{ value: 0, label: 'متباعدتان' }, { value: 1, label: 'قربهما' }, { value: 2, label: 'ادفعهما أكثر' }], onPick: (v) => { st.step = v; anim.kick(); } });
  const cutBtn = h('button', { class: 'btn', type: 'button' }, 'قص الصفيحتين');
  cutBtn.addEventListener('click', () => { cut('arabian'); cut('african'); });
  const panels = { map: cutBtn, types: kindChips, push: pushChips };
  const scenes = { map: mapScene, types: typeScene, push: pushScene };
  const draws = { map: drawMap, types: drawTypes, push: drawPush };
  const tabs = chips({ label: '', value: 'map', items: [{ value: 'map', label: 'الخريطة' }, { value: 'types', label: 'أنواع الصفائح' }, { value: 'push', label: 'الحركة التقاربية' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    for (const k of Object.keys(scenes)) { scenes[k].style.display = panels[k].style.display = k === t ? '' : 'none'; }
    draws[t]();
  }
  const reset = () => {
    Object.assign(st, { cut: new Set(), kinds: new Set(), kind: null, step: 0, gap: 140, uplift: 0 });
    kindChips.set(null); pushChips.set(0); tabs.set('map'); setTab('map');
  };
  tools.append(tabs, cutBtn, kindChips, pushChips, read.el, resetButton(reset));
  setTab('map');
  return { reset, onTry: () => draws[st.tab]() };
}
