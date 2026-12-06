// كيف تعمل العضلة: أنموذج عظمين بمفصل وحزام مطاطي (ص٦٧)، وأشكال العضلات (ص٦٨–٦٩).
const rad = (d) => (d * Math.PI) / 180;
// طول الحزام الداخلي (داخل الزاوية) والخارجي، بوحدة المسافة بين المسمار والمفصل.
export const inner = (deg) => 2 * Math.sin(rad(deg) / 2);
export const outer = (deg) => 2 * Math.cos(rad(deg) / 2) + 0.4;

// أقصر من طوله عند الزاوية القائمة = انقباض، أطول = انبساط.
export function state(len, rest) {
  if (Math.abs(len - rest) < 0.05) return 'rest';
  return len < rest ? 'contract' : 'relax';
}
export const STATE_NAME = { rest: 'في وضعه الطبيعي', contract: 'ينقبض (يقصر ويغلظ)', relax: 'ينبسط (يطول ويرق)' };

export const MUSCLES = [
  { id: 'legs', name: 'عضلات الذراعين والساقين', shape: 'طويلة', kind: 'إرادية' },
  { id: 'spine', name: 'العضلات حول العمود الفقري', shape: 'قصيرة', kind: 'إرادية' },
  { id: 'belly', name: 'عضلات البطن', shape: 'عريضة', kind: 'إرادية' },
  { id: 'heart', name: 'عضلات القلب والمعدة', shape: 'داخلية', kind: 'لاإرادية' },
];
