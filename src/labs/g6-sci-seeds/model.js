// مراحل إنبات البذرة في الكأس الزجاجي (ص١٩)، والبذور المعلبة والطازجة (ص٢١).
export const SEEDS = [
  { id: 'bean', name: 'فاصوليا', rate: 1 },
  { id: 'pea', name: 'بازلاء', rate: 0.85 },
  { id: 'chickpea', name: 'حمص', rate: 0.7 },
];
const clamp01 = (x) => Math.max(0, Math.min(1, x));

// day: من ٠ إلى ٥. القيم من ٠ إلى ١.
export function sprout(day, seed, water) {
  if (!water) return { swell: 0, radicle: 0, plumule: 0, leaves: 0 };
  const d = day * (SEEDS.find((x) => x.id === seed)?.rate ?? 1);
  return { swell: clamp01(d), radicle: clamp01((d - 1.2) / 2.5), plumule: clamp01((d - 3) / 1.5), leaves: clamp01((d - 4.3) / 0.7) };
}

// طول النبات بالسنتيمتر بعد أسابيع. البذور المعلبة لا تنمو.
export const height = (kind, week) => (kind === 'canned' ? 0 : Math.max(0, Math.min(3, week)) * 6);
