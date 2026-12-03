# AGENTS.md — MyInspiraNotes Shared Agent Instructions

This file defines the project rules, design preferences, and workflow conventions for all AI coding tools working in this repository (e.g., Antigravity, Codex).

For recent history and current status, also read `project_notes.md`.

---

## 1. Project Goal & Stack

**MyInspiraNotes** is a lightweight, zero-dependency HTML5 interactive science presentation web app (primarily Cambridge International AS & A Level Biology 9700, with additional science subjects) paired with an offline local CMS studio.

- **Frontend (public preview):** Plain HTML5 (`index.html`), CSS3 (`styles.css`), and vanilla JavaScript (`app.js`), plus `data/site-data.js` and `data/site-data.json`.
- **Local CMS & Dev Server (offline only, `.gitignore`d):** `cms.html`, `cms.css`, `cms.js`, `server.py`, `start_cms.bat`.
- **No build step / no npm:** Do not introduce bundlers, Node frameworks, or external runtime dependencies unless explicitly requested.

---

## 2. Design Preferences & UX Rules

- **Color Palette (anchored on `#20719c`):**
  - Primary Brand Blue: `#20719c` (hover `#195c80`, dark `#0c354d`, light `#e6f2f8`)
  - Magenta Accent: `#b8296b` (soft `#fce8f2`)
  - Green Accent: `#248a62` (soft `#e2f5ed`)
  - Light Yellow Highlight: `#fff5bf` (border `#dfb228`, soft `#fffbeb`)
  - Energy Coral / Amber: `#d95f2b`
  - Canvas: `#ffffff` / subtle `#f4f8fb`
- **Typography:** `Open Sans` (`--app-font` in `styles.css`).
- **Landing Pages:** Clean, flat editorial layout with feature images, refined frosted-glass cards, and crisp corners.
- **Slide & Activity Design:**
  - Keep slides focused — split distinct interactive activities (e.g., micrograph identifier vs. exam quiz, energy density vs. RQ calculator) onto dedicated slides rather than overcrowding one slide.
  - Prefer rich, hands-on interactive learning: step-by-step animated simulators, drag-and-drop diagram labelling/sorters, 1-question-per-view MCQs with **Check Answer** and **Show Calculation / Explanation**, flashcards, and real photomicrographs where appropriate.
  - Ensure all animations respect the top-bar **Pause / Play Animations** toggle.
  - Keep biological and chemical content strictly aligned with the syllabus PDFs in the folder (e.g., Cambridge 9700 learning objectives, accurate chromosome/centromere/organelle depictions).

---

## 3. Coding & Asset Conventions

- **Cache-busting:** Whenever `styles.css` or `app.js` changes significantly, bump the `?v=YYYYMMDDx` query parameter on the asset `<link>`/`<script>` tags in `index.html`.
- **Data store sync:** If editing course/site data directly, keep `data/site-data.json` and `data/site-data.js` (`window.MYIN_DEFAULT_DATA = ...`) in sync.
- **Offline / Private files (never force-add to Git):**
  - `*.pdf`, `*.pptx`, `elec_conf/`
  - `cms.html`, `cms.css`, `cms.js`, `server.py`, `start_cms.bat`
  - `__pycache__/`, `*.pyc`
- **Keep `project_notes.md` updated** after major milestones or new lessons so switching between tools stays seamless.

---

## 4. Local Preview & Git Workflow

- **Run locally:** `python server.py` (or `start_cms.bat`), then open:
  - Presentation: `http://localhost:8080/index.html`
  - CMS Studio: `http://localhost:8080/cms.html`
- **Git & Multi-Tool Hygiene:**
  - Remote: `origin` → `https://github.com/aminmasruri/myinspiranotes-preview.git` (`main` branch).
  - Run `git status` before and after edits.
  - **Auto-commit & push:** After every completed change, automatically stage, commit with a clear descriptive message, and `git push origin main` so GitHub stays in sync. Update `project_notes.md` whenever the change is a notable feature, redesign, or milestone.
  - Never edit files with two AI tools simultaneously.
