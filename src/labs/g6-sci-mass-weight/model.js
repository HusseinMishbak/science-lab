// الكتلة والوزن: الكتلة ثابتة، والوزن يتبع قوة الجذب في المكان.
// pull نسبة قوة الجذب إلى الوادي؛ لا تُعرض كأرقام للطالب.
export const PLACES = {
  valley: { name: 'وَادٍ', pull: 1 },
  mountain: { name: 'قِمَّةُ جَبَلٍ', pull: 0.999 },
  moon: { name: 'سَطْحُ الْقَمَرِ', pull: 0.165 },
};

const pullOf = (place) => (PLACES[place] || PLACES.valley).pull;

// عدد تدريجات الميزان النابضي (0–10) وهل تجاوز حدّه.
export function springStretch(massKg, place, capacityKg = 10) {
  const load = Math.max(0, Number(massKg) || 0) * pullOf(place);
  return { marks: Math.min(10, load), overloaded: load > capacityKg };
}

// ميل الميزان ذي الكفتين بين -1 و1. الجذب يؤثر في الكفتين معاً فلا يغيّر الميل.
export function panBalanceTilt(leftKg, rightKg) {
  const d = leftKg - rightKg;
  if (d === 0) return 0;
  return Math.max(-1, Math.min(1, d / Math.max(4, leftKg + rightKg) * 2));
}
