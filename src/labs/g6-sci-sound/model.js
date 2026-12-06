// كيف نسمع الأصوات: الشوكة الرنانة (ص٧٧)، والصوت تحت الماء (كتاب النشاط ص٣١). شدة نسبية من ٠ إلى ١.
const LOUD = { far: 0.35, near: 1, card: 0.15, air: 0.9, water: 0.3 };
export const loudness = (where) => LOUD[where] ?? 0;
export const fade = (level, t) => Math.max(0, level * Math.exp(-Math.max(0, t) / 2.2));
export const WORD = (l) => (l > 0.7 ? 'صوت عال وواضح' : l > 0.25 ? 'صوت ضعيف' : l > 0.05 ? 'صوت ضعيف جدا' : 'لا أسمع شيئا');
