// أشكال المجرات بالبرادة والمغناطيس (ص٢٠١)، والكون يتمدد بالعجينة والخرز (ص٢٠٣).
export const STARS = 240;
export const SHAPES = { irregular: 'مجرة غير منتظمة', elliptical: 'مجرة بيضوية', spiral: 'مجرة لولبية' };

// عشوائية ثابتة: كل نجمة لها المكان نفسه في كل مرة.
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// مواضع ضمن مربع من -١ إلى ١.
export function place(shape, i) {
  const u = rnd(i, 1), v = rnd(i, 2);
  if (shape === 'elliptical') {
    const r = Math.sqrt(u) * 0.98, t = v * Math.PI * 2;
    return { x: r * Math.cos(t) * 1.05, y: r * Math.sin(t) * 0.62 };
  }
  if (shape === 'spiral') {
    const arm = i % 2, r = 0.08 + 0.9 * (i / STARS);
    const t = arm * Math.PI + r * 5.2 + (u - 0.5) * 0.5;
    return { x: r * Math.cos(t), y: r * Math.sin(t) * 0.68 };
  }
  // غير منتظمة: سحابة بلا شكل محدد
  const c = [[-0.4, -0.2], [0.3, 0.1], [-0.05, 0.4], [0.5, -0.4]][i % 4];
  return { x: c[0] + (u - 0.5) * 0.9, y: c[1] + (v - 0.5) * 0.7 };
}

// تخمر العجينة: ساعات ← تكبير.
export const rise = (hours) => 1 + 0.35 * Math.max(0, Math.min(2, hours));
