// العتلة: مواضع على الساق من 0 إلى 1. القوة اللازمة مقياس مرئي فقط، بلا معادلة للطالب.
const NEAR = 0.02;

export function forceNeeded({ fulcrum, load, effort, loadWeight }) {
  const arm = Math.abs(effort - fulcrum);
  if (arm <= NEAR + 1e-9) return null;
  return (loadWeight * Math.abs(load - fulcrum)) / arm;
}

// النوع حسب ما يقع في الوسط: المرتكز ← 1، المقاومة ← 2، القوة ← 3.
export function leverType({ fulcrum, load, effort }) {
  const mid = [['f', fulcrum], ['l', load], ['e', effort]].sort((a, b) => a[1] - b[1])[1][0];
  return { f: 1, l: 2, e: 3 }[mid];
}

export const EXAMPLES = [
  { name: 'لعبة التوازن', type: 1 },
  { name: 'الميزان ذو الكفتين', type: 1 },
  { name: 'عربة الحمل ذات العجلة الواحدة', type: 2 },
  { name: 'كابسة الورق', type: 3 },
];
