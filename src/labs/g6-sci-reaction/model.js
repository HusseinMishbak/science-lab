// مفهوم التفاعل الكيميائي (ص١١٣–١١٦). الأزمنة للعرض فقط.
const STAGES = [
  { id: 'white', until: 1, name: 'سكر أبيض صلب', color: '#FFFFFF' },
  { id: 'melt', until: 3, name: 'انصهر السكر وتصاعدت أبخرة', color: '#F6E7B8', vapour: true },
  { id: 'brown', until: 5, name: 'صار لونه بنيا', color: '#A8652A', vapour: true },
  { id: 'black', until: Infinity, name: 'تكونت مادة سوداء', color: '#1E1A17' },
];
// heat: ثواني التسخين.
export const sugarStage = (heat) => STAGES.find((s) => Math.max(0, heat) < s.until);

// التفاحة المقطوعة في الهواء: ٠ بيضاء، ١ بنية.
export const appleBrown = (hours) => Math.max(0, Math.min(1, hours / 3));

// تحليل الماء كهربائيا: عدد الفقاعات عند لبي القلمين.
export function bubbles(connected, t) {
  if (!connected) return [0, 0];
  const n = Math.min(40, Math.floor(t * 6));
  return [n, Math.floor(n / 2)];
}
export const waterLevel = (connected, t) => (connected ? Math.max(0.7, 1 - t * 0.004) : 1);
