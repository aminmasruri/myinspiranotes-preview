# AGENTS.md — MyInspiraNotes Shared Agent Instructions

This file defines the project rules, modular architecture, design preferences, and workflow conventions for all AI coding tools working in this repository (e.g., Antigravity, Grok Build, Codex).

For recent history and current status, also read `project_notes.md`.
For Moodle **MyInspiraPresentation** HTML5 packages (`moodle-presentations/`), also read `moodle-presentations/SPEC.md` and run `python scripts/pack_moodle_presentations.py` after any edits.

---

## 1. Project Goal & Scalable Modular Stack

**MyInspiraNotes** is a lightweight, zero-dependency HTML5 interactive science presentation platform covering **all Cambridge IGCSE and AS & A Level Sciences** (Biology, Chemistry, Physics), paired with an offline local CMS Studio and `.zip` Lesson Package importer.

- **Frontend App Shell:** Plain HTML5 (`index.html`), CSS3 (`styles.css`), and vanilla JavaScript (`app.js`), plus catalog/store files `data/site-data.json` & `data/site-data.js`.
- **Modular Lesson Packages (`lessons/`):** Self-contained, lazy-loaded folders (`lessons/<igcse|alevel>/<subject>/<topic>/<lesson-slug>/`) so `index.html` and `app.js` never bloat as hundreds of lessons are added.
- **Standalone Authoring Kit (`lesson-starter-template/`):** Copy-anywhere starter folder with `preview.html`, `lesson.json`, `slides.html`, and `lesson.js` for building lessons separately and uploading as a `.zip`.
- **Moodle MyInspiraPresentation Packages (`moodle-presentations/`):** Standalone, 100% offline 4-file ZIP-root HTML5 decks (`index.html`, `styles.css`, `app.js`, `inspira.json`) built to `moodle-presentations/SPEC.md` and packed/validated via `python scripts/pack_moodle_presentations.py`.
- **Portable Host Security Pack (`deploy-host-template/`):** Host-agnostic PHP + `.htaccess` teacher login gate and `/lessons/` download blocker (plus `_headers` for edge hosts) for moving off temporary GitHub hosting to any standard web host.
- **Local CMS & Dev Server (offline only, `.gitignore`d):** `cms.html`, `cms.css`, `cms.js`, `server.py`, `start_cms.bat`.
- **No build step / no npm:** Do not introduce bundlers, Node frameworks, or external runtime CDN dependencies unless explicitly requested.

---

## 2. How to Add New Lessons (CRITICAL RULE FOR ALL AGENTS)

**Do NOT add new lessons inline into `index.html` or `app.js`.** `index.html` is a slim (~187-line) 3-layer App Shell (`Site Shell` → `.player-bar` controls → pure framed `[data-export-region="slide"]` card). Every lesson—including the 8 migrated Cambridge IAL lessons under `lessons/cambridge/ial/`—loads lazily as a **Modular Lesson Package**.

`menuTree` in `data/site-data.json` supports both flat `Subject → Topic → Lesson` and nested 5-level `Board/Qual → Subject → Unit → Topic → Lesson` (by nesting `topics: [...]` inside a Unit node, e.g. `AS Level Chemistry → Organic Chemistry → Introduction to Organic Chemistry`).

All new lessons across IGCSE and AS & A Level Biology, Chemistry, and Physics MUST be created as **Modular Lesson Packages**:

### Option A: Directly inside the repo (`lessons/...`)
1. Create `lessons/<board>/<qualification>/<subject-slug>/<topic-slug>/<lesson-slug>/` where:
   - `<board>` is `cambridge` (*Cambridge International*), `oxfordaqa` (*OxfordAQA International*), or `edexcel` (*Pearson Edexcel International*).
   - `<qualification>` is `igcse` (*IGCSE* for Cambridge / *International GCSE* for OxfordAQA & Edexcel), `ias` (*International AS Level*), or `ial` (*International A Level*).
   - `lesson.json` — Full lesson metadata (`board`, `qualification`, `subject`, `topic`, `smartObjective`, `indicators`, and `slides` with `quizBank`, `classifierChoices`, `classifierItems`, `flashcards`).
   - `slides.html` — `<section class="slide" data-index="0" data-title="...">...</section>` markup. Reference lesson media relatively via `assets/filename.ext` (the loader rewrites relative paths automatically).
   - `lesson.js` *(optional)* — Custom simulator controller registered via:
     ```js
     window.MYIN_ENGINE.registerLessonModule('<lesson-id>', {
       mount({ lessonId, deck, lesson, engine, resolveAsset }) { /* start listeners/RAF */ },
       unmount() { /* cancel RAF/timers cleanly! */ }
     });
     ```
   - `lesson.css` *(optional)* — Scoped custom CSS if needed (`"hasCss": true` in `lesson.json`).
   - `assets/` *(optional)* — Images/micrographs for this lesson.
2. Add ONLY a lightweight catalog stub to `data/site-data.json` (and sync `data/site-data.js`) + add the `lessonId` to the matching `menuTree` subject (with matching `board` and `qualification` so it links automatically on the sidebar-free Homepage!).
   ```json
   "my-lesson-id": {
     "id": "my-lesson-id",
     "slug": "my-lesson-id",
     "status": "published",
     "title": "Lesson Title",
     "deliveryMode": "package",
     "packagePath": "lessons/igcse/physics/waves/my-lesson-id",
     "hasJs": true,
     "hasCss": false,
     "smartObjective": "...",
     "indicators": [ ... ]
   }
   ```

### Option B: Prepared Separately & Uploaded via `.zip`
1. Copy `lesson-starter-template/` anywhere on disk, build the lesson, and test standalone via `python -m http.server 8090` -> `http://localhost:8090/preview.html`.
2. Zip the folder (or an exported HTML5 slide deck containing `index.html`, which imports as `deliveryMode: "iframe-deck"`).
3. Open `http://localhost:8080/cms.html` -> **Import Lesson .zip** (`POST /api/import-lesson-zip` in `server.py`).

### Declarative Practice Widgets Available Automatically in `slides.html`
- **Step-by-step SVG walkthrough:** `<div class="figure-controls" data-step-bar="my-stage">` + `<g class="svg-step-node" data-stage-group="my-stage" data-step="1">` + `<ul class="step-list" data-bullet-list="my-stage">`.
- **3-Column Drag & Tap-to-Place Sorter:** `<div id="srtHost" data-myin-sorter="<slide-id>" data-score-target="srtScore"></div>`
- **1-Question-Per-View Exam MCQ:** `<div class="info-card highlight-magenta practice-card" data-myin-mcq="<slide-id>"></div>`
- **Flashcards:** `<div id="fcHost" data-myin-flashcards="<slide-id>" data-mastery-target="fcMastery"></div>`
- **Reset Practice Button:** `<button type="button" class="ctrl-btn" data-myin-reset="<slide-id>">&#8635; Reset Practice</button>`

---

## 3. Design Preferences, Responsiveness & Security Rules

- **Color Palette (anchored on `#20719c`):**
  - Primary Brand Blue: `#20719c` (hover `#195c80`, dark `#0c354d`, light `#e6f2f8`)
  - Magenta Accent: `#b8296b` (soft `#fce8f2`)
  - Green Accent: `#248a62` (soft `#e2f5ed`)
  - Light Yellow Highlight: `#fff5bf` (border `#dfb228`, soft `#fffbeb`)
  - Energy Coral / Amber: `#d95f2b`
  - Canvas: `#ffffff` / subtle `#f4f8fb`
- **Typography:** `Open Sans` (`--app-font` in `styles.css`).
- **Responsive & Smartboard-Friendly:**
  - **Fixed-Left / Scrollable-Right Slide Rule:** On desktop (`> 900px`), split visual/interactive slides into a **fixed, non-scrolling left stage** (hero diagram, simulation, or drag-and-drop canvas scaled to fit 100% of slide height) and an **independently scrollable right panel** (notes, site/yield metadata, or draggable label banks + Check/Feedback controls, using `.diagram-ex-split` for diagram-labelling exercises). On compact screens (`<= 900px`), stack cleanly into one column.
  - Keep slides focused — split distinct interactive activities onto separate slides rather than overcrowding one slide.
  - Pair drag-and-drop interactions with click/tap-to-place so iPads, tablets, and classroom smartboards work without a mouse.
  - Respect `window.MYIN_ENGINE.isAnimationsPaused()` in every custom animation loop.
- **Security & Anti-Copy Guards:**
  - Never disable `[draggable="true"]` on interactive learning cards when adjusting media copy-protection guards.
  - Never commit real credentials (`auth-config.php`) or offline CMS files (`cms.*`, `server.py`, `start_cms.bat`).

---

## 4. Coding, Asset & Git Conventions

- **Cache-busting:** Whenever `styles.css`, `app.js`, or `data/site-data.js` changes, bump the `?v=YYYYMMDDx` query parameter in `index.html`.
- **Data store sync:** Always keep `data/site-data.json` and `data/site-data.js` (`window.MYIN_DEFAULT_DATA = ...`) strictly in sync.
- **Offline / Private files (never force-add to Git):**
  - `*.pdf`, `*.pptx`, `elec_conf/`
  - `cms.html`, `cms.css`, `cms.js`, `server.py`, `start_cms.bat`, `auth-config.php`
  - `__pycache__/`, `*.pyc`
- **Git & Multi-Tool Hygiene:**
  - Remote: `origin` -> `https://github.com/aminmasruri/myinspiranotes-preview.git` (`main` branch).
  - Run `git status` before and after edits.
  - **Auto-commit & push:** After every completed change, stage, commit with a clear descriptive message, and `git push origin main`. Update `project_notes.md` (and the conversion tracker in `moodle-presentations/SPEC.md` when adding Moodle packages) after notable milestones so switching between Antigravity, Grok Build, and Codex stays seamless.
  - Never edit files with two AI tools simultaneously.
  - At session start, compare the current handoff in `project_notes.md` with `git status -sb`, staged and unstaged diffs, and recent commits. Preserve existing work.
  - Replace the current handoff at meaningful checkpoints, when blocked, before pausing or switching tools, and at completion. Record the date, tool, goal, affected files, decisions, checks run or pending, blockers and next action. Mark completed work idle. Keep milestone history below and include the update in the same commit as completed work. Leave unfinished edits visible locally for the next tool.
