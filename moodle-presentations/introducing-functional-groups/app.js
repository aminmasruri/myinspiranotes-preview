(function () {
  'use strict';

  const slideIds = [
    'slide_1',
    'slide_2',
    'slide_3',
    'slide_4',
    'slide_5',
    'slide_6',
    'slide_7'
  ];

  let currentIndex = 0;
  let bridgePort = null;

  const stage = document.getElementById('deckStage');
  const slides = Array.from(document.querySelectorAll('.slide[data-slide-id]'));
  const slideBadge = document.getElementById('slideBadge');
  const slideHeading = document.getElementById('slideHeading');
  const slideCounter = document.getElementById('slideCounter');
  const prevSlideBtn = document.getElementById('prevSlideBtn');
  const nextSlideBtn = document.getElementById('nextSlideBtn');
  const slideDots = document.getElementById('slideDots');

  // Responsive fixed 16:9 stage scaling (1600x900)
  function fitStage() {
    const scale = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    stage.style.setProperty('--stage-scale', String(Math.max(0.2, scale)));
  }
  window.addEventListener('resize', fitStage);
  fitStage();

  // Build slide selector buttons (>= 56x56 px)
  const dotButtons = slideIds.map((id, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dot-btn';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-label', 'Go to slide ' + (idx + 1));
    btn.textContent = String(idx + 1);
    btn.addEventListener('click', () => showSlide(idx));
    slideDots.appendChild(btn);
    return btn;
  });

  function showSlide(index, requestId) {
    if (index < 0 || index >= slideIds.length) return;
    currentIndex = index;

    slides.forEach((sec, i) => {
      sec.classList.toggle('active', i === currentIndex);
    });

    const activeSlide = slides[currentIndex];
    if (activeSlide) {
      slideBadge.textContent = activeSlide.dataset.badge || 'Functional groups';
      slideHeading.textContent = activeSlide.dataset.title || '';
    }

    slideCounter.textContent = (currentIndex + 1) + ' / ' + slideIds.length;
    prevSlideBtn.disabled = currentIndex === 0;
    nextSlideBtn.disabled = currentIndex === slideIds.length - 1;

    dotButtons.forEach((btn, i) => {
      const isCurrent = i === currentIndex;
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-selected', String(isCurrent));
    });

    if (bridgePort) {
      bridgePort.postMessage({
        protocolVersion: 1,
        type: 'slideChanged',
        slideId: slideIds[currentIndex],
        ...(requestId ? { requestId } : {})
      });
    }
  }

  prevSlideBtn.addEventListener('click', () => showSlide(currentIndex - 1));
  nextSlideBtn.addEventListener('click', () => showSlide(currentIndex + 1));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      showSlide(currentIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      showSlide(currentIndex - 1);
    } else if (e.key === 'Home') {
      showSlide(0);
    } else if (e.key === 'End') {
      showSlide(slideIds.length - 1);
    }
  });

  // Required v1 MessageChannel bridge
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

  // Slide 7: 15-question functional group identification practice
  const template = document.getElementById('fgQuestionsTemplate');
  const stageEl = document.getElementById('fgStage');
  const counterEl = document.getElementById('fgCounter');
  const prevQBtn = document.getElementById('fgPrevBtn');
  const nextQBtn = document.getElementById('fgNextBtn');
  const checkQBtn = document.getElementById('fgCheckBtn');
  const restartQBtn = document.getElementById('fgRestartBtn');

  if (template && stageEl) {
    const questions = template.content.children;
    let qIndex = 0;

    function showQuestion(num) {
      qIndex = num;
      stageEl.replaceChildren(questions[qIndex].cloneNode(true));
      counterEl.textContent = 'Question ' + (qIndex + 1) + ' of ' + questions.length;
      prevQBtn.disabled = qIndex === 0;
      nextQBtn.disabled = qIndex === questions.length - 1;
      checkQBtn.disabled = false;
    }

    checkQBtn.addEventListener('click', () => {
      const ans = stageEl.querySelector('.fg-answer');
      if (ans) ans.hidden = false;
      checkQBtn.disabled = true;
    });
    prevQBtn.addEventListener('click', () => {
      if (qIndex > 0) showQuestion(qIndex - 1);
    });
    nextQBtn.addEventListener('click', () => {
      if (qIndex < questions.length - 1) showQuestion(qIndex + 1);
    });
    restartQBtn.addEventListener('click', () => showQuestion(0));

    showQuestion(0);
  }

  showSlide(0);
})();
