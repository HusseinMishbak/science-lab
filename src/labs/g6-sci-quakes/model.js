// الزلازل: قطعتا فلين إحداهما فيها نتوء (ص١٨٥)، ومقياس شدة الزلازل (ص١٨٨).
// pull: سحب القطعتين خطوة dt. 'same' = باتجاه واحد، 'opposite' = متعاكسين.
// النتوء يمسك القطعتين فيتجمع الضغط، ثم تنزلقان فجأة فتحدث هزة.
export function pull(state, mode, dt) {
  const s = { stress: state.stress || 0, offset: state.offset || 0, shake: 0 };
  if (mode !== 'opposite') return { ...s, stress: 0 };
  s.stress = Math.min(1, s.stress + dt * 0.9);
  if (s.stress >= 1) { s.shake = s.stress; s.stress = 0; s.offset += 1; }
  return s;
}

// خط القلم على ورقة المقياس: k شدة الهزة من ٠ إلى ١.
export function trace(t, k) {
  if (!(k > 0)) return 0;
  const env = Math.exp(-((t - 1.2) ** 2) / 0.35);
  return k * env * Math.sin(t * 38);
}
