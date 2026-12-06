import { renderHome } from './home.js';
import { store } from './core/store.js';
renderHome(document.getElementById('app'), store.isDone);
