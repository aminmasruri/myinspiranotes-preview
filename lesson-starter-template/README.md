# MyInspiraNotes — Standalone Lesson Package Starter Kit

Copy this entire folder anywhere on your computer to prepare a new **IGCSE** or **AS & A Level** Biology, Chemistry, or Physics lesson completely separately from the main repository.

---

## 1. Folder Structure

```text
my-new-lesson/
  preview.html     <- Standalone test harness (excluded automatically on .zip import)
  lesson.json      <- Metadata, Qualification, Subject, Topic, LOs, and Practice data
  slides.html      <- Slide markup (<section class="slide" ...>) & responsive SVGs
  lesson.js        <- Optional custom simulator / animation controller (mount & unmount)
  lesson.css       <- Optional custom styles scoped to your lesson
  assets/          <- Any images, diagrams, or photomicrographs for this lesson
```

---

## 2. Previewing Separately While Building

Run a lightweight HTTP server inside your lesson folder:

```bash
python -m http.server 8090
```

Then open `http://localhost:8090/preview.html` in your browser to test responsive layout, step-by-step animations, Pause/Play toggle, drag-and-drop / tap-to-place sorters, and MCQs.

---

## 3. Uploading & Incorporating into MyInspiraNotes

1. Zip either **the folder itself** or **the files inside it** into a `.zip` file (e.g. `igcse-bio-osmosis.zip`).
   - *Tip:* You can also zip any exported HTML5 slide deck (containing `index.html` + assets, e.g. from PowerPoint/iSpring/Canva) and import it the exact same way!
2. Start your local MyInspiraNotes server (`start_cms.bat` or `python server.py`).
3. Open **CMS Studio** (`http://localhost:8080/cms.html`) and click **Import Lesson .zip**.
4. Drop your `.zip` file — CMS Studio validates it, extracts it to `lessons/<qualification>/<subject>/<topic>/<slug>/`, registers it in `data/site-data.json` + `data/site-data.js`, and adds it to the sidebar menu automatically!

---

## 4. Design & Authoring Rules (For Humans, Antigravity & Codex)

- **Brand Palette:**
  - Primary Blue: `#20719c` | Dark Blue: `#0c354d` | Soft Blue: `#e6f2f8`
  - Magenta: `#b8296b` (`#fce8f2`) | Green: `#248a62` (`#e2f5ed`) | Yellow: `#fff5bf` (border `#dfb228`)
- **Relative Assets:** Always reference images inside `slides.html` as `assets/your-image.png`. The main app automatically rewrites relative paths to the installed package path.
- **Declarative Practice Widgets (Zero JS Required):**
  - 3-column Drag & Tap-to-Place Sorter: `<div id="mySorter" data-myin-sorter="starter-s1" data-score-target="myScore"></div>`
  - 1-Question-Per-View MCQ: `<div class="info-card highlight-magenta practice-card" data-myin-mcq="starter-s1"></div>`
  - Flashcards: `<div id="myCards" data-myin-flashcards="starter-s1" data-mastery-target="myMastery"></div>`
  - Reset Button: `<button type="button" class="ctrl-btn" data-myin-reset="starter-s1">&#8635; Reset Practice</button>`
- **Custom Simulators (`lesson.js`):**
  - Always register via `window.MYIN_ENGINE.registerLessonModule('<lesson-id>', { mount(ctx), unmount() })`.
  - Check `ctx.engine.isAnimationsPaused()` inside animation loops and clean up all timers / `requestAnimationFrame` IDs inside `unmount()`.
