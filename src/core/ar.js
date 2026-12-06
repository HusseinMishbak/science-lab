// أرقام عربية مشرقية كما في كتاب الصف السادس.
const D = '٠١٢٣٤٥٦٧٨٩';
export const ar = (n) => String(n).replace(/\d/g, (d) => D[d]).replace('.', '٫');
