import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { LABS } from '../src/labs/registry.js';

let out;
const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true })).map((e) =>
  e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))).flat();

before(async () => {
  out = await mkdtemp(join(tmpdir(), 'science-lab-build-'));
  const { build } = await import('../scripts/build.mjs');
  await build(out);
  process.on('exit', () => rm(out, { recursive: true, force: true }));
});

test('sw precache lists every built file', async () => {
  const web = join(out, 'web');
  const sw = await readFile(join(web, 'sw.js'), 'utf8');
  const listed = JSON.parse(sw.match(/const FILES = (\[.*\]);/)[1]);
  const files = (await walk(web)).map((f) => relative(web, f).split(sep).join('/')).filter((f) => f !== 'sw.js');
  for (const f of files) assert.ok(listed.includes(f), `missing from precache: ${f}`);
  assert.match(sw, /const CACHE = 'science-lab-[\w-]+';/);
  assert.ok(files.includes('index.html') && files.includes('manifest.webmanifest'));
  for (const l of LABS) assert.ok(files.includes(`labs/${l.id}/index.html`));
});

test('app files are single, self-contained pages', async () => {
  const app = join(out, 'app');
  for (const l of LABS) {
    const html = await readFile(join(app, `${l.id}.html`), 'utf8');
    assert.doesNotMatch(html, /src="http/);
    assert.doesNotMatch(html, /\bimport\s[^;]*?from\s*['"]/);
    assert.doesNotMatch(html, /\bimport\s*\(/);
    assert.doesNotMatch(html, /<link rel="stylesheet" href=/);
    assert.doesNotMatch(html, /url\((?!['"]?data:|#)/, 'every css url is inlined');
    assert.doesNotMatch(html, /serviceWorker/);
    assert.match(html, new RegExp(`"id":"${l.id}"|id: '${l.id}'`));
  }
});

test('app manifest lists the four labs', async () => {
  const list = JSON.parse(await readFile(join(out, 'app', 'manifest.json'), 'utf8'));
  assert.deepEqual(list.map((x) => x.id), LABS.map((l) => l.id));
  for (const x of list) {
    assert.equal(x.file, `${x.id}.html`);
    assert.ok(x.title && x.chapter);
  }
});
