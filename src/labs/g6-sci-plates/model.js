// الصفائح الأرضية (ص١٧٩–١٨٢).
export const PLATES = [
  { id: 'arabian', name: 'الصفيحة العربية', kind: 'continental' },
  { id: 'african', name: 'الصفيحة الأفريقية', kind: 'continental' },
  { id: 'ocean', name: 'صفيحة تحت المحيط', kind: 'oceanic' },
];
export const KIND_NAME = { continental: 'صفيحة قارية: تقع أسفل القارات', oceanic: 'صفيحة محيطية: تقع أسفل المحيطات' };

// أنموذج الحركة التقاربية (البسكويت والجبنة): ٠ متباعدتان، ١ تتقاربان، ٢ تتصادمان.
const STEPS = [{ gap: 140, uplift: 0 }, { gap: 50, uplift: 0 }, { gap: 0, uplift: 120 }];
export const converge = (step) => ({ ...STEPS[Math.max(0, Math.min(2, Math.round(step) || 0))] });
