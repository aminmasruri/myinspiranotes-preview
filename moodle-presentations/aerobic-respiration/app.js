(function () {
  'use strict';

  const slideIds = [
    'slide_1',
    'slide_2',
    'slide_3',
    'slide_4',
    'slide_5',
    'slide_6',
    'slide_7',
    'slide_8'
  ];

  let currentIndex = 0;
  let bridgePort = null;

  const stage = document.getElementById('deckStage');
  const slides = Array.from(document.querySelectorAll('.slide[data-slide-id]'));
  const slideBadge = document.getElementById('slideBadge');
  const slideHeading = document.getElementById('slideHeading');
  const slideCounter = document.getElementById('slideCounter');

  // Fixed 16:9 stage scaling (1600x900)
  function fitStage() {
    const scale = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    stage.style.setProperty('--stage-scale', String(Math.max(0.2, scale)));
  }
  window.addEventListener('resize', fitStage);
  fitStage();

  function showSlide(index, requestId) {
    if (index < 0 || index >= slideIds.length) return;
    currentIndex = index;

    slides.forEach((sec, i) => {
      sec.classList.toggle('active', i === currentIndex);
    });

    const activeSlide = slides[currentIndex];
    if (activeSlide) {
      slideBadge.textContent = activeSlide.dataset.badge || 'Aerobic Respiration';
      slideHeading.textContent = activeSlide.dataset.title || '';
    }

    slideCounter.textContent = (currentIndex + 1) + ' / ' + slideIds.length;

    if (bridgePort) {
      bridgePort.postMessage({
        protocolVersion: 1,
        type: 'slideChanged',
        slideId: slideIds[currentIndex],
        ...(requestId ? { requestId } : {})
      });
    }
  }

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

  // Slide 1 clickable hotspots -> jump to Stage 1–4
  document.querySelectorAll('[data-jump-slide]').forEach((el) => {
    const jump = () => {
      const target = Number(el.dataset.jumpSlide);
      if (!Number.isNaN(target)) showSlide(target);
    };
    el.addEventListener('click', jump);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        jump();
      }
    });
  });

  // Interactive step-by-step highlighting for Glycolysis, Link, Krebs & OxPhos
  function setStageStep(stageKey, stepVal) {
    const norm = String(stepVal);
    document.querySelectorAll('[data-step-bar="' + stageKey + '"] [data-step]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.step === norm);
    });
    document.querySelectorAll('[data-stage-group="' + stageKey + '"]').forEach((node) => {
      node.classList.toggle('dimmed', norm !== 'all' && node.dataset.step !== norm);
    });
    document.querySelectorAll('[data-bullet-list="' + stageKey + '"] .step-item').forEach((li) => {
      li.classList.toggle('highlighted', norm !== 'all' && li.dataset.step === norm);
    });
  }

  document.querySelectorAll('[data-step-bar] [data-step], [data-bullet-list] .step-item[data-step]').forEach((el) => {
    el.addEventListener('click', () => {
      setStageStep(el.dataset.stage, el.dataset.step);
    });
  });

  // Slide 3: Link Reaction 1x / 2x toggle
  const linkMultBtns = Array.from(document.querySelectorAll('[data-link-mult]'));
  linkMultBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = Number(btn.dataset.linkMult);
      linkMultBtns.forEach((b) => b.classList.toggle('active', b === btn));
      document.getElementById('svgLinkPyrTop').textContent = m + ' pyruvate';
      document.getElementById('svgLinkPyr').textContent = (m === 2 ? '2 ' : '') + 'pyruvate (3C)';
      document.getElementById('svgLinkCo2').textContent = m + ' CO₂ (decarboxylation)';
      document.getElementById('svgLinkNadIn').textContent = m + ' NAD';
      document.getElementById('svgLinkNadOut').textContent = m + ' reduced NAD';
      document.getElementById('svgLinkCoa').textContent = m + ' coenzyme A';
      document.getElementById('svgLinkAcetyl').textContent = m + ' acetyl CoA (2C)';
      document.getElementById('linkValCo2').textContent = String(m);
      document.getElementById('linkValNad').textContent = String(m);
    });
  });

  // Slide 4: Krebs Cycle 1 Turn / 2 Turns toggle
  const krebsTurnBtns = Array.from(document.querySelectorAll('[data-krebs-turns]'));
  krebsTurnBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = Number(btn.dataset.krebsTurns);
      krebsTurnBtns.forEach((b) => b.classList.toggle('active', b === btn));
      document.getElementById('krbValCo2').textContent = String(2 * t);
      document.getElementById('krbValNad').textContent = String(3 * t);
      document.getElementById('krbValFad').textContent = String(1 * t);
      document.getElementById('krbValAtp').textContent = String(1 * t);
    });
  });

  // Slide 8: Exam-style quick check (4 MCQs)
  const mcqBank = [
    {
      q: 'Which stage(s) of aerobic respiration produce ATP directly by substrate-linked reactions?',
      options: [
        'Glycolysis and Krebs cycle',
        'Link reaction and Krebs cycle',
        'Glycolysis and Link reaction',
        'Oxidative phosphorylation only'
      ],
      ans: 0,
      explain: 'Substrate-linked ATP is made in Glycolysis (net 2) and the Krebs cycle (2 per glucose).'
    },
    {
      q: 'Per molecule of glucose, how many reduced NAD and reduced FAD are oxidised in oxidative phosphorylation?',
      options: [
        '2 reduced NAD and 2 reduced FAD',
        '6 reduced NAD and 2 reduced FAD',
        '10 reduced NAD and 2 reduced FAD (producing 28 ATP)',
        '10 reduced NAD and 6 reduced FAD'
      ],
      ans: 2,
      explain: '10 reduced NAD (25 ATP) + 2 reduced FAD (3 ATP) are oxidised, producing 28 ATP.'
    },
    {
      q: 'Where does a high concentration of H⁺ ions (lower pH) build up during chemiosmosis?',
      options: [
        'Cell cytoplasm (cytosol)',
        'Mitochondrial matrix',
        'Intermembrane space of the mitochondrial envelope',
        'Inside the nucleus'
      ],
      ans: 2,
      explain: 'Energy from electrons in the ETC pumps H⁺ from the matrix into the intermembrane space.'
    },
    {
      q: 'Why do both the Krebs cycle and Link reaction stop when oxygen is absent?',
      options: [
        'Glucose can no longer enter the cell',
        'Coenzyme A is denatured without oxygen',
        'The ETC stops, so reduced NAD and reduced FAD cannot be re-oxidised',
        'ATP synthase reverses to break down pyruvate'
      ],
      ans: 2,
      explain: 'Without O₂ as final electron acceptor, the ETC halts and oxidised NAD/FAD run out in the matrix.'
    }
  ];

  const mcqProgress = document.getElementById('mcqProgress');
  const mcqScore = document.getElementById('mcqScore');
  const mcqQuestion = document.getElementById('mcqQuestion');
  const mcqOptions = document.getElementById('mcqOptions');
  const mcqFeedback = document.getElementById('mcqFeedback');
  const mcqNextBtn = document.getElementById('mcqNextBtn');
  const mcqRestartBtn = document.getElementById('mcqRestartBtn');
  let mcqIndex = 0;
  let mcqCorrect = 0;
  const mcqAnswered = new Array(mcqBank.length).fill(false);

  function renderMcq() {
    const item = mcqBank[mcqIndex];
    mcqProgress.textContent = 'Question ' + (mcqIndex + 1) + ' of ' + mcqBank.length;
    mcqScore.textContent = 'Score: ' + mcqCorrect + ' / ' + mcqBank.length;
    mcqQuestion.textContent = item.q;
    mcqFeedback.textContent = 'Select an answer to check your understanding.';
    mcqFeedback.className = 'mcq-feedback';
    mcqOptions.innerHTML = '';

    item.options.forEach((opt, optIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mcq-opt-btn';
      btn.textContent = String.fromCharCode(65 + optIdx) + '. ' + opt;
      btn.addEventListener('click', () => {
        Array.from(mcqOptions.children).forEach((b, bi) => {
          b.disabled = true;
          if (bi === item.ans) b.classList.add('correct');
          else if (bi === optIdx) b.classList.add('wrong');
        });
        if (!mcqAnswered[mcqIndex]) {
          mcqAnswered[mcqIndex] = true;
          if (optIdx === item.ans) mcqCorrect += 1;
          mcqScore.textContent = 'Score: ' + mcqCorrect + ' / ' + mcqBank.length;
        }
        const ok = optIdx === item.ans;
        mcqFeedback.textContent = (ok ? 'Correct! ' : 'Not quite. ') + item.explain;
        mcqFeedback.className = 'mcq-feedback ' + (ok ? 'is-correct' : 'is-wrong');
      });
      mcqOptions.appendChild(btn);
    });

    mcqNextBtn.textContent = mcqIndex === mcqBank.length - 1 ? 'First Question ↺' : 'Next Question →';
  }

  mcqNextBtn.addEventListener('click', () => {
    mcqIndex = (mcqIndex + 1) % mcqBank.length;
    renderMcq();
  });

  mcqRestartBtn.addEventListener('click', () => {
    mcqIndex = 0;
    mcqCorrect = 0;
    mcqAnswered.fill(false);
    renderMcq();
  });

  renderMcq();
  showSlide(0);
})();
