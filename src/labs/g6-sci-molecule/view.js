import { s, h, svgRoot, readout, resetButton } from '../../core/controls.js';
import { ATOMS, identify, kindOf } from './model.js';

const W = 800, H = 520;
// أماكن الذرات على الطاولة: اثنتان متقابلتان، والثالثة في الوسط بينهما
const SPOTS = { 2: [[300, 250], [500, 250]], 3: [[280, 300], [400, 200], [520, 300]] };

export function mount(stage, tools, api) {
  const svg = svgRoot(W, H);
  svg.append(s('rect', { width: W, height: H, fill: '#F7EEDC' }), s('rect', { x: 60, y: 60, width: 680, height: 380, rx: 24, fill: '#EADBC0' }));
  const art = s('g', {});
  const label = s('text', { x: 400, y: 480, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#18314B' });
  svg.append(art, label);
  stage.append(svg);
  const st = { atoms: [], bonded: false, made: new Set() };
  const read = readout('الجزيء');

  // الذرة الوسطى في الماء وثنائي أوكسيد الكاربون هي الذرة الوحيدة من نوعها
  function arrange(atoms) {
    if (atoms.length !== 3) return atoms;
    const odd = atoms.find((a) => atoms.filter((b) => b === a).length === 1);
    if (!odd) return atoms;
    const rest = atoms.filter((a) => a !== odd);
    return [rest[0], odd, rest[1]];
  }
  function draw() {
    const atoms = arrange(st.atoms);
    const pts = atoms.length === 1 ? [[400, 250]] : SPOTS[atoms.length] || [];
    art.replaceChildren();
    if (st.bonded && atoms.length > 1) {
      const mid = atoms.length === 3 ? 1 : 0;
      pts.forEach((p, i) => { if (i !== mid) art.append(s('line', { x1: pts[mid][0], y1: pts[mid][1], x2: p[0], y2: p[1], stroke: '#B07A4A', 'stroke-width': 14, 'stroke-linecap': 'round' })); });
    }
    atoms.forEach((a, i) => {
      const at = ATOMS[a], [x, y] = pts[i];
      art.append(s('circle', { cx: x, cy: y, r: at.r, fill: at.color, stroke: '#fff', 'stroke-width': 4 }),
        s('circle', { cx: x - at.r * 0.35, cy: y - at.r * 0.35, r: at.r * 0.25, fill: '#fff', opacity: 0.35 }),
        s('text', { x, y: y + at.r + 30, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18314B' }, at.name));
    });
    const id = identify(st.atoms), k = kindOf(st.atoms);
    if (!st.atoms.length) { label.textContent = 'اختر ذرات من الطين'; read.set('—'); return; }
    if (!st.bonded) { label.textContent = 'ذرات منفصلة: اربطها بالأعواد'; read.set('ذرات غير مرتبطة'); return; }
    const kind = k === 'element' ? 'جزيء عنصر: ذرات متشابهة' : 'جزيء مركب: ذرات مختلفة';
    label.textContent = id ? id.name : k ? 'جزيء' : 'ذرة واحدة';
    read.set(k ? kind : 'ذرة واحدة ليست جزيئا');
  }
  function bond() {
    if (st.atoms.length < 2) { api.say('أضف ذرتين على الأقل.'); return; }
    st.bonded = true; draw();
    const id = identify(st.atoms);
    if (!api.isTry() || !id) return;
    if (id.id === 'h2') api.goal('h2');
    if (id.id === 'water') api.goal('water');
    if (id.id === 'hcl') api.goal('hcl');
    if (['o2', 'cl2', 'co2'].includes(id.id)) api.goal('more');
  }

  const btn = (t, f, cls = 'btn ghost') => { const b = h('button', { class: cls, type: 'button' }, t); b.addEventListener('click', f); return b; };
  const add = (a) => () => { if (st.atoms.length >= 3) { api.say('ثلاث ذرات تكفي هنا. أفرغ الطاولة لتبدأ جزيئا جديدا.'); return; } st.atoms.push(a); st.bonded = false; draw(); };
  const atomBtns = h('div', { class: 'chips' }, ...Object.entries(ATOMS).map(([k, a]) => {
    const b = btn(`+ ${a.name}`, add(k));
    b.style.borderColor = a.color;
    return b;
  }));
  const reset = () => { st.atoms = []; st.bonded = false; st.made = new Set(); draw(); };
  tools.append(h('div', { class: 'ctl' }, h('span', { class: 'ctl-label' }, 'كرات الطين (ذرات)'), atomBtns),
    btn('اربط الذرات بالأعواد', bond, 'btn'), btn('أفرغ الطاولة', () => { st.atoms = []; st.bonded = false; draw(); }), read.el, resetButton(reset));
  draw();
  return { reset, onTry: draw };
}
