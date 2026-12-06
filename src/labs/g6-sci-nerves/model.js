// كيف يعمل الجهاز العصبي: الدارة الكهربائية أنموذجا (ص٥٣، وكتاب النشاط ص٢١).
export const bulbOn = ({ closed, wired }) => Boolean(closed && wired);

export const CARDS = [
  { id: 'brain', name: 'الدماغ' },
  { id: 'nerves', name: 'الأعصاب' },
  { id: 'body', name: 'جسم الإنسان' },
];
export const TARGETS = [{ value: 'battery', label: 'البطارية' }, { value: 'wires', label: 'الأسلاك' }, { value: 'bulb', label: 'المصباح' }];
const RIGHT = { brain: 'battery', nerves: 'wires', body: 'bulb' };
export const labelsRight = (place) => CARDS.every((c) => place[c.id] === RIGHT[c.id]);

export const DEVICES = [{ id: 'fan', name: 'مروحة منضدية' }, { id: 'lamp', name: 'مصباح منضدي' }, { id: 'charger', name: 'شاحنة هاتف' }];
export const running = (on, plugged) => (on ? [...plugged] : []);
