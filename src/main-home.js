import { renderHome } from './home.js';
import { store } from './core/store.js';
import { registerSW } from './core/pwa.js';
renderHome(document.getElementById('app'), store.isDone);
registerSW('./');
