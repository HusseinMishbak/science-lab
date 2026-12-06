// أفقي إذا كان العرض ≥ الارتفاع. يبلّغ عند تدوير الهاتف دون إعادة ضبط التجربة.
export function watchLayout(mql, onChange) {
  const handler = (e) => onChange(e.matches);
  mql.addEventListener('change', handler);
  return { landscape: () => mql.matches, stop: () => mql.removeEventListener('change', handler) };
}
export const landscapeQuery = () => globalThis.matchMedia('(min-aspect-ratio: 1/1)');
