import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { sugarStage, appleBrown, bubbles, waterLevel } from './model.js';

const W = 800, H = 520;

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('defs', {},
    s('radialGradient', { id: 'fire', cx: 0.5, cy: 0.75 }, s('stop', { offset: 0, 'stop-color': '#FFF2B3' }), s('stop', { offset: 0.5, 'stop-color': '#5DADE2' }), s('stop', { offset: 1, 'stop-color': '#2C6FB5', 'stop-opacity': 0.2 }))),
    s('rect', { width: W, height: H, fill: '#EEF3F6' }), s('rect', { y: 440, width: W, height: 80, fill: '#C9D3DB' }));
  const scenes = { sugar: s('g', {}), apple: s('g', {}), water: s('g', {}) };
  svg.append(scenes.sugar, scenes.apple, scenes.water);
  stage.append(svg);
  const st = { tab: 'sugar', fire: false, heat: 0, cup: false, hours: 0, on: false, et: 0, sawDrops: false };
  const read = readout('ملاحظتي');

  // ── تسخين السكر
  const sugar = s('path', { d: 'M372 330 H428 V350 Q400 372 372 350Z' });
  const flameP = s('path', { d: 'M400 438 Q424 400 400 370 Q376 400 400 438Z', fill: 'url(#fire)', opacity: 0 });
  const vapour = s('g', { opacity: 0 }, ...[0, 1, 2].map((i) => s('path', { d: `M${388 + i * 12} 150 q-10 -20 0 -40 q10 -20 0 -40`, stroke: '#9FB0C2', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' })));
  const cup = s('g', { opacity: 0 }, s('path', { d: 'M345 40 H455 L472 142 H328Z', fill: '#DFF2FA', 'fill-opacity': 0.5, stroke: '#7FB7CF', 'stroke-width': 4 }));
  const drops = s('g', {});
  scenes.sugar.append(
    s('rect', { x: 340, y: 438, width: 120, height: 12, rx: 4, fill: '#4E6176' }), flameP,
    s('path', { d: 'M370 150 V350 Q400 380 430 350 V150', fill: '#F7FBFD', 'fill-opacity': 0.6, stroke: '#7FB7CF', 'stroke-width': 4 }), sugar, vapour,
    s('rect', { x: 430, y: 200, width: 160, height: 14, rx: 6, fill: '#6E7C8A' }), s('rect', { x: 584, y: 200, width: 14, height: 240, fill: '#6E7C8A' }),
    cup, drops,
    s('text', { x: 400, y: 490, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'أنبوب اختبار فيه سكر فوق المصدر الحراري'));
  function drawSugar() {
    const sg = sugarStage(st.heat);
    sugar.setAttribute('fill', sg.color); sugar.setAttribute('stroke', '#9AA4AF');
    flameP.setAttribute('opacity', st.fire ? 1 : 0);
    vapour.setAttribute('opacity', st.fire && sg.vapour && !st.cup ? 0.9 : 0);
    cup.setAttribute('opacity', st.cup ? 1 : 0);
    const nd = st.cup && st.fire && sg.vapour ? Math.min(14, Math.floor((st.heat - 1) * 6)) : st.sawDrops && st.cup ? 14 : 0;
    drops.replaceChildren(...Array.from({ length: Math.max(0, nd) }, (_, i) => s('circle', { cx: 350 + (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * 104, cy: 56 + (Math.sin(i * 78.233) * 12345.678 % 1 + 1) % 1 * 76, r: 4 + (i % 3), fill: '#5DADE2' })));
    if (nd > 6) st.sawDrops = true;
    read.set(sg.name + (nd > 0 ? '، وتكونت قطرات ماء على القدح' : ''));
    fireBtn.textContent = st.fire ? 'أطفئ النار' : 'أشعل المصدر الحراري';
    cupBtn.textContent = st.cup ? 'ارفع القدح' : 'ضع القدح مقلوبا فوق الأنبوب';
    if (!api.isTry()) return;
    if (st.sawDrops) api.goal('sugar-drops');
    if (sg.id === 'black') api.goal('black-carbon');
  }

  // ── التفاحة في الهواء
  const halves = [300, 500].map((x) => {
    const flesh = s('ellipse', { cx: x, cy: 300, rx: 80, ry: 90 });
    return { flesh, g: s('g', {}, s('ellipse', { cx: x, cy: 300, rx: 88, ry: 98, fill: '#C0392B' }), flesh,
      s('path', { d: `M${x - 10} 300 q10 -18 20 0 q-10 18 -20 0`, fill: '#5A3A1E' })) };
  });
  scenes.apple.append(...halves.map((p) => p.g), s('text', { x: 400, y: 470, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'نصفا تفاحة على الطاولة'));
  function drawApple() {
    const b = appleBrown(st.hours);
    const mix = (a, c) => Math.round(a + (c - a) * b);
    halves.forEach((p) => p.flesh.setAttribute('fill', `rgb(${mix(250, 176)},${mix(240, 120)},${mix(205, 60)})`));
    read.set(b === 0 ? 'سطح التفاحة فاتح' : b < 1 ? 'بدأ لون السطح يتغير' : 'صار السطح بنيا: تفاعلت مع أوكسجين الهواء');
    if (b === 1 && api.isTry()) api.goal('apple');
  }

  // ── تحليل الماء كهربائيا
  const water = s('rect', { x: 290, width: 220, fill: '#BFE3F5' });
  const leads = [350, 450].map((x) => s('rect', { x: x - 6, y: 170, width: 12, height: 220, rx: 4, fill: '#2C3E50' }));
  const bub = s('g', {});
  const wires = s('path', { d: 'M350 170 V110 H260 V80 M450 170 V110 H540 V80', fill: 'none', stroke: '#C96A2B', 'stroke-width': 6 });
  scenes.water.append(
    s('path', { d: 'M280 150 L292 420 H508 L520 150', fill: '#F7FBFD', 'fill-opacity': 0.5, stroke: '#7FB7CF', 'stroke-width': 4 }), water, ...leads, bub, wires,
    s('rect', { x: 230, y: 30, width: 340, height: 60, rx: 12, fill: '#2C3E50' }), s('rect', { x: 230, y: 30, width: 90, height: 60, rx: 12, fill: '#F2A65A' }),
    s('text', { x: 450, y: 70, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#fff' }, 'بطارية جافة'),
    s('text', { x: 400, y: 470, 'text-anchor': 'middle', 'font-size': 20, fill: '#4A5D70' }, 'ماء وعصير ليمون، ولبا قلمي رصاص'));
  function drawWater() {
    const lvl = waterLevel(st.on, st.et);
    const top = 420 - 230 * lvl;
    water.setAttribute('y', top); water.setAttribute('height', 420 - top);
    wires.setAttribute('stroke-dasharray', st.on ? '' : '10 10');
    const [a, b] = bubbles(st.on, st.et);
    const dots = [];
    for (let i = 0; i < a; i++) dots.push(s('circle', { cx: 350 + ((i * 7) % 18) - 9, cy: top + 10 + ((i * 37 + st.et * 60) % (390 - top)), r: 4, fill: '#fff', stroke: '#5DADE2' }));
    for (let i = 0; i < b; i++) dots.push(s('circle', { cx: 450 + ((i * 7) % 18) - 9, cy: top + 10 + ((i * 53 + st.et * 50) % (390 - top)), r: 4, fill: '#fff', stroke: '#5DADE2' }));
    bub.replaceChildren(...dots);
    read.set(st.on ? 'تتصاعد فقاعات غاز عند لبي القلمين: يتفكك الماء إلى غازي الهيدروجين والأوكسجين' : 'البطارية غير موصولة');
    onBtn.textContent = st.on ? 'افصل البطارية' : 'صل البطارية';
    if (st.on && a > 10 && api.isTry()) api.goal('electrolysis');
  }

  const anim = animator((dt) => {
    let more = false;
    if (st.tab === 'sugar' && st.fire) { st.heat = Math.min(9, st.heat + dt); drawSugar(); more = st.heat < 9; }
    if (st.tab === 'water' && st.on) { st.et += dt; drawWater(); more = true; }
    return more;
  });

  const fireBtn = h('button', { class: 'btn', type: 'button' });
  fireBtn.addEventListener('click', () => { st.fire = !st.fire; drawSugar(); anim.kick(); });
  const cupBtn = h('button', { class: 'btn ghost', type: 'button' });
  cupBtn.addEventListener('click', () => { st.cup = !st.cup; drawSugar(); });
  const onBtn = h('button', { class: 'btn', type: 'button' });
  onBtn.addEventListener('click', () => { st.on = !st.on; drawWater(); anim.kick(); });
  const hourChips = chips({ label: 'الزمن', value: 0, items: [{ value: 0, label: 'الآن' }, { value: 1, label: 'بعد ساعة' }, { value: 3, label: 'بعد ثلاث ساعات' }], onPick: (v) => { st.hours = v; drawApple(); } });
  const panels = { sugar: h('div', { class: 'ctl' }, fireBtn, cupBtn), apple: hourChips, water: h('div', { class: 'ctl' }, onBtn) };
  const draws = { sugar: drawSugar, apple: drawApple, water: drawWater };
  const tabs = chips({ label: '', value: 'sugar', items: [{ value: 'sugar', label: 'تسخين السكر' }, { value: 'apple', label: 'التفاحة' }, { value: 'water', label: 'تحليل الماء' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    for (const k of Object.keys(scenes)) scenes[k].style.display = panels[k].style.display = k === t ? '' : 'none';
    draws[t](); anim.kick();
  }
  const reset = () => { Object.assign(st, { fire: false, heat: 0, cup: false, hours: 0, on: false, et: 0, sawDrops: false }); hourChips.set(0); tabs.set('sugar'); setTab('sugar'); };
  tools.append(tabs, ...Object.values(panels), read.el, resetButton(reset));
  setTab('sugar');
  return { reset, onTry: () => draws[st.tab]() };
}
