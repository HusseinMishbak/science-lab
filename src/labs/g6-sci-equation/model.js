// التعبير عن التفاعل الكيميائي (ص١١٩–١٢١): المواد المتفاعلة يسار السهم، والناتجة يمينه،
// وما يحتاجه التفاعل من طاقة أو حرارة فوق السهم.
export const REACTIONS = [
  { id: 'water', name: 'تكون الماء', reactants: ['هيدروجين', 'أوكسجين'], products: ['ماء'], condition: 'طاقة' },
  { id: 'salt', name: 'تكون ملح الطعام', reactants: ['صوديوم', 'كلور'], products: ['كلوريد الصوديوم'], condition: null },
  { id: 'carbon', name: 'احتراق الفحم', reactants: ['كاربون', 'أوكسجين'], products: ['ثنائي أوكسيد الكاربون'], condition: 'حرارة' },
  { id: 'sugar', name: 'تسخين السكر', reactants: ['سكر المائدة'], products: ['كاربون', 'ماء'], condition: 'حرارة' },
];

export const words = (r) => [...r.reactants, ...r.products, ...(r.condition ? [r.condition] : [])];

// place: كلمة ← 'r' متفاعلة | 'p' ناتجة | 'above' فوق السهم
export function isCorrect(r, place) {
  return r.reactants.every((w) => place[w] === 'r') && r.products.every((w) => place[w] === 'p') && (!r.condition || place[r.condition] === 'above');
}

// نشاط البطاقات: قص كل اسم إلى جزأين ثم تبديل الجزأين الثانيين.
export const swapParts = ([a1, a2], [b1, b2]) => [`${a1} ${b2}`, `${b1} ${a2}`];
