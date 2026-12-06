import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { ar } from '../../core/ar.js';
import { SAMPLES, pieceSize, scissorsCan, charge, CHARGE_NAME, isHydrogen } from './model.js';

const W = 800, H = 520;

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#EEF3F6' }));
  const cutScene = s('g', {}), atomScene = s('g', {});
  svg.append(cutScene, atomScene);
  stage.append(svg);
  const st = { tab: 'cut', sample: 'aluminium', cuts: 0, scope: false, reached: new Set(), p: 0, n: 0, e: 0, spin: 0, built: false };
  const read = readout('ملاحظتي');
  const S = () => SAMPLES.find((x) => x.id === st.sample);

  // ── قص العنصر
  function drawCut() {
    const smp = S();
    cutScene.replaceChildren();
    if (st.scope) {
      cutScene.append(s('circle', { cx: 400, cy: 250, r: 210, fill: '#18212E' }), s('circle', { cx: 400, cy: 250, r: 210, fill: 'none', stroke: '#4E6176', 'stroke-width': 14 }));
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
        const cx = 400 + x * 44 + (y % 2) * 22, cy = 250 + y * 40;
        if ((cx - 400) ** 2 + (cy - 250) ** 2 < 190 ** 2) cutScene.append(s('circle', { cx, cy, r: 18, fill: smp.atom, stroke: '#fff', 'stroke-opacity': 0.4, 'stroke-width': 2 }));
      }
      cutScene.append(s('text', { x: 400, y: 500, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, `ذرات ${smp.element} بالمجهر الإلكتروني الماسح`));
      read.set(`أصغر جزء في ${smp.element} هو الذرة`);
      return;
    }
    const size = pieceSize(st.cuts);
    const w = Math.max(10, 360 * Math.sqrt(size)), hh = Math.max(8, 240 * Math.sqrt(size));
    const isFilings = st.sample === 'filings';
    if (isFilings) for (let i = 0; i < 60; i++) cutScene.append(s('rect', { x: 260 + (i * 47) % 280, y: 160 + (i * 31) % 180, width: 6, height: 3, fill: smp.color, transform: `rotate(${i * 37} ${263 + (i * 47) % 280} ${161 + (i * 31) % 180})` }));
    else cutScene.append(s('rect', { x: 400 - w / 2, y: 250 - hh / 2, width: w, height: hh, rx: 4, fill: smp.color, stroke: '#4E6176', 'stroke-width': 2 }));
    cutScene.append(s('text', { x: 400, y: 470, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' }, smp.name));
    read.set(isFilings ? 'قطع صغيرة جدا من الحديد' : scissorsCan(st.cuts) ? `قصصتها ${ar(st.cuts)} ${st.cuts === 1 ? 'مرة' : 'مرات'}` : 'جزء صغير لا يمكن قصه بالمقص');
    cutBtn.disabled = isFilings || !scissorsCan(st.cuts);
  }

  // ── أنموذج الذرة
  const orbit = s('ellipse', { cx: 400, cy: 250, rx: 190, ry: 120, fill: 'none', stroke: '#9FB0C2', 'stroke-width': 3, 'stroke-dasharray': '8 8' });
  const nucleus = s('g', {});
  const electrons = s('g', {});
  const info = s('text', { x: 400, y: 470, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#18314B' });
  atomScene.append(orbit, nucleus, electrons, info,
    s('text', { x: 400, y: 40, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'البروتون موجب · النيوترون متعادل · الإلكترون سالب'));
  function drawAtom() {
    const parts = [...Array(st.p).fill('p'), ...Array(st.n).fill('n')];
    nucleus.replaceChildren(...parts.map((k, i) => {
      const a = i * 2.4, r = 8 * Math.sqrt(i);
      return s('g', { transform: `translate(${400 + Math.cos(a) * r} ${250 + Math.sin(a) * r})` },
        s('circle', { r: 16, fill: k === 'p' ? '#E2453C' : '#9AA4AF', stroke: '#fff', 'stroke-width': 2 }),
        s('text', { y: 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: '#fff' }, k === 'p' ? '+' : ''));
    }));
    electrons.replaceChildren(...Array.from({ length: st.e }, (_, i) => {
      const a = st.spin + (i * Math.PI * 2) / Math.max(1, st.e);
      return s('g', { transform: `translate(${400 + Math.cos(a) * 190} ${250 + Math.sin(a) * 120})` },
        s('circle', { r: 12, fill: '#3C7BE2', stroke: '#fff', 'stroke-width': 2 }), s('text', { y: 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: '#fff' }, '−'));
    }));
    const c = charge(st.p, st.e);
    info.textContent = st.p + st.n + st.e === 0 ? 'أضف جسيمات الذرة' : `${ar(st.p)} بروتون · ${ar(st.n)} نيوترون · ${ar(st.e)} إلكترون — ${CHARGE_NAME[c]}`;
    read.set(isHydrogen(st.p, st.n, st.e) ? 'ذرة الهيدروجين: بروتون واحد وإلكترون واحد' : CHARGE_NAME[c]);
    if (!api.isTry()) return;
    if (isHydrogen(st.p, st.n, st.e)) { api.goal('hydrogen'); st.built = true; }
  }
  const anim = animator((dt) => { st.spin += dt * 1.6; if (st.tab === 'atom') drawAtom(); return st.tab === 'atom' && st.e > 0; });

  const btn = (t, f, cls = 'btn ghost') => { const b = h('button', { class: cls, type: 'button' }, t); b.addEventListener('click', f); return b; };
  const cutBtn = btn('قص القطعة إلى نصفين', () => { st.cuts++; drawCut(); if (!scissorsCan(st.cuts)) api.say('لا يمكن قصها أكثر بالمقص. انظر إليها بالمجهر.'); }, 'btn');
  const scopeBtn = btn('انظر بالمجهر الإلكتروني الماسح', () => {
    if (st.sample !== 'filings' && scissorsCan(st.cuts)) { api.say('قص القطعة أولا حتى لا يمكن قصها.'); return; }
    st.scope = !st.scope; drawCut();
    if (!st.scope || !api.isTry()) return;
    st.reached.add(st.sample);
    if (st.reached.has('aluminium') && st.reached.has('copper')) api.goal('smallest');
    if (st.reached.has('iron') && st.reached.has('filings')) { api.goal('iron'); api.say('قطعة الحديد والبرادة تتكونان من ذرات الحديد نفسها.'); }
  });
  const sampleChips = chips({ label: 'المادة', value: 'aluminium', items: SAMPLES.map((x) => ({ value: x.id, label: x.name })), onPick: (v) => { st.sample = v; st.cuts = 0; st.scope = false; drawCut(); } });
  const cutTools = h('div', { class: 'ctl' }, sampleChips, cutBtn, scopeBtn);
  const change = (k, d) => () => {
    const before = st.e;
    st[k] = Math.max(0, Math.min(k === 'e' ? 6 : 4, st[k] + d));
    drawAtom(); anim.kick();
    if (k === 'e' && d < 0 && st.e < before && st.p > 0 && api.isTry() && charge(st.p, st.e) === 'positive') { api.goal('charge'); api.say('فقدت الذرة إلكترونا فصارت موجبة الشحنة.'); }
  };
  const atomTools = h('div', { class: 'ctl' },
    h('div', { class: 'chips' }, btn('+ بروتون', change('p', 1)), btn('− بروتون', change('p', -1))),
    h('div', { class: 'chips' }, btn('+ نيوترون', change('n', 1)), btn('− نيوترون', change('n', -1))),
    h('div', { class: 'chips' }, btn('+ إلكترون', change('e', 1)), btn('− إلكترون', change('e', -1))));
  const tabs = chips({ label: '', value: 'cut', items: [{ value: 'cut', label: 'قص العنصر' }, { value: 'atom', label: 'أنموذج الذرة' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    cutScene.style.display = cutTools.style.display = t === 'cut' ? '' : 'none';
    atomScene.style.display = atomTools.style.display = t === 'atom' ? '' : 'none';
    if (t === 'cut') drawCut(); else { drawAtom(); anim.kick(); }
  }
  const reset = () => { Object.assign(st, { sample: 'aluminium', cuts: 0, scope: false, reached: new Set(), p: 0, n: 0, e: 0, built: false }); sampleChips.set('aluminium'); tabs.set('cut'); setTab('cut'); };
  tools.append(tabs, cutTools, atomTools, read.el, resetButton(reset));
  setTab('cut');
  return { reset, onTry: () => (st.tab === 'cut' ? drawCut() : drawAtom()) };
}
