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
    const isTitle = Boolean(activeSlide && activeSlide.dataset.slideKind === 'title');
    stage.classList.toggle('is-title-slide', isTitle);
    if (activeSlide) {
      const secBadge = activeSlide.dataset.badge;
      slideBadge.textContent = secBadge
        ? 'IGCSE CHEMISTRY · EXTRACTION OF IRON · ' + secBadge.toUpperCase()
        : 'IGCSE CHEMISTRY · EXTRACTION OF IRON';
      slideHeading.textContent = activeSlide.dataset.title || '';
    }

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
    if (e.key === 'ArrowRight' || e.key === 'PageDown') showSlide(currentIndex + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') showSlide(currentIndex - 1);
    else if (e.key === 'Home') showSlide(0);
    else if (e.key === 'End') showSlide(slideIds.length - 1);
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

  // Slide 4: Interactive Blast Furnace Zone Explorer
  const zoneData = {
    all: {
      title: 'How the Blast Furnace Works Together',
      desc: 'Solid raw materials (hematite, coke, limestone) enter at the top while hot air blasts in near the bottom. Temperatures rise from ~400 °C at the top to ~1900 °C at the bottom.',
      eqs: [
        'Bottom: C + O₂ → CO₂',
        'Middle: CO₂ + C → 2CO  |  CaCO₃ → CaO + CO₂',
        'Top: Fe₂O₃ + 3CO → 2Fe + 3CO₂'
      ]
    },
    bot: {
      title: 'Bottom Zone (~1900 °C): Combustion & Tapping',
      desc: 'Pre-heated air blasts in through tuyères. Coke burns vigorously in oxygen in a strongly exothermic reaction, heating the furnace so iron and slag stay molten.',
      eqs: [
        'C(s) + O₂(g) → CO₂(g)  (exothermic)',
        'Molten iron sinks to the base; less-dense slag floats above it.'
      ]
    },
    mid: {
      title: 'Middle Zone (~900–1200 °C): Making CO & CaO',
      desc: 'Rising carbon dioxide reacts with more hot coke to form carbon monoxide (the reducing agent). High heat also thermally decomposes limestone into basic calcium oxide.',
      eqs: [
        'CO₂(g) + C(s) → 2CO(g)',
        'CaCO₃(s) → CaO(s) + CO₂(g)'
      ]
    },
    top: {
      title: 'Upper Zone (~400–700 °C): Reduction of Hematite',
      desc: 'Rising carbon monoxide reduces descending iron(III) oxide (hematite) into iron. The iron melts as it falls into the hotter lower furnace.',
      eqs: [
        'Fe₂O₃(s) + 3CO(g) → 2Fe(l) + 3CO₂(g)',
        'Waste gases (N₂, CO₂, unused CO) leave at the top.'
      ]
    }
  };

  const zoneBtns = Array.from(document.querySelectorAll('[data-zone-select]'));
  const zoneGroups = Array.from(document.querySelectorAll('.bf-zone'));
  const zoneTitle = document.getElementById('zoneDetailTitle');
  const zoneDesc = document.getElementById('zoneDetailDesc');
  const zoneEq = document.getElementById('zoneDetailEq');

  zoneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.zoneSelect;
      zoneBtns.forEach((b) => b.classList.toggle('active', b === btn));
      zoneGroups.forEach((g) => g.classList.toggle('dimmed', key !== 'all' && g.dataset.zone !== key));
      const info = zoneData[key];
      if (info) {
        zoneTitle.textContent = info.title;
        zoneDesc.textContent = info.desc;
        zoneEq.innerHTML = info.eqs.map((line) => '<span>' + line + '</span>').join('');
      }
    });
  });

  // Slide 5: Reaction step focus & Redox highlight toggle
  const rxnBtns = Array.from(document.querySelectorAll('[data-rxn-step]'));
  const rxnCards = Array.from(document.querySelectorAll('.rxn-card'));
  rxnBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const step = btn.dataset.rxnStep;
      rxnBtns.forEach((b) => b.classList.toggle('active', b === btn));
      rxnCards.forEach((c) => {
        const isMatch = step === 'all' || c.dataset.rxn === step;
        c.classList.toggle('dimmed', !isMatch);
        c.classList.toggle('focused', step !== 'all' && isMatch);
      });
    });
  });

  const redoxBtn = document.getElementById('redoxToggleBtn');
  const rxnStack = document.getElementById('rxnStack');
  const redoxLegend = document.getElementById('redoxLegend');
  if (redoxBtn && rxnStack && redoxLegend) {
    redoxBtn.addEventListener('click', () => {
      const on = redoxBtn.getAttribute('aria-pressed') !== 'true';
      redoxBtn.setAttribute('aria-pressed', String(on));
      rxnStack.classList.toggle('redox-on', on);
      redoxLegend.hidden = !on;
    });
  }

  // Slide 7: 6-question Exam-Style Quick Check
  const mcqBank = [
    {
      q: 'Why can iron be extracted from iron(III) oxide using carbon, unlike aluminium?',
      options: [
        'Iron is less reactive than carbon',
        'Iron is more reactive than carbon',
        'Iron has a lower melting point than carbon',
        'Iron ore dissolves easily in water'
      ],
      ans: 0,
      explain: 'Iron lies below carbon in the reactivity series, so carbon / CO can displace oxygen from Fe₂O₃.'
    },
    {
      q: 'Which four raw materials are fed into a blast furnace?',
      options: [
        'Bauxite, cryolite, coke and air',
        'Hematite, coke, limestone and hot air',
        'Hematite, sulfur, limestone and steam',
        'Iron filings, carbon dioxide, sand and air'
      ],
      ans: 1,
      explain: 'Hematite (Fe₂O₃), coke (C), limestone (CaCO₃) and hot air (O₂) are the four raw materials.'
    },
    {
      q: 'What is the main reducing agent that reduces iron(III) oxide in the blast furnace?',
      options: [
        'Carbon dioxide (CO₂)',
        'Calcium carbonate (CaCO₃)',
        'Carbon monoxide (CO)',
        'Silicon(IV) oxide (SiO₂)'
      ],
      ans: 2,
      explain: 'Carbon monoxide (formed from CO₂ + C → 2CO) reduces Fe₂O₃ to Fe: Fe₂O₃ + 3CO → 2Fe + 3CO₂.'
    },
    {
      q: 'In the reaction Fe₂O₃ + 3CO → 2Fe + 3CO₂, which substance is reduced?',
      options: [
        'Carbon monoxide (CO)',
        'Iron(III) oxide (Fe₂O₃)',
        'Carbon dioxide (CO₂)',
        'Calcium oxide (CaO)'
      ],
      ans: 1,
      explain: 'Iron(III) oxide loses oxygen to form iron, so Fe₂O₃ is reduced while CO is oxidised to CO₂.'
    },
    {
      q: 'What is the role of limestone (CaCO₃) in the blast furnace?',
      options: [
        'To lower the melting point of hematite',
        'To burn and produce heat',
        'To remove acidic silicon(IV) oxide impurities as slag',
        'To oxidise carbon monoxide to carbon dioxide'
      ],
      ans: 2,
      explain: 'Limestone decomposes to basic CaO, which neutralises acidic SiO₂ (sand) to form molten slag (CaSiO₃).'
    },
    {
      q: 'Why does molten slag float on top of molten iron at the bottom of the furnace?',
      options: [
        'Slag is less dense than molten iron',
        'Slag is hotter than molten iron',
        'Slag is insoluble in carbon dioxide',
        'Slag has a higher boiling point than iron'
      ],
      ans: 0,
      explain: 'Molten calcium silicate (slag) is less dense than molten iron, so it floats on top and stops iron re-oxidising.'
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
