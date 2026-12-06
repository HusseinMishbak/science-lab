# مختبر علوم — خطة البناء 1: تطبيق الويب وأول أربع تجارب

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A public `science-lab` repository: an offline PWA on GitHub Pages with a shared lab frame and four grade 6 science experiments, plus a build that emits one self-contained HTML file per experiment for «علمني».

**Architecture:** Plain HTML/CSS/ES modules, no framework and no runtime dependencies. Each experiment = pure model (`model.js`, unit-tested with `node --test`) + view (`view.js`, SVG/Canvas) + text (`content.js`), mounted into one shared frame that runs the predict → try → conclude stages. `scripts/build.mjs` writes `dist/web` (Pages) and `dist/app/<labId>.html` (inlined, for WebView).

**Tech Stack:** HTML5, CSS, JavaScript ES2022 modules, SVG, Canvas 2D, Pointer Events, Service Worker, Node 20+ (`node --test`, build script), GitHub Actions + Pages, `gh` CLI.

**Spec:** `docs/superpowers/specs/2026-12-06-science-lab-design.md`

Plan 2 (separate, after this one): «علمني» integration — `react-native-webview`, `src/app/lab/[id].tsx`, lesson card, subject card, `labsDone`, iPhone dev build and Android test APK.

## Global Constraints

- All UI text Arabic, full tashkeel, book terms (see per-lab facts below). `<html lang="ar" dir="rtl">`.
- Colours: navy `#18314B`, emerald `#287C69`, apricot `#F2A65A`, ivory `#FFF9EF`. Text contrast ≥ 4.5:1. Colour never the only signal.
- Font: Noto Sans Arabic 400/600/700, OFL, self-hosted woff2 in `assets/fonts/` with its `OFL.txt`.
- Layout: portrait (aspect < 1) = stage on top, controls below, works at 375 px wide; landscape (aspect ≥ 1) = stage right, controls left. Chosen by `matchMedia('(min-aspect-ratio: 1/1)')`, re-laid out live on rotate.
- Stage interaction: Pointer Events, `touch-action: none` on the stage only; page still scrolls outside it. Touch targets ≥ 44 px.
- Animation: `requestAnimationFrame`; target 60 fps on a mid Android phone; no layout thrash in the frame loop.
- No audio. No network after first load. No analytics. No copied book art or text from PhET/Labster/PraxiLabs/Gizmos/VLab.
- An experiment never shows more than the book teaches (facts below are the ceiling).
- Repo is public: no secrets, no book PDFs or page scans. No LICENSE file (all rights reserved); README says so.
- Progress: `localStorage` key `science-lab:v1` → `{ "<labId>": "<ISO date done>" }`.
- In-app bridge: when `window.ReactNativeWebView` exists, on completion post `JSON.stringify({ type: "lab:complete", labId })`.

### Book facts (ceiling for each lab)

- **الكتلة والوزن (g6-sci-mass-weight):** الكتلة مقدار ما في الجسم من مادة، ثابتة في كل مكان (وادٍ، قمة جبل، سطح القمر)، تُقاس بالميزان ذي الكفتين. الوزن قوة جذب الأرض للجسم نحو الأسفل، يُقاس بالميزان النابضي (خطاف علوي، نابض حلزوني، تدريجات، خطاف سفلي)، يُعلَّق عمودياً، ولكل ميزان نابضي حدّ؛ تجاوزه يشوّه النابض. الوزن يقل كلما ابتعد الجسم عن مركز الأرض، وعلى القمر أقل لأن كتلة الأرض أكبر. لا وحدة نيوتن ولا أرقام للوزن: القراءة تدريجات فقط.
- **العتلة (g6-sci-lever):** آلة بسيطة تقلل القوة المبذولة وتوفر الوقت. أجزاؤها: الساق، المرتكز، المقاومة، القوة. النوع الأول: المرتكز بين القوة والمقاومة (لعبة التوازن، الميزان ذو الكفتين). الثاني: المقاومة بين القوة والمرتكز (عربة الحمل ذات العجلة الواحدة). الثالث: القوة بين المقاومة والمرتكز (كابسة الورق). لا قانون عزوم ولا معادلة: القوة المطلوبة مقياس مرئي فقط.
- **الموصلة والعازلة (g6-sci-conductors):** الدارة المغلقة: مصباح، مفتاح، بطارية، أسلاك. موصلة: النحاس، الألمنيوم، الحديد، الفضة، الذهب (الفلزات). عازلة: المطاط، البلاستيك، الخزف، الفخار، الزجاج، الخشب. السبب: الإلكترونات الحرة في الموصل.
- **المرايا والعدسات (g6-sci-optics):** المرآة المستوية: بُعد الصورة يساوي بُعد الجسم. المقعرة: السطح العاكس داخلي (أطباء الأسنان، تركيز أشعة الشمس). المحدبة: السطح العاكس خارجي، مجال رؤية أوسع (جانبا السيارة). العدسة اللامّة (المحدبة): تجمع الأشعة في نقطة واحدة، وسطها أسمك، تكبّر. المفرّقة (المقعرة): تفرّق الأشعة، وسطها أرق، نظارات قصر البصر. صفات الصورة في العدسة المحدبة تختلف بموقع الجسم (مصباح، حاجز بشق، ورقة بيضاء). الصفات تُعرض كلمات: مكبّرة/مصغّرة، مقلوبة/معتدلة، تظهر على الورقة/لا تظهر. لا بُعد بؤري مرقّم ولا معادلة عدسات.

## Review Focus

1. Dragging on the stage on a phone must not scroll the page; scrolling outside the stage must still work. → Task 2 test `stage blocks touch scroll`.
2. Rotating the phone mid-experiment must keep the stage state and re-lay out. → Task 2 test `layout switches on aspect change keeps state`.
3. Reopening a finished lab keeps its star and lets the child repeat it from «توقّع». → Task 2 test `done lab reopens at predict and keeps star`.
4. Degenerate positions: lever effort on the fulcrum, lamp exactly at the lens focus. No NaN/Infinity reaches the view. → Tasks 4 and 6 model tests.
5. Second visit offline loads every page and lab. → Task 7 test `sw precache lists every built file`.

---

## File Structure

```
science-lab/
  index.html                      home: chapters → lab cards with stars
  labs/<labId>/index.html         thin page: loads frame + that lab
  src/core/tokens.css             colours, font-face, spacing
  src/core/frame.css              header, stage bar, panels, two layouts
  src/core/frame.js               createLab(): stages, goals, done, layout
  src/core/store.js               progress in localStorage
  src/core/bridge.js              postMessage to «علمني»
  src/core/controls.js            slider, draggable, readout, reset button
  src/labs/registry.js            list of labs: id, chapter, lesson, title, path
  src/labs/<labId>/content.js     Arabic text: predict, task, goals, conclude
  src/labs/<labId>/model.js       pure science model
  src/labs/<labId>/view.js        mount(stage, panel, api)
  assets/fonts/                   Noto Sans Arabic woff2 + OFL.txt
  assets/icons/                   PWA icons 192/512 + maskable
  manifest.webmanifest
  sw.js                           generated precache list (by build)
  scripts/build.mjs               dist/web + dist/app
  scripts/serve.mjs               static dev server
  tests/*.test.mjs                node --test
  .github/workflows/pages.yml
  package.json                    scripts only, no dependencies
  README.md
```

Lab ids: `g6-sci-mass-weight`, `g6-sci-lever`, `g6-sci-conductors`, `g6-sci-optics`.

---

### Task 1: Repository, tokens, home page

**Files:**
- Create: `package.json`, `README.md`, `.gitignore` (`dist/`, `node_modules/`, `.DS_Store`), `scripts/serve.mjs`, `src/core/tokens.css`, `src/labs/registry.js`, `index.html`, `assets/fonts/*`, `tests/registry.test.mjs`

**Interfaces:**
- Produces: `export const LABS: Array<{ id: string, chapter: number, chapterTitle: string, lesson: string, title: string, icon: string, path: string }>` in `src/labs/registry.js`; `npm test` = `node --test tests/`; `npm run serve` = `node scripts/serve.mjs` on port 5173.

- [ ] **Step 1:** `git init` in `~/Developer/science-lab` (spec and plan already there).
- [ ] **Step 2: Write failing test** `tests/registry.test.mjs`: `LABS` has exactly the four ids above; every `path === "labs/" + id + "/"`; chapters are 7, 7, 8, 9; titles are «الْمِيزَانُ النَّابِضِيُّ فِي الْكَوَاكِبِ», «تَوَازُنُ الْعَتَلَةِ», «فَاحِصُ التَّوْصِيلِ», «مِنْضَدَةُ الْبَصْرِيَّاتِ».
- [ ] **Step 3:** Run `npm test`. Expected: FAIL, module not found.
- [ ] **Step 4:** Implement `registry.js`; download Noto Sans Arabic 400/600/700 woff2 + `OFL.txt` from the Google Fonts GitHub repo (`google/fonts`, `ofl/notosansarabic`) into `assets/fonts/`; write `tokens.css`; write `index.html` that renders chapters → cards from `LABS` with star from `store.js` (Task 2, until then no stars); `serve.mjs` static server with correct MIME for `.js .css .woff2 .webmanifest .svg`.
- [ ] **Step 5:** Run `npm test`. Expected: PASS.
- [ ] **Step 6: Commit** `feat: repo skeleton, tokens, lab registry and home page`.

### Task 2: Shared lab frame

**Files:**
- Create: `src/core/frame.js`, `src/core/frame.css`, `src/core/store.js`, `src/core/bridge.js`, `src/core/controls.js`, `tests/store.test.mjs`, `tests/frame.test.mjs`

**Interfaces:**
- Produces:
  - `store.isDone(labId: string): boolean`, `store.markDone(labId: string): void`, `store.all(): Record<string,string>`; `createStore(storage)` factory used by tests with a fake storage.
  - `bridge.complete(labId: string): void`.
  - `createLab({ root: HTMLElement, content: LabContent, mount: (stage: SVGSVGElement, panel: HTMLElement, api: LabApi) => { reset(): void, relayout?(landscape: boolean): void } }): { stage(): "predict"|"try"|"conclude"|"done" }`
  - `LabContent = { id, title, predict: { ask, options: string[], answer: number, why: string }, task: string, goals: Array<{ id: string, text: string }>, conclude: { ask, options: string[], answer: number, why: string } }`
  - `LabApi = { goal(id: string): void, isTry(): boolean }` — the «استنتج» stage unlocks only when every goal id is reached.
  - `controls.slider({ label, min, max, step, value, onInput }): HTMLElement`, `controls.draggable(el: SVGElement, { axis: "x"|"y"|"xy", bounds, onMove, onEnd })`, `controls.readout(label): { el, set(text) }`, `controls.resetButton(onClick)`.
- Stage flow: predict (choose; wrong answer shows `why` and still continues: prediction is not graded) → try (task card + goal checklist ✓) → conclude (wrong answer shows `why`, retry until right) → done (star, `store.markDone`, `bridge.complete`, buttons «أعد التجربة» and «المختبر»).

- [ ] **Step 1: Write failing tests** in `tests/store.test.mjs`: `markDone` then `isDone` true; `all()` returns ISO date; corrupted JSON in storage → `all()` returns `{}` and does not throw.
- [ ] **Step 2: Write failing tests** in `tests/frame.test.mjs` using a minimal DOM shim (write `tests/helpers/dom.mjs` exposing `document`, `matchMedia` stub with a settable aspect, and a fake `localStorage`): `predict → try after any option`; `conclude locked until all goals`; `wrong conclude shows why and stays`; `done lab reopens at predict and keeps star`; `layout switches on aspect change keeps state` (calls `relayout(true)` once, `reset` not called); `stage blocks touch scroll` (stage has `touch-action: none` style, panel does not).
- [ ] **Step 3:** Run `npm test`. Expected: FAIL.
- [ ] **Step 4:** Implement the five core files. `frame.css` holds both layouts under `@media (min-aspect-ratio: 1/1)`; stage bar shows the three stages with the current one highlighted by colour and an icon.
- [ ] **Step 5:** Run `npm test`. Expected: PASS.
- [ ] **Step 6:** Make `index.html` show a star on done cards. Commit `feat: shared lab frame, progress store and app bridge`.

### Task 3: Lab — الميزان النابضي في الكواكب (`g6-sci-mass-weight`)

**Files:** Create `src/labs/g6-sci-mass-weight/{content,model,view}.js`, `labs/g6-sci-mass-weight/index.html`, `tests/mass-weight.test.mjs`

**Interfaces:**
- Produces in `model.js`:
  - `PLACES = { valley, mountain, moon }`, each `{ name: string, pull: number }` with pull `1`, `0.999`, `0.165`.
  - `springStretch(massKg: number, place: string, capacityKg = 10): { marks: number, overloaded: boolean }`. `marks` = graduations shown (0–10), `= min(10, massKg * pull)`; `overloaded` when `massKg * pull > capacityKg`.
  - `panBalanceTilt(leftKg: number, rightKg: number): number` in −1…1, `0` when equal, independent of place.
- View: object (bag of sand of mass 2/4/6/8/12 kg chosen by chips) hangs on the spring balance; place switcher (وادٍ / قمّة جبل / سطح القمر) with scenery; next to it a two-pan balance with the same object and draggable kg weights. Overloaded spring visibly bends and turns its reading area apricot with the text «تَجَاوَزْتَ حَدَّ الْمِيزَانِ».
- Goals: `same-mass` (balanced pans in two different places), `less-on-moon` (weighed on moon after valley), `overload` (overloaded once).

- [ ] **Step 1: Failing tests:** `springStretch(6,"valley").marks === 6`; moon marks < valley marks for same mass; mountain marks < valley marks and > moon marks; `springStretch(12,"valley").overloaded === true` and `.marks === 10`; `panBalanceTilt(6,6) === 0` regardless of place; `panBalanceTilt(8,4) > 0`; mass 0 → marks 0, not NaN.
- [ ] **Step 2:** Run tests. Expected: FAIL.
- [ ] **Step 3:** Implement model, content (predict: «إِذَا نَقَلْنَا الْكِيسَ إِلَى سَطْحِ الْقَمَرِ، فَإِنَّ كُتْلَتَهُ…» options تزيد / تقل / لا تتغير, answer 2; conclude: «لِمَاذَا يَقِلُّ وَزْنُ الْجِسْمِ عَلَى سَطْحِ الْقَمَرِ؟» answer «لِأَنَّ قُوَّةَ جَذْبِ الْقَمَرِ أَقَلُّ مِنْ قُوَّةِ جَذْبِ الْأَرْضِ»), view, page.
- [ ] **Step 4:** Run tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(lab): spring balance on the moon (mass and weight)`.

### Task 4: Lab — توازن العتلة (`g6-sci-lever`)

**Files:** Create `src/labs/g6-sci-lever/{content,model,view}.js`, `labs/g6-sci-lever/index.html`, `tests/lever.test.mjs`

**Interfaces:**
- Produces in `model.js` (positions along the bar 0…1):
  - `forceNeeded({ fulcrum, load, effort, loadWeight }): number | null` = `loadWeight * |load − fulcrum| / |effort − fulcrum|`; `null` when `|effort − fulcrum| < 0.02`.
  - `leverType({ fulcrum, load, effort }): 1 | 2 | 3` — middle one is fulcrum → 1, load → 2, effort → 3.
  - `EXAMPLES = [{ name: "لُعْبَةُ التَّوَازُنِ", type: 1 }, { name: "الْمِيزَانُ ذُو الْكِفَّتَيْنِ", type: 1 }, { name: "عَرَبَةُ الْحِمْلِ ذَاتُ الْعَجَلَةِ الْوَاحِدَةِ", type: 2 }, { name: "كَابِسَةُ الْوَرَقِ", type: 3 }]`.
- View: wooden bar; draggable triangle المرتكز, draggable box المقاومة, draggable hand القوة; a vertical force meter (no numbers, coloured fill + words قليلة / متوسطة / كبيرة) and a label naming the lever type; when effort sits on the fulcrum the meter shows «لَا يُمْكِنُ الرَّفْعُ». Second part: drag each example picture to type 1/2/3 bins.
- Goals: `less-force` (force meter below half the load), `all-types` (made type 1, 2 and 3), `examples` (all four sorted right).

- [ ] **Step 1: Failing tests:** fulcrum 0.5, load 0.2, effort 0.8 → force equals loadWeight and type 1; fulcrum 0.4 nearer load 0.2, effort 0.9 → force < loadWeight; type 2 for `{fulcrum:0, load:0.5, effort:1}`; type 3 for `{fulcrum:0, effort:0.5, load:1}`; effort === fulcrum → `null`.
- [ ] **Step 2:** Run tests. Expected: FAIL.
- [ ] **Step 3:** Implement model, content (predict: «إِذَا قَرَّبْنَا الْمُرْتَكَزَ مِنَ الْمُقَاوَمَةِ، فَإِنَّ الْقُوَّةَ اللَّازِمَةَ لِرَفْعِهَا…» answer تقل; conclude: «مَا فَائِدَةُ الْعَتَلَةِ؟» answer «تُقَلِّلُ الْقُوَّةَ الْمَبْذُولَةَ وَتُوَفِّرُ الْوَقْتَ»), view, page.
- [ ] **Step 4:** Run tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(lab): lever balance and lever types`.

### Task 5: Lab — فاحص التوصيل (`g6-sci-conductors`)

**Files:** Create `src/labs/g6-sci-conductors/{content,model,view}.js`, `labs/g6-sci-conductors/index.html`, `tests/conductors.test.mjs`

**Interfaces:**
- Produces in `model.js`:
  - `MATERIALS: Array<{ id, name, object, conductor: boolean }>` — exactly: نحاس (سلك), ألمنيوم (ورقة ألمنيوم), حديد (مسمار), فضة (ملعقة), ذهب (خاتم) → true; مطاط (ممحاة), بلاستيك (مسطرة), خزف (فنجان), فخار (جرة صغيرة), زجاج (كأس), خشب (قلم خشبي) → false.
  - `circuitLit({ switchClosed: boolean, gap: string | null }): boolean` — true only when switch closed and gap material conducts.
- View: battery, switch (tap to toggle), bulb with glow, two clips with a gap; drag an object into the gap; a two-column table (موصلة / عازلة) fills as objects are tested. When lit, small electrons flow along the wire (Canvas) — only through conductors.
- Goals: `closed-circuit` (lit once), `six-tested` (≥ 6 materials tested, both kinds), `switch-off` (opened the switch while a conductor is in the gap and saw the bulb go out).

- [ ] **Step 1: Failing tests:** 11 materials, 5 conductors; copper + closed → true; copper + open → false; glass + closed → false; empty gap → false; unknown id → false, no throw.
- [ ] **Step 2:** Run tests. Expected: FAIL.
- [ ] **Step 3:** Implement model, content (predict: «هَلْ يُضِيءُ الْمِصْبَاحُ إِذَا وَضَعْنَا مِسْطَرَةً بِلَاسْتِيكِيَّةً فِي الْفَجْوَةِ؟» answer لا; conclude: «لِمَاذَا يَسْرِي التَّيَّارُ فِي الْمُوَصِّلِ؟» answer «لِأَنَّ فِيهِ إِلِكْتِرُونَاتٍ حُرَّةً»), view, page.
- [ ] **Step 4:** Run tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(lab): conductivity tester`.

### Task 6: Lab — منضدة البصريات (`g6-sci-optics`)

**Files:** Create `src/labs/g6-sci-optics/{content,model,view}.js`, `labs/g6-sci-optics/index.html`, `tests/optics.test.mjs`

**Interfaces:**
- Produces in `model.js`:
  - `DEVICES = ["plane-mirror", "concave-mirror", "convex-mirror", "convex-lens", "concave-lens"]` with Arabic names from the book facts.
  - `parallelRays(device): "meet" | "spread" | "reflect-same"` — convex lens and concave mirror meet; concave lens and convex mirror spread; plane mirror reflect-same.
  - `convexLensImage(objectDist: number, focal = 1): { onPaper: boolean, enlarged: boolean | null, inverted: boolean | null, imageDist: number | null }` — `objectDist > focal`: on paper, inverted, enlarged when `objectDist < 2*focal`; `objectDist <= focal + 0.02`: `{ onPaper: false, enlarged: null, inverted: null, imageDist: null }`.
  - `planeMirrorImageDist(objectDist) === objectDist`.
- View: tab 1 «الْأَشِعَّةُ»: pick a device chip; three parallel light rays animate in from the lamp and meet, spread or reflect (Canvas). Tab 2 «الصُّورَةُ»: bench with lamp + slit screen, convex lens (draggable), white paper (draggable); paper shows the slit image sharp only near `imageDist`, with the correct size and upside-down; status words: مكبّرة/مصغّرة، مقلوبة، تظهر/لا تظهر على الورقة. No focal-length numbers or ray diagrams for image formation.
- Goals: `two-lenses` (saw both lens types), `two-mirrors` (saw concave and convex mirror), `sharp-image` (paper image sharp once), `big-and-small` (got an enlarged and a reduced sharp image).

- [ ] **Step 1: Failing tests:** `parallelRays` for all five; `convexLensImage(3)` on paper, inverted, not enlarged; `convexLensImage(1.5)` on paper, enlarged; `convexLensImage(1)` and `(0.5)` → not on paper, all nulls, no Infinity; `planeMirrorImageDist(4) === 4`.
- [ ] **Step 2:** Run tests. Expected: FAIL.
- [ ] **Step 3:** Implement model, content (predict: «مَاذَا تَفْعَلُ الْعَدَسَةُ الْمُحَدَّبَةُ بِالْأَشِعَّةِ السَّاقِطَةِ عَلَيْهَا؟» answer «تُجَمِّعُهَا فِي نُقْطَةٍ وَاحِدَةٍ»; conclude: «لِمَاذَا تُسَمَّى الْعَدَسَةُ الْمُقَعَّرَةُ عَدَسَةً مُفَرِّقَةً؟» answer «لِأَنَّهَا تُفَرِّقُ الْأَشِعَّةَ الضَّوْئِيَّةَ»), view, page.
- [ ] **Step 4:** Run tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(lab): optics bench (mirrors and lenses)`.

### Task 7: PWA, build for web and app, browser check

**Files:** Create `manifest.webmanifest`, `assets/icons/*`, `scripts/build.mjs`, `tests/build.test.mjs`; modify `index.html` and lab pages (manifest link, SW registration only when not inside `ReactNativeWebView`).

**Interfaces:**
- Consumes: `LABS`.
- Produces: `npm run build` → `dist/web/**` (all files + generated `sw.js` with precache list and cache name `science-lab-<short git sha>`), `dist/app/<labId>.html` (CSS, JS modules bundled in order, fonts and SVG inlined as data URIs; no external requests; no service worker) and `dist/app/manifest.json` `[{ id, title, chapter, file }]`.

- [ ] **Step 1: Failing tests** `tests/build.test.mjs` (runs build into a temp dir): `sw precache lists every built file` under `dist/web`; each `dist/app/*.html` has no `src="http`, no `import ` from a path, no `<link rel="stylesheet" href=`; four app files exist; `manifest.json` lists four labs.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement build (Node only, no bundler dependency: resolve the lab's imports in dependency order, strip `import`/`export`, wrap in one IIFE), manifest, icons (navy flask on ivory, made as SVG and rasterised with `sips` to 192/512), SW.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5: Browser check** with the built-in browser on `npm run serve` (serving `dist/web`): no console errors; each lab completes predict → try → conclude → star at 375×812 and at 812×375; rotate mid-lab keeps state; reload offline (stop server) still loads home and a lab; open one `dist/app/*.html` file directly and complete it.
- [ ] **Step 6: Commit** `feat: PWA, offline cache, single-file app builds`.

### Task 8: GitHub and Pages

**Files:** Create `.github/workflows/pages.yml`; modify `README.md` (live link).

- [ ] **Step 1:** `brew install gh`. The user runs `gh auth login` themself (browser login). Then `gh auth status` shows logged in.
- [ ] **Step 2:** Workflow: on push to `main` → `actions/checkout@v4`, `actions/setup-node@v4` (node 20), `npm test`, `npm run build`, `actions/upload-pages-artifact@v3` with `dist/web`, `actions/deploy-pages@v4`; permissions `pages: write`, `id-token: write`.
- [ ] **Step 3:** `gh repo create science-lab --public --source . --push --description "مختبر علوم — محاكاة علوم الصف السادس الابتدائي"`; `gh api -X POST repos/{owner}/science-lab/pages -f build_type=workflow`.
- [ ] **Step 4:** `gh run watch` until the deploy succeeds; open `https://<owner>.github.io/science-lab/` in the built-in browser and complete one lab.
- [ ] **Step 5: Commit** `ci: deploy to GitHub Pages` and push.
