// تسجيل عامل الخدمة للعمل دون اتصال. لا يعمل داخل تطبيق «علمني» ولا من ملف محلي.
export function registerSW(rootHref) {
  if (globalThis.ReactNativeWebView || !('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const root = new URL(rootHref, location.href);
  navigator.serviceWorker.register(new URL('sw.js', root), { scope: root.pathname }).catch(() => {});
}
