import { s, h, svgRoot, chips, readout, resetButton, animator } from '../../core/controls.js';
import { pull, trace } from './model.js';

const W = 800, H = 520;

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#F7EEDC' }));
  const corkScene = s('g', {}), seisScene = s('g', {});
  svg.append(corkScene, seisScene);
  stage.append(svg);
  const st = { tab: 'cork', mode: null, t: 0, a: 0, b: 0, stress: 0, shake: 0, lift: 0, k: 0, rt: 0, recorded: new Set(), line: [] };
  const read = readout('ملاحظتي');

  // ── قطعتا الفلين على المنضدة (منظر من الأعلى)
  const table = s('g', {});
  const corkA = s('g', {}, s('rect', { x: -260, y: -70, width: 520, height: 70, rx: 10, fill: '#C98B4E', stroke: '#8A5A26', 'stroke-width': 3 }),
    s('text', { y: -26, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#fff' }, 'صفيحة'));
  const corkB = s('g', {}, s('rect', { x: -260, y: 0, width: 520, height: 70, rx: 10, fill: '#5E8C61', stroke: '#33573A', 'stroke-width': 3 }),
    s('path', { d: 'M-20 0 L0 -18 L20 0Z', fill: '#5E8C61', stroke: '#33573A', 'stroke-width': 3 }),
    s('text', { y: 46, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#fff' }, 'صفيحة فيها نتوء'));
  const meter = s('rect', { x: 250, y: 440, height: 22, rx: 8, fill: '#E0712C' });
  const quake = s('text', { x: 400, y: 80, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700, fill: '#B5462E', opacity: 0 }, 'هزة!');
  const hint = s('text', { x: 400, y: 410, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' });
  corkScene.append(table, s('rect', { x: 60, y: 120, width: 680, height: 250, rx: 16, fill: '#E3CFA8' }),
    s('g', { transform: 'translate(400 245)' }, corkA, corkB), quake, hint,
    s('text', { x: 400, y: 432, 'text-anchor': 'middle', 'font-size': 18, fill: '#4A5D70' }, 'الضغط المتجمع عند النتوء'),
    s('rect', { x: 250, y: 440, width: 300, height: 22, rx: 8, fill: '#fff', stroke: '#18314B', 'stroke-width': 2 }), meter);

  function drawCork() {
    const j = st.shake > 0 ? (Math.random() - 0.5) * 18 * st.shake : 0;
    corkA.setAttribute('transform', `translate(${st.a + j} ${j * 0.5 - st.lift})`);
    corkB.setAttribute('transform', `translate(${st.b - j} ${-j * 0.5})`);
    meter.setAttribute('width', 300 * st.stress);
    quake.setAttribute('opacity', st.shake > 0.05 ? 1 : 0);
    hint.textContent = { same: 'تتحركان معا، لا شيء يحدث', opposite: st.stress > 0.05 ? 'النتوء يمسك القطعتين…' : 'تنزلقان', over: 'ارتفعت إحداهما فوق الأخرى' }[st.mode] || 'اختر طريقة السحب';
  }

  // ── مقياس شدة الزلازل: علبة وورقة وقلم معلق
  const paper = s('rect', { x: 80, y: 150, width: 640, height: 220, fill: '#fff', stroke: '#C9C2B0', 'stroke-width': 3 });
  const pen = s('path', { d: 'M0 -120 V-6 L-6 -16 M0 -6 L6 -16', stroke: '#18314B', 'stroke-width': 5, fill: 'none' });
  const penG = s('g', {}, pen, s('circle', { r: 6, fill: '#E0712C' }));
  const lineP = s('path', { fill: 'none', stroke: '#B5462E', 'stroke-width': 3 });
  seisScene.append(paper, lineP, s('line', { x1: 80, x2: 720, y1: 260, y2: 260, stroke: '#9FB0C2', 'stroke-dasharray': '6 8' }), penG,
    s('rect', { x: 360, y: 20, width: 80, height: 40, rx: 8, fill: '#9AA4AF' }),
    s('text', { x: 400, y: 420, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#18314B' }, 'الورقة تتحرك والقلم يرسم'));
  function drawSeis() {
    const y = 260 + trace(st.rt, st.k) * 90;
    penG.setAttribute('transform', `translate(600 ${y})`);
    lineP.setAttribute('d', st.line.length ? 'M' + st.line.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') : '');
  }

  const anim = animator((dt) => {
    if (st.tab === 'cork' && st.mode) {
      st.t += dt;
      if (st.mode === 'same') { st.a += dt * 40; st.b += dt * 40; if (st.a > 120) { st.a = st.b = 0; } }
      if (st.mode === 'opposite') {
        const r = pull({ stress: st.stress }, 'opposite', dt);
        st.stress = r.stress;
        if (r.shake > 0) {
          st.shake = 1; st.a += 30; st.b -= 30; if (st.a > 90) { st.a = 0; st.b = 0; }
          if (api.isTry()) api.goal('slip');
          api.say('انزلقت القطعتان فجأة فاهتزت المنضدة: هذا يشبه الزلزال.');
        }
      }
      if (st.mode === 'over') st.lift = Math.min(40, st.lift + dt * 50);
      st.shake = Math.max(0, st.shake - dt * 1.6);
      drawCork();
      return st.t < 6 || st.shake > 0;
    }
    if (st.tab === 'seis' && st.rt < 2.6) {
      st.rt += dt;
      st.line = st.line.map((p) => [p[0] - dt * 200, p[1]]).filter((p) => p[0] > 80);
      st.line.push([600, 260 + trace(st.rt, st.k) * 90]);
      drawSeis();
      if (st.rt >= 2.6 && st.k > 0 && api.isTry()) {
        st.recorded.add(st.k > 0.6 ? 'strong' : 'light');
        if (st.recorded.size === 2) api.goal('seismograph');
      }
      return st.rt < 2.6;
    }
    return false;
  });

  function go(mode) {
    st.mode = mode; st.t = 0; st.lift = mode === 'over' ? st.lift : 0; st.stress = 0;
    if (api.isTry() && mode === 'same') api.goal('same-way');
    if (api.isTry() && mode === 'over') api.goal('over');
    read.set({ same: 'لا يتجمع ضغط', opposite: 'يتجمع الضغط ثم تنزلقان فجأة', over: 'إحدى الصفيحتين فوق الأخرى' }[mode]);
    anim.kick();
  }
  function shakeTable(k) { st.k = k; st.rt = 0; st.line = []; read.set(k > 0.6 ? 'هزة قوية: خط عال' : 'هزة خفيفة: خط منخفض'); anim.kick(); }

  const btn = (t, f, cls = 'btn ghost') => { const b = h('button', { class: cls, type: 'button' }, t); b.addEventListener('click', f); return b; };
  const corkTools = h('div', { class: 'ctl' }, btn('اسحب القطعتين باتجاه واحد', () => go('same')), btn('اسحبهما باتجاهين متعاكسين', () => go('opposite'), 'btn'), btn('حرك إحداهما فوق الأخرى', () => go('over')));
  const seisTools = h('div', { class: 'ctl' }, btn('هزة خفيفة', () => shakeTable(0.35)), btn('هزة قوية', () => shakeTable(1), 'btn'));
  const tabs = chips({ label: '', value: 'cork', items: [{ value: 'cork', label: 'قطعتا الفلين' }, { value: 'seis', label: 'مقياس الزلازل' }], onPick: (t) => setTab(t) });
  function setTab(t) {
    st.tab = t;
    corkScene.style.display = corkTools.style.display = t === 'cork' ? '' : 'none';
    seisScene.style.display = seisTools.style.display = t === 'seis' ? '' : 'none';
    if (t === 'cork') drawCork(); else drawSeis();
  }
  const reset = () => { Object.assign(st, { mode: null, t: 0, a: 0, b: 0, stress: 0, shake: 0, lift: 0, k: 0, rt: 0, recorded: new Set(), line: [] }); tabs.set('cork'); setTab('cork'); read.set('—'); };
  tools.append(tabs, corkTools, seisTools, read.el, resetButton(reset));
  setTab('cork');
  read.set('—');
  return { reset, onTry: () => (st.tab === 'cork' ? drawCork() : drawSeis()) };
}
