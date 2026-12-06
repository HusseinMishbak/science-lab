import { renderHome } from './home.js';
import { store } from './core/store.js';
import { registerSW } from './core/pwa.js';
const draw = () => renderHome(document.getElementById('app'), store.isDone);
draw();
addEventListener('pageshow', (e) => { if (e.persisted) draw(); });
registerSW('./');
