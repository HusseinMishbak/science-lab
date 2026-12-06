import { LABS } from './labs/registry.js';
import { ICONS } from './core/icons.js';
import { ar } from './core/ar.js';

export function renderHome(root, isDone = () => false) {
  const chapters = [];
  for (const l of LABS) {
    let ch = chapters.find((c) => c.n === l.chapter);
    if (!ch) chapters.push((ch = { n: l.chapter, title: l.chapterTitle, labs: [] }));
    ch.labs.push(l);
  }
  const done = LABS.filter((l) => isDone(l.id)).length;
  root.innerHTML = `
    <header class="home-head">
      <div class="home-logo">${ICONS.flask}</div>
      <div>
        <h1>مختبر علوم</h1>
        <p>تجارب العلوم للصف السادس الابتدائي</p>
      </div>
      <div class="home-stars" aria-label="النجوم">★ <b>${ar(done)}</b> من ${ar(LABS.length)}</div>
    </header>
    <main class="home-main">
      ${chapters.map((c) => `
        <section class="chapter">
          <h2>${c.title}</h2>
          <div class="cards">
            ${c.labs.map((l) => `
              <a class="card${isDone(l.id) ? ' done' : ''}" href="${l.path}">
                <span class="card-icon">${ICONS[l.icon]}</span>
                <span class="card-text"><b>${l.title}</b><small>درس: ${l.lesson}</small></span>
                <span class="card-star" aria-label="${isDone(l.id) ? 'أنجزت' : 'لم تنجز'}">${isDone(l.id) ? '★' : '☆'}</span>
              </a>`).join('')}
          </div>
        </section>`).join('')}
    </main>`;
}
