/**
 * MyInspiraNotes — SCORM 1.2 Runtime Bridge for Moodle LMS
 * Handles LMS discovery, initialization, slide bookmarking, completion tracking,
 * quiz score reporting, session time, and clean termination.
 */
(function () {
  'use strict';

  const MAX_PARENT_HOPS = 7;
  let api = null;
  let initialized = false;
  let finished = false;
  const sessionStartMs = Date.now();

  const cfg = window.MYIN_SCORM_CONFIG || {};
  const totalPackageSlides = Math.max(1, Number(cfg.totalSlides) || 1);
  const totalQuizQuestions = Math.max(0, Number(cfg.totalQuizQuestions) || 0);

  const state = {
    visited: new Set(),
    quiz: {}
  };

  function findApiInWindow(win) {
    let hops = 0;
    let current = win;
    while (current && hops <= MAX_PARENT_HOPS) {
      try {
        if (current.API) return current.API;
        if (!current.parent || current.parent === current) break;
        current = current.parent;
      } catch (_) {
        break;
      }
      hops += 1;
    }
    return null;
  }

  function locateScormApi() {
    let found = findApiInWindow(window);
    if (!found) {
      try {
        if (window.opener) found = findApiInWindow(window.opener);
      } catch (_) {
        // Ignore cross-origin opener access
      }
    }
    return found;
  }

  function lmsGet(key) {
    if (!api || !initialized || finished) return '';
    try {
      return String(api.LMSGetValue(key) || '');
    } catch (_) {
      return '';
    }
  }

  function lmsSet(key, value) {
    if (!api || !initialized || finished) return false;
    try {
      return api.LMSSetValue(key, String(value)) === 'true';
    } catch (_) {
      return false;
    }
  }

  function lmsCommit() {
    if (!api || !initialized || finished) return;
    try {
      api.LMSCommit('');
    } catch (_) {
      // Ignore commit error
    }
  }

  function formatScormTime(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.min(9999, Math.floor(totalSeconds / 3600));
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (n) => (n < 10 ? '0' + n : String(n));
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  function loadSavedState() {
    const bookmark = lmsGet('cmi.core.lesson_location').trim();
    if (bookmark && bookmark.includes(':')) {
      const parts = bookmark.split(':');
      const ch = parts[0];
      const sl = Number(parts[1]);
      if (ch) cfg.startChapter = ch;
      if (Number.isFinite(sl) && sl >= 0) cfg.startSlide = sl;
    }

    const rawSuspend = lmsGet('cmi.suspend_data').trim();
    if (rawSuspend) {
      try {
        const parsed = JSON.parse(rawSuspend);
        if (parsed && Array.isArray(parsed.v)) {
          parsed.v.forEach((k) => state.visited.add(String(k)));
        }
        if (parsed && parsed.q && typeof parsed.q === 'object') {
          Object.keys(parsed.q).forEach((k) => {
            state.quiz[k] = parsed.q[k] ? 1 : 0;
          });
        }
      } catch (_) {
        // Ignore malformed suspend_data
      }
    }
  }

  function persistState(bookmarkKey) {
    if (!initialized || finished) return;

    if (bookmarkKey) {
      lmsSet('cmi.core.lesson_location', bookmarkKey);
    }

    const payload = JSON.stringify({
      v: Array.from(state.visited),
      q: state.quiz
    });
    if (payload.length <= 4096) {
      lmsSet('cmi.suspend_data', payload);
    }

    const visitedCount = state.visited.size;
    const allVisited = visitedCount >= totalPackageSlides;
    const currentStatus = lmsGet('cmi.core.lesson_status');
    if (allVisited) {
      if (currentStatus !== 'passed') {
        lmsSet('cmi.core.lesson_status', 'completed');
      }
    } else if (!currentStatus || currentStatus === 'not attempted') {
      lmsSet('cmi.core.lesson_status', 'incomplete');
    }

    lmsSet('cmi.core.score.min', '0');
    lmsSet('cmi.core.score.max', '100');

    if (totalQuizQuestions > 0) {
      const answeredKeys = Object.keys(state.quiz);
      if (answeredKeys.length > 0) {
        const correctCount = answeredKeys.reduce((acc, k) => acc + (state.quiz[k] ? 1 : 0), 0);
        const pct = Math.min(100, Math.round((correctCount / totalQuizQuestions) * 100));
        lmsSet('cmi.core.score.raw', String(pct));
      }
    } else {
      const pct = Math.min(100, Math.round((visitedCount / totalPackageSlides) * 100));
      lmsSet('cmi.core.score.raw', String(pct));
    }

    lmsSet('cmi.core.session_time', formatScormTime(Date.now() - sessionStartMs));
    lmsCommit();
  }

  function initScorm() {
    api = locateScormApi();
    if (!api) return;
    try {
      const res = api.LMSInitialize('');
      if (res === 'true' || res === true) {
        initialized = true;
        loadSavedState();
        const status = lmsGet('cmi.core.lesson_status');
        if (!status || status === 'not attempted') {
          lmsSet('cmi.core.lesson_status', 'incomplete');
          lmsCommit();
        }
      }
    } catch (_) {
      initialized = false;
    }
  }

  function finishScorm() {
    if (!initialized || finished) return;
    finished = true;
    try {
      api.LMSSetValue('cmi.core.session_time', formatScormTime(Date.now() - sessionStartMs));
      api.LMSSetValue('cmi.core.exit', 'suspend');
      api.LMSCommit('');
      api.LMSFinish('');
    } catch (_) {
      // Ignore termination errors
    }
  }

  window.addEventListener('myin:slidechange', (ev) => {
    const d = (ev && ev.detail) || {};
    if (!d.chapterId) return;
    const key = `${d.chapterId}:${Number(d.slideIndex) || 0}`;
    state.visited.add(key);
    persistState(key);
  });

  window.addEventListener('myin:quizanswer', (ev) => {
    const d = (ev && ev.detail) || {};
    const qKey = `${d.counterId || d.chapterId || 'q'}:${Number(d.questionIndex) || 0}`;
    state.quiz[qKey] = d.isCorrect ? 1 : 0;
    persistState(null);
  });

  window.addEventListener('pagehide', finishScorm);
  window.addEventListener('beforeunload', finishScorm);

  initScorm();
})();
