// الشمعة تحت الكأس (ص١٩٥) وبخار الماء في الهواء (ص١٩٧). الأزمنة بالثواني للعرض فقط.
const BURN = { small: 5, large: 11 };
export const burnTime = (glass) => BURN[glass] ?? Infinity;

export function oxygenLeft(t, glass) {
  if (!glass) return 1;
  return Math.max(0, 1 - t / burnTime(glass));
}

// حجم اللهب: يصغر مع نقص الأوكسجين وينطفئ قبل نفاده.
export const flame = (oxygen) => (oxygen > 0.15 ? 0.35 + 0.65 * oxygen : 0);

// قطرات بخار الماء على القنينة (٠ إلى ١).
export function dropsOn(bottle, t) {
  if (bottle !== 'cold') return 0;
  return Math.min(1, t / 6);
}
