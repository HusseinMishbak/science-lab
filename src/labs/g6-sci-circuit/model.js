// الدارة الكهربائية البسيطة (ص١٤٧ وص١٥٨). شدة إضاءة كل مصباح بالنسبة إلى مصباح وبطارية واحدة.
export function bulbLight({ batteries, bulbs, closed, connected }) {
  if (!closed || !connected || !(batteries > 0) || !(bulbs > 0)) return 0;
  return batteries / bulbs;
}

export const lightWord = (l) => (l === 0 ? 'لا يضيء' : l < 1 ? 'خافتة' : l === 1 ? 'عادية' : 'أشد');
