// الرسائل إلى تطبيق «علمني» حين تعمل التجربة داخل WebView.
const rn = () => globalThis.ReactNativeWebView;
export const inApp = () => Boolean(rn());
const post = (msg) => { try { rn()?.postMessage(JSON.stringify(msg)); } catch { /* لا شيء */ } };
export const complete = (labId) => post({ type: 'lab:complete', labId });
export const close = (labId) => post({ type: 'lab:close', labId });
