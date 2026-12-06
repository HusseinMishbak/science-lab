// المواد الشفافة وشبه الشفافة والمعتمة (ص١٦٣–١٦٥).
export const MATERIALS = [
  { id: 'clearSheet', name: 'ورق شفاف', kind: 'transparent' },
  { id: 'clearGlass', name: 'زجاج صاف', kind: 'transparent' },
  { id: 'frosted', name: 'زجاج محبب', kind: 'translucent' },
  { id: 'bottle', name: 'قنينة ماء بلاستيكية', kind: 'translucent' },
  { id: 'iron', name: 'لوح حديد', kind: 'opaque' },
  { id: 'card', name: 'ورق مقوى', kind: 'opaque' },
  { id: 'wood', name: 'لوح خشب', kind: 'opaque' },
];
export const KIND_NAME = { transparent: 'شفافة', translucent: 'شبه شفافة', opaque: 'معتمة' };

const PASS = { transparent: 1, translucent: 0.45, opaque: 0 };
export const lightPass = (kind) => PASS[kind] ?? 0;

// نصف قطر الظل على الحاجز: الضوء يسير بخطوط مستقيمة (تشابه المثلثات).
export function shadowRadius(r, lampX, ballX, screenX) {
  const d = Math.max(ballX - lampX, r * 1.5);
  return (r * (screenX - lampX)) / d;
}
