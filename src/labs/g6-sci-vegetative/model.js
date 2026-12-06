// التكاثر الخضري: البطاطا بالدرنات (ص٢٥–٢٧) والبصل بالأبصال (ص٢٨).
// kind: 'whole' حبة كاملة، 'eyes' قطعة فيها عيون، 'noeyes' قطعة بلا عيون. week: ٠ إلى ٤.
export function potato(kind, week) {
  const w = Math.max(0, Math.min(4, week));
  if (kind === 'noeyes' || w === 0) return { stem: 0, tubers: 0 };
  const k = kind === 'whole' ? 1 : 0.75;
  return { stem: Math.round(w * 6 * k), tubers: w >= 4 ? (kind === 'whole' ? 5 : 3) : w >= 3 ? 1 : 0 };
}

export function onion(week) {
  const w = Math.max(0, Math.min(3, week));
  return { roots: w ? 0.4 + 0.2 * w : 0, leaves: w * 8, lobes: w >= 3 ? 3 : w >= 2 ? 1 : 0 };
}
