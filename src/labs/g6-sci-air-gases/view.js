import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { ar } from '../../core/ar.js';
import { burnTime, oxygenLeft, flame, dropsOn } from './model.js';

const W = 800, H = 520;
const GLASS = { small: { w: 150, h: 200 }, large: { w: 230, h: 300 } };

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('defs', {},
    s('radialGradient', { id: 'flameg', cx: 0.5, cy: 0.7 }, s('stop', { offset: 0, 'stop-color': '#FFF6C8' }), s('stop', { offset: 0.5, 'stop-color': '#FFB020' }), s('stop', { offset: 1, 'stop-color': '#E0712C', 'stop-opacity': 0.2 })),
    s('linearGradient', { id: 'wall', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#F7EEDC' }), s('stop', { offset: 1, 'stop-color': '#E9DCC2' }))),
    s('rect', { width: W, height: H, fill: 'url(#wall)' }),
    s('rect', { y: 430, width: W, height: 90, fill: '#B98A55' }), s('rect', { y: 430, width: W, height: 8, fill: '#9E7444' }));
  const candleScene = s('g', {}), vaporScene = s('g', {});
  svg.append(candleScene, vaporScene);
  stage.append(svg);
  const st = { tab: 'candle', glass: 'small', covered: false, t: 0, out: false, sizes: new Set(), bottle: 'room', vt: 0 };
  const read = readout('زمن الانطفاء');

  // ── الشمعة
  const CX = 400;
  const fl = s('path', { fill: 'url(#flameg)' });
  const glassG = s('g', {});
  const meterFill = s('rect', { x: 640, width: 34, rx: 8, fill: '#5DADE2' });
  const timeTxt = s('text', { x: 200, y: 110, 'text-anchor': 'middle', 'font-size': 44, 'font-weight': 700, fill: '#18314B' });
  candleScene.append(
    s('ellipse', { cx: CX, cy: 432, rx: 120, ry: 14, fill: '#DDE7EE', stroke: '#9FB0C2', 'stroke-width': 3 }),
    s('rect', { x: CX - 22, y: 330, width: 44, height: 100, rx: 6, fill: '#FFF9EF', stroke: '#E3D5BC', 'stroke-width': 3 }),
    s('line', { x1: CX, y1: 330, x2: CX, y2: 318, stroke: '#333', 'stroke-width': 3 }),
    fl, glassG,
    s('text', { x: 657, y: 120, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, 'الأوكسجين'),
    s('rect', { x: 640, y: 140, width: 34, height: 260, rx: 8, fill: '#fff', stroke: '#18314B', 'stroke-width': 2.5 }), meterFill,
    s('text', { x: 200, y: 62, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'الزمن (ثانية)'), timeTxt);

  function drawCandle() {
    const ox = st.covered ? oxygenLeft(st.t, st.glass) : 1;
    const f = flame(ox);
    fl.setAttribute('d', f ? `M${CX} ${318 - 70 * f} Q${CX + 22 * f} ${312 - 20 * f} ${CX} 316 Q${CX - 22 * f} ${312 - 20 * f} ${CX} ${318 - 70 * f}Z` : 'M0 0');
    const g = GLASS[st.glass];
    glassG.replaceChildren(st.covered ? s('path', { d: `M${CX - g.w / 2} 430 V${430 - g.h + 20} Q${CX - g.w / 2} ${430 - g.h} ${CX - g.w / 2 + 20} ${430 - g.h} H${CX + g.w / 2 - 20} Q${CX + g.w / 2} ${430 - g.h} ${CX + g.w / 2} ${430 - g.h + 20} V430`, fill: '#DFF2FA', 'fill-opacity': 0.35, stroke: '#7FB7CF', 'stroke-width': 5 }) : s('g', {}));
    meterFill.setAttribute('y', 140 + 260 * (1 - ox)); meterFill.setAttribute('height', 260 * ox);
    timeTxt.textContent = st.covered ? ar(Math.min(st.t, burnTime(st.glass)).toFixed(0)) : '—';
    read.set(st.out ? `انطفأت بعد ${ar(burnTime(st.glass))} ${burnTime(st.glass) > 10 ? 'ثانية' : 'ثوان'}` : st.covered ? 'ما زالت مشتعلة' : 'الشمعة مكشوفة للهواء');
    coverBtn.textContent = st.covered ? 'ارفع الكأس' : 'غط الشمعة بالكأس';
  }
  const anim = animator((dt) => {
    if (st.tab === 'candle' && st.covered && !st.out) {
      st.t += dt;
      if (flame(oxygenLeft(st.t, st.glass)) === 0) {
        st.out = true; st.t = burnTime(st.glass);
        if (api.isTry()) {
          api.goal('candle-out');
          st.sizes.add(st.glass);
          if (st.sizes.size === 2) api.goal('bigger-glass');
        }
        api.say(st.glass === 'large' ? 'في الكأس الأكبر هواء أكثر، فبقيت الشمعة مشتعلة مدة أطول.' : 'انطفأت الشمعة عندما نفد الأوكسجين داخل الكأس.');
      }
      drawCandle();
    }
    if (st.tab === 'vapor') { st.vt += dt; drawVapor(); }
    return (st.tab === 'candle' && st.covered && !st.out) || (st.tab === 'vapor' && st.vt < 8);
  });

  // ── بخار الماء
  const BX = 400;
  const bottleBody = s('path', { d: `M${BX - 60} 430 V230 Q${BX - 60} 190 ${BX - 26} 175 V130 H${BX + 26} V175 Q${BX + 60} 190 ${BX + 60} 230 V430Z`, stroke: '#7FB7CF', 'stroke-width': 4 });
  const drops = s('g', {});
  const dropPts = Array.from({ length: 40 }, (_, i) => ({ x: BX - 50 + ((i * 37) % 100), y: 240 + ((i * 53) % 180), r: 3 + (i % 4) }));
  vaporScene.append(bottleBody, s('rect', { x: BX - 28, y: 112, width: 56, height: 22, rx: 5, fill: '#287C69' }), drops,
    s('text', { x: BX, y: 480, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#fff' }, 'قنينة ماء'));
  function drawVapor() {
    const cold = st.bottle === 'cold';
    bottleBody.setAttribute('fill', cold ? '#BFE3F5' : '#E4F3FA');
    const d = dropsOn(st.bottle, st.vt);
    const n = Math.round(d * dropPts.length);
    drops.replaceChildren(...dropPts.slice(0, n).map((p) => s('ellipse', { cx: p.x, cy: p.y, rx: p.r, ry: p.r * 1.3, fill: '#fff', 'fill-opacity': 0.85, stroke: '#5DADE2', 'stroke-width': 1.5 })));
    read.set(cold ? (n ? 'تكونت قطرات ماء على سطح القنينة' : 'انتظر قليلا…') : 'لا تتكون قطرات');
    if (cold && d >= 0.5 && api.isTry()) api.goal('vapor-drops');
  }

  const coverBtn = h('button', { class: 'btn', type: 'button' });
  coverBtn.addEventListener('click', () => { st.covered = !st.covered; st.t = 0; st.out = false; drawCandle(); if (st.covered) anim.kick(); });
  const glassChips = chips({ label: 'الكأس', value: 'small', items: [{ value: 'small', label: 'كأس صغير' }, { value: 'large', label: 'كأس أكبر' }], onPick: (v) => { st.glass = v; st.covered = false; st.t = 0; st.out = false; drawCandle(); } });
  const wipeBtn = h('button', { class: 'btn ghost', type: 'button' }, 'امسح القنينة بقطعة القماش');
  wipeBtn.addEventListener('click', () => { st.vt = 0; drawVapor(); anim.kick(); });
  const bottleChips = chips({ label: 'القنينة', value: 'room', items: [{ value: 'room', label: 'عادية' }, { value: 'cold', label: 'مثلجة' }], onPick: (v) => { st.bottle = v; st.vt = 0; drawVapor(); anim.kick(); } });
  const candleTools = h('div', { class: 'ctl' }, coverBtn, glassChips);
  const vaporTools = h('div', { class: 'ctl' }, bottleChips, wipeBtn);
  const tabs = chips({ label: '', value: 'candle', items: [{ value: 'candle', label: 'الشمعة' }, { value: 'vapor', label: 'بخار الماء' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    candleScene.style.display = candleTools.style.display = t === 'candle' ? '' : 'none';
    vaporScene.style.display = vaporTools.style.display = t === 'vapor' ? '' : 'none';
    if (t === 'candle') drawCandle(); else { st.vt = 0; drawVapor(); anim.kick(); }
  }
  const reset = () => { Object.assign(st, { glass: 'small', covered: false, t: 0, out: false, sizes: new Set(), bottle: 'room', vt: 0 }); glassChips.set('small'); bottleChips.set('room'); tabs.set('candle'); setTab('candle'); };
  tools.append(tabs, candleTools, vaporTools, read.el, resetButton(reset));
  setTab('candle');
  return { reset, onTry: () => (st.tab === 'candle' ? drawCandle() : drawVapor()) };
}
