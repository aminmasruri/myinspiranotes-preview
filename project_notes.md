# MyInspiraNotes — Project Notes & Handoff Summary

**Project Location:** `C:\Users\aminm\OneDrive\MyProjects\HTML5Presentation` (moved from `c:\Users\aminm\Downloads\HTML5 presentation`)  
**Git Repository:** `https://github.com/aminmasruri/myinspiranotes-preview.git` (branch: `main`)

---

## 1. Project Overview

**MyInspiraNotes** is a zero-dependency HTML5 interactive science presentation web app and local CMS studio for AS & A Level Biology (and Chemistry reference materials).

### Core Files & Directories
- **`index.html`** — Main presentation shell, sidebar navigation, landing views, interactive slide decks, simulations, and quizzes.
- **`app.js`** — Client-side presentation logic, navigation tree, interactive activities, simulators (respirometer, meiosis 8-stage animator, calculators, drag-and-drop exercises, flashcards, quizzes).
- **`styles.css`** — Presentation styling (clean flat editorial landing pages, frosted-glass cards, responsive sidebar, diagram styles).
- **`cms.html` / `cms.js` / `cms.css`** — Local CMS Studio for editing site structure, menus, branding, and content.
- **`data/site-data.json` & `data/site-data.js`** — Course/site CMS data store (saved together via `server.py`).
- **`server.py` & `start_cms.bat`** — Zero-dependency Python local HTTP server (`http://localhost:8080`):
  - Presentation: `http://localhost:8080/index.html`
  - CMS Studio: `http://localhost:8080/cms.html`
  - Endpoints: `GET /api/health`, `POST /api/save-data`, `POST /api/upload`
- **Assets & Media:**
  - `meiosis_micrographs/` — *Lilium* meiosis photomicrographs (`prophase1.jpg` through `telophase2.jpg`)
  - `elec_conf/` — Electron configuration slide assets
  - `uploads/` — User-uploaded assets from CMS Studio
  - Root images (`logo_*.png`, `cell_mitochondrion_bg.png`, `mitochondrion_tem.png`, `karyogram_human.png`)
  - Reference PDFs & PPTX (`syllabus*.pdf`, `coursebook1.pdf`, `coursebook2.pdf`, `inheritance.pdf`, `chem_electro.pdf`, `electrod_potential.pptx`)

---

## 2. Recent Completed Work (Latest Commits on `main`)

- **Latest** — Fixed slide figure & footnote truncation across desktop, laptop, tablet, and mobile screens by making `.figure-svg-wrap` and `.figure-canvas` flex-scale proportionally to fit without scrollbars or clipping.
- **`3434141`** — Documented auto-commit and push workflow in `AGENTS.md`.
- **`806c81f`** — Redesigned Reproduction Slide 3 (*The Need for a Reduction Division*) into a step-by-step Family Lineage swimlane + aligned Chromosome Growth Curve comparison (with species switcher and auto-stepper).
- **`e58e5d5`** — Added `AGENTS.md` and `project_notes.md` for multi-tool workflow.
- **`ad4c89a`** — Refined chromosome centromeres and added 8-stage cell diagram identifier activity.
- **`d40af49`** — Split Meiosis micrograph identifier and exam quiz onto dedicated slides.
- **`2f8c519`** — Added real *Lilium* meiosis photomicrograph stage identifier activity.
- **`3f505a8`** — Added Meiosis lesson with animated 8-stage step-by-step simulator.
- **`2153a9b`** — Added Inheritance submenu and Reproduction lesson with karyogram and flashcards.
- **`2cecae2`** — Bumped asset cache-buster query string (`styles.css?v=...`).
- **`94eba08`** — Converted Mitochondrion practice Activity 1 to TEM diagram drag-and-drop labelling.
- **`306909e`** — Converted Anaerobic Respiration slide 3 exercise to 3-column drag-and-drop sorter.
- **`89fcaba`** — Added multi-temperature respirometer investigation and live rate-vs-temperature graph (Practical 12.1).
- **`7f5b4d3` / `fb4050c` / `35d63f8`** — Split Respiratory Substrates into Energy Density and RQ slides, added step-by-step RQ calculator and 1-question-per-view MCQs.
- **`be8c93c` / `b1213ec` / `9f1cb22`** — Updated landing pages to clean flat editorial design with feature images and frosted-glass cards.

---

## 3. Running Locally

```bat
:: Double-click start_cms.bat, or run:
python server.py
```

Then open:
- Presentation: `http://localhost:8080/index.html`
- CMS Studio: `http://localhost:8080/cms.html`

---

## 4. Working Across Multiple AI Tools (Antigravity + Codex)

- Both tools can work directly in `C:\Users\aminm\OneDrive\MyProjects\HTML5Presentation`.
- Avoid running both tools simultaneously on the same files.
- Commit changes to Git between tool switches or milestones (`git status`, `git add`, `git commit`) so changes stay easy to track and revert if needed.
- Note: Because the folder is inside OneDrive, wait briefly for OneDrive sync if switching machines, and be mindful of `.git` lock files if OneDrive is actively syncing.
