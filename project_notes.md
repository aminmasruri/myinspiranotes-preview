# MyInspiraNotes — Project Notes & Handoff Summary

**Project Location:** `C:\Users\aminm\OneDrive\MyProjects\HTML5Presentation`  
**Git Repository:** `https://github.com/aminmasruri/myinspiranotes-preview.git` (branch: `main` — temporary preview repo before moving to permanent web hosting)

---

## Current handoff

- 2027-01-02 · Antigravity · **Idle**
- Prepared full multi-tool handoff infrastructure for sharing work between **Antigravity** and **Grok Build** (and Codex):
  - Created `moodle-presentations/SPEC.md` with the complete Moodle **MyInspiraPresentation** packaging/security rules, `inspira.json` schema, v1 `MessageChannel` bridge, Bauhaus geometric Title Slide & Content Header design system, asset/animation preservation rules, and a live 13-lesson conversion tracker (4 done: `representing-organic-molecules`, `introducing-functional-groups`, `naming-organic-molecules`, `aerobic-respiration`; 9 pending).
  - Created `scripts/pack_moodle_presentations.py` so any tool can zip and validate one or all packages under `moodle-presentations/` with a single command.
  - Updated `AGENTS.md` and `project_notes.md` with Grok Build handoff instructions and universal switch prompt.
- Verified `python scripts/pack_moodle_presentations.py` passes on all 4 existing Moodle ZIPs. No blockers. Await the next request.

## Switch prompt for Antigravity, Grok Build, or Codex

> Continue MyInspiraNotes in this workspace. Read `AGENTS.md`, `project_notes.md`, and `moodle-presentations/SPEC.md` first. Run `git status -sb`, check staged/unstaged diffs, untracked files, and recent commits (`git log -n 5 --oneline`). Reconcile the current handoff with the working tree and preserve existing work. If converting lessons to Moodle MyInspiraPresentation, follow `moodle-presentations/SPEC.md` strictly, match the borderless white Bauhaus title/header style of the existing packages in `moodle-presentations/`, preserve all original graphics (inline base64 JPEG) and animations, run `python scripts/pack_moodle_presentations.py <slug>`, update the tracker in `moodle-presentations/SPEC.md` and the handoff in `project_notes.md`, then commit and push to `origin main`. If idle, wait for my next request.

## 1. Project Overview & Architecture (v2 Modular Multi-Science Platform)

**MyInspiraNotes** is a zero-dependency, responsive HTML5 interactive science presentation platform covering **all 6 Cambridge IGCSE and AS & A Level Sciences** (Biology, Chemistry, Physics), paired with an offline local CMS Studio and `.zip` Lesson Package importer.

### Core Files & Directories
- **`index.html`** — App shell with `<noscript>` notice, `All / IGCSE / AS & A Level` qualification switcher, live sidebar search filter, landing views, built-in legacy decks, dynamic package mount stage, and Learning Objectives modal.
- **`app.js`** — Core presentation engine, qualification/search filtering, hash routing (`#slug` and `#qual/subj/slug`), on-demand modular package loader (`deliveryMode: "package"` and `"iframe-deck"`), `window.MYIN_ENGINE` public widget/lifecycle API, media copy-protection guards, and legacy built-in simulators.
- **`styles.css`** — Shared responsive design system (`#20719c` palette), proportional SVG scaling, sidebar filter UI, print/copy-protection rules, and subtle classroom watermark styling.
- **`data/site-data.json` & `data/site-data.js`** — Course catalog across all 6 sciences (`AS & A Level Biology`, `AS & A Level Chemistry`, `AS & A Level Physics`, `IGCSE Biology`, `IGCSE Chemistry`, `IGCSE Physics`), theme/security settings, and lesson entries (lightweight catalog stubs for modular packages).
- **`lessons/`** — Self-contained, lazy-loaded modular lesson packages (`lessons/<board>/<qualification>/<subject-slug>/<topic-slug>/<lesson-slug>/`):
  - Includes sample modular package: `lessons/igcse/physics/waves/wave-properties/` (*IGCSE Physics 3.1: General Wave Properties* with live animated wave equation simulator + drag/tap sorter + exam MCQs).
- **`lesson-starter-template/`** — Copy-anywhere standalone authoring kit (`preview.html`, `lesson.json`, `slides.html`, `lesson.js`, `README.md`) so lessons can be built and tested in isolation and uploaded via `.zip`.
- **`deploy-host-template/`** — Host-independent security & teacher-login wrapper pack (`.htaccess`, `auth-config.sample.php`, `login.php`, `logout.php`, `protected-index.php`, `api/lesson.php`, `_headers`) for standard cPanel/PHP web hosts or edge hosts.
- **`cms.html` / `cms.js` / `cms.css` & `server.py` / `start_cms.bat` (Offline Only, `.gitignore`d):**
  - Endpoints: `GET /api/health`, `POST /api/save-data`, `POST /api/upload`, `POST /api/import-lesson-zip`, `GET /api/export-lesson-zip?id=<id>`, `POST /api/delete-lesson-package`.
  - Validates uploaded `.zip` archives (blocks path traversal, zip bombs, and server-executable extensions like `.php`/`.exe`/`.py`), auto-detects native packages vs. exported HTML5 slide decks (`index.html`), extracts into `lessons/...`, and syncs `data/site-data.json` + `data/site-data.js`.

---

## 2. Recent Completed Work (Latest Commits on `main`)

- **Naming Organic Molecules** — Cambridge AS Chemistry 13.1.5. The third Organic Chemistry package uses the chain rules in chem_as_organic.pdf pp. 192–193 and the examples and two-way practice in intro_organic.pptx slides 40–73.

- **Slide information cards** — Shared blue, green, magenta and yellow cards use shaded title bands, fine outlines and white content areas.

- **Shared player annotations** — The pen icon opens a separate dock with 12 colours, stroke-width samples, eraser and per-slide Clear. The export region is [data-export-region="slide"], with title and content marked by data-slide-part. Exclude [data-player-part] for a clean capture. SCORM retains the dock in player-only mode. Done restores slide interactions. Drawings stay in memory by lesson and slide until refresh. New slides inherit the tools through the shared player.

- **AS Level Chemistry — Introducing Functional Groups:** Added the second Organic Chemistry lesson, covering hydrocarbons, halogenoalkanes, oxygen- and nitrogen-containing functional groups, alcohol classification, mixed-structure identification practice. Updated Representing Organic Molecules slides 5 and 6 to use uniform full-card borders. Replaced the condensed worked examples across the functional groups teaching slides with full displayed formulae, showing every atom and bond and highlighting the functional group in magenta. The lesson now ends on slide 7 with a single 15-question practice activity. Only the current structure is mounted. Check Answer reveals the explanation and Next advances the question.

- **Cambridge International AS Level Chemistry — Representing Organic Molecules:** Added the first Organic Chemistry modular lesson at `lessons/cambridge/ias/chemistry/organic-chemistry/representing-organic-molecules/` (13.1.4 and 13.1.6), with six formula types, displayed and skeletal diagrams, worked examples, formula conversion and exam-style MCQs. Registered AS Level Chemistry under Cambridge International AS Level and synchronized both catalogs.

- **Latest (SCORM 1.2 Exporter for Moodle LMS — `eba9e85`, `db4491e`):**
  - Added `scripts/export_scorm.py` and `scripts/scorm-bridge.js` to package any single lesson (`--lesson <id>`) or full topic (`--topic <id>`) into a self-contained, Moodle-ready SCORM 1.2 `.zip` under `exports/` (gitignored).
  - Single-lesson SCORM exports default to player-only mode (`db4491e`) for a clean embedded LMS experience.
  - Supports both legacy built-in decks (`index.html`) and modular lesson packages (`lessons/...`), stripping unselected decks/catalog entries and bundling only required assets + a valid `imsmanifest.xml`.
  - Added lightweight SCORM-safe hooks in `app.js` (`window.MYIN_SCORM_MODE`, `myin:slidechange`, `myin:quizanswer`) so Moodle tracks slide completion, bookmarking (`cmi.core.lesson_location`), and MCQ quiz scores (`cmi.core.score.raw`) without `localStorage` collisions across packages.
- **Scoped Subject Sidebar & Sidebar-Free Exam Board Homepage (`9ef3b67`, `8acce6d`):**
  - Scoped the dynamic sidebar strictly to the selected subject's units and lessons (`8acce6d`).
  - Added a stylized, sidebar-free Homepage (`#homeView` / `.app-shell.home-mode`) as the default entry view — the sidebar stays hidden until a teacher clicks a Qualification / Subject (e.g., *Cambridge International → International A Level → Chemistry*), and includes an **All Exam Boards** back button + clickable logo to return home anytime.
  - Added 3 Examination Board cards: **Cambridge International**, **OxfordAQA International**, and **Pearson Edexcel International**. Clicking any board reveals its 3 Qualifications (**IGCSE** for Cambridge / **International GCSE** for OxfordAQA & Edexcel, **International AS Level**, and **International A Level**) with live Science subject links (`Biology`, `Chemistry`, `Physics`) that stay muted until lessons exist and **link automatically** once a lesson is created or `.zip`-imported.
  - Tagged `board` (`cambridge` / `oxfordaqa` / `edexcel`) and 3-tier `qualification` (`igcse` / `ias` / `ial`) across `data/site-data.json`, `data/site-data.js`, `app.js`, offline `cms.html`/`cms.js`, and `server.py`.
- **v2 Modular Multi-Science & `.zip` Importer Upgrade (`05bbd5a`):**
  - Added `All | IGCSE | AS & A Level` qualification switcher and instant topic/lesson search bar in the sidebar.
  - Built lazy-loading modular lesson engine (`deliveryMode: "package"` and `"iframe-deck"`) + `window.MYIN_ENGINE` API in `app.js` with clean `mount()` / `unmount()` lifecycle and relative asset path rewriting.
  - Added `<noscript>` fallback, slide media right-click/drag/print copy-protection (preserving `[draggable="true"]` interactive activity cards), and optional teacher watermark support.
  - Expanded catalog in `data/site-data.json` & `data/site-data.js` to all 6 IGCSE & AS/A Level Science subjects + added modular *IGCSE Physics: General Wave Properties* lesson (`lessons/igcse/physics/waves/wave-properties/`).
  - Upgraded offline `server.py` and `cms.html`/`cms.js` with drag-and-drop `.zip` Lesson Package Import, `.zip` Export, and Qualification level selectors.
  - Created `lesson-starter-template/` (standalone authoring & preview kit) and `deploy-host-template/` (portable PHP + `.htaccess` teacher login & `/lessons/` protection pack for non-Cloudflare/cPanel web hosts).
- **Earlier Milestones:**
  - Fixed slide figure & footnote truncation across desktop, laptop, tablet, and mobile screens.
  - Redesigned Reproduction Slide 3 (*The Need for a Reduction Division*) swimlane + growth curve comparison.
  - Added Meiosis 8-stage animated simulator, *Lilium* photomicrograph identifier, cell diagram identifier, and exam quiz.
  - Added Mitochondrion TEM labeler, Anaerobic 3-column sorter, multi-temperature Respirometer investigation, RQ step calculator, and flat editorial landing pages.

---

## 3. Daily Workflow: Preparing & Uploading New Lessons

1. **Start Local Server & CMS Studio:**
   ```bat
   :: Double-click start_cms.bat, or run:
   python server.py
   ```
   - Presentation: `http://localhost:8080/index.html`
   - CMS Studio: `http://localhost:8080/cms.html`

2. **Prepare a Lesson Separately (Optional Standalone Workflow):**
   - Copy `lesson-starter-template/` to any folder on your PC (or open it in Antigravity / Codex).
   - Edit `lesson.json`, `slides.html`, `lesson.js`, and `assets/`.
   - Preview standalone with `python -m http.server 8090` -> `http://localhost:8090/preview.html`.
   - Zip the folder and upload via **CMS Studio -> Import Lesson .zip** (also supports exported HTML5 decks with `index.html`).

---

## 4. Working Across Multiple AI Tools (Antigravity + Codex)

- Read `AGENTS.md` first in every session.
- **Always create new lessons as modular packages under `lessons/<board>/<qualification>/<subject-slug>/<topic-slug>/<lesson-slug>/`** (never inline inside `index.html` or `app.js`).
- Run `git status` before and after edits, keep `data/site-data.json` and `data/site-data.js` synced, and avoid running two AI tools simultaneously on the same files.

- 2026-12-18 — Shared player controls now use a single expandable annotation pen, a pause/resume icon and a Learning Objectives book in the right rail (bottom on compact screens). Tap the eraser again to resume drawing.

- 2026-12-18 — Slide controls sit at the right of the wrapping title row, marked as player controls for export. Drawing options open below the pen. Both anaerobic pathway labels use two centred lines for consistent clearance.

- 2026-12-18 — The shared player separates nine paired quizzes into individual slides at mount time. Authored CMS banks and source indices stay intact. Objective links map to displayed slide positions. Practice and quiz resets are independent. Use .practice-grid for paired widgets or data-paired-practice on a custom grid. Sorters use solid title bands, white drop areas and responsive statement grids. Chrome checks covered 1366px and 360px widths.

- 2026-12-18 — Renamed the AS topic to Introduction to Organic Chemistry and removed the 13-series labels. What Is Organic Chemistry? now precedes Representing Organic Molecules. Three slides cover the historical name, carbon bonding and seven interactive building rounds. The checker tests connectivity and usual neutral valences, allowing alternative arrangements. References include intro_organic.pptx slides 3–6 and chem_as_organic.pdf pp. 189–190.

- 2026-12-19 — Added the Berzelius–Wöhler timeline and modern meaning of organic chemistry. Practice shows only question progress and explains bond removal.

- 2026-12-19 — Replaced boxed history cards with a continuous illustrated timeline and original line drawings of Berzelius and Wöhler.

- 2026-12-19 — Added coloured sketches and assetVersion to the organic introduction. Bump the lesson assetVersion on subsequent stylesheet or script updates.

- 2026-12-19 — Removed the opening urea question and redrew Wöhler’s cheek and nose.

- 2026-12-19 — Added 16 formula interconversion questions with explanations and responsive question and answer columns. Used intro_organic.pptx slides 24–30 and chem_as_organic.pdf.

- 2026-12-19 — The player uses the lesson title in the toolbar and data-title inside each slide. Duplicate banner labels are hidden.

- 2026-12-19 — Naming opens with colour-coded name parts and an interactive substitution diagram. Bond endings are distinct from optional functional-group suffixes. References include intro_organic.pptx slides 42–44 and chem_as_organic.pdf pp. 192–193.

- 2026-12-19 — Replaced naming definition boxes with a selectable compound name and six linked examples.

- 2026-12-19 — Added position explanations and anchored callouts to the naming lesson. Replaced simultaneous example underlines with six individual cards.

- 2026-12-19 — Extended the naming stem list to dec- and added numbered alkane comparisons. References include intro_organic.pptx slides 42–45 and chem_as_organic.pdf p. 193.

- 2026-12-19 — Completed 3-layer framed slide architecture (`.player-bar` outside pure `[data-export-region="slide"]` card, preserved in SCORM), added 5-level recursive `Unit → Topic → Lesson` hierarchy (`AS Level Chemistry → Organic Chemistry → Introduction to Organic Chemistry`), and extracted all 8 legacy inline decks out of `index.html` (now a 187-line shell) into self-contained modular packages under `lessons/cambridge/ial/...`.

- 2026-12-19 — Delegated `[data-jump]` click/keyboard navigation globally in `app.js`, removed the overview step-by-step bar on Aerobic Respiration Slide 0, and split Stage 4 across Slides 4–6 (ETC hero view, Rotary F₀F₁ ATP Synthase close-up, and full-canvas Diagram Exercise).

- 2026-12-19 — Adopted shared `.diagram-ex-split` fixed-left / scrollable-right layout for diagram-labelling exercises (Mitochondrion TEM Slide 2 & Oxidative Phosphorylation Slide 6) so diagrams and all drop targets stay 100% visible with zero vertical scrolling on desktop; documented rule in `AGENTS.md`.

- 2026-12-19 — Extended `.diagram-ex-split` to Energy ATP Builder and restyled the Homepage with a full-bleed brand-blue hero, transparent header, parametric SVG wave mesh, and 3-column Examination Board accordions.
