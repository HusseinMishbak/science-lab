import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { breaks, PAIRS, PROTECTS } from './model.js';

const W = 800, H = 520;
const kernel = (x, y, k = 1) => s('g', { transform: `translate(${x} ${y}) scale(${k})` },
  s('path', { d: 'M0 -60 C-50 -60 -70 -20 -60 10 C-70 40 -40 70 0 60 C40 70 70 40 60 10 C70 -20 50 -60 0 -60Z', fill: '#E8C99A', stroke: '#B08550', 'stroke-width': 3 }),
  s('path', { d: 'M0 -58 V58 M-40 -30 q20 10 0 25 q-20 15 5 30 M40 -30 q-20 10 0 25 q20 15 -5 30', stroke: '#B08550', 'stroke-width': 3, fill: 'none' }));

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#F7EEDC' }));
  const scenes = { nut: s('g', {}), bones: s('g', {}), protect: s('g', {}) };
  svg.append(scenes.nut, scenes.bones, scenes.protect);
  stage.append(svg);
  const st = { tab: 'nut', open: false, squeeze: 0, compare: false, pairs: new Set(), pair: null, part: null, parts: new Set() };
  const read = readout('ملاحظتي');

  // ── الجوزة
  function drawNut() {
    const g = scenes.nut; g.replaceChildren();
    if (!st.open) {
      const k = 1 - st.squeeze * 0.04;
      g.append(s('g', { transform: `translate(400 250) scale(${k} ${1 + st.squeeze * 0.02})` },
        s('ellipse', { rx: 120, ry: 140, fill: '#B98A55', stroke: '#7A5530', 'stroke-width': 5 }),
        ...[-60, -20, 20, 60].map((x) => s('path', { d: `M${x} -120 q${x > 0 ? 18 : -18} 120 0 240`, stroke: '#8A6239', 'stroke-width': 4, fill: 'none' })),
        s('path', { d: 'M0 -140 V140', stroke: '#7A5530', 'stroke-width': 6 })));
      read.set(st.squeeze ? 'القشرة صلبة جدا: لم تنكسر' : 'قشرة صلبة خشنة');
      return;
    }
    g.append(s('path', { d: 'M170 170 A50 130 0 0 0 170 430Z', fill: '#B98A55', stroke: '#7A5530', 'stroke-width': 5 }), s('path', { d: 'M350 170 A50 130 0 0 1 350 430Z', fill: '#B98A55', stroke: '#7A5530', 'stroke-width': 5 }), kernel(260, 300, 1.1));
    if (st.compare) {
      g.append(s('text', { x: 260, y: 470, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'لب الجوز داخل القشرة'),
        s('ellipse', { cx: 560, cy: 270, rx: 150, ry: 170, fill: '#F2D6C0', stroke: '#C9A68B', 'stroke-width': 6 }),
        s('path', { d: 'M440 270 a120 150 0 0 1 240 0', fill: '#E6E1D8', stroke: '#9AA4AF', 'stroke-width': 8 }),
        s('g', { transform: 'translate(560 250) scale(1.25)' }, s('path', { d: 'M0 -60 C-55 -60 -75 -15 -60 15 C-55 45 -25 55 0 50 C25 55 55 45 60 15 C75 -15 55 -60 0 -60Z', fill: '#E7A6A6', stroke: '#B56B6B', 'stroke-width': 3 }),
          s('path', { d: 'M0 -58 V48 M-35 -30 q18 8 0 22 q-18 14 6 26 M35 -30 q-18 8 0 22 q18 14 -6 26', stroke: '#B56B6B', 'stroke-width': 3, fill: 'none' })),
        s('text', { x: 560, y: 470, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'الدماغ داخل الجمجمة'));
      read.set('لب الجوز طري يشبه الدماغ، والقشرة الصلبة تحميه كما تحمي الجمجمة الدماغ');
    } else read.set('في داخلها لب طري متعرج');
  }

  // ── العظام: الدجاج والإنسان
  const bone = (x, y, len, w, fill) => s('g', { transform: `translate(${x} ${y})` },
    s('rect', { x: -w / 2, y: -len / 2, width: w, height: len, rx: w / 2, fill }),
    s('circle', { cx: -w / 2, cy: -len / 2, r: w * 0.6, fill }), s('circle', { cx: w / 2, cy: -len / 2, r: w * 0.6, fill }),
    s('circle', { cx: -w / 2, cy: len / 2, r: w * 0.6, fill }), s('circle', { cx: w / 2, cy: len / 2, r: w * 0.6, fill }));
  const ribs = (x, y, k, fill) => s('g', { transform: `translate(${x} ${y}) scale(${k})`, fill: 'none', stroke: fill, 'stroke-width': 10, 'stroke-linecap': 'round' },
    s('path', { d: 'M0 -100 V100' }), ...[-70, -35, 0, 35, 70].map((yy) => s('path', { d: `M0 ${yy} q-80 10 -90 50 M0 ${yy} q80 10 90 50` })));
  function drawBones() {
    const g = scenes.bones; g.replaceChildren();
    const p = PAIRS.find((x) => x.id === st.pair);
    g.append(s('line', { x1: 400, y1: 40, x2: 400, y2: 440, stroke: '#C9B48E', 'stroke-width': 3, 'stroke-dasharray': '8 8' }),
      s('text', { x: 200, y: 50, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' }, 'الدجاجة'),
      s('text', { x: 600, y: 50, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' }, 'الإنسان'));
    if (!p) { read.set('اختر عظما للمقارنة'); return; }
    if (p.id === 'ribs') g.append(ribs(200, 240, 0.7, '#EDE6D6'), ribs(600, 240, 1.1, '#EDE6D6'));
    else g.append(bone(200, 240, p.id === 'leg' ? 200 : 160, 18, '#EDE6D6'), bone(600, 240, p.id === 'leg' ? 320 : 240, 30, '#EDE6D6'));
    g.append(s('text', { x: 200, y: 420, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, p.chicken),
      s('text', { x: 600, y: 420, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, p.human));
    read.set(`متشابهان: ${p.job}`);
  }

  // ── ماذا تحمي العظام؟
  const partArt = {
    skull: s('ellipse', { cx: 400, cy: 90, rx: 60, ry: 66, fill: '#EDE6D6', stroke: '#9A8F7A', 'stroke-width': 4 }),
    spine: s('g', {}, ...Array.from({ length: 9 }, (_, i) => s('rect', { x: 386, y: 170 + i * 30, width: 28, height: 22, rx: 6, fill: '#EDE6D6', stroke: '#9A8F7A', 'stroke-width': 3 }))),
    ribs: ribs(400, 240, 0.9, '#EDE6D6'),
  };
  const organ = s('g', {});
  for (const [k, el] of Object.entries(partArt)) { el.style.cursor = 'pointer'; el.addEventListener('click', () => pick(k)); }
  scenes.protect.append(s('rect', { width: W, height: H, fill: '#1E2C40' }), partArt.ribs, partArt.spine, partArt.skull, organ,
    s('text', { x: 400, y: 500, 'text-anchor': 'middle', 'font-size': 20, fill: '#FCE9D4' }, 'المس الجمجمة أو العمود الفقري أو القفص الصدري'));
  function drawProtect() {
    organ.replaceChildren();
    for (const [k, el] of Object.entries(partArt)) el.setAttribute('opacity', !st.part || st.part === k ? 1 : 0.35);
    if (!st.part) { read.set('ماذا تحمي العظام؟'); return; }
    if (st.part === 'skull') organ.append(s('ellipse', { cx: 400, cy: 95, rx: 40, ry: 38, fill: '#E7A6A6' }));
    if (st.part === 'spine') organ.append(s('rect', { x: 396, y: 170, width: 8, height: 262, rx: 4, fill: '#F2C230' }));
    if (st.part === 'ribs') organ.append(s('path', { d: 'M400 230 c-30 -40 -70 0 0 50 c70 -50 30 -90 0 -50z', fill: '#E2453C' }), s('ellipse', { cx: 350, cy: 250, rx: 26, ry: 50, fill: '#E7A6A6', opacity: 0.8 }), s('ellipse', { cx: 450, cy: 250, rx: 26, ry: 50, fill: '#E7A6A6', opacity: 0.8 }));
    const p = PROTECTS[st.part];
    read.set(`${p.name} يحمي ${p.organ}`);
  }
  function pick(k) {
    st.part = k; drawProtect();
    if (!api.isTry()) return;
    st.parts.add(k);
    if (st.parts.size === 3) api.goal('protect');
  }

  const anim = animator((dt) => { if (st.squeeze > 0 && st.squeeze < 1) { st.squeeze = Math.min(1, st.squeeze + dt * 2); drawNut(); return true; } return false; });
  const btn = (t, f, cls = 'btn ghost') => { const b = h('button', { class: cls, type: 'button' }, t); b.addEventListener('click', f); return b; };
  const nutTools = h('div', { class: 'ctl' },
    btn('حاول كسرها بيدك', () => { if (st.open) return; st.squeeze = 0.01; anim.kick(); setTimeout(() => { st.squeeze = 0; drawNut(); }, 900); api.say(breaks('hand') ? 'انكسرت!' : 'لم تنكسر: القشرة صلبة جدا.'); if (api.isTry()) api.goal('hand'); }),
    btn('اكسرها بالكسارة', () => { st.open = breaks('cracker'); drawNut(); }, 'btn'),
    btn('قارن اللب بالدماغ', () => { if (!st.open) { api.say('اكسر الجوزة أولا.'); return; } st.compare = true; drawNut(); if (api.isTry()) api.goal('compare'); }));
  const pairChips = chips({ label: 'العظم', value: null, items: PAIRS.map((p) => ({ value: p.id, label: p.label })), onPick: (v) => { st.pair = v; drawBones(); if (api.isTry()) { st.pairs.add(v); if (st.pairs.size >= 2) api.goal('bones'); } } });
  const protectTools = h('div', { class: 'ctl' }, ...Object.entries(PROTECTS).map(([k, p]) => btn(p.name, () => pick(k))));
  const panels = { nut: nutTools, bones: pairChips, protect: protectTools };
  const draws = { nut: drawNut, bones: drawBones, protect: drawProtect };
  const tabs = chips({ label: '', value: 'nut', items: [{ value: 'nut', label: 'الجوزة' }, { value: 'bones', label: 'العظام' }, { value: 'protect', label: 'ماذا تحمي العظام' }], onPick: (t) => setTab(t) });
  function setTab(t) { st.tab = t; for (const k of Object.keys(scenes)) scenes[k].style.display = panels[k].style.display = k === t ? '' : 'none'; draws[t](); }
  const reset = () => { Object.assign(st, { open: false, squeeze: 0, compare: false, pairs: new Set(), pair: null, part: null, parts: new Set() }); pairChips.set(null); tabs.set('nut'); setTab('nut'); };
  tools.append(tabs, nutTools, pairChips, protectTools, read.el, resetButton(reset));
  setTab('nut');
  return { reset, onTry: () => draws[st.tab]() };
}
