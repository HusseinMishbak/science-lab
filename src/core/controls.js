// أدوات تحكم مشتركة بين التجارب.
export const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null) el.append(k.nodeType ? k : String(k));
  return el;
};

const SVGNS = 'http://www.w3.org/2000/svg';
export const s = (tag, attrs = {}, ...kids) => {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  for (const k of kids.flat()) if (k != null) el.append(k.nodeType ? k : String(k));
  return el;
};
export const svgRoot = (w, h2) => s('svg', { viewBox: `0 0 ${w} ${h2}`, preserveAspectRatio: 'xMidYMid meet' });

export function slider({ label, min, max, step = 1, value, onInput }) {
  const out = h('b', {}, value);
  const input = h('input', { type: 'range', class: 'slider', min, max, step, value, 'aria-label': label });
  input.addEventListener('input', () => { out.textContent = input.value; onInput(Number(input.value)); });
  return h('label', { class: 'ctl' }, h('span', { class: 'ctl-label' }, label, ' ', out), input);
}

export function chips({ label, items, value, onPick }) {
  const box = h('div', { class: 'chips', role: 'radiogroup', 'aria-label': label });
  const buttons = items.map((it) => {
    const b = h('button', { class: 'chip' + (it.value === value ? ' on' : ''), role: 'radio', 'aria-checked': String(it.value === value), type: 'button' }, it.label);
    b.addEventListener('click', () => set(it.value, true));
    return b;
  });
  box.append(...buttons);
  const set = (v, fire) => {
    items.forEach((it, i) => { buttons[i].classList.toggle('on', it.value === v); buttons[i].setAttribute('aria-checked', String(it.value === v)); });
    if (fire) onPick(v);
  };
  const el = h('div', { class: 'ctl' }, label ? h('span', { class: 'ctl-label' }, label) : null, box);
  el.set = (v) => set(v, false);
  return el;
}

export function readout(label) {
  const val = h('b');
  const el = h('div', { class: 'readout' }, h('span', {}, label), val);
  return { el, set: (t) => { val.textContent = t; } };
}

export const resetButton = (onClick) => h('button', { class: 'btn ghost', type: 'button', onclick: onClick }, '↺ أَعِدِ الضَّبْطَ');

// سحب عنصر SVG بالإصبع أو الفأرة. onMove يستقبل إحداثيات SVG.
export function draggable(el, { onStart, onMove, onEnd } = {}) {
  el.classList.add('drag');
  const svg = el.ownerSVGElement || el;
  const toSvg = (e) => {
    const p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  };
  let active = null;
  el.addEventListener('pointerdown', (e) => {
    active = e.pointerId;
    el.setPointerCapture(e.pointerId);
    onStart?.(toSvg(e));
    e.preventDefault();
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerId === active) onMove?.(toSvg(e)); });
  const end = (e) => { if (e.pointerId !== active) return; active = null; onEnd?.(toSvg(e)); };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;

// حلقة رسم واحدة: تتوقف حين لا يوجد ما يتحرك.
export function animator(step) {
  let id = 0, last = 0;
  const loop = (t) => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000);
    last = t;
    id = step(dt) ? requestAnimationFrame(loop) : 0;
    if (!id) last = 0;
  };
  return { kick: () => { if (!id) id = requestAnimationFrame(loop); } };
}
