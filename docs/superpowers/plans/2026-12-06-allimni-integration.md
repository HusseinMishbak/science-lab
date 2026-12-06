# مختبر علوم داخل «علمني» — خطة التنفيذ (الخطة ٢)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The four labs open inside «علمني» offline: from their lesson («جَرِّبْ فِي الْمُخْتَبَرِ») and from a «مُخْتَبَرُ الْعُلُومِ» list on the grade-6 science subject screen, with a per-child star store `labsDone`.

**Architecture:** `science-lab` exports one JSON pack (`content/labs/g6-sci-labs.json` in «علمني»): the lab list and each lab's single-file HTML as a string. «علمني» imports it like its lesson packs and shows a lab in `react-native-webview` (`source={{ html }}`), or an `<iframe srcDoc>` on web. The page talks to the app only through the existing bridge messages.

**Tech Stack:** science-lab: Node 22 `node:test`, no deps. «علمني»: Expo SDK 58, expo-router, TypeScript, jest-expo, AsyncStorage, `react-native-webview` (added with `npx expo install`).

**Spec:** `docs/superpowers/specs/2026-12-06-science-lab-design.md` §7.3 (this repo).

## Global Constraints

- Lab completion never touches `levelsDone`, `mastered`, Huda attempts or `isComplete` (spec §7.3). Labs are optional; no lesson is locked or unlocked by them.
- No locks on the lab list (spec §7.3).
- `labsDone`: lab id → first completion time (ms), stored per child profile with AsyncStorage, key `allimni.labs.v1.<profile>`.
- Messages: `{ "type": "lab:complete", "labId" }` marks done; `{ "type": "lab:close", "labId" }` goes back. Anything else is ignored.
- No sound or Huda voice inside labs (spec §7.3).
- App-side labels follow «علمني» style (with tashkeel); the lab pages themselves have none (user decision 2026-12-06).
- Work in a separate git worktree of `~/Developer/allimni-app` on branch `science-lab-integration` from `pilot-5` HEAD: another session is editing `pilot-5`'s working tree. Never touch that tree's uncommitted files. Merge only when the user says so.
- Never install an iOS simulator or Android emulator; builds go to the user's real phones. No store publishing.
- Before any Expo / `react-native-webview` API call, read the SDK 58 docs (`allimni-app/AGENTS.md`).

## Review Focus

1. A message that is not JSON, has another `labId`, or an unknown `type` is ignored without a crash. → Task 2 test `handleLabMessage ignores foreign messages`.
2. Finishing a lab twice keeps the first date and does not re-render a change. → Task 2 test `markLabDone keeps first date`.
3. Switching child profile shows that child's own stars only. → Task 2 test `labs key is per profile`.
4. Android hardware back inside a lab returns to the screen that opened it (lesson or list), not out of the app. → Task 4 browser/phone check.
5. A lab opened on a short landscape phone fits without page scroll of the stage. → Task 5 phone check (frame landscape rule from Plan 1).

---

## File Structure

```
science-lab/
  scripts/export-app.mjs           build + write <allimni>/content/labs/g6-sci-labs.json
  tests/export.test.mjs
allimni-app/ (worktree, branch science-lab-integration)
  content/labs/g6-sci-labs.json    generated pack: { labs: LabInfo[], html: Record<id, string> }
  content/grade-6/g6-sci-c07.json  lessons g6s7l1, g6s7l2 get "lab"
  content/grade-6/g6-sci-c08.json  g6s8l2 gets "lab"
  content/grade-6/g6-sci-c09.json  g6s9l2 gets "lab"
  src/lib/labs.ts                  list, html lookup, labsDone store, message parsing
  src/lib/__tests__/labs.test.ts
  src/components/LabView.tsx       native WebView
  src/components/LabView.web.tsx   iframe srcDoc for web preview
  src/app/lab/[id].tsx             full-screen lab
  src/app/lab/index.tsx            «مختبر العلوم» list
  src/app/lesson/[id].tsx          step-column entry «جَرِّبْ فِي الْمُخْتَبَرِ»
  src/app/subject/[id].tsx         card for subject key sci6
  src/lib/lessons.ts               Lesson.lab?: string
```

---

### Task 1: Export pack from science-lab

**Files:** Create `scripts/export-app.mjs`, `tests/export.test.mjs`; modify `package.json` (script `"export-app": "node scripts/export-app.mjs"`).

**Interfaces:**
- Consumes: `build(outDir)` from `scripts/build.mjs` (produces `app/<id>.html`, `app/manifest.json`).
- Produces: `exportApp(allimniDir: string): Promise<string>` → writes and returns the path `<allimniDir>/content/labs/g6-sci-labs.json` with shape `{ "version": 1, "labs": [{ "id", "title", "chapter", "chapterTitle", "lesson" }], "html": { "<id>": "<!doctype html>…" } }`. CLI: `node scripts/export-app.mjs <allimniDir>`.

- [ ] **Step 1: Failing test** `export writes one pack with every lab`: export into a temp dir; JSON parses; `labs.map(l => l.id)` deep-equals `LABS` ids; each `html[id]` starts with `<!doctype html>`, has no `src="http`, no `<link rel="stylesheet" href=`, no `serviceWorker`; no extra files in `content/labs/`.
- [ ] **Step 2:** `npm test` → FAIL (module missing).
- [ ] **Step 3:** Implement: `build()` into a temp dir, read `app/manifest.json` and the HTML files, write the pack (pretty JSON off: one line per key is fine), remove the temp dir.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Commit** `feat: export the lab pack for «علمني»`.

### Task 2: Worktree, WebView dependency, `labs.ts`

**Files:** worktree `~/Developer/allimni-app-labs` (`git worktree add -b science-lab-integration ../allimni-app-labs pilot-5`, then `npm ci`); `npx expo install react-native-webview`; run `node ~/Developer/science-lab/scripts/export-app.mjs ~/Developer/allimni-app-labs`; create `src/lib/labs.ts`, `src/lib/__tests__/labs.test.ts`.

**Interfaces (produces, `src/lib/labs.ts`):**
- `type LabInfo = { id: string; title: string; chapter: number; chapterTitle: string; lesson: string }`
- `LAB_LIST: LabInfo[]`, `labById(id: string): LabInfo | undefined`, `labHtml(id: string): string | undefined`
- `type LabsDone = Record<string, number>`
- `normalizeLabsDone(v: unknown): LabsDone` — keeps only known lab ids with finite positive numbers.
- `markLabDone(done: LabsDone, id: string, now: number): LabsDone` — returns the same object when already done or id unknown.
- `labsKey(profile: string): string` → `` `allimni.labs.v1.${profile}` ``
- `handleLabMessage(raw: string, labId: string): 'complete' | 'close' | null`
- `useLabsDone(): { done: LabsDone; isDone(id): boolean; markDone(id): void }` — reads `profile` from `useProgress()`, loads on profile change, saves on change.

- [ ] **Step 1: Failing tests** in `labs.test.ts`:
  - `pack lists the four labs`: ids `['g6-sci-mass-weight','g6-sci-lever','g6-sci-conductors','g6-sci-optics']`; `labHtml(id)` non-empty for each.
  - `normalizeLabsDone drops junk`: `{ 'g6-sci-lever': 5, x: 3, 'g6-sci-optics': 'a', 'g6-sci-mass-weight': -1 }` → `{ 'g6-sci-lever': 5 }`; `null` → `{}`.
  - `markLabDone keeps first date`: second call with a later time returns the identical object.
  - `labs key is per profile`: `labsKey('p1') !== labsKey('p2')`.
  - `handleLabMessage ignores foreign messages`: `'nope'`, `'{"type":"lab:complete","labId":"other"}'`, `'{"type":"x","labId":"g6-sci-lever"}'` → `null`; the two valid messages → `'complete'` / `'close'`.
- [ ] **Step 2:** `npx jest src/lib/__tests__/labs.test.ts` → FAIL.
- [ ] **Step 3:** Implement `labs.ts` (import the pack JSON like `content.ts` imports packs).
- [ ] **Step 4:** jest → PASS; `npx tsc --noEmit` clean.
- [ ] **Step 5: Commit** `feat(labs): lab pack, labsDone store and message parsing`.

### Task 3: Link lessons to labs

**Files:** modify `content/grade-6/g6-sci-c07.json` (`g6s7l1` → `"lab": "g6-sci-mass-weight"`, `g6s7l2` → `"g6-sci-lever"`), `c08.json` (`g6s8l2` → `"g6-sci-conductors"`), `c09.json` (`g6s9l2` → `"g6-sci-optics"`); `src/lib/lessons.ts` (`lab?: string` on `Lesson`); test in `src/lib/__tests__/labs.test.ts`.

- [ ] **Step 1: Failing test** `lessons link to existing labs`: collect every lesson with `lab` via `lessonById`; exactly the four pairs above; every `lab` is in `LAB_LIST`; no question removed (each of the four still has `game.levels.length === 3`).
- [ ] **Step 2:** jest → FAIL.
- [ ] **Step 3:** Add the fields (edit JSON by key, keep formatting) and the type.
- [ ] **Step 4:** jest + tsc → PASS.
- [ ] **Step 5: Commit** `content: link four grade-6 science lessons to their labs`.

### Task 4: Lab screens and entry points

**Files:** create `src/components/LabView.tsx`, `src/components/LabView.web.tsx`, `src/app/lab/[id].tsx`, `src/app/lab/index.tsx`; modify `src/app/lesson/[id].tsx`, `src/app/subject/[id].tsx`.

**Interfaces:**
- `LabView({ html, onMessage }: { html: string; onMessage: (raw: string) => void })`. Native: `WebView` with `originWhitelist={['*']}`, `source={{ html }}`, `onMessage={(e) => onMessage(e.nativeEvent.data)}`, `setSupportMultipleWindows={false}`, no zoom. Web: `<iframe srcDoc>` with a script prepended to `<head>` that defines `window.ReactNativeWebView = { postMessage: (m) => parent.postMessage(m, '*') }`; listen to `message` events from that iframe only.
- `lab/[id].tsx`: full screen (`SafeAreaView`, no TopBar; the lab has its own back). `handleLabMessage` → `'complete'` → `markDone(id)`; `'close'` → `router.back()`. Unknown id → «التَّجْرِبَةُ غَيْرُ مَوْجُودَةٍ» + back.
- `lab/index.tsx`: TopBar «🧪 مُخْتَبَرُ الْعُلُومِ»; labs grouped by `chapterTitle`; each card: title, lesson, ⭐ when done; `router.push('/lab/<id>')`. No locks.
- Lesson screen: when `l.lab`, one more entry at the end of the steps column (not numbered, not in `items`): «🧪 جَرِّبْ فِي الْمُخْتَبَرِ», ✓ when `isDone(l.lab)`; `router.push('/lab/<lab>')`.
- Subject screen: when `subject.key === 'sci6'`, a card «🧪 مُخْتَبَرُ الْعُلُومِ — {n} مِنْ ٤» in the side column (landscape) / above the path (portrait); `router.push('/lab')`.

- [ ] **Step 1:** Implement the four files and the two entries.
- [ ] **Step 2:** `npx tsc --noEmit && npx expo lint && npx jest` → clean.
- [ ] **Step 3: Browser check** (web preview of the worktree, landscape 812×375 and portrait 375×812): grade-6 profile → science → card opens list → open optics → complete it → «عودة» returns to the list with ⭐; lesson g6s7l2 shows «جَرِّبْ فِي الْمُخْتَبَرِ» and opens the lever; lesson progress (levels, mastered) unchanged after a lab; switching profile hides the star.
- [ ] **Step 4: Commit** `feat(labs): lab screen, list, lesson and subject entries`.

### Task 5: Builds for the user's phones

- [ ] **Step 1:** Read how earlier builds were made (`release-builds/`, `build-log.txt`, docs) and the SDK 58 docs for `expo run:ios --device` and Android release APK.
- [ ] **Step 2:** iPhone development build to the user's connected iPhone from the worktree.
- [ ] **Step 3:** Android test APK (release variant, installable by hand); report its path and size.
- [ ] **Step 4:** User checks on the phones: lab opens offline (airplane mode), hardware back returns, star appears, landscape fits. Fix what they report.
- [ ] **Step 5:** Ask the user whether to merge `science-lab-integration` into `pilot-5`.
