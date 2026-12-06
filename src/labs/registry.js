// قائمة تجارب «مختبر علوم». الترتيب = ترتيب الكتاب.
const C7 = 'الفصل السابع: الكتلة والوزن والآلات البسيطة';
const C8 = 'الفصل الثامن: الكهربائية';
const C9 = 'الفصل التاسع: الضوء';
const C10 = 'الفصل العاشر: الأرض المتغيرة';
const C11 = 'الفصل الحادي عشر: الكون الواسع';

const lab = (id, chapter, chapterTitle, lesson, title, icon) =>
  ({ id, chapter, chapterTitle, lesson, title, icon, path: `labs/${id}/` });

export const LABS = [
  lab('g6-sci-mass-weight', 7, C7, 'الكتلة والوزن', 'الميزان النابضي في الكواكب', 'spring'),
  lab('g6-sci-lever', 7, C7, 'العتلة', 'توازن العتلة', 'lever'),
  lab('g6-sci-circuit', 8, C8, 'إنتاج الطاقة الكهربائية', 'الدارة الكهربائية البسيطة', 'battery'),
  lab('g6-sci-conductors', 8, C8, 'المواد الموصلة والعازلة', 'فاحص التوصيل', 'bulb'),
  lab('g6-sci-light-shadow', 9, C9, 'المواد الشفافة والمعتمة', 'الضوء والظل', 'shadow'),
  lab('g6-sci-optics', 9, C9, 'المرايا والعدسات', 'منضدة البصريات', 'lens'),
  lab('g6-sci-plates', 10, C10, 'الصفائح الأرضية', 'الصفائح الأرضية', 'plates'),
  lab('g6-sci-quakes', 10, C10, 'أثر حركة الصفائح الأرضية', 'كيف تحدث الزلازل', 'quake'),
  lab('g6-sci-air-gases', 11, C11, 'الغلاف الجوي', 'غازات الهواء', 'candle'),
  lab('g6-sci-galaxies', 11, C11, 'الكون', 'أشكال المجرات', 'galaxy'),
];
