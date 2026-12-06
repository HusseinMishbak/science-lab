// المواد كما في الكتاب: الفلزات موصلة، والبقية عازلة.
export const MATERIALS = [
  { id: 'copper', name: 'النحاس', object: 'سلك نحاسي', conductor: true },
  { id: 'aluminium', name: 'الألمنيوم', object: 'ورقة ألمنيوم', conductor: true },
  { id: 'iron', name: 'الحديد', object: 'مسمار', conductor: true },
  { id: 'silver', name: 'الفضة', object: 'ملعقة فضية', conductor: true },
  { id: 'gold', name: 'الذهب', object: 'خاتم ذهبي', conductor: true },
  { id: 'rubber', name: 'المطاط', object: 'ممحاة', conductor: false },
  { id: 'plastic', name: 'البلاستيك', object: 'مسطرة', conductor: false },
  { id: 'ceramic', name: 'الخزف', object: 'فنجان', conductor: false },
  { id: 'pottery', name: 'الفخار', object: 'جرة صغيرة', conductor: false },
  { id: 'glass', name: 'الزجاج', object: 'كأس', conductor: false },
  { id: 'wood', name: 'الخشب', object: 'قلم خشبي', conductor: false },
  // الاستقصاء في الكتاب: ماء الحنفية يوصل الكهرباء (لذلك لا نلمس المفاتيح بأيد مبللة).
  { id: 'water', name: 'ماء الحنفية', object: 'كأس ماء حنفية', conductor: true, weak: true },
];

const byId = new Map(MATERIALS.map((m) => [m.id, m]));
export const material = (id) => byId.get(id) || null;

export function circuitLit({ switchClosed, gap }) {
  return Boolean(switchClosed && material(gap)?.conductor);
}

// شدة إضاءة المصباح: صفر، أو خافتة مع ماء الحنفية، أو كاملة مع الفلزات.
export function brightness(state) {
  if (!circuitLit(state)) return 0;
  return material(state.gap).weak ? 0.4 : 1;
}
