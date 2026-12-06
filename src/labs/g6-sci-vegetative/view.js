import { s, h, svgRoot, chips, readout, resetButton } from '../../core/controls.js';
import { ar } from '../../core/ar.js';
import { potato, onion } from './model.js';

const W = 800, H = 520;
const KINDS = [{ value: 'whole', label: 'حبة كاملة' }, { value: 'eyes', label: 'قطعة فيها عيون' }, { value: 'noeyes', label: 'قطعة بلا عيون' }];

function tuber(x, y, k = 1, eyes = true) {
  return s('g', { transform: `translate(${x} ${y}) scale(${k})` },
    s('ellipse', { rx: 46, ry: 32, fill: '#D9B26F', stroke: '#9E7444', 'stroke-width': 3 }),
    ...(eyes ? [[-20, -12], [14, -18], [22, 8], [-6, 14]].map(([a, b]) => s('circle', { cx: a, cy: b, r: 4, fill: '#7A5530' })) : []));
}

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#F4F8EE' }));
  const potScene = s('g', {}), onionScene = s('g', {});
  svg.append(potScene, onionScene);
  stage.append(svg);
  const st = { tab: 'potato', kind: 'whole', week: 0, flipped: false, tried: new Set(), oweek: 0 };
  const read = readout('ملاحظتي');

  function drawPotato() {
    const g = potScene; g.replaceChildren();
    const p = potato(st.kind, st.week);
    if (st.flipped) {
      g.append(s('path', { d: 'M180 420 Q400 300 620 420Z', fill: '#8A6239' }));
      for (let i = 0; i < p.tubers; i++) g.append(tuber(260 + i * 70, 380 - (i % 2) * 30, 0.7));
      g.append(s('path', { d: 'M400 330 V250', stroke: '#5E9E45', 'stroke-width': 8 }), s('text', { x: 400, y: 470, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' },
        p.tubers ? `تكونت ${ar(p.tubers)} درنات جديدة` : 'لم تتكون درنات'));
      read.set(p.tubers ? 'من حبة واحدة تكونت درنات جديدة: تكاثر خضري' : 'لا درنات');
      return;
    }
    g.append(s('path', { d: 'M200 160 L220 460 H580 L600 160', fill: '#E9ECEF', stroke: '#6E7C8A', 'stroke-width': 5 }),
      s('rect', { x: 214, y: 240, width: 372, height: 214, fill: '#8A6239' }));
    const piece = st.kind === 'whole' ? tuber(400, 380, 1) : tuber(400, 385, 0.6, st.kind === 'eyes');
    g.append(piece);
    if (p.stem) {
      const top = 240 - p.stem * 6;
      g.append(s('path', { d: `M400 360 V${top}`, stroke: '#5E9E45', 'stroke-width': 8 }),
        ...Array.from({ length: Math.min(4, Math.floor(p.stem / 5)) }, (_, i) => s('ellipse', { cx: 400 + (i % 2 ? 26 : -26), cy: top + 20 + i * 22, rx: 22, ry: 10, fill: '#5E9E45' })),
        s('path', { d: 'M400 400 q-30 30 -60 40 M400 400 q30 30 60 40', stroke: '#F4EBD0', 'stroke-width': 3, fill: 'none' }));
      for (let i = 0; i < p.tubers; i++) g.append(tuber(300 + i * 70, 430, 0.35));
    }
    g.append(s('rect', { x: 630, y: 80, width: 20, height: 160, fill: '#FFF9EF', stroke: '#C9C2B0' }),
      ...[0, 1, 2, 3, 4].map((i) => s('line', { x1: 630, x2: 642, y1: 240 - i * 36, y2: 240 - i * 36, stroke: '#18314B', 'stroke-width': 2 })),
      s('text', { x: 400, y: 500, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, `ارتفاع الساق: ${ar(p.stem)} سم`));
    read.set(st.week === 0 ? 'زرعت والبراعم إلى الأعلى، وسقيتها' : st.kind === 'noeyes' ? 'لم تنم: ليس فيها عيون' : `نمت ساق من العيون بعد ${weekWord(st.week)}`);
  }
  const weekWord = (w) => (w === 1 ? 'أسبوع' : w === 2 ? 'أسبوعين' : `${ar(w)} أسابيع`);

  function drawOnion() {
    const g = onionScene; g.replaceChildren();
    const o = onion(st.oweek);
    g.append(s('rect', { x: 0, y: 330, width: W, height: 190, fill: '#8A6239' }));
    if (o.roots) for (let i = -3; i <= 3; i++) g.append(s('path', { d: `M400 400 q${i * 10} ${40 * o.roots + 10} ${i * 18} ${80 * o.roots}`, stroke: '#F4EBD0', 'stroke-width': 3, fill: 'none' }));
    const lobes = Math.max(1, o.lobes);
    for (let i = 0; i < lobes; i++) g.append(s('path', { d: `M${400 + (i - (lobes - 1) / 2) * 50} 400 q-40 -10 -36 -50 q4 -30 36 -40 q32 10 36 40 q4 40 -36 50z`, fill: '#C9A0DC', stroke: '#8E5BA8', 'stroke-width': 3 }));
    for (let i = 0; i < 3 && o.leaves; i++) g.append(s('path', { d: `M${395 + i * 6} 310 q${(i - 1) * 20} ${-o.leaves * 4} ${(i - 1) * 30} ${-o.leaves * 8}`, stroke: '#5E9E45', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }));
    read.set(st.oweek === 0 ? 'زرعت البصلة' : o.lobes > 1 ? 'تكونت فصوص جديدة: كل فص يعطي نباتا جديدا' : o.leaves ? 'نمت الجذور والأوراق' : 'نمت الجذور');
    if (o.lobes > 1 && api.isTry()) api.goal('onion');
  }

  const kindChips = chips({ label: 'ما أزرعه', value: 'whole', items: KINDS, onPick: (v) => { st.kind = v; st.week = 0; st.flipped = false; weekChips.set(0); drawPotato(); } });
  const weekChips = chips({ label: 'الزمن', value: 0, items: [0, 1, 2, 3, 4].map((w) => ({ value: w, label: w ? `الأسبوع ${ar(w)}` : 'البداية' })), onPick: (v) => {
    st.week = v; st.flipped = false; drawPotato();
    if (v === 4 && st.kind !== 'whole' && api.isTry()) { st.tried.add(st.kind); if (st.tried.size === 2) api.goal('pieces'); }
  } });
  const flipBtn = h('button', { class: 'btn', type: 'button' }, 'اقلب العلبة');
  flipBtn.addEventListener('click', () => {
    if (st.week < 4) { api.say('انتظر أربعة أسابيع أولا.'); return; }
    st.flipped = !st.flipped; drawPotato();
    if (st.flipped && st.kind === 'whole' && api.isTry()) api.goal('tubers');
  });
  const potTools = h('div', { class: 'ctl' }, kindChips, weekChips, flipBtn);
  const oChips = chips({ label: 'الزمن', value: 0, items: [0, 1, 2, 3].map((w) => ({ value: w, label: w ? `الأسبوع ${ar(w)}` : 'البداية' })), onPick: (v) => { st.oweek = v; drawOnion(); } });
  const tabs = chips({ label: '', value: 'potato', items: [{ value: 'potato', label: 'البطاطا' }, { value: 'onion', label: 'البصلة' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    potScene.style.display = potTools.style.display = t === 'potato' ? '' : 'none';
    onionScene.style.display = oChips.style.display = t === 'onion' ? '' : 'none';
    (t === 'potato' ? drawPotato : drawOnion)();
  }
  const reset = () => { Object.assign(st, { kind: 'whole', week: 0, flipped: false, tried: new Set(), oweek: 0 }); kindChips.set('whole'); weekChips.set(0); oChips.set(0); tabs.set('potato'); setTab('potato'); };
  tools.append(tabs, potTools, oChips, read.el, resetButton(reset));
  setTab('potato');
  return { reset, onTry: () => (st.tab === 'potato' ? drawPotato() : drawOnion()) };
}
