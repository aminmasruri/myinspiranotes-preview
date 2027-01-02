# Moodle MyInspiraPresentation — Build Specification & Multi-Tool Tracker

This document is the shared specification for **Antigravity**, **Grok Build**, and **Codex** when converting lessons in this repository into standalone **Moodle MyInspiraPresentation** HTML5 packages under `moodle-presentations/`.

---

## 1. Strict Packaging & Security Rules (Non-Negotiable)

Every package lives in `moodle-presentations/<slug>/` and is zipped into `moodle-presentations/<slug>.zip`.

1. **Exactly 4 files at the ZIP root (NO outer folder):**
   - `index.html`
   - `styles.css`
   - `app.js`
   - `inspira.json`
2. **100% self-contained & offline:**
   - **ZERO** external URLs (`http://`, `https://`), CDNs, Google Fonts, external images, or `fetch()` / `XMLHttpRequest` calls.
   - Use system fonts (`system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`) and inline SVG for diagrams/icons.
   - **SVG namespace in JS:** Never hardcode `'http://www.w3.org/2000/svg'` in `app.js` (security scanners flag `http://`). Always derive it at runtime:
     ```js
     const SVG_NS = document.querySelector('svg').namespaceURI;
     ```
   - **Raster lesson assets** (e.g. TEM micrographs, karyograms, cell illustrations in `lessons/.../assets/`): Compress/resize with Python Pillow (`JPEG` quality ~82–84) and embed inline as `data:image/jpeg;base64,...` inside `index.html` so no external image files exist.
3. **Sandbox-safe APIs only:**
   - **NO** `document.cookie`, `localStorage`, `sessionStorage`, `alert()`, `confirm()`, or `window.open()`.
4. **Fixed 16:9 classroom layout (zero page scrolling):**
   - Virtual stage `1600×900` (`#deckStage`) scaled cleanly to fit any viewport via CSS `--stage-scale` updated on `window.resize`.
   - **Borderless flush white canvas:** `html, body, .viewport-shell, .deck-stage` all use `background: #ffffff`, `border: none`, `border-radius: 0`, `box-shadow: none` (so Moodle's own iframe frame never truncates side borders).
   - **No bottom navigation bar:** Do NOT render a `<footer class="deck-footer">` or slide dot strip. Moodle's host controls navigation via the `MessageChannel` bridge (keep keyboard arrow keys `ArrowLeft`/`ArrowRight`/`Home`/`End` as a silent fallback).
   - **Classroom legibility & touch targets:** Large back-row readable text, high contrast, and all interactive buttons at least `56×56 px` (`min-width: 56px; min-height: 56px;`).
   - **Subscript button spacing:** Because `.touch-btn` uses `display: inline-flex; gap: ...`, wrap inline text containing `<sub>`/`<sup>` inside a `<span>` so subscripts don't split into separate flex items.

---

## 2. Required `inspira.json` Schema

Public metadata only — **no extra top-level keys**:

```json
{
  "version": 1,
  "entry": "index.html",
  "aspectRatio": "16:9",
  "slides": [
    { "id": "slide_1", "title": "Lesson Title" },
    { "id": "slide_2", "title": "First Content Slide Title" }
  ]
}
```

- Every `id` must match `^[a-zA-Z0-9_-]{1,64}$`.
- IDs and order must match `data-slide-id="..."` in `index.html` and `slideIds` in `app.js`.

---

## 3. Required v1 `MessageChannel` Bridge (`app.js`)

Every `app.js` must maintain `slideIds`, `currentIndex`, `bridgePort`, and `showSlide(index, requestId)`:

```js
function showSlide(index, requestId) {
  if (index < 0 || index >= slideIds.length) return;
  currentIndex = index;
  // ...toggle .active on slides, toggle stage.classList.toggle('is-title-slide', isTitle), update header...
  if (bridgePort) {
    bridgePort.postMessage({
      protocolVersion: 1,
      type: 'slideChanged',
      slideId: slideIds[currentIndex],
      ...(requestId ? { requestId } : {})
    });
  }
}

window.addEventListener('message', (event) => {
  const d = event.data;
  if (!d || d.type !== 'inspira:init' || d.protocolVersion !== 1 || typeof d.launchNonce !== 'string' || !event.ports?.[0]) return;
  bridgePort = event.ports[0];
  bridgePort.onmessage = (pe) => {
    const m = pe.data;
    if (m && m.protocolVersion === 1 && m.type === 'navigate' && typeof m.targetSlideId === 'string') {
      const idx = slideIds.indexOf(m.targetSlideId);
      if (idx !== -1) showSlide(idx, m.requestId);
    }
  };
  bridgePort.postMessage({
    protocolVersion: 1,
    type: 'ready',
    launchNonce: d.launchNonce,
    currentSlideId: slideIds[currentIndex],
    capabilities: ['navigate', 'slideChanged']
  });
});
```

---

## 4. Visual Design System (Match Existing Packages)

Always match the exact visual theme of the 4 reference packages in `moodle-presentations/` (especially `representing-organic-molecules` and `aerobic-respiration`):

- **Title Slide (`slide_1`, `data-slide-kind="title"`):**
  - Hides `.deck-header` via `stage.classList.toggle('is-title-slide', true)`.
  - Pure `#ffffff` background, large top-right Bauhaus geometric 4×4 grid/arc SVG (`480×480`), soft rose category pill (`#f9e8f0` bg, `#a83b6e` text), large `64px` deep-navy `#102a42` title, `26px` muted-slate `#52687a` subtitle (from `lesson.json`'s `smartObjective`), and bottom hairline rule with a `#cc6b3d` terracotta right accent bar.
- **Content Slides (`slide_2`..`slide_N`):**
  - Clean white `.deck-header` with soft light-blue pill eyebrow (`#e8f3fa` bg, `#20719c` text), crisp `38px` `#0e2d44` title, and compact top-right Bauhaus corner SVG (`260×116`).
  - No top-right slide counter badge and no bottom navigation bar.
- **Preserving Interactive Content & Animations:**
  - Do **not** drop original animations, step-by-step molecular models, interactive simulators, drag/tap sorters, or realistic graphics when converting a lesson.
  - Legacy lessons (`hasJs: false` in `data/site-data.json`) keep their simulator/exercise code inside root `app.js` — inspect `app.js` and port the full animation/interactive logic cleanly.
  - Remember: because `slide_1` is the Title Slide, shift any internal `data-jump` slide indices by `+1`!

---

## 5. One-Command ZIP & Validation Tool

After creating or editing any package under `moodle-presentations/<slug>/`, ALWAYS run:

```powershell
python scripts/pack_moodle_presentations.py <slug>
# or validate & re-zip all packages:
python scripts/pack_moodle_presentations.py
```

This script zips the 4 root files into `moodle-presentations/<slug>.zip` and enforces every rule (ZIP-root structure, `inspira.json` schema, HTML slide ID parity, v1 `MessageChannel` tokens, no bottom nav, zero forbidden APIs/external URLs, and `node --check` syntax validation).

---

## 6. Conversion Tracker (Antigravity ↔ Grok Build)

Update this table whenever a lesson is completed so no two tools duplicate work.

| Lesson ID | Title | Subject | Source Package | Notes / Assets | Moodle ZIP | Status |
|---|---|---|---|---|---|---|
| `representing-organic-molecules` | Representing Organic Molecules | AS Chemistry | `lessons/cambridge/ias/chemistry/organic-chemistry/representing-organic-molecules` | Custom `lesson.js`, 16 conversions + 5 MCQs | `representing-organic-molecules.zip` (8 slides) | **Done** |
| `introducing-functional-groups` | Functional Groups | AS Chemistry | `lessons/cambridge/ias/chemistry/organic-chemistry/introducing-functional-groups` | Custom `lesson.js`, 15 ID questions | `introducing-functional-groups.zip` (8 slides) | **Done** |
| `naming-organic-molecules` | Naming Organic Molecules | AS Chemistry | `lessons/cambridge/ias/chemistry/organic-chemistry/naming-organic-molecules` | Custom `lesson.js`, 15 naming + 7 draw | `naming-organic-molecules.zip` (14 slides) | **Done** |
| `aerobic` | Aerobic Respiration | A Level Biology | `lessons/cambridge/ial/biology/energy-and-respiration/aerobic` | Embedded JPEG graphic + 4 live animations | `aerobic-respiration.zip` (9 slides) | **Done** |
| `extraction-of-iron` | Extraction of Iron (Blast Furnace) | IGCSE Chemistry | New Moodle-first deck | Reactivity ladder, animated interactive blast furnace, redox highlighter, slag diagram, 6 MCQs | `extraction-of-iron.zip` (7 slides) | **Done** |
| `what-is-organic-chemistry` | What Is Organic Chemistry? | AS Chemistry | `lessons/cambridge/ias/chemistry/organic-chemistry/what-is-organic-chemistry` | Custom `lesson.js` molecule builder, SVG timeline | `what-is-organic-chemistry.zip` | **Pending** |
| `energy` | Energy | A Level Biology | `lessons/cambridge/ial/biology/energy-and-respiration/energy` | Legacy JS in `app.js` (ATP explorer/builder, sorter, MCQ) | `energy.zip` | **Pending** |
| `mitochondrion` | Mitochondrion | A Level Biology | `lessons/cambridge/ial/biology/energy-and-respiration/mitochondrion` | Legacy JS in `app.js` + `assets/mitochondrion_tem.png` | `mitochondrion.zip` | **Pending** |
| `anaerobic` | Anaerobic Respiration | A Level Biology | `lessons/cambridge/ial/biology/energy-and-respiration/anaerobic` | Legacy JS in `app.js` (3-col sorter, pathways, MCQ) | `anaerobic.zip` | **Pending** |
| `substrates` | Respiratory Substrates | A Level Biology | `lessons/cambridge/ial/biology/energy-and-respiration/substrates` | Legacy JS in `app.js` (respirometer sim, RQ calc, MCQ) | `substrates.zip` | **Pending** |
| `reproduction` | Reproduction | A Level Biology | `lessons/cambridge/ial/biology/inheritance/reproduction` | Legacy JS in `app.js` + `assets/karyogram_human.png` | `reproduction.zip` | **Pending** |
| `meiosis` | Meiosis | A Level Biology | `lessons/cambridge/ial/biology/inheritance/meiosis` | Legacy JS in `app.js` + 6 micrograph JPGs | `meiosis.zip` | **Pending** |
| `electrode-potentials` | Electrode Potentials | A Level Chemistry | `lessons/cambridge/ial/chemistry/electrochemistry/electrode-potentials` | Legacy JS in `app.js` (cell simulator, SHE, MCQ) | `electrode-potentials.zip` | **Pending** |
| `wave-properties` | General Wave Properties | IGCSE Physics | `lessons/igcse/physics/waves/wave-properties` | Custom `lesson.js` live wave simulator, sorter, MCQ | `wave-properties.zip` | **Pending** |
