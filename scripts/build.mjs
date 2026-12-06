// بناء «مختبر علوم» بلا أي اعتماديات:
//   dist/web  نسخة الويب (PWA) مع sw.js يخزّن كل الملفات للعمل دون اتصال.
//   dist/app  ملف HTML واحد لكل تجربة لتطبيق «علمني» (كل شيء مضمَّن، بلا طلبات خارجية ولا عامل خدمة).
// الاستعمال: node scripts/build.mjs [outDir=dist]
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WEB_ENTRIES = ['index.html', 'manifest.webmanifest', 'labs', 'src', 'assets'];
const SKIP = new Set(['.DS_Store']);

const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true }))
  .filter((e) => !SKIP.has(e.name))
  .map((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])))).flat();
const posix = (p) => p.split(sep).join('/');

function version() {
  try { return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT }).toString().trim(); }
  catch { return `dev-${Date.now().toString(36)}`; }
}

// ── الويب
async function buildWeb(out) {
  await mkdir(out, { recursive: true });
  for (const e of WEB_ENTRIES) {
    await cp(join(ROOT, e), join(out, e), { recursive: true, filter: (src) => !SKIP.has(src.split(sep).pop()) });
  }
  const files = (await walk(out)).map((f) => posix(relative(out, f))).sort();
  const dirs = ['./', ...files.filter((f) => /^labs\/[^/]+\/index\.html$/.test(f)).map((f) => f.replace(/index\.html$/, ''))];
  await writeFile(join(out, 'sw.js'), swSource(`science-lab-${version()}`, [...dirs, ...files]));
}

function swSource(cache, files) {
  return `// مولَّد من scripts/build.mjs — لا تعدّله يدويًا.
const CACHE = '${cache}';
const FILES = ${JSON.stringify(files)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('science-lab-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(req); }
    catch { return (await c.match(new URL('index.html', self.registration.scope).href)) || Response.error(); }
  }));
});
`;
}

// ── حزمة وحدات ES بسيطة: كل وحدة داخل دالة، والترتيب حسب الاعتماد.
const IMPORT_RE = /^[ \t]*import\s+([^;'"]+?)\s+from\s+['"]([^'"]+)['"];?[ \t]*$/gm;

function importBinding(clause, ref) {
  const c = clause.trim();
  const ns = c.match(/^\*\s+as\s+([\w$]+)$/);
  if (ns) return `const ${ns[1]} = ${ref};`;
  const named = c.match(/^\{([^}]*)\}$/);
  if (named) {
    const parts = named[1].split(',').map((x) => x.trim()).filter(Boolean)
      .map((x) => x.replace(/^([\w$]+)\s+as\s+([\w$]+)$/, '$1: $2'));
    return `const { ${parts.join(', ')} } = ${ref};`;
  }
  if (/^[\w$]+$/.test(c)) return `const ${c} = ${ref}.default;`;
  throw new Error(`unsupported import: ${c}`);
}

async function bundle(entryCode, entryFile) {
  const mods = new Map(); // abs path → { id, code }
  const order = [];
  async function load(file, codeOverride) {
    if (mods.has(file)) return mods.get(file);
    const rec = { id: mods.size, code: '' };
    mods.set(file, rec);
    let src = codeOverride ?? await readFile(file, 'utf8');
    const deps = [];
    src = src.replace(IMPORT_RE, (_, clause, spec) => {
      const dep = resolve(dirname(file), spec);
      deps.push(dep);
      return `\u0000${deps.length - 1}\u0000${clause}`;
    });
    const depRecs = [];
    for (const d of deps) depRecs.push(await load(d));
    src = src.replace(/\u0000(\d+)\u0000(.*)/g, (_, i, clause) => importBinding(clause, `__m[${depRecs[i].id}]`));
    if (/^\s*import\b/m.test(src) || /\bimport\s*\(/.test(src)) throw new Error(`unhandled import in ${file}`);
    if (/^\s*export\s*\{/m.test(src)) throw new Error(`unsupported export list in ${file}`);
    const names = [];
    src = src.replace(/^export\s+(async\s+function|function|const|let|class)\s+([\w$]+)/gm, (_, kind, name) => { names.push(name); return `${kind} ${name}`; });
    let hasDefault = false;
    src = src.replace(/^export\s+default\s+/m, () => { hasDefault = true; return 'const __default = '; });
    if (/^\s*export\b/m.test(src)) throw new Error(`unhandled export in ${file}`);
    const ret = [...names, ...(hasDefault ? ['default: __default'] : [])].join(', ');
    rec.code = `// ${posix(relative(ROOT, file))}\n__m[${rec.id}] = (() => {\n${src}\nreturn { ${ret} };\n})();`;
    order.push(rec);
    return rec;
  }
  await load(entryFile, entryCode);
  return `(() => {\n'use strict';\nconst __m = [];\n${order.map((r) => r.code).join('\n')}\n})();`;
}

// ── CSS مع الخطوط مضمَّنة
async function inlineCss(file) {
  const css = await readFile(file, 'utf8');
  const parts = [];
  let last = 0;
  for (const m of css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
    parts.push(css.slice(last, m.index));
    const ref = m[2];
    if (ref.startsWith('data:') || ref.startsWith('#')) parts.push(m[0]);
    else {
      const buf = await readFile(resolve(dirname(file), ref));
      const type = ref.endsWith('.woff2') ? 'font/woff2' : ref.endsWith('.svg') ? 'image/svg+xml' : 'application/octet-stream';
      parts.push(`url(data:${type};base64,${buf.toString('base64')})`);
    }
    last = m.index + m[0].length;
  }
  parts.push(css.slice(last));
  return parts.join('');
}

async function buildApp(out, LABS) {
  await mkdir(out, { recursive: true });
  const css = (await inlineCss(join(ROOT, 'src/core/tokens.css'))) + '\n' + (await inlineCss(join(ROOT, 'src/core/frame.css')));
  for (const lab of LABS) {
    const page = await readFile(join(ROOT, 'labs', lab.id, 'index.html'), 'utf8');
    const title = page.match(/<title>([^<]*)<\/title>/)[1];
    const entryFile = join(ROOT, 'labs', lab.id, '__app_entry.js');
    const entry = [
      "import { createLab } from '../../src/core/frame.js';",
      `import content from '../../src/labs/${lab.id}/content.js';`,
      `import { mount } from '../../src/labs/${lab.id}/view.js';`,
      "createLab({ root: document.getElementById('app'), content, mount });",
    ].join('\n');
    const js = (await bundle(entry, entryFile)).replace(/<\/script/gi, '<\\/script');
    const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#18314B">
<title>${title}</title>
<style>
${css}
</style>
</head>
<body>
<div id="app"></div>
<script>
${js}
</script>
</body>
</html>
`;
    await writeFile(join(out, `${lab.id}.html`), html);
  }
  const manifest = LABS.map((l) => ({ id: l.id, title: l.title, chapter: l.chapter, chapterTitle: l.chapterTitle, lesson: l.lesson, file: `${l.id}.html` }));
  await writeFile(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}

export async function build(outDir = join(ROOT, 'dist')) {
  const out = resolve(outDir);
  const { LABS } = await import(pathToFileURL(join(ROOT, 'src/labs/registry.js')).href);
  await rm(join(out, 'web'), { recursive: true, force: true });
  await rm(join(out, 'app'), { recursive: true, force: true });
  await buildWeb(join(out, 'web'));
  await buildApp(join(out, 'app'), LABS);
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = await build(process.argv[2]);
  console.log(`built ${posix(relative(process.cwd(), out)) || '.'}/web and /app`);
}
