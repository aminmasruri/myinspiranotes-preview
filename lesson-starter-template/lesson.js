/**
 * Optional Custom Simulator / Interactive Logic for this Lesson Package.
 * NOTE: On .zip import into CMS Studio, the lesson ID passed to registerLessonModule()
 * is automatically synced to your lesson's final slug!
 */
(function () {
  'use strict';

  let timerOrRaf = null;

  if (!window.MYIN_ENGINE) return;

  window.MYIN_ENGINE.registerLessonModule('sample-topic-lesson', {
    mount({ deck, lesson, engine, resolveAsset }) {
      // Attach custom simulator event listeners inside `deck` here if needed.
      // Check `engine.isAnimationsPaused()` inside any animation loop!
    },
    unmount() {
      if (timerOrRaf) {
        cancelAnimationFrame(timerOrRaf);
        timerOrRaf = null;
      }
    }
  });
})();
