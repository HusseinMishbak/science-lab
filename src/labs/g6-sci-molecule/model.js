// اتحاد الذرات: جزيء العنصر وجزيء المركب (ص١٠٣–١٠٦). ألوان الطين كما في الكتاب: الهيدروجين أحمر، الأوكسجين أزرق.
export const ATOMS = {
  H: { name: 'هيدروجين', color: '#E2453C', r: 34 },
  O: { name: 'أوكسجين', color: '#3C7BE2', r: 46 },
  Cl: { name: 'كلور', color: '#2FA35B', r: 50 },
  C: { name: 'كاربون', color: '#2C3E50', r: 44 },
};
const KNOWN = [
  { id: 'h2', name: 'جزيء هيدروجين', atoms: ['H', 'H'] },
  { id: 'o2', name: 'جزيء أوكسجين', atoms: ['O', 'O'] },
  { id: 'cl2', name: 'جزيء كلور', atoms: ['Cl', 'Cl'] },
  { id: 'water', name: 'جزيء ماء', atoms: ['H', 'H', 'O'] },
  { id: 'hcl', name: 'جزيء كلوريد الهيدروجين', atoms: ['Cl', 'H'] },
  { id: 'co2', name: 'جزيء ثنائي أوكسيد الكاربون', atoms: ['C', 'O', 'O'] },
];
const key = (a) => [...a].sort().join('-');

export const kindOf = (atoms) => (atoms.length < 2 ? null : new Set(atoms).size === 1 ? 'element' : 'compound');
export function identify(atoms) {
  const k = key(atoms);
  const m = KNOWN.find((x) => key(x.atoms) === k);
  return m ? { ...m, kind: kindOf(atoms) } : null;
}
