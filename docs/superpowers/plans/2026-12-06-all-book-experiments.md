# كل تجارب الكتاب — خطة التنفيذ (الخطة ٣)

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Every experiment in `docs/book-experiments.md` marked ⬜ or 🟡 becomes simulated: 3 existing labs completed, 19 new labs.

**Architecture:** Same as Plan 1: `src/labs/<id>/{model,content,view}.js` + `labs/<id>/index.html`, registered in `src/labs/registry.js`. Pure model tested with `node:test`; view checked in the browser at 375×812 and 812×375. One lab may hold several book activities as tabs (like the optics bench).

**Spec:** `docs/superpowers/specs/2026-12-06-science-lab-design.md`; the book table in `docs/book-experiments.md` replaces spec §8.

## Global Constraints

- No tashkeel in any visible text (user decision 2026-12-06).
- The lab shows only what the book teaches (spec «الوفاء للكتاب»): book terms, no numbers or laws the book does not give.
- Every lab: predict → try (2–4 goals, each one a book step) → conclude → star; `onTry` re-counts the starting state; `reset` restores every control.
- Phone first, touch targets ≥ 44 px, taps preferred over precise drags.
- No copying of PhET/Labster/PraxiLabs/Gizmos/VLab art, code or text.
- Each lab: commit `feat(lab): <name>`; push; Pages deploy green.

## Review Focus

1. Each lab's goals can all be reached by taps alone on a phone. → each lab's browser check.
2. «أعد التجربة» after the star reaches every goal again. → each lab's browser check.
3. Rotating mid-lab keeps state. → each lab's browser check.
4. Degenerate inputs (zero, max, same value twice) never give NaN in the view. → each model test.
5. Registry order follows the book (intro, then chapters 1–11). → `tests/registry.test.mjs`.

---

## Tasks

| # | Lab id | Book (chapter · pages) | Predict | Goals (book steps) | Conclude |
|---|---|---|---|---|---|
| 1 | `g6-sci-lever` (+) | ٧ · 137 الاستقصاء | — | add goal: «جرب ساقا أطول وأقصر» (length chips) | — |
| 2 | `g6-sci-conductors` (+) | ٨ · 153 الاستقصاء | — | add «ماء الحنفية» to materials (dim glow, conductor) | — |
| 3 | `g6-sci-optics` (+) | ٩ · 169 | — | tab «المرآة»: plane mirror shows name reversed, same size, upright; concave mirror image | — |
| 4 | `g6-sci-circuit` | ٨ · 147, 158 | two bulbs on one switch: do both light? | close circuit · open by removing battery · two bulbs light together · two batteries brighter | what makes the bulb brighter? |
| 5 | `g6-sci-light-shadow` | ٩ · 163, 165 | can light pass through a book? | sort 6 materials transparent/translucent/opaque · colored glass · move ball: shadow grows/shrinks | why does a shadow form? |
| 6 | `g6-sci-air-gases` | ١١ · 195, 197 | candle under a glass: keeps burning? | cover candle · bigger glass burns longer · cold bottle collects drops | which gas helps burning? |
| 7 | `g6-sci-galaxies` | ١١ · 201, 203 | scattered filings look like? | magnet oval motion · fast circular motion · dough rises, beads spread | the universe expands? |
| 8 | `g6-sci-plates` | ١٠ · 179, 182 | is every plate land? | assemble plate map · land and ocean plates · push two plates → mountain | what happens when plates converge? |
| 9 | `g6-sci-quakes` | ١٠ · 185, 188 | cork pieces pushed: smooth slide? | push until sudden slip · different directions · seismograph line | what causes an earthquake? |
| 10 | `g6-sci-reaction` | ٦ · 113, 116 | heated sugar stays sugar? | melt · drops on cold glass · black carbon · apple browns · electrolysis bubbles | signs of a chemical reaction |
| 11 | `g6-sci-equation` | ٦ · 119, 121 | where do products go? | bear head: reactants/products · arrow card · H2+O2→water · Na+Cl | where is energy written? |
| 12 | `g6-sci-atom` | ٥ · 97, 100 | can foil be cut forever? | cut until atom · iron vs filings · build hydrogen atom | smallest part of an element |
| 13 | `g6-sci-molecule` | ٥ · 103, 106 | two same balls make? | same-atom molecule · different-atom molecule · HCl | element or compound? |
| 14 | `g6-sci-nerves` | ٣ · 53 | no wire: does bulb light? | close circuit · open · bulb + fan together | brain = battery, nerves = wires |
| 15 | `g6-sci-skeleton` | ٣ · 59 | walnut without shell? | hit walnut with/without shell · chicken vs human bones | skull protects the brain |
| 16 | `g6-sci-muscles` | ٣ · 67, 69 | arm bends when muscle? | bend (contract/relax) · add outer band · muscle shapes | muscles work in pairs |
| 17 | `g6-sci-sound` | ٤ · 77 | sound under water? | strike tuning fork · vibration seen · under water | sound comes from vibration |
| 18 | `g6-sci-seeds` | ١ · 19, 21 | what comes out first? | day by day stages · other seeds · canned vs fresh | stages of germination |
| 19 | `g6-sci-vegetative` | ١ · 25, 28 | potato piece without bud? | tuber sprouts · cut pieces · onion bulb | vegetative reproduction |
| 20 | `g6-sci-cuttings` | ٢ · 35, 37 | cutting of 20 cm roots? | measure and cut · plant · graft orange on bitter orange | artificial reproduction |
| 21 | `g6-sci-offshoot` | ٢ · 41 | where does an offshoot grow? | find offshoot · separate · plant and water | offshoot = side growth |
| 22 | `g6-sci-generator` | تمهيد · 7, 11 | faster wind = brighter? | fan on generator · wind speed · water wheel | scientific method steps |

Per task, the same five steps:

- [ ] **Step 1: Read the book pages** (`studio/grade6-books/ocr_sci.txt` + `ocr_scix.txt`) and write `content.js` from them.
- [ ] **Step 2: Failing model test** `tests/<short>.test.mjs` for the model's pure functions (state → outcome, degenerate inputs).
- [ ] **Step 3: Implement** `model.js`, `view.js`, page, registry entry; `npm test` green.
- [ ] **Step 4: Browser check** 375×812 + 812×375: all goals by taps, conclude, star, replay, rotate.
- [ ] **Step 5: Commit, push, deploy**; mark the rows ✅ in `docs/book-experiments.md`.
