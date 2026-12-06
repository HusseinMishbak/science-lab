// المرايا والعدسات كما في الكتاب. المسافات بوحدة البعد البؤري (لا تعرض للطالب).
export const DEVICES = [
  { id: 'plane-mirror', name: 'مرآة مستوية', kind: 'mirror', fact: 'بعد الصورة عنها يساوي بعد الجسم.' },
  { id: 'concave-mirror', name: 'مرآة مقعرة', kind: 'mirror', fact: 'سطحها العاكس داخلي، تركز أشعة الشمس.' },
  { id: 'convex-mirror', name: 'مرآة محدبة', kind: 'mirror', fact: 'سطحها العاكس خارجي، تعطي مجال رؤية أوسع.' },
  { id: 'convex-lens', name: 'عدسة لامة (محدبة)', kind: 'lens', fact: 'تجمع الأشعة في نقطة واحدة، وسطها أسمك.' },
  { id: 'concave-lens', name: 'عدسة مفرقة (مقعرة)', kind: 'lens', fact: 'تفرق الأشعة، وسطها أقل سمكا.' },
];

const RAYS = { 'convex-lens': 'meet', 'concave-mirror': 'meet', 'concave-lens': 'spread', 'convex-mirror': 'spread', 'plane-mirror': 'reflect-same' };
export const parallelRays = (id) => RAYS[id] || null;

const NONE = { onPaper: false, enlarged: null, inverted: null, imageDist: null };
export function convexLensImage(objectDist, focal = 1) {
  if (!(objectDist > focal + 0.02)) return { ...NONE };
  const imageDist = (objectDist * focal) / (objectDist - focal);
  return { onPaper: true, enlarged: objectDist < 2 * focal, inverted: true, imageDist };
}

export const planeMirrorImageDist = (objectDist) => objectDist;

// ما يراه الطالب في المرآة (الاستكشاف ص١٦٩ والاستقصاء). u: بعد البطاقة بوحدة البعد البؤري.
// size: حجم الصورة نسبة إلى الجسم. المرآة المستوية تعكس الكتابة يمينا ويسارا.
export function mirrorImage(kind, u) {
  if (kind === 'plane') return { size: 1, upright: true, reversed: true };
  if (kind === 'convex') return { size: 1 / (u + 1), upright: true, reversed: true };
  if (kind === 'concave') {
    if (Math.abs(u - 1) < 0.02) return null;
    const m = 1 / (u - 1);                 // سالب = صورة معتدلة خلف المرآة
    return { size: Math.abs(m), upright: m < 0, reversed: true };
  }
  return null;
}
