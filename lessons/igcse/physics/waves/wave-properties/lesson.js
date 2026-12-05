/**
 * Modular Lesson Controller: IGCSE Physics 3.1 — General Wave Properties
 * Demonstrates clean mount() / unmount() lifecycle + Pause Animations integration.
 */
(function () {
  'use strict';

  let rafId = null;
  let phase = 0;
  let lastTs = 0;

  function register() {
    if (!window.MYIN_ENGINE) return;

    window.MYIN_ENGINE.registerLessonModule('wave-properties', {
      mount({ deck, engine }) {
        const ampInp = deck.querySelector('#waveAmpRange');
        const freqInp = deck.querySelector('#waveFreqRange');
        const lamInp = deck.querySelector('#waveLambdaRange');
        const freqBadge = deck.querySelector('#waveFreqBadge');
        const lamBadge = deck.querySelector('#waveLambdaBadge');
        const readout = deck.querySelector('#waveLiveReadout');
        const periodTxt = deck.querySelector('#wavePeriodText');
        const pathEl = deck.querySelector('#waveCurvePath');
        const corkEl = deck.querySelector('#waveCorkDot');
        const lamLine = deck.querySelector('#waveLambdaLine');
        const lamText = deck.querySelector('#waveLambdaText');
        const ampLine = deck.querySelector('#waveAmpLine');
        const ampText = deck.querySelector('#waveAmpText');

        if (!ampInp || !freqInp || !lamInp || !pathEl) return;

        const baseY = 215;
        const xStart = 44;
        const xEnd = 716;
        const corkX = 210;

        function renderFrame(ts) {
          const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
          lastTs = ts;

          const A = Number(ampInp.value) || 50;
          const f = Number(freqInp.value) || 2;
          const lamPx = Number(lamInp.value) || 200;
          const lamMeters = (lamPx / 100).toFixed(1);
          const v = (f * Number(lamMeters)).toFixed(1);

          if (!engine.isAnimationsPaused()) {
            phase += 2 * Math.PI * f * dt * 0.65;
          }

          freqBadge.textContent = `${f.toFixed(1)} Hz`;
          lamBadge.textContent = `${lamMeters} m`;
          readout.innerHTML = `Wave Speed: v = f &times; &lambda; = ${f.toFixed(1)} Hz &times; ${lamMeters} m = ${v} m/s`;
          if (periodTxt) periodTxt.textContent = `${(1 / f).toFixed(2)} s`;

          let d = '';
          for (let x = xStart; x <= xEnd; x += 4) {
            const k = (2 * Math.PI) / lamPx;
            const y = baseY - A * Math.sin(k * (x - xStart) - phase);
            d += (x === xStart ? 'M ' : ' L ') + x + ' ' + y.toFixed(1);
          }
          pathEl.setAttribute('d', d);

          if (corkEl) {
            const k = (2 * Math.PI) / lamPx;
            const cy = baseY - A * Math.sin(k * (corkX - xStart) - phase);
            corkEl.setAttribute('cy', cy.toFixed(1));
          }

          // Position wavelength marker above first two crests
          const k = (2 * Math.PI) / lamPx;
          let crest1 = xStart + ((Math.PI / 2 + phase) / k) % lamPx;
          if (crest1 < xStart + 20) crest1 += lamPx;
          const crest2 = crest1 + lamPx;
          const markerY = baseY - A - 18;
          if (lamLine && lamText && crest2 <= xEnd - 10) {
            lamLine.setAttribute('x1', crest1.toFixed(1));
            lamLine.setAttribute('x2', crest2.toFixed(1));
            lamLine.setAttribute('y1', markerY.toFixed(1));
            lamLine.setAttribute('y2', markerY.toFixed(1));
            lamText.setAttribute('x', ((crest1 + crest2) / 2).toFixed(1));
            lamText.setAttribute('y', (markerY - 8).toFixed(1));
            lamText.innerHTML = `&lambda; = ${lamMeters} m`;
          }

          if (ampLine && ampText) {
            ampLine.setAttribute('x1', crest1.toFixed(1));
            ampLine.setAttribute('x2', crest1.toFixed(1));
            ampLine.setAttribute('y1', String(baseY));
            ampLine.setAttribute('y2', (baseY - A).toFixed(1));
            ampText.setAttribute('x', (crest1 + 10).toFixed(1));
            ampText.setAttribute('y', (baseY - A / 2 + 4).toFixed(1));
          }

          rafId = requestAnimationFrame(renderFrame);
        }

        lastTs = 0;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(renderFrame);
      },

      unmount() {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    });
  }

  register();
})();
