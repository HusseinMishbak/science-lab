// أصغر جزء في العنصر (ص٩٧)، ومكونات الذرة وأنموذج ذرة الهيدروجين (ص٩٩–١٠٠).
export const SAMPLES = [
  { id: 'aluminium', name: 'رقيقة الألمنيوم', element: 'الألمنيوم', color: '#C9D1D9', atom: '#9AA4AF' },
  { id: 'copper', name: 'صفيحة النحاس', element: 'النحاس', color: '#D9884E', atom: '#B5562A' },
  { id: 'iron', name: 'قطعة حديد', element: 'الحديد', color: '#8A949D', atom: '#5A636B' },
  { id: 'filings', name: 'برادة الحديد', element: 'الحديد', color: '#6F7880', atom: '#5A636B' },
];
export const MAX_CUTS = 5;
export const pieceSize = (cuts) => 1 / 2 ** Math.max(0, Math.min(MAX_CUTS, cuts));
export const scissorsCan = (cuts) => cuts < MAX_CUTS;

export const charge = (protons, electrons) => (protons === electrons ? 'neutral' : protons > electrons ? 'positive' : 'negative');
export const CHARGE_NAME = { neutral: 'متعادلة', positive: 'موجبة الشحنة', negative: 'سالبة الشحنة' };
export const isHydrogen = (p, n, e) => p === 1 && e === 1 && n === 0;
