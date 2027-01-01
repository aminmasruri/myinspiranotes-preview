(function () {
  'use strict';

  const SVG_NS = document.querySelector('svg').namespaceURI;
  const currentChapter = 'aerobic';
  const animationsPaused = false;

  const slideIds = [
    'slide_1',
    'slide_2',
    'slide_3',
    'slide_4',
    'slide_5',
    'slide_6',
    'slide_7',
    'slide_8',
    'slide_9'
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

  const STAGE_MAX_STEPS = { glycolysis: 4, link: 4, krebs: 6, oxphos: 5 };
  const activeStageStep = { glycolysis: 'all', link: 'all', krebs: 'all', oxphos: 'all' };
  let oxSimClock = 0;
  let glySimClock = 0;
  let linkSimClock = 0;
  let linkMult = 1;
  let krebsSimClock = 0;
  let krebsTurns = 1;
  let autoWalkTimer = null;
  let autoWalkStage = null;

  function stopAutoWalk() {
    if (autoWalkTimer) {
      clearInterval(autoWalkTimer);
      autoWalkTimer = null;
    }
    if (autoWalkStage) {
      const btn = document.querySelector('[data-walk-stage="' + autoWalkStage + '"]');
      if (btn) {
        btn.classList.remove('playing');
        btn.innerHTML = '&#9654; Step-by-Step';
      }
      autoWalkStage = null;
    }
  }

  function syncAnimPair(staticId, animId, stepNorm) {
    const staticSvg = document.getElementById(staticId);
    const animSvg = document.getElementById(animId);
    if (!staticSvg || !animSvg) return;
    const isAll = stepNorm === 'all';
    staticSvg.style.display = isAll ? 'block' : 'none';
    animSvg.style.display = isAll ? 'none' : 'block';
  }

  function setStageStep(stageId, stepIdx, keepWalkRunning) {
    if (!keepWalkRunning) stopAutoWalk();
    if (!STAGE_MAX_STEPS[stageId]) return;
    const normalized = stepIdx === 'all' ? 'all' : String(stepIdx);
    activeStageStep[stageId] = normalized;

    if (stageId === 'oxphos') oxSimClock = 0;
    if (stageId === 'glycolysis') {
      glySimClock = 0;
      syncAnimPair('glycolysisSvg', 'glycolysisAnimSvg', normalized);
    }
    if (stageId === 'link') {
      linkSimClock = 0;
      syncAnimPair('linkSvg', 'linkAnimSvg', normalized);
    }
    if (stageId === 'krebs') {
      krebsSimClock = 0;
      syncAnimPair('krebsSvg', 'krebsAnimSvg', normalized);
    }

    document.querySelectorAll('[data-step-bar="' + stageId + '"] [data-step-idx]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.stepIdx === normalized);
    });

    const currentNum = normalized === 'all' ? null : Number(normalized);
    document.querySelectorAll('[data-stage-group="' + stageId + '"]').forEach((node) => {
      node.classList.remove('past-step', 'future-step', 'active-step');
      if (currentNum !== null) {
        const nodeNum = Number(node.dataset.step);
        if (nodeNum < currentNum) node.classList.add('past-step');
        else if (nodeNum === currentNum) node.classList.add('active-step');
        else node.classList.add('future-step');
      }
    });

    const listContainer = document.querySelector('[data-bullet-list="' + stageId + '"]');
    if (listContainer) {
      listContainer.querySelectorAll('[data-step-idx]').forEach((item) => {
        item.classList.toggle('highlighted', normalized !== 'all' && item.dataset.stepIdx === normalized);
      });
    }
  }

  function showSlide(index, requestId) {
    if (index < 0 || index >= slideIds.length) return;
    stopAutoWalk();
    currentIndex = index;

    slides.forEach((sec, i) => {
      sec.classList.toggle('active', i === currentIndex);
    });

    const activeSlide = slides[currentIndex];
    const isTitle = Boolean(activeSlide && activeSlide.dataset.slideKind === 'title');
    stage.classList.toggle('is-title-slide', isTitle);
    if (activeSlide) {
      const secBadge = activeSlide.dataset.badge;
      slideBadge.textContent = secBadge ? 'AS & A LEVEL BIOLOGY · AEROBIC RESPIRATION · ' + secBadge.toUpperCase() : 'AS & A LEVEL BIOLOGY · AEROBIC RESPIRATION';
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

  document.addEventListener('click', (e) => {
    const walkBtn = e.target.closest('[data-walk-stage]');
    if (walkBtn) {
      const stageId = walkBtn.dataset.walkStage;
      if (autoWalkStage === stageId) {
        stopAutoWalk();
        return;
      }
      stopAutoWalk();
      autoWalkStage = stageId;
      walkBtn.classList.add('playing');
      walkBtn.innerHTML = '&#9646;&#9646; Auto-Stepping...';

      const maxSteps = STAGE_MAX_STEPS[stageId];
      const startStep = activeStageStep[stageId] === 'all' || Number(activeStageStep[stageId]) >= maxSteps
        ? 1
        : Number(activeStageStep[stageId]);
      setStageStep(stageId, startStep, true);

      autoWalkTimer = setInterval(() => {
        const cur = activeStageStep[stageId];
        if (cur === 'all') {
          stopAutoWalk();
          return;
        }
        const nextNum = Number(cur) + 1;
        if (nextNum <= maxSteps) setStageStep(stageId, nextNum, true);
        else {
          setStageStep(stageId, 'all', true);
          stopAutoWalk();
        }
      }, stageId === 'oxphos' ? 4200 : 4800);
      return;
    }

    const stepTrigger = e.target.closest('[data-stage-id][data-step-idx]');
    if (stepTrigger) {
      setStageStep(stepTrigger.dataset.stageId, stepTrigger.dataset.stepIdx);
      return;
    }

    const svgNode = e.target.closest('.svg-step-node[data-stage-group]');
    if (svgNode) {
      setStageStep(svgNode.dataset.stageGroup, svgNode.dataset.step);
    }
  });

  const linkMultBtns = Array.from(document.querySelectorAll('[data-link-mult]'));
  linkMultBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      linkMult = Number(btn.dataset.linkMult);
      const p = linkMult === 2 ? '2 ' : '';
      linkMultBtns.forEach((b) => b.classList.toggle('active', b === btn));
      const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
      setTxt('svgLinkPyrTop', p + 'pyruvate');
      setTxt('svgLinkPyr', p + 'pyruvate (3C)');
      setTxt('svgLinkCo2', p + 'CO₂ (decarboxylation)');
      setTxt('svgLinkNadIn', p + 'NAD');
      setTxt('svgLinkNadOut', p + 'reduced NAD');
      setTxt('svgLinkCoa', p + 'coenzyme A (CoA)');
      setTxt('svgLinkAcetyl', p + 'acetyl coenzyme A (2C)');
      setTxt('linkValCo2', String(linkMult));
      setTxt('linkValNad', String(linkMult));
    });
  });

  const krebsTurnBtns = Array.from(document.querySelectorAll('[data-krebs-turns]'));
  krebsTurnBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      krebsTurns = Number(btn.dataset.krebsTurns);
      const p = krebsTurns === 2 ? '2 ' : '';
      krebsTurnBtns.forEach((b) => b.classList.toggle('active', b === btn));
      const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
      setTxt('krbAcetyl', p + 'acetyl CoA');
      setTxt('krbCoaOut', p + 'CoA (reused)');
      setTxt('krbCo2A', p + 'CO₂');
      setTxt('krbCo2B', p + 'CO₂');
      setTxt('krbNad1', p + 'reduced NAD');
      setTxt('krbNad2', p + 'reduced NAD');
      setTxt('krbNad3', p + 'reduced NAD');
      setTxt('krbFad', p + 'reduced FAD');
      setTxt('krbAtp', p + 'ATP');
      setTxt('krbValCo2', String(2 * krebsTurns));
      setTxt('krbValNad', String(3 * krebsTurns));
      setTxt('krbValFad', String(1 * krebsTurns));
      setTxt('krbValAtp', String(1 * krebsTurns));
    });
  });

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

  /* ================= FULL-FIDELITY AEROBIC RESPIRATION SIMULATIONS ================= */
  function createSvgBadge(parent, label, bg, stroke, textFill, rOrW, isPill) {
    if (!parent) return null;
    const g = document.createElementNS(SVG_NS, 'g');
    if (isPill) {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(-rOrW / 2));
      rect.setAttribute('y', '-10');
      rect.setAttribute('width', String(rOrW));
      rect.setAttribute('height', '20');
      rect.setAttribute('rx', '7');
      rect.setAttribute('fill', bg);
      rect.setAttribute('stroke', stroke);
      rect.setAttribute('stroke-width', '1.8');
      g.appendChild(rect);
    } else {
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', '0');
      c.setAttribute('cy', '0');
      c.setAttribute('r', String(rOrW));
      c.setAttribute('fill', bg);
      c.setAttribute('stroke', stroke);
      c.setAttribute('stroke-width', '1.8');
      g.appendChild(c);
    }
    const t = document.createElementNS(SVG_NS, 'text');
    t.setAttribute('x', '0');
    t.setAttribute('y', '3.8');
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('font-size', isPill ? '9.5' : '9.5');
    t.setAttribute('font-weight', '800');
    t.setAttribute('fill', textFill);
    t.textContent = label;
    g.appendChild(t);
    parent.appendChild(g);
    return { g, textEl: t, shapeEl: g.firstChild };
  }

  function lerp(a, b, t) {
    return a + (b - a) * Math.max(0, Math.min(1, t));
  }

  function samplePolyline(pts, u) {
    const clamped = Math.max(0, Math.min(0.9999, u));
    const segs = pts.length - 1;
    const f = clamped * segs;
    const idx = Math.floor(f);
    const local = f - idx;
    return [
      lerp(pts[idx][0], pts[idx + 1][0], local),
      lerp(pts[idx][1], pts[idx + 1][1], local)
    ];
  }

  function initOxPhosSimulation() {
    const etcLayer = document.getElementById('liveEtcParticles');
    const zoomLayer = document.getElementById('liveZoomParticles');
    if (!etcLayer && !zoomLayer) return;
    const etcFlashRing = document.getElementById('etcFlashRing');
    const zoomFlashRing = document.getElementById('zoomFlashRing');
    const carrier1Pulse = document.getElementById('carrier1Pulse');
    const carrier3Pulse = document.getElementById('carrier3Pulse');
    const carrier4Pulse = document.getElementById('carrier4Pulse');
    const etcTurbineRotor = document.getElementById('etcTurbineRotor');
    const etcCRingBars = document.getElementById('etcCRingBars');
    const zoomTurbineRotor = document.getElementById('zoomTurbineRotor');
    const zoomCRingBars = document.getElementById('zoomCRingBars');
    const imsGradLabel = document.getElementById('imsGradLabel');
    const imsBgRect = document.getElementById('imsBgRect');
    const oxLivePhaseBanner = document.getElementById('oxLivePhaseBanner');

  // =========================================================================
  // MULTI-MOLECULE CAUSAL OXIDATIVE PHOSPHORYLATION SIMULATION
  // - ZERO H+ in intermembrane space at t = 0
  // - 12 moving coenzymes (10 [NAD][H] + 2 [FAD][H]) drawn as a [NAD]/[FAD] box
  //   with an attached [H] box:
  //   1. On contact with Carrier I / II, the [H] box visibly detaches while bare
  //      [NAD] / [FAD] swims away.
  //   2. The detached [H] box visibly splits into:
  //      * e- -> enters Electron Transport Chain
  //      * H+ -> drops into Mitochondrial Matrix (12 conserved H+ total)
  // - EVERY SINGLE matrix H+ is pumped UP into IMS when e- passes Carriers I/III/IV
  //   (ZERO disappearing H+ ions!).
  // - As soon as H+ builds up in IMS, 6 continuous overlapping waves run:
  //   * H+ flows down through rotating F0F1 ATP synthase
  //   * ADP + Pi visibly approach ATP synthase and combine into ATP as H+ passes
  //   * NO e- accumulates at Carrier IV: each e- immediately descends on arrival to
  //     react with exiting H+ and 1/2 O2 -> H2O, continuing until ALL 12 e- react!
  // =========================================================================

  const DOCK_DUR = 0.084;
  const DETACH_U = 0.46;
  const SPLIT_DUR = 0.030;
  const PUMP_DUR = 0.055;
  const TUNNEL_DUR = 0.075;
  const DESCEND_DUR = 0.055;
  const H2O_DUR = 0.055;

  // Helper: Creates a [NAD]/[FAD] box + separate detachable [H] box
  function createCoenzymeHWidget(parent, kind) {
    if (!parent) return null;
    const isNad = kind === 'NAD';
    const ns = SVG_NS;

    const coenzG = document.createElementNS(ns, 'g');
    const cRect = document.createElementNS(ns, 'rect');
    cRect.setAttribute('x', '-19');
    cRect.setAttribute('y', '-9.5');
    cRect.setAttribute('width', '38');
    cRect.setAttribute('height', '19');
    cRect.setAttribute('rx', '4.5');
    cRect.setAttribute('fill', isNad ? '#e6f2f8' : '#fce8f2');
    cRect.setAttribute('stroke', isNad ? '#20719c' : '#b8296b');
    cRect.setAttribute('stroke-width', '1.6');
    const cText = document.createElementNS(ns, 'text');
    cText.setAttribute('x', '0');
    cText.setAttribute('y', '3.5');
    cText.setAttribute('text-anchor', 'middle');
    cText.setAttribute('font-size', '9.5');
    cText.setAttribute('font-weight', '800');
    cText.setAttribute('fill', isNad ? '#20719c' : '#b8296b');
    cText.textContent = kind;
    coenzG.appendChild(cRect);
    coenzG.appendChild(cText);
    coenzG.style.opacity = '0';
    parent.appendChild(coenzG);

    const hBoxG = document.createElementNS(ns, 'g');
    const hRect = document.createElementNS(ns, 'rect');
    hRect.setAttribute('x', '-9');
    hRect.setAttribute('y', '-9.5');
    hRect.setAttribute('width', '18');
    hRect.setAttribute('height', '19');
    hRect.setAttribute('rx', '4');
    hRect.setAttribute('fill', '#fff5bf');
    hRect.setAttribute('stroke', '#b8296b');
    hRect.setAttribute('stroke-width', '1.7');
    const hText = document.createElementNS(ns, 'text');
    hText.setAttribute('x', '0');
    hText.setAttribute('y', '3.5');
    hText.setAttribute('text-anchor', 'middle');
    hText.setAttribute('font-size', '10');
    hText.setAttribute('font-weight', '800');
    hText.setAttribute('fill', '#8f184e');
    hText.textContent = 'H';
    hBoxG.appendChild(hRect);
    hBoxG.appendChild(hText);
    hBoxG.style.opacity = '0';
    parent.appendChild(hBoxG);

    return { coenzG, cRect, cText, hBoxG, hRect };
  }

  // 6 Continuous Reaction Waves (each wave reacts 2 e- + 2 H+ + 1/2 O2 -> H2O & makes ATP)
  const waveReactTimes = [0.42, 0.51, 0.60, 0.69, 0.78, 0.87];

  // 12 Individual Moving Coenzymes (10 [NAD][H] + 2 [FAD][H]) — exact 10:2 stoichiometry!
  const coenzymeStreams = [
    // Wave 0 (reacts @ 0.42)
    { kind: 'NAD', wave: 0, pairSlot: 0, startT: 0.000, startX: 36,  exitX: 122, startY: 326, entryCarrier: 1, matX: 88,  matY: 274, pumpX: 105, pumpStartT: 0.112, pulseIdx: 0, imsX: 46,  imsY: 54 },
    { kind: 'FAD', wave: 0, pairSlot: 1, startT: 0.045, startX: 146, exitX: 214, startY: 330, entryCarrier: 2, matX: 242, matY: 276, pumpX: 265, pumpStartT: 0.162, pulseIdx: 1, imsX: 84,  imsY: 38 },
    // Wave 1 (reacts @ 0.51)
    { kind: 'NAD', wave: 1, pairSlot: 0, startT: 0.090, startX: 46,  exitX: 128, startY: 332, entryCarrier: 1, matX: 118, matY: 292, pumpX: 105, pumpStartT: 0.202, pulseIdx: 0, imsX: 126, imsY: 62 },
    { kind: 'NAD', wave: 1, pairSlot: 1, startT: 0.130, startX: 32,  exitX: 118, startY: 324, entryCarrier: 1, matX: 280, matY: 290, pumpX: 265, pumpStartT: 0.242, pulseIdx: 1, imsX: 168, imsY: 40 },
    // Wave 2 (reacts @ 0.60)
    { kind: 'NAD', wave: 2, pairSlot: 0, startT: 0.180, startX: 42,  exitX: 126, startY: 330, entryCarrier: 1, matX: 94,  matY: 296, pumpX: 105, pumpStartT: 0.290, pulseIdx: 0, imsX: 210, imsY: 64 },
    { kind: 'FAD', wave: 2, pairSlot: 1, startT: 0.225, startX: 152, exitX: 218, startY: 328, entryCarrier: 2, matX: 334, matY: 276, pumpX: 347, pumpStartT: 0.340, pulseIdx: 2, imsX: 252, imsY: 42 },
    // Wave 3 (reacts @ 0.69)
    { kind: 'NAD', wave: 3, pairSlot: 0, startT: 0.270, startX: 38,  exitX: 124, startY: 326, entryCarrier: 1, matX: 116, matY: 274, pumpX: 105, pumpStartT: 0.382, pulseIdx: 0, imsX: 294, imsY: 62 },
    { kind: 'NAD', wave: 3, pairSlot: 1, startT: 0.310, startX: 48,  exitX: 130, startY: 332, entryCarrier: 1, matX: 252, matY: 296, pumpX: 265, pumpStartT: 0.422, pulseIdx: 1, imsX: 334, imsY: 40 },
    // Wave 4 (reacts @ 0.78)
    { kind: 'NAD', wave: 4, pairSlot: 0, startT: 0.360, startX: 34,  exitX: 120, startY: 328, entryCarrier: 1, matX: 96,  matY: 280, pumpX: 105, pumpStartT: 0.472, pulseIdx: 0, imsX: 374, imsY: 64 },
    { kind: 'NAD', wave: 4, pairSlot: 1, startT: 0.400, startX: 44,  exitX: 126, startY: 334, entryCarrier: 1, matX: 356, matY: 290, pumpX: 347, pumpStartT: 0.512, pulseIdx: 2, imsX: 408, imsY: 42 },
    // Wave 5 (reacts @ 0.87)
    { kind: 'NAD', wave: 5, pairSlot: 0, startT: 0.450, startX: 38,  exitX: 122, startY: 326, entryCarrier: 1, matX: 274, matY: 274, pumpX: 265, pumpStartT: 0.562, pulseIdx: 1, imsX: 438, imsY: 64 },
    { kind: 'NAD', wave: 5, pairSlot: 1, startT: 0.490, startX: 48,  exitX: 128, startY: 332, entryCarrier: 1, matX: 342, matY: 284, pumpX: 347, pumpStartT: 0.602, pulseIdx: 2, imsX: 462, imsY: 46 }
  ].map((cfg, i) => {
    const isNad = cfg.kind === 'NAD';
    const hContactX = cfg.entryCarrier === 1 ? 105 : 186;
    const dockX = hContactX - 28; // so attached [H] box lands dead center on Carrier I / II!
    const detachT = cfg.startT + DOCK_DUR * DETACH_U;
    const splitT = detachT + SPLIT_DUR;
    const reactT = waveReactTimes[cfg.wave];
    const eArriveC4 = reactT + (cfg.pairSlot === 0 ? -0.004 : 0.004);
    const tunnelStartT = reactT - TUNNEL_DUR + (cfg.pairSlot === 0 ? -0.006 : 0.006);
    const tunnelEndT = reactT + (cfg.pairSlot === 0 ? -0.004 : 0.004);
    return {
      ...cfg,
      idx: i,
      hContactX,
      dockX,
      detachT,
      splitT,
      reactT,
      eArriveC4,
      eTravelDur: eArriveC4 - splitT,
      tunnelStartT,
      tunnelEndT,
      hExitX: cfg.pairSlot === 0 ? 486 : 502,
      hExitY: cfg.pairSlot === 0 ? 356 : 364,
      ph: i * 0.65,
      widget: createCoenzymeHWidget(etcLayer, cfg.kind),
      eEl: createSvgBadge(
        etcLayer,
        'e⁻',
        '#fff5bf',
        isNad ? '#20719c' : '#b8296b',
        '#0c354d',
        8.6,
        false
      ),
      hEl: createSvgBadge(etcLayer, 'H⁺', '#fce8f2', '#b8296b', '#b8296b', 8.2, false)
    };
  });

  // Per-wave actors (ADP + Pi -> ATP at ATP synthase, and 1/2 O2 -> H2O at Carrier IV matrix site)
  const waveActors = waveReactTimes.map((reactT, w) => ({
    w,
    reactT,
    atpStartT: reactT - TUNNEL_DUR,
    atpEndT: reactT + 0.015,
    o2StartT: reactT - 0.004,
    h2oStartT: reactT + DESCEND_DUR,
    h2oEndT: reactT + DESCEND_DUR + H2O_DUR,
    adpEl: createSvgBadge(etcLayer, 'ADP', '#ffffff', '#0c354d', '#0c354d', 36, true),
    piEl: createSvgBadge(etcLayer, 'Pᵢ', '#fff5bf', '#dfb228', '#6e5200', 8.5, false),
    atpEl: createSvgBadge(etcLayer, 'ATP', '#e2f5ed', '#248a62', '#0f5438', 38, true),
    o2El: createSvgBadge(etcLayer, '½O₂', '#ffffff', '#20719c', '#0c354d', 34, true),
    h2oEl: createSvgBadge(etcLayer, 'H₂O', '#d9eef9', '#20719c', '#0c354d', 38, true)
  }));

  // Fig 12.8 Rotary Zoom View Elements
  const zoomPoolProtons = [
    [60, 44], [105, 76], [155, 46], [205, 78], [248, 48],
    [378, 46], [422, 76], [472, 42], [595, 74], [632, 44]
  ].map(([x, y], i) => ({
    x,
    y,
    ph: i * 0.8,
    el: createSvgBadge(zoomLayer, 'H⁺', '#fce8f2', '#b8296b', '#b8296b', 10.5, false)
  }));
  const zoomTunnelProton = createSvgBadge(zoomLayer, 'H⁺', '#e2f5ed', '#248a62', '#0f5438', 12, false);
  const zoomAdpAtp = createSvgBadge(zoomLayer, 'ADP', '#ffffff', '#0c354d', '#0c354d', 50, true);
  const zoomPi = createSvgBadge(zoomLayer, 'Pᵢ', '#fff5bf', '#dfb228', '#6e5200', 10.5, false);

  let ambientClock = 0;
  let lastTs = performance.now();

  function styleProtonBadge(badge, inAtpSynthase) {
    if (inAtpSynthase) {
      badge.shapeEl.setAttribute('fill', '#e2f5ed');
      badge.shapeEl.setAttribute('stroke', '#248a62');
      badge.textEl.setAttribute('fill', '#0f5438');
    } else {
      badge.shapeEl.setAttribute('fill', '#fce8f2');
      badge.shapeEl.setAttribute('stroke', '#b8296b');
      badge.textEl.setAttribute('fill', '#b8296b');
    }
  }

  function tickSimulation(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    const etcActive = !!(etcLayer && etcLayer.closest('.slide.active'));
    const zoomActive = !!(zoomLayer && zoomLayer.closest('.slide.active'));
    if (!animationsPaused && currentChapter === 'aerobic' && (etcActive || zoomActive)) {
      ambientClock += dt;
      oxSimClock += dt;

      const stepSel = activeStageStep.oxphos;
      let t = 0;
      if (stepSel === 'all') {
        t = (oxSimClock / 24.0) % 1;
      } else if (stepSel === '1') {
        t = lerp(0.0, 0.30, (oxSimClock / 7.0) % 1);
      } else if (stepSel === '2') {
        t = lerp(0.10, 0.56, (oxSimClock / 8.0) % 1);
      } else if (stepSel === '3') {
        t = lerp(0.08, 0.56, (oxSimClock / 8.0) % 1);
      } else if (stepSel === '4') {
        t = lerp(0.32, 0.88, (oxSimClock / 9.0) % 1);
      } else if (stepSel === '5') {
        t = lerp(0.36, 0.98, (oxSimClock / 9.0) % 1);
      }

      if (etcActive) {
        let imsCount = 0;
        let h2oDone = 0;
        const pulses = [0, 0, 0];
        let atpSpinActive = false;
        let atpFlash = 0;

        // --- ANIMATE ALL 12 COENZYMES ([NAD][H] / [FAD][H]), THEIR [H] SPLIT, e-, AND CONSERVED H+ ---
        coenzymeStreams.forEach((s) => {
          const isNad = s.kind === 'NAD';
          const w = s.widget;

          // 1. Moving [NAD]/[FAD] box + attached [H] box that detaches at carrier & splits!
          if (t >= s.startT && t <= s.startT + DOCK_DUR) {
            const u = (t - s.startT) / DOCK_DUR;
            const detached = u >= DETACH_U;
            const [cx, cy] = !detached
              ? samplePolyline([[s.startX, s.startY], [s.dockX - 8, 268], [s.dockX, 246]], u / DETACH_U)
              : samplePolyline([[s.dockX, 246], [s.dockX + 12, 268], [s.exitX, s.startY]], (u - DETACH_U) / (1 - DETACH_U));
            w.coenzG.style.opacity = '1';
            w.coenzG.setAttribute('transform', `translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`);
            w.cRect.setAttribute('fill', detached ? '#ffffff' : (isNad ? '#e6f2f8' : '#fce8f2'));

            if (!detached) {
              // [H] box rides attached right next to [NAD] / [FAD]
              w.hBoxG.style.opacity = '1';
              w.hBoxG.setAttribute('transform', `translate(${(cx + 28).toFixed(1)}, ${cy.toFixed(1)})`);
            }
          } else {
            w.coenzG.style.opacity = '0';
          }

          // Detached [H] box sitting at carrier contact, glowing before splitting into e- and H+
          if (t >= s.detachT && t < s.splitT) {
            const ks = (t - s.detachT) / SPLIT_DUR;
            const hy = lerp(246, 232, ks);
            const sc = (1 + Math.sin(ks * Math.PI) * 0.22).toFixed(2);
            w.hBoxG.style.opacity = '1';
            w.hBoxG.setAttribute('transform', `translate(${s.hContactX}, ${hy.toFixed(1)}) scale(${sc})`);
          } else if (t < s.startT || t >= s.splitT) {
            w.hBoxG.style.opacity = '0';
          }

          // 2. Electron (e-) splits UP from [H] at splitT -> travels ETC -> IMMEDIATELY descends at Carrier IV (ZERO pileup!)
          const ePts =
            s.entryCarrier === 1
              ? [[105, 232], [105, 202], [146, 182], [186, 198], [226, 182], [265, 198], [306, 182], [347, 198]]
              : [[186, 232], [186, 204], [226, 186], [265, 202], [306, 186], [347, 204]];
          const eReactEndT = s.reactT + DESCEND_DUR;

          if (t < s.splitT) {
            s.eEl.g.style.opacity = '0';
          } else if (t < s.eArriveC4) {
            const ke = (t - s.splitT) / s.eTravelDur;
            const [ex, ey] = samplePolyline(ePts, ke);
            s.eEl.g.style.opacity = '1';
            s.eEl.g.setAttribute('transform', `translate(${ex.toFixed(1)}, ${ey.toFixed(1)})`);
          } else if (t < eReactEndT) {
            // Immediately leaves Carrier IV to meet H+ (from ATP synthase) + 1/2 O2 at (316, 360)
            const kd = (t - s.eArriveC4) / (eReactEndT - s.eArriveC4);
            const xOff = s.pairSlot === 0 ? -5 : 5;
            const [ex, ey] = samplePolyline([[347, 200], [334 + xOff, 290], [316 + xOff * 0.5, 360]], kd);
            s.eEl.g.style.opacity = '1';
            s.eEl.g.setAttribute('transform', `translate(${ex.toFixed(1)}, ${ey.toFixed(1)})`);
          } else {
            // Reacted into H2O!
            s.eEl.g.style.opacity = '0';
          }

          // 3. Conserved H+ ion: splits DOWN from [H] -> Matrix -> Pumped UP into IMS -> ATP synthase -> H2O!
          const pumpEndT = s.pumpStartT + PUMP_DUR;
          if (t < s.splitT) {
            s.hEl.g.style.opacity = '0';
            styleProtonBadge(s.hEl, false);
          } else if (t < s.pumpStartT) {
            // Drops from [H] split point into mitochondrial matrix & waits visibly below its pump
            const kMat = Math.min(1, (t - s.splitT) / 0.036);
            const bob = Math.sin(ambientClock * 2.4 + s.ph) * 2.0;
            const px = lerp(s.hContactX, s.matX, kMat);
            const py = lerp(234, s.matY, kMat) + bob * kMat;
            styleProtonBadge(s.hEl, false);
            s.hEl.g.style.opacity = '1';
            s.hEl.g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)})`);
          } else if (t < pumpEndT) {
            // Actively pumped UP through Carrier I / III / IV into intermembrane space!
            const kPump = (t - s.pumpStartT) / PUMP_DUR;
            const [px, py] = samplePolyline(
              [[s.matX, s.matY], [s.pumpX, 240], [s.pumpX, 64], [s.imsX, s.imsY]],
              kPump
            );
            styleProtonBadge(s.hEl, false);
            s.hEl.g.style.opacity = '1';
            s.hEl.g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)})`);
            pulses[s.pulseIdx] = Math.max(pulses[s.pulseIdx], Math.sin(kPump * Math.PI) * 0.9);
          } else if (t < s.tunnelStartT) {
            // Accumulated in intermembrane space — creating the [H+] concentration gradient!
            imsCount += 1;
            const dy = Math.sin(ambientClock * 2.4 + s.ph) * 2.5;
            styleProtonBadge(s.hEl, false);
            s.hEl.g.style.opacity = '1';
            s.hEl.g.setAttribute('transform', `translate(${s.imsX}, ${(s.imsY + dy).toFixed(1)})`);
          } else if (t < s.tunnelEndT) {
            // Passing down through rotating F0F1 ATP synthase channel!
            atpSpinActive = true;
            const kTun = (t - s.tunnelStartT) / (s.tunnelEndT - s.tunnelStartT);
            const [hx, hy] = samplePolyline(
              [[s.imsX, s.imsY], [462, 118], [494, 158], [494, 296], [s.hExitX, s.hExitY]],
              kTun
            );
            styleProtonBadge(s.hEl, true);
            s.hEl.g.style.opacity = '1';
            s.hEl.g.setAttribute('transform', `translate(${hx.toFixed(1)}, ${hy.toFixed(1)})`);
          } else if (t < eReactEndT) {
            // Glides from bottom of ATP synthase to meet descending e- + 1/2 O2 at (316, 360)!
            const ko = (t - s.tunnelEndT) / (eReactEndT - s.tunnelEndT);
            const [hx, hy] = samplePolyline([[s.hExitX, s.hExitY], [410, 368], [316, 360]], ko);
            styleProtonBadge(s.hEl, true);
            s.hEl.g.style.opacity = '1';
            s.hEl.g.setAttribute('transform', `translate(${hx.toFixed(1)}, ${hy.toFixed(1)})`);
          } else {
            // Combined with e- and O2 to form H2O!
            s.hEl.g.style.opacity = '0';
          }
        });

        // --- ANIMATE PER-WAVE ADP + Pi -> ATP (APPROACHING CHANNEL!) AND 1/2 O2 -> H2O ---
        waveActors.forEach((wa) => {
          if (t >= wa.h2oStartT) h2oDone += 1;

          // 1. Live ADP + Pi approaching ATP synthase -> combining into ATP as H+ passes!
          if (t >= wa.atpStartT && t < wa.atpEndT) {
            const kw = (t - wa.atpStartT) / (wa.atpEndT - wa.atpStartT);
            if (kw < 0.52) {
              const ka = kw / 0.52;
              wa.adpEl.g.style.opacity = '1';
              wa.adpEl.g.setAttribute('transform', `translate(${lerp(414, 484, ka).toFixed(1)}, ${lerp(336, 302, ka).toFixed(1)})`);
              wa.piEl.g.style.opacity = '1';
              wa.piEl.g.setAttribute('transform', `translate(${lerp(438, 504, ka).toFixed(1)}, ${lerp(360, 308, ka).toFixed(1)})`);
              wa.atpEl.g.style.opacity = '0';
            } else {
              const kb = (kw - 0.52) / 0.48;
              wa.adpEl.g.style.opacity = '0';
              wa.piEl.g.style.opacity = '0';
              const fadeAtp = kb > 0.78 ? (1 - (kb - 0.78) / 0.22) : 1;
              wa.atpEl.g.style.opacity = fadeAtp.toFixed(2);
              wa.atpEl.g.setAttribute('transform', `translate(${lerp(494, 594, kb).toFixed(1)}, ${lerp(304, 344, kb).toFixed(1)})`);
              atpFlash = Math.max(atpFlash, Math.max(0, 1 - kb * 2.4));
            }
          } else {
            wa.adpEl.g.style.opacity = '0';
            wa.piEl.g.style.opacity = '0';
            wa.atpEl.g.style.opacity = '0';
          }

          // 2. Incoming 1/2 O2 meets e- + H+ -> forms H2O!
          if (t >= wa.o2StartT && t < wa.h2oStartT) {
            const ko = (t - wa.o2StartT) / (wa.h2oStartT - wa.o2StartT);
            wa.o2El.g.style.opacity = '1';
            wa.o2El.g.setAttribute('transform', `translate(${lerp(264, 316, ko).toFixed(1)}, 360)`);
            wa.h2oEl.g.style.opacity = '0';
          } else if (t >= wa.h2oStartT && t < wa.h2oEndT) {
            const kh = (t - wa.h2oStartT) / (wa.h2oEndT - wa.h2oStartT);
            wa.o2El.g.style.opacity = '0';
            const fadeW = kh > 0.70 ? (1 - (kh - 0.70) / 0.30) : 1;
            const sc = (1 + Math.sin(kh * Math.PI) * 0.16).toFixed(2);
            wa.h2oEl.g.style.opacity = fadeW.toFixed(2);
            wa.h2oEl.g.setAttribute('transform', `translate(316, ${lerp(360, 344, kh).toFixed(1)}) scale(${sc})`);
          } else {
            wa.o2El.g.style.opacity = '0';
            wa.h2oEl.g.style.opacity = '0';
          }
        });

        // Continuous rotary spin of F0F1 ATP synthase whenever H+ is flowing through it!
        if (atpSpinActive) {
          const rotDeg = ((t * 2880) % 360).toFixed(1);
          if (etcTurbineRotor) etcTurbineRotor.setAttribute('transform', `translate(494, 296) rotate(${rotDeg})`);
          if (etcCRingBars) {
            const shift = ((t * 280) % 12) - 6;
            etcCRingBars.setAttribute('transform', `translate(${shift.toFixed(1)}, 0)`);
          }
        }

        carrier1Pulse.setAttribute('opacity', pulses[0].toFixed(2));
        carrier3Pulse.setAttribute('opacity', pulses[1].toFixed(2));
        carrier4Pulse.setAttribute('opacity', pulses[2].toFixed(2));
        etcFlashRing.setAttribute('opacity', atpFlash.toFixed(2));

        // Dynamic IMS concentration gradient label & background depth
        if (imsGradLabel) {
          if (imsCount === 0 && h2oDone === 0) imsGradLabel.textContent = '0 H⁺ (no gradient yet)';
          else if (imsCount === 0 && h2oDone >= 6) imsGradLabel.textContent = 'All H⁺ & e⁻ reacted → H₂O!';
          else if (imsCount < 4) imsGradLabel.textContent = `${imsCount} H⁺ in IMS — pumping & flowing...`;
          else imsGradLabel.textContent = `${imsCount} H⁺ — High [H⁺] gradient drives ATP synthase!`;
        }
        if (imsBgRect) {
          imsBgRect.setAttribute('fill', imsCount === 0 ? '#ecf7fd' : imsCount < 4 ? '#dceff9' : '#c6e5f7');
        }

        if (t < 0.15) {
          oxLivePhaseBanner.innerHTML = '1. [NAD][H] &amp; [FAD][H] touch carriers &rarr; [H] detaches &amp; splits into e&#8315; (ETC) + H&#8314; (matrix)';
        } else if (t < 0.34) {
          oxLivePhaseBanner.innerHTML = `2&ndash;3. Moving e&#8315; pump matrix H&#8314; UP into intermembrane space (${imsCount} H&#8314; building gradient)`;
        } else if (h2oDone < 6) {
          oxLivePhaseBanner.innerHTML = `4&ndash;5. Continuous flow: H&#8314; spins ATP synthase (ADP + P&#7522; &rarr; ATP) &amp; reacts with e&#8315; + O&#8322; &rarr; H&#8322;O (${h2oDone}/6)`;
        } else {
          oxLivePhaseBanner.innerHTML = 'Complete: all 12 e&#8315; &amp; H&#8314; reacted with O&#8322; &rarr; H&#8322;O (Net yield per glucose: 28 ATP)';
        }
      } else {
        // Fig 12.8 Rotary ATP Synthase Close-up View Choreography
        oxLivePhaseBanner.innerHTML = 'High [H&#8314;] gradient spins the F&#8320;F&#8321; rotary ATP synthase &rarr; ADP + P&#7522; becomes ATP';
        zoomPoolProtons.forEach((p) => {
          const dy = Math.sin(ambientClock * 2.3 + p.ph) * 4.5;
          p.el.g.setAttribute('transform', `translate(${p.x}, ${(p.y + dy).toFixed(1)})`);
        });

        const uZ = (ambientClock * 0.36) % 1;
        // Continuous rotary spin of F1 turbine & c-ring bars!
        const zDeg = ((ambientClock * 130) % 360).toFixed(1);
        if (zoomTurbineRotor) zoomTurbineRotor.setAttribute('transform', `translate(319, 310) rotate(${zDeg})`);
        if (zoomCRingBars) {
          const zShift = ((ambientClock * 28) % 16) - 8;
          zoomCRingBars.setAttribute('transform', `translate(${zShift.toFixed(1)}, 0)`);
        }

        if (uZ < 0.56) {
          const k = uZ / 0.56;
          const [hx, hy] = samplePolyline([[248, 48], [262, 120], [319, 160], [319, 310]], k);
          zoomTunnelProton.g.setAttribute('transform', `translate(${hx.toFixed(1)}, ${hy.toFixed(1)})`);

          zoomAdpAtp.g.setAttribute(
            'transform',
            `translate(${lerp(200, 306, k).toFixed(1)}, ${lerp(358, 314, k).toFixed(1)})`
          );
          zoomAdpAtp.textEl.textContent = 'ADP';
          zoomAdpAtp.shapeEl.setAttribute('fill', '#ffffff');
          zoomAdpAtp.shapeEl.setAttribute('stroke', '#0c354d');
          zoomAdpAtp.textEl.setAttribute('fill', '#0c354d');

          zoomPi.g.style.opacity = '1';
          zoomPi.g.setAttribute(
            'transform',
            `translate(${lerp(232, 330, k).toFixed(1)}, ${lerp(380, 316, k).toFixed(1)})`
          );
          zoomFlashRing.setAttribute('opacity', '0');
        } else {
          const k = (uZ - 0.56) / 0.44;
          zoomTunnelProton.g.setAttribute('transform', `translate(319, ${lerp(310, 382, k).toFixed(1)})`);

          zoomAdpAtp.g.setAttribute(
            'transform',
            `translate(${lerp(319, 434, k).toFixed(1)}, ${lerp(314, 358, k).toFixed(1)})`
          );
          zoomAdpAtp.textEl.textContent = 'ATP';
          zoomAdpAtp.shapeEl.setAttribute('fill', '#e2f5ed');
          zoomAdpAtp.shapeEl.setAttribute('stroke', '#248a62');
          zoomAdpAtp.textEl.setAttribute('fill', '#0f5438');

          zoomPi.g.style.opacity = '0';
          zoomFlashRing.setAttribute('opacity', Math.max(0, 1 - k * 2.4).toFixed(2));
        }
      }
    }

    requestAnimationFrame(tickSimulation);
  }
  requestAnimationFrame(tickSimulation);
  }

  /* ================= SLIDE 1: GLYCOLYSIS CARBON-BEAD STEP ANIMATION ================= */
  function initGlycolysisCarbonAnimation() {
    const stage = document.getElementById('glyAnimStage');
    const headerBg = document.getElementById('glyAnimHeaderBg');
    const headerText = document.getElementById('glyAnimHeaderText');
    const footerBg = document.getElementById('glyAnimFooterBg');
    const footerText = document.getElementById('glyAnimFooterText');
    if (!stage) return;

    const ns = SVG_NS;
    function mkEl(tag, attrs, parent) {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      (parent || stage).appendChild(el);
      return el;
    }

    // Smooth ease-in-out helper
    function ease(x) {
      const c = Math.max(0, Math.min(1, x));
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    }

    // Layer order: bonds -> cleavage -> carbons -> phosphates -> cofactors -> labels
    const bondLayer = mkEl('g', {});
    const fxLayer = mkEl('g', {});
    const molLayer = mkEl('g', {});
    const actorLayer = mkEl('g', {});
    const labelLayer = mkEl('g', {});

    // 5 carbon-carbon covalent bond bars (b0..b4)
    const cBonds = Array.from({ length: 5 }, () =>
      mkEl('line', { stroke: '#3a5970', 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: 0 }, bondLayer)
    );
    // 4 phosphate-carbon bond bars (pb0..pb3)
    const pBonds = Array.from({ length: 4 }, (_, i) =>
      mkEl('line', { stroke: i < 2 ? '#b8296b' : '#20719c', 'stroke-width': 3.4, 'stroke-linecap': 'round', opacity: 0 }, bondLayer)
    );
    // 2 H-carbon tiny bond ticks for Step 3
    const hBonds = Array.from({ length: 2 }, () =>
      mkEl('line', { stroke: '#b8296b', 'stroke-width': 2.5, opacity: 0 }, bondLayer)
    );

    // Cleavage FX (Step 2)
    const splitLine = mkEl('line', {
      x1: 340, y1: 144, x2: 340, y2: 286,
      stroke: '#248a62', 'stroke-width': 2.6, 'stroke-dasharray': '6 5', opacity: 0
    }, fxLayer);
    const splitSpark = mkEl('circle', {
      cx: 340, cy: 216, r: 22, fill: 'none', stroke: '#248a62', 'stroke-width': 4, opacity: 0
    }, fxLayer);

    // 6 Carbon Beads (each circle = 1 carbon atom!)
    const carbons = Array.from({ length: 6 }, () => {
      const g = mkEl('g', { opacity: 0 }, molLayer);
      const circle = mkEl('circle', { cx: 0, cy: 0, r: 19, fill: '#e6f2f8', stroke: '#20719c', 'stroke-width': 2.8 }, g);
      const txt = mkEl('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0c354d' }, g);
      txt.textContent = 'C';
      return { g, circle, txt };
    });

    function styleCarbon(cObj, palette) {
      if (palette === 'blue') {
        cObj.circle.setAttribute('fill', '#e6f2f8');
        cObj.circle.setAttribute('stroke', '#20719c');
      } else if (palette === 'amber') {
        cObj.circle.setAttribute('fill', '#fff5bf');
        cObj.circle.setAttribute('stroke', '#dfb228');
      } else if (palette === 'green') {
        cObj.circle.setAttribute('fill', '#e2f5ed');
        cObj.circle.setAttribute('stroke', '#248a62');
      } else {
        cObj.circle.setAttribute('fill', '#ffffff');
        cObj.circle.setAttribute('stroke', '#20719c');
      }
    }

    // 4 Phosphate Beads (p0, p1 = magenta ATP phosphates; p2, p3 = blue inorganic Pi)
    const phosphates = Array.from({ length: 4 }, (_, i) => {
      const isAtpP = i < 2;
      const g = mkEl('g', { opacity: 0 }, actorLayer);
      const circle = mkEl('circle', {
        cx: 0, cy: 0, r: 13,
        fill: isAtpP ? '#b8296b' : '#20719c',
        stroke: '#ffffff', 'stroke-width': 2
      }, g);
      const txt = mkEl('text', { x: 0, y: 4.5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#ffffff' }, g);
      txt.textContent = isAtpP ? 'P' : 'Pᵢ';
      return { g, circle, txt };
    });

    // 4 Nucleotide Boxes (ADP / ATP)
    const nucs = Array.from({ length: 4 }, () => {
      const g = mkEl('g', { opacity: 0 }, actorLayer);
      const rect = mkEl('rect', { x: -24, y: -12, width: 48, height: 24, rx: 7, fill: '#fce8f2', stroke: '#b8296b', 'stroke-width': 2 }, g);
      const txt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#b8296b' }, g);
      txt.textContent = 'ATP';
      return { g, rect, txt };
    });

    function styleNuc(nObj, mode) {
      if (mode === 'atp-spend') {
        nObj.rect.setAttribute('fill', '#fce8f2');
        nObj.rect.setAttribute('stroke', '#b8296b');
        nObj.txt.setAttribute('fill', '#b8296b');
        nObj.txt.textContent = 'ATP';
      } else if (mode === 'adp') {
        nObj.rect.setAttribute('fill', '#ffffff');
        nObj.rect.setAttribute('stroke', '#0c354d');
        nObj.txt.setAttribute('fill', '#0c354d');
        nObj.txt.textContent = 'ADP';
      } else {
        nObj.rect.setAttribute('fill', '#e2f5ed');
        nObj.rect.setAttribute('stroke', '#248a62');
        nObj.txt.setAttribute('fill', '#0f5438');
        nObj.txt.textContent = 'ATP';
      }
    }

    // 2 NAD boxes + 2 detachable [H] boxes for Step 3 (matching OxPhos [NAD][H] language!)
    const nads = Array.from({ length: 2 }, () => {
      const g = mkEl('g', { opacity: 0 }, actorLayer);
      const rect = mkEl('rect', { x: -22, y: -11, width: 44, height: 22, rx: 5, fill: '#ffffff', stroke: '#20719c', 'stroke-width': 1.9 }, g);
      const txt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: '#20719c' }, g);
      txt.textContent = 'NAD';
      return { g, rect, txt };
    });
    const hBoxes = Array.from({ length: 2 }, () => {
      const g = mkEl('g', { opacity: 0 }, actorLayer);
      mkEl('rect', { x: -10, y: -11, width: 20, height: 22, rx: 4.5, fill: '#fff5bf', stroke: '#b8296b', 'stroke-width': 1.9 }, g);
      const txt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#8f184e' }, g);
      txt.textContent = 'H';
      return { g };
    });

    // Dynamic Molecule Labels
    const lblCenter = mkEl('text', { x: 340, y: 292, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0c354d', opacity: 0 }, labelLayer);
    const lblSub = mkEl('text', { x: 340, y: 332, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: '#4a6375', opacity: 0 }, labelLayer);
    const lblLeft = mkEl('text', { x: 194, y: 292, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#0c354d', opacity: 0 }, labelLayer);
    const lblRight = mkEl('text', { x: 486, y: 292, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#0c354d', opacity: 0 }, labelLayer);
    const lblTopL = mkEl('text', { x: 132, y: 84, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#20719c', opacity: 0 }, labelLayer);
    const lblTopR = mkEl('text', { x: 548, y: 84, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#20719c', opacity: 0 }, labelLayer);

    function setPos(el, x, y, sc) {
      el.setAttribute('transform', sc ? `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc.toFixed(2)})` : `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
    }
    function setLine(ln, x1, y1, x2, y2, op) {
      ln.setAttribute('x1', x1.toFixed(1));
      ln.setAttribute('y1', y1.toFixed(1));
      ln.setAttribute('x2', x2.toFixed(1));
      ln.setAttribute('y2', y2.toFixed(1));
      ln.setAttribute('opacity', op.toFixed(2));
    }

    function resetAll() {
      cBonds.forEach((b) => b.setAttribute('opacity', '0'));
      pBonds.forEach((b) => b.setAttribute('opacity', '0'));
      hBonds.forEach((b) => b.setAttribute('opacity', '0'));
      splitLine.setAttribute('opacity', '0');
      splitSpark.setAttribute('opacity', '0');
      carbons.forEach((c) => c.g.setAttribute('opacity', '0'));
      phosphates.forEach((p) => p.g.setAttribute('opacity', '0'));
      nucs.forEach((n) => n.g.setAttribute('opacity', '0'));
      nads.forEach((n) => n.g.setAttribute('opacity', '0'));
      hBoxes.forEach((h) => h.g.setAttribute('opacity', '0'));
      [lblCenter, lblSub, lblLeft, lblRight, lblTopL, lblTopR].forEach((l) => l.setAttribute('opacity', '0'));
    }

    let glyLastTs = performance.now();
    function tickGly(now) {
      const dt = Math.min(0.05, (now - glyLastTs) / 1000);
      glyLastTs = now;

      const step = activeStageStep.glycolysis;
      if (!animationsPaused && currentChapter === 'aerobic' && currentSlide === 1 && step !== 'all') {
        glySimClock += dt;
        const u = (glySimClock / 4.6) % 1;
        resetAll();

        // ===================================================================
        // STEP 1: PHOSPHORYLATION (6C Glucose + 2 ATP -> 6C + 2 P + 2 ADP)
        // ===================================================================
        if (step === '1') {
          headerBg.setAttribute('stroke', '#e2a6c3');
          headerBg.setAttribute('fill', '#fdf5f9');
          headerText.setAttribute('fill', '#b8296b');
          headerText.textContent = 'Step 1: Phosphorylation — 2 ATP donate 2 phosphates to 6-carbon glucose';
          footerBg.setAttribute('stroke', '#e2a6c3');
          footerText.textContent = 'Glucose (6C) + 2 ATP  →  Fructose 1,6-bisphosphate (6C + 2 P) + 2 ADP';

          const baseX = [220, 268, 316, 364, 412, 460];
          const yC = 216;
          const p1Docked = u >= 0.34;
          const p2Docked = u >= 0.62;
          const pal = p2Docked ? 'amber' : 'blue';

          for (let i = 0; i < 6; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleCarbon(carbons[i], pal);
            setPos(carbons[i].g, baseX[i], yC);
          }
          for (let i = 0; i < 5; i++) {
            setLine(cBonds[i], baseX[i] + 19, yC, baseX[i + 1] - 19, yC, 1);
          }

          // ATP #1 approaches C1 (left) and donates P0, leaving as ADP
          nucs[0].g.setAttribute('opacity', '1');
          phosphates[0].g.setAttribute('opacity', '1');
          phosphates[0].txt.textContent = 'P';
          if (u < 0.34) {
            const k = ease(u / 0.34);
            const nx = lerp(110, 148, k);
            const ny = lerp(104, 198, k);
            styleNuc(nucs[0], 'atp-spend');
            setPos(nucs[0].g, nx, ny);
            setPos(phosphates[0].g, nx + 34, ny);
          } else {
            const k = ease(Math.min(1, (u - 0.34) / 0.22));
            styleNuc(nucs[0], 'adp');
            setPos(nucs[0].g, lerp(148, 102, k), lerp(198, 310, k));
            const px = lerp(182, 174, k);
            const py = lerp(198, yC, k);
            setPos(phosphates[0].g, px, py);
            setLine(pBonds[0], 187, yC, 201, yC, k);
          }

          // ATP #2 approaches C6 (right) and donates P1, leaving as ADP
          nucs[1].g.setAttribute('opacity', '1');
          phosphates[1].g.setAttribute('opacity', '1');
          phosphates[1].txt.textContent = 'P';
          if (u < 0.28) {
            styleNuc(nucs[1], 'atp-spend');
            setPos(nucs[1].g, 570, 104);
            setPos(phosphates[1].g, 536, 104);
          } else if (u < 0.62) {
            const k = ease((u - 0.28) / 0.34);
            const nx = lerp(570, 532, k);
            const ny = lerp(104, 198, k);
            styleNuc(nucs[1], 'atp-spend');
            setPos(nucs[1].g, nx, ny);
            setPos(phosphates[1].g, nx - 34, ny);
          } else {
            const k = ease(Math.min(1, (u - 0.62) / 0.20));
            styleNuc(nucs[1], 'adp');
            setPos(nucs[1].g, lerp(532, 578, k), lerp(198, 310, k));
            const px = lerp(498, 506, k);
            const py = lerp(198, yC, k);
            setPos(phosphates[1].g, px, py);
            setLine(pBonds[1], 479, yC, 493, yC, k);
          }

          lblCenter.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          if (!p1Docked) {
            lblCenter.textContent = 'Glucose (6 carbons)';
            lblSub.textContent = 'ATP approaches carbon 1 to transfer a phosphate group (P)';
          } else if (!p2Docked) {
            lblCenter.textContent = 'Glucose phosphate (6C + 1 P)';
            lblSub.textContent = '1st ADP leaves (reused to make ATP) • 2nd ATP approaches carbon 6';
          } else {
            lblCenter.textContent = 'Fructose 1,6-bisphosphate (6C + 2 P) → splits in Step 2';
            lblSub.textContent = '2 ADP released (reused to make ATP) • 6-carbon chain is now reactive!';
          }

        // ===================================================================
        // STEP 2: LYSIS / SPLITTING (6C + 2P -> 2 x Triose Phosphate 3C + P)
        // ===================================================================
        } else if (step === '2') {
          headerBg.setAttribute('stroke', '#9ed8bf');
          headerBg.setAttribute('fill', '#f3faf7');
          headerText.setAttribute('fill', '#248a62');
          headerText.textContent = 'Step 2: Lysis — 6-carbon bisphosphate splits cleanly into two 3-carbon molecules';
          footerBg.setAttribute('stroke', '#9ed8bf');
          footerText.textContent = 'Fructose 1,6-bisphosphate (6C + 2 P)  →  2 × Triose phosphate (3C + P)';

          const yC = 216;
          const kSplit = u < 0.36 ? 0 : ease(Math.min(1, (u - 0.36) / 0.36));
          const sep = kSplit * 74;
          const baseX = [220, 268, 316, 364, 412, 460];
          const curX = baseX.map((x, i) => (i < 3 ? x - sep : x + sep));
          const pal = kSplit > 0.45 ? 'green' : 'amber';

          for (let i = 0; i < 6; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleCarbon(carbons[i], pal);
            setPos(carbons[i].g, curX[i], yC);
          }
          // Outer 4 bonds stay intact; middle bond b2 breaks at u = 0.36!
          [0, 1, 3, 4].forEach((bi) => {
            setLine(cBonds[bi], curX[bi] + 19, yC, curX[bi + 1] - 19, yC, 1);
          });
          if (kSplit < 0.15) {
            setLine(cBonds[2], curX[2] + 19, yC, curX[3] - 19, yC, 1 - kSplit / 0.15);
          }

          // Cleavage dashed line & spark right at C3-C4 bond before splitting
          if (u >= 0.18 && u < 0.56) {
            const ks = Math.sin(((u - 0.18) / 0.38) * Math.PI);
            splitLine.setAttribute('opacity', (ks * 0.95).toFixed(2));
            splitSpark.setAttribute('opacity', (ks * 0.9).toFixed(2));
            splitSpark.setAttribute('r', (16 + ks * 16).toFixed(1));
          }

          // Left & right attached phosphates travel with their 3C halves
          phosphates[0].g.setAttribute('opacity', '1');
          phosphates[0].txt.textContent = 'P';
          setPos(phosphates[0].g, curX[0] - 44, yC);
          setLine(pBonds[0], curX[0] - 31, yC, curX[0] - 19, yC, 1);

          phosphates[1].g.setAttribute('opacity', '1');
          phosphates[1].txt.textContent = 'P';
          setPos(phosphates[1].g, curX[5] + 44, yC);
          setLine(pBonds[1], curX[5] + 19, yC, curX[5] + 31, yC, 1);

          if (kSplit < 0.45) {
            lblCenter.setAttribute('opacity', '1');
            lblCenter.textContent = 'Fructose 1,6-bisphosphate (6C + 2 P)';
            lblSub.setAttribute('opacity', '1');
            lblSub.textContent = 'Enzyme cleaves the central C–C bond between carbon 3 and carbon 4';
          } else {
            const kLbl = Math.min(1, (kSplit - 0.45) / 0.35);
            lblLeft.setAttribute('opacity', kLbl.toFixed(2));
            lblLeft.textContent = 'Triose phosphate (3C + P)';
            lblRight.setAttribute('opacity', kLbl.toFixed(2));
            lblRight.textContent = 'Triose phosphate (3C + P)';
            lblSub.setAttribute('opacity', kLbl.toFixed(2));
            lblSub.textContent = 'Both 3-carbon molecules now proceed through Steps 3 & 4 in parallel!';
          }

        // ===================================================================
        // STEP 3: OXIDATION (-2H -> 2 reduced NAD) + 2 Pi ADDED
        // ===================================================================
        } else if (step === '3') {
          headerBg.setAttribute('stroke', '#a6cde3');
          headerBg.setAttribute('fill', '#f2f8fc');
          headerText.setAttribute('fill', '#20719c');
          headerText.textContent = 'Step 3: Oxidation — Each 3C loses H to NAD (→ reduced NAD) and gains Pᵢ';
          footerBg.setAttribute('stroke', '#a6cde3');
          footerText.textContent = '2 Triose phosphate + 2 NAD + 2 Pᵢ  →  2 × 3C bisphosphate (3C + 2 P) + 2 reduced NAD';

          const yC = 224;
          const xL = [146, 194, 242];
          const xR = [438, 486, 534];
          const allX = [...xL, ...xR];
          const oxDone = u >= 0.46;
          const pal = oxDone ? 'white' : 'green';

          for (let i = 0; i < 6; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleCarbon(carbons[i], pal);
            setPos(carbons[i].g, allX[i], yC);
          }
          [0, 1, 3, 4].forEach((bi) => {
            setLine(cBonds[bi], allX[bi] + 19, yC, allX[bi + 1] - 19, yC, 1);
          });

          // Existing outer magenta P groups
          phosphates[0].g.setAttribute('opacity', '1');
          phosphates[0].txt.textContent = 'P';
          setPos(phosphates[0].g, 102, yC);
          setLine(pBonds[0], 115, yC, 127, yC, 1);

          phosphates[1].g.setAttribute('opacity', '1');
          phosphates[1].txt.textContent = 'P';
          setPos(phosphates[1].g, 578, yC);
          setLine(pBonds[1], 553, yC, 565, yC, 1);

          // Two cytoplasm Pi (p2, p3) approach & attach to inner ends (x=286 and x=394)
          const kPi = ease(Math.min(1, u / 0.56));
          phosphates[2].g.setAttribute('opacity', '1');
          phosphates[2].txt.textContent = kPi > 0.9 ? 'P' : 'Pᵢ';
          setPos(phosphates[2].g, lerp(314, 286, kPi), lerp(112, yC, kPi));
          if (kPi > 0.85) setLine(pBonds[2], 261, yC, 273, yC, (kPi - 0.85) / 0.15);

          phosphates[3].g.setAttribute('opacity', '1');
          phosphates[3].txt.textContent = kPi > 0.9 ? 'P' : 'Pᵢ';
          setPos(phosphates[3].g, lerp(366, 394, kPi), lerp(112, yC, kPi));
          if (kPi > 0.85) setLine(pBonds[3], 407, yC, 419, yC, (kPi - 0.85) / 0.15);

          // Two [NAD] approach, pick up [H] directly off both 3C chains -> leave as [NAD][H] (reduced NAD)!
          nads[0].g.setAttribute('opacity', '1');
          nads[1].g.setAttribute('opacity', '1');
          hBoxes[0].g.setAttribute('opacity', '1');
          hBoxes[1].g.setAttribute('opacity', '1');

          if (!oxDone) {
            const k = ease(u / 0.46);
            nads[0].rect.setAttribute('fill', '#ffffff');
            nads[1].rect.setAttribute('fill', '#ffffff');
            setPos(nads[0].g, lerp(86, 162, k), lerp(116, 182, k));
            setPos(nads[1].g, lerp(594, 518, k), lerp(116, 182, k));
            // [H] sits attached right on top of middle carbon of each 3C
            setPos(hBoxes[0].g, 194, 182);
            setPos(hBoxes[1].g, 486, 182);
            setLine(hBonds[0], 194, 193, 194, 205, 1);
            setLine(hBonds[1], 486, 193, 486, 205, 1);
          } else {
            const k = ease(Math.min(1, (u - 0.46) / 0.30));
            nads[0].rect.setAttribute('fill', '#e6f2f8');
            nads[1].rect.setAttribute('fill', '#e6f2f8');
            const lx = lerp(162, 118, k);
            const ly = lerp(182, 112, k);
            setPos(nads[0].g, lx, ly);
            setPos(hBoxes[0].g, lx + 32, ly);

            const rx = lerp(518, 562, k);
            const ry = lerp(182, 112, k);
            setPos(nads[1].g, rx, ry);
            setPos(hBoxes[1].g, rx - 32, ry);

            lblTopL.setAttribute('x', '166');
            lblTopL.setAttribute('fill', '#20719c');
            lblTopL.setAttribute('opacity', k.toFixed(2));
            lblTopL.textContent = 'reduced NAD → oxidative phosphorylation';
            lblTopR.setAttribute('x', '514');
            lblTopR.setAttribute('fill', '#20719c');
            lblTopR.setAttribute('opacity', k.toFixed(2));
            lblTopR.textContent = 'reduced NAD → oxidative phosphorylation';
          }

          lblLeft.setAttribute('opacity', '1');
          lblRight.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblLeft.textContent = oxDone ? '3C bisphosphate (3C + 2 P)' : 'Triose phosphate (3C + P)';
          lblRight.textContent = oxDone ? '3C bisphosphate (3C + 2 P)' : 'Triose phosphate (3C + P)';
          lblSub.textContent = oxDone
            ? '2 reduced NAD → to oxidative phosphorylation • 3C bisphosphates continue to Step 4'
            : 'NAD removes hydrogen while inorganic phosphate (Pᵢ) attaches to each 3C chain';

        // ===================================================================
        // STEP 4: SUBSTRATE-LINKED ATP (2 x 3C + 4 P + 4 ADP -> 2 Pyruvate + 4 ATP)
        // ===================================================================
        } else if (step === '4') {
          headerBg.setAttribute('stroke', '#9ed8bf');
          headerBg.setAttribute('fill', '#f3faf7');
          headerText.setAttribute('fill', '#248a62');
          headerText.textContent = 'Step 4: Substrate-Linked ATP — 4 ADP collect all 4 phosphates → 4 ATP + 2 Pyruvate';
          footerBg.setAttribute('stroke', '#9ed8bf');
          footerText.textContent = 'Gross = 4 ATP  •  Used in Step 1 = 2 ATP  •  Net Gain = 2 ATP + 2 Pyruvate (3C)';

          const yC = 232;
          const xL = [146, 194, 242];
          const xR = [438, 486, 534];
          const allX = [...xL, ...xR];
          const pickedUp = u >= 0.44;
          const pal = pickedUp ? 'blue' : 'white';

          for (let i = 0; i < 6; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleCarbon(carbons[i], pal);
            setPos(carbons[i].g, allX[i], yC);
          }
          [0, 1, 3, 4].forEach((bi) => {
            setLine(cBonds[bi], allX[bi] + 19, yC, allX[bi + 1] - 19, yC, 1);
          });

          // 4 phosphate anchor positions on the two 3C bisphosphates
          const pCoords = [
            { px: 102, bx1: 115, bx2: 127, startX: 88,  endX: 84  }, // left outer P (p0)
            { px: 578, bx1: 553, bx2: 565, startX: 592, endX: 596 }, // right outer P (p1)
            { px: 286, bx1: 261, bx2: 273, startX: 286, endX: 268 }, // left inner P (p2)
            { px: 394, bx1: 407, bx2: 419, startX: 394, endX: 412 }  // right inner P (p3)
          ];

          pCoords.forEach((pc, idx) => {
            phosphates[idx].g.setAttribute('opacity', '1');
            phosphates[idx].txt.textContent = 'P';
            nucs[idx].g.setAttribute('opacity', '1');

            if (!pickedUp) {
              const k = ease(u / 0.44);
              // P stays bonded to 3C chain while ADP approaches from above
              setPos(phosphates[idx].g, pc.px, yC);
              setLine(pBonds[idx], pc.bx1, yC, pc.bx2, yC, 1);
              styleNuc(nucs[idx], 'adp');
              setPos(nucs[idx].g, lerp(pc.startX, pc.px, k), lerp(112, yC - 32, k));
            } else {
              const k = ease(Math.min(1, (u - 0.44) / 0.34));
              // P detaches from 3C and rides away fused onto ADP -> ATP!
              const ny = lerp(yC - 32, 114, k);
              const nx = lerp(pc.px, pc.endX, k);
              styleNuc(nucs[idx], 'atp-made');
              setPos(nucs[idx].g, nx, ny);
              // Phosphate snaps smoothly into the new ATP badge and fades as ATP forms
              const pOp = Math.max(0, 1 - k * 2.1);
              phosphates[idx].g.setAttribute('opacity', pOp.toFixed(2));
              setPos(phosphates[idx].g, nx, lerp(yC, ny + 14, Math.min(1, k * 2)));
            }
          });

          lblLeft.setAttribute('opacity', '1');
          lblRight.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          if (!pickedUp) {
            lblLeft.textContent = '3C bisphosphate (3C + 2 P)';
            lblRight.textContent = '3C bisphosphate (3C + 2 P)';
            lblSub.textContent = '4 ADP molecules approach the 4 attached phosphate groups';
          } else {
            const kFade = Math.min(1, (u - 0.44) / 0.25);
            lblTopL.setAttribute('x', '176');
            lblTopL.setAttribute('fill', '#248a62');
            lblTopL.setAttribute('opacity', kFade.toFixed(2));
            lblTopL.textContent = '2 ATP → used for cellular work';
            lblTopR.setAttribute('x', '504');
            lblTopR.setAttribute('fill', '#248a62');
            lblTopR.setAttribute('opacity', kFade.toFixed(2));
            lblTopR.textContent = '2 ATP → used for cellular work';
            lblLeft.textContent = 'Pyruvate (3C) → to link reaction';
            lblRight.textContent = 'Pyruvate (3C) → to link reaction';
            lblSub.textContent = '4 ATP made (net +2 ATP) for cell work • 2 Pyruvate actively transported to mitochondrial matrix!';
          }
        }
      }

      requestAnimationFrame(tickGly);
    }
    requestAnimationFrame(tickGly);
  }

  /* ================= SLIDE 2: LINK REACTION CARBON-BEAD STEP ANIMATION ================= */
  function initLinkReactionAnimation() {
    const stage = document.getElementById('linkAnimStage');
    const headerBg = document.getElementById('linkAnimHeaderBg');
    const headerText = document.getElementById('linkAnimHeaderText');
    const footerBg = document.getElementById('linkAnimFooterBg');
    const footerText = document.getElementById('linkAnimFooterText');
    if (!stage) return;

    const ns = SVG_NS;
    function mkEl(tag, attrs, parent) {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      (parent || stage).appendChild(el);
      return el;
    }
    function ease(x) {
      const c = Math.max(0, Math.min(1, x));
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    }
    function setPos(el, x, y, sc) {
      el.setAttribute('transform', sc ? `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc.toFixed(2)})` : `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
    }
    function setLine(ln, x1, y1, x2, y2, op) {
      ln.setAttribute('x1', x1.toFixed(1));
      ln.setAttribute('y1', y1.toFixed(1));
      ln.setAttribute('x2', x2.toFixed(1));
      ln.setAttribute('y2', y2.toFixed(1));
      ln.setAttribute('opacity', op.toFixed(2));
    }

    const bgLayer = mkEl('g', {});
    const bondLayer = mkEl('g', {});
    const fxLayer = mkEl('g', {});
    const molLayer = mkEl('g', {});
    const actorLayer = mkEl('g', {});
    const labelLayer = mkEl('g', {});

    // Step 1 Compartment Backdrop (Cytoplasm + Mitochondrial Envelope + Matrix)
    const step1Bg = mkEl('g', { opacity: 0 }, bgLayer);
    mkEl('rect', { x: 24, y: 60, width: 612, height: 82, rx: 10, fill: '#eaf5fc' }, step1Bg);
    const s1CytoLbl = mkEl('text', { x: 38, y: 80, 'font-size': 11.5, 'font-weight': 800, fill: '#20719c' }, step1Bg);
    s1CytoLbl.textContent = 'Cytoplasm (Cytosol)';
    mkEl('rect', { x: 514, y: 67, width: 110, height: 22, rx: 11, fill: '#e2f5ed', stroke: '#9ed8bf', 'stroke-width': 1.2 }, step1Bg);
    const s1O2Lbl = mkEl('text', { x: 569, y: 81.5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#248a62' }, step1Bg);
    s1O2Lbl.textContent = 'O₂ available ✓';

    mkEl('rect', { x: 24, y: 146, width: 612, height: 34, rx: 6, fill: '#d97b54', stroke: '#8c2910', 'stroke-width': 1.5 }, step1Bg);
    mkEl('line', { x1: 28, y1: 163, x2: 280, y2: 163, stroke: '#fff5bf', 'stroke-width': 1.8, 'stroke-dasharray': '5 3' }, step1Bg);
    mkEl('line', { x1: 380, y1: 163, x2: 632, y2: 163, stroke: '#fff5bf', 'stroke-width': 1.8, 'stroke-dasharray': '5 3' }, step1Bg);
    mkEl('rect', { x: 284, y: 141, width: 92, height: 44, rx: 12, fill: '#e2f5ed', stroke: '#248a62', 'stroke-width': 2.2 }, step1Bg);
    const s1GatePulse = mkEl('rect', { x: 280, y: 137, width: 100, height: 52, rx: 15, fill: 'none', stroke: '#248a62', 'stroke-width': 4, opacity: 0 }, step1Bg);
    const s1EnvLbl = mkEl('text', { x: 510, y: 167, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#ffffff' }, step1Bg);
    s1EnvLbl.textContent = 'Mitochondrial Envelope';

    mkEl('rect', { x: 24, y: 184, width: 612, height: 164, rx: 10, fill: '#fffbeb', stroke: '#ebd38a', 'stroke-width': 1.4 }, step1Bg);
    const s1MatLbl = mkEl('text', { x: 38, y: 204, 'font-size': 11.5, 'font-weight': 800, fill: '#8a6800' }, step1Bg);
    s1MatLbl.textContent = 'Mitochondrial Matrix';

    // Steps 2-4 Matrix Backdrop
    const matrixBg = mkEl('g', { opacity: 0 }, bgLayer);
    mkEl('rect', { x: 24, y: 60, width: 612, height: 288, rx: 10, fill: '#fffbeb', stroke: '#ebd38a', 'stroke-width': 1.4 }, matrixBg);
    const mBgLbl = mkEl('text', { x: 38, y: 80, 'font-size': 11.5, 'font-weight': 800, fill: '#8a6800' }, matrixBg);
    mBgLbl.textContent = 'Mitochondrial Matrix';

    // 2× Multiplier Pill (visible whenever user switches to "Per Glucose (2×)")
    const multPillG = mkEl('g', { opacity: 0 }, labelLayer);
    mkEl('rect', { x: 534, y: 66, width: 92, height: 22, rx: 11, fill: '#fce8f2', stroke: '#e3a9c5', 'stroke-width': 1.2 }, multPillG);
    const multPillTxt = mkEl('text', { x: 580, y: 80.5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#b8296b' }, multPillG);
    multPillTxt.textContent = '×2 per glucose';

    // Covalent bonds (C1-C2, C2-C3, C2-CoA, C1-H)
    const bond12 = mkEl('line', { stroke: '#3a5970', 'stroke-width': 4.8, 'stroke-linecap': 'round', opacity: 0 }, bondLayer);
    const bond23 = mkEl('line', { stroke: '#b8296b', 'stroke-width': 4.8, 'stroke-linecap': 'round', opacity: 0 }, bondLayer);
    const bondCoa = mkEl('line', { stroke: '#248a62', 'stroke-width': 4.4, 'stroke-linecap': 'round', opacity: 0 }, bondLayer);
    const bondH = mkEl('line', { stroke: '#b8296b', 'stroke-width': 2.8, opacity: 0 }, bondLayer);

    // Cleavage FX (Step 2) & Coupling Flash (Step 4)
    const cleaveLine = mkEl('line', { x1: 358, y1: 150, x2: 358, y2: 274, stroke: '#b8296b', 'stroke-width': 2.6, 'stroke-dasharray': '6 4', opacity: 0 }, fxLayer);
    const cleaveSpark = mkEl('circle', { cx: 358, cy: 212, r: 22, fill: 'none', stroke: '#b8296b', 'stroke-width': 4, opacity: 0 }, fxLayer);
    const coaFlash = mkEl('circle', { cx: 330, cy: 214, r: 42, fill: 'none', stroke: '#248a62', 'stroke-width': 5, opacity: 0 }, fxLayer);

    // 3 Carbon Beads (C1, C2, C3)
    const carbons = Array.from({ length: 3 }, () => {
      const g = mkEl('g', { opacity: 0 }, molLayer);
      const circle = mkEl('circle', { cx: 0, cy: 0, r: 21, fill: '#e6f2f8', stroke: '#20719c', 'stroke-width': 2.8 }, g);
      const txt = mkEl('text', { x: 0, y: 5.5, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: '#0c354d' }, g);
      txt.textContent = 'C';
      return { g, circle, txt };
    });

    function styleC(cObj, pal) {
      if (pal === 'blue') {
        cObj.circle.setAttribute('fill', '#e6f2f8');
        cObj.circle.setAttribute('stroke', '#20719c');
        cObj.txt.setAttribute('fill', '#0c354d');
      } else if (pal === 'magenta') {
        cObj.circle.setAttribute('fill', '#fce8f2');
        cObj.circle.setAttribute('stroke', '#b8296b');
        cObj.txt.setAttribute('fill', '#b8296b');
      } else {
        cObj.circle.setAttribute('fill', '#e2f5ed');
        cObj.circle.setAttribute('stroke', '#248a62');
        cObj.txt.setAttribute('fill', '#0c354d');
      }
    }

    // Two Oxygen atoms flanking C3 when CO2 forms in Step 2 (O=C=O!)
    const oxyLeft = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('circle', { cx: 0, cy: 0, r: 12, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 1.8 }, oxyLeft);
    const oxTxtL = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: '#ffffff' }, oxyLeft);
    oxTxtL.textContent = 'O';

    const oxyRight = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('circle', { cx: 0, cy: 0, r: 12, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 1.8 }, oxyRight);
    const oxTxtR = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: '#ffffff' }, oxyRight);
    oxTxtR.textContent = 'O';

    // Step 3: [NAD] + detachable [H] box
    const nadG = mkEl('g', { opacity: 0 }, actorLayer);
    const nadRect = mkEl('rect', { x: -24, y: -12, width: 48, height: 24, rx: 5.5, fill: '#ffffff', stroke: '#20719c', 'stroke-width': 2 }, nadG);
    const nadTxt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#20719c' }, nadG);
    nadTxt.textContent = 'NAD';

    const hBoxG = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('rect', { x: -11, y: -12, width: 22, height: 24, rx: 5, fill: '#fff5bf', stroke: '#b8296b', 'stroke-width': 2 }, hBoxG);
    const hBoxTxt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#8f184e' }, hBoxG);
    hBoxTxt.textContent = 'H';

    // Step 4: Coenzyme A (CoA) carrier block
    const coaG = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('rect', { x: -36, y: -18, width: 72, height: 36, rx: 9, fill: '#fff5bf', stroke: '#dfb228', 'stroke-width': 2.2 }, coaG);
    const coaTxt = mkEl('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#6e5200' }, coaG);
    coaTxt.textContent = 'CoA';

    // Dynamic Stage Labels
    const lblMain = mkEl('text', { x: 330, y: 286, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0c354d', opacity: 0 }, labelLayer);
    const lblSub = mkEl('text', { x: 330, y: 318, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: '#4a6375', opacity: 0 }, labelLayer);
    const lblCallout = mkEl('text', { x: 474, y: 98, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#b8296b', opacity: 0 }, labelLayer);

    function resetLinkStage() {
      step1Bg.setAttribute('opacity', '0');
      matrixBg.setAttribute('opacity', '0');
      s1GatePulse.setAttribute('opacity', '0');
      multPillG.setAttribute('opacity', '0');
      [bond12, bond23, bondCoa, bondH, cleaveLine, cleaveSpark, coaFlash].forEach((e) => e.setAttribute('opacity', '0'));
      carbons.forEach((c) => c.g.setAttribute('opacity', '0'));
      [oxyLeft, oxyRight, nadG, hBoxG, coaG, lblMain, lblSub, lblCallout].forEach((e) => e.setAttribute('opacity', '0'));
    }

    let linkLastTs = performance.now();
    function tickLink(now) {
      const dt = Math.min(0.05, (now - linkLastTs) / 1000);
      linkLastTs = now;

      const step = activeStageStep.link;
      if (!animationsPaused && currentChapter === 'aerobic' && currentSlide === 2 && step !== 'all') {
        linkSimClock += dt;
        const u = (linkSimClock / 4.6) % 1;
        const px = linkMult === 2 ? '2 ' : '';
        resetLinkStage();

        // ===================================================================
        // STEP 1: ACTIVE TRANSPORT OF PYRUVATE (3C) INTO MITOCHONDRIAL MATRIX
        // ===================================================================
        if (step === '1') {
          step1Bg.setAttribute('opacity', '1');
          headerBg.setAttribute('stroke', '#9ed8bf');
          headerBg.setAttribute('fill', '#f3faf7');
          headerText.setAttribute('fill', '#248a62');
          headerText.textContent = 'Step 1: Active Transport — Pyruvate (3C) enters the mitochondrial matrix';
          footerBg.setAttribute('stroke', '#9ed8bf');
          footerText.textContent = `${px}Pyruvate (3C) crosses mitochondrial envelope by active transport (requires O₂)`;

          const kMove = u < 0.14 ? 0 : ease(Math.min(1, (u - 0.14) / 0.56));
          const cy = lerp(102, 244, kMove);
          const xs = [278, 330, 382];

          for (let i = 0; i < 3; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], 'blue');
            setPos(carbons[i].g, xs[i], cy);
          }
          setLine(bond12, xs[0] + 21, cy, xs[1] - 21, cy, 1);
          setLine(bond23, xs[1] + 21, cy, xs[2] - 21, cy, 1);

          // Active transport glow on the membrane carrier protein as pyruvate passes through
          if (u >= 0.28 && u < 0.64) {
            const kp = Math.sin(((u - 0.28) / 0.36) * Math.PI);
            s1GatePulse.setAttribute('opacity', (kp * 0.9).toFixed(2));
          }

          lblMain.setAttribute('x', '330');
          lblMain.setAttribute('y', '298');
          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('y', '324');
          lblSub.setAttribute('opacity', '1');
          if (kMove < 0.35) {
            lblMain.textContent = `${px}Pyruvate (3 carbons) in cytoplasm`;
            lblSub.textContent = 'Approaching pyruvate carrier protein in the mitochondrial envelope...';
          } else if (kMove < 0.85) {
            lblMain.textContent = 'Active transport through carrier protein';
            lblSub.textContent = 'Oxygen is available → pyruvate actively transported into matrix';
          } else {
            lblMain.textContent = `${px}Pyruvate (3C) inside mitochondrial matrix`;
            lblSub.textContent = 'Ready for decarboxylation and dehydrogenation!';
          }

        // ===================================================================
        // STEP 2: DECARBOXYLATION (3C Pyruvate -> 2C Acetyl unit + CO2)
        // ===================================================================
        } else if (step === '2') {
          matrixBg.setAttribute('opacity', '1');
          if (linkMult === 2) multPillG.setAttribute('opacity', '1');
          headerBg.setAttribute('stroke', '#e3a9c5');
          headerBg.setAttribute('fill', '#fdf5f9');
          headerText.setAttribute('fill', '#b8296b');
          headerText.textContent = 'Step 2: Decarboxylation — 1 carbon removed from pyruvate as CO₂';
          footerBg.setAttribute('stroke', '#e3a9c5');
          footerText.textContent = `${px}Pyruvate (3C)  →  ${px}Acetyl unit (2C) + ${px}CO₂ (1C gas released)`;

          const kBreak = u < 0.36 ? 0 : ease(Math.min(1, (u - 0.36) / 0.38));
          const c1x = lerp(272, 232, kBreak);
          const c2x = lerp(330, 290, kBreak);
          const yC = 212;

          // C1 and C2 stay bonded as 2C unit
          carbons[0].g.setAttribute('opacity', '1');
          carbons[1].g.setAttribute('opacity', '1');
          styleC(carbons[0], kBreak > 0.5 ? 'green' : 'blue');
          styleC(carbons[1], kBreak > 0.5 ? 'green' : 'blue');
          setPos(carbons[0].g, c1x, yC);
          setPos(carbons[1].g, c2x, yC);
          setLine(bond12, c1x + 21, yC, c2x - 21, yC, 1);

          // C3 breaks off & becomes O=C=O (CO2)!
          const c3x = lerp(388, 474, kBreak);
          const c3y = lerp(yC, 134, kBreak);
          carbons[2].g.setAttribute('opacity', '1');
          styleC(carbons[2], 'magenta');
          setPos(carbons[2].g, c3x, c3y);

          if (kBreak < 0.16) {
            setLine(bond23, c2x + 21, yC, c3x - 21, yC, 1 - kBreak / 0.16);
          }

          // Cleavage spark at C2-C3 bond
          if (u >= 0.18 && u < 0.54) {
            const ks = Math.sin(((u - 0.18) / 0.36) * Math.PI);
            cleaveLine.setAttribute('opacity', (ks * 0.95).toFixed(2));
            cleaveSpark.setAttribute('opacity', (ks * 0.9).toFixed(2));
            cleaveSpark.setAttribute('r', (16 + ks * 15).toFixed(1));
          }

          // Flanking oxygens appear cleanly around C3 as CO2 leaves
          if (kBreak > 0.25) {
            const ko = Math.min(1, (kBreak - 0.25) / 0.45);
            oxyLeft.setAttribute('opacity', ko.toFixed(2));
            oxyRight.setAttribute('opacity', ko.toFixed(2));
            setPos(oxyLeft, c3x - 30, c3y);
            setPos(oxyRight, c3x + 30, c3y);

            lblCallout.setAttribute('x', '474');
            lblCallout.setAttribute('y', '104');
            lblCallout.setAttribute('fill', '#b8296b');
            lblCallout.setAttribute('opacity', ko.toFixed(2));
            lblCallout.textContent = `${px}CO₂ → diffuses out of cell (waste)`;
          }

          lblMain.setAttribute('x', kBreak > 0.5 ? '261' : '330');
          lblMain.setAttribute('y', '278');
          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('y', '316');
          lblSub.setAttribute('opacity', '1');
          if (kBreak < 0.45) {
            lblMain.textContent = `${px}Pyruvate (3 carbons)`;
            lblSub.textContent = 'Decarboxylase removes the 3rd carbon atom (carboxyl group)';
          } else {
            lblMain.textContent = `${px}2-carbon unit (2C)`;
            lblSub.textContent = `1 carbon leaves as ${px}CO₂ → a 2-carbon chain remains!`;
          }

        // ===================================================================
        // STEP 3: DEHYDROGENATION (NAD + [H] -> reduced NAD)
        // ===================================================================
        } else if (step === '3') {
          matrixBg.setAttribute('opacity', '1');
          if (linkMult === 2) multPillG.setAttribute('opacity', '1');
          headerBg.setAttribute('stroke', '#a6cde3');
          headerBg.setAttribute('fill', '#f2f8fc');
          headerText.setAttribute('fill', '#20719c');
          headerText.textContent = 'Step 3: Dehydrogenation — Hydrogen removed & accepted by NAD → reduced NAD';
          footerBg.setAttribute('stroke', '#a6cde3');
          footerText.textContent = `${px}2C unit + ${px}NAD  →  ${px}Oxidised acetyl group (2C) + ${px}reduced NAD`;

          const yC = 228;
          const c1x = 298;
          const c2x = 358;
          const picked = u >= 0.46;

          carbons[0].g.setAttribute('opacity', '1');
          carbons[1].g.setAttribute('opacity', '1');
          styleC(carbons[0], picked ? 'green' : 'blue');
          styleC(carbons[1], picked ? 'green' : 'blue');
          setPos(carbons[0].g, c1x, yC);
          setPos(carbons[1].g, c2x, yC);
          setLine(bond12, c1x + 21, yC, c2x - 21, yC, 1);

          nadG.setAttribute('opacity', '1');
          hBoxG.setAttribute('opacity', '1');

          if (!picked) {
            const k = ease(u / 0.46);
            nadRect.setAttribute('fill', '#ffffff');
            setPos(nadG, lerp(118, 263, k), lerp(114, 182, k));
            setPos(hBoxG, c1x, 182);
            setLine(bondH, c1x, 194, c1x, 207, 1);
          } else {
            const k = ease(Math.min(1, (u - 0.46) / 0.34));
            nadRect.setAttribute('fill', '#e6f2f8');
            const nx = lerp(263, 470, k);
            const ny = lerp(182, 122, k);
            setPos(nadG, nx, ny);
            setPos(hBoxG, nx + 35, ny);

            lblCallout.setAttribute('x', '456');
            lblCallout.setAttribute('y', '96');
            lblCallout.setAttribute('fill', '#20719c');
            lblCallout.setAttribute('opacity', k.toFixed(2));
            lblCallout.textContent = `${px}reduced NAD → to oxidative phosphorylation`;
          }

          lblMain.setAttribute('x', '328');
          lblMain.setAttribute('y', '286');
          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('y', '318');
          lblSub.setAttribute('opacity', '1');
          if (!picked) {
            lblMain.textContent = `${px}2-carbon unit carrying H`;
            lblSub.textContent = `${px}NAD approaches to accept hydrogen (dehydrogenation)`;
          } else {
            lblMain.textContent = `${px}Oxidised acetyl group (2C) → binds CoA in Step 4`;
            lblSub.textContent = `${px}reduced NAD carries hydrogen to oxidative phosphorylation (inner membrane)`;
          }

        // ===================================================================
        // STEP 4: COENZYME A COUPLING (2C Acetyl + CoA -> Acetyl CoA)
        // ===================================================================
        } else if (step === '4') {
          matrixBg.setAttribute('opacity', '1');
          if (linkMult === 2) multPillG.setAttribute('opacity', '1');
          headerBg.setAttribute('stroke', '#9ed8bf');
          headerBg.setAttribute('fill', '#f3faf7');
          headerText.setAttribute('fill', '#248a62');
          headerText.textContent = 'Step 4: Acetyl CoA Formation — Coenzyme A binds the 2C acetyl group';
          footerBg.setAttribute('stroke', '#9ed8bf');
          footerText.textContent = `${px}Acetyl group (2C) + ${px}CoA  →  ${px}Acetyl CoA (2C) → Krebs Cycle  •  0 ATP directly`;

          const yC = 210;
          const docked = u >= 0.46;
          const kDock = ease(Math.min(1, u / 0.46));
          const kGlide = docked ? ease(Math.min(1, (u - 0.46) / 0.34)) : 0;
          const shiftX = kGlide * 38;

          const c1x = 224 + shiftX;
          const c2x = 282 + shiftX;
          const coaX = docked ? c2x + 76 : lerp(516, 358, kDock);

          carbons[0].g.setAttribute('opacity', '1');
          carbons[1].g.setAttribute('opacity', '1');
          styleC(carbons[0], 'green');
          styleC(carbons[1], 'green');
          setPos(carbons[0].g, c1x, yC);
          setPos(carbons[1].g, c2x, yC);
          setLine(bond12, c1x + 21, yC, c2x - 21, yC, 1);

          coaG.setAttribute('opacity', '1');
          setPos(coaG, coaX, yC);

          if (docked) {
            setLine(bondCoa, c2x + 21, yC, coaX - 36, yC, 1);
            const kf = Math.max(0, 1 - kGlide * 2.2);
            coaFlash.setAttribute('cx', ((c2x + coaX) / 2).toFixed(1));
            coaFlash.setAttribute('cy', yC);
            coaFlash.setAttribute('opacity', kf.toFixed(2));

            lblCallout.setAttribute('x', '504');
            lblCallout.setAttribute('y', '134');
            lblCallout.setAttribute('fill', '#248a62');
            lblCallout.setAttribute('opacity', kGlide.toFixed(2));
            lblCallout.textContent = '→ enters Krebs Cycle (Stage 3)';
          }

          lblMain.setAttribute('x', docked ? (290 + shiftX).toFixed(1) : '330');
          lblMain.setAttribute('y', '278');
          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('y', '314');
          lblSub.setAttribute('opacity', '1');
          if (!docked) {
            lblMain.textContent = `${px}Acetyl group (2C)  +  ${px}Coenzyme A (CoA)`;
            lblSub.textContent = 'Coenzyme A approaches to bind and carry the 2-carbon acetyl group';
          } else {
            lblMain.textContent = `${px}Acetyl Coenzyme A (2C)`;
            lblSub.textContent = 'CoA delivers the 2C acetyl group to the Krebs cycle (0 ATP made directly)';
          }
        }
      }

      requestAnimationFrame(tickLink);
    }
    requestAnimationFrame(tickLink);
  }

  /* ================= SLIDE 3: KREBS CYCLE CARBON-BEAD STEP ANIMATION ================= */
  function initKrebsCycleAnimation() {
    const stage = document.getElementById('krebsAnimStage');
    const headerBg = document.getElementById('krebsAnimHeaderBg');
    const headerText = document.getElementById('krebsAnimHeaderText');
    const footerBg = document.getElementById('krebsAnimFooterBg');
    const footerText = document.getElementById('krebsAnimFooterText');
    if (!stage) return;

    const ns = SVG_NS;
    function mkEl(tag, attrs, parent) {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      (parent || stage).appendChild(el);
      return el;
    }
    function ease(x) {
      const c = Math.max(0, Math.min(1, x));
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    }
    function setPos(el, x, y, sc) {
      el.setAttribute('transform', sc ? `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc.toFixed(2)})` : `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
    }
    function setLine(ln, x1, y1, x2, y2, op) {
      ln.setAttribute('x1', x1.toFixed(1));
      ln.setAttribute('y1', y1.toFixed(1));
      ln.setAttribute('x2', x2.toFixed(1));
      ln.setAttribute('y2', y2.toFixed(1));
      ln.setAttribute('opacity', op.toFixed(2));
    }

    const bgLayer = mkEl('g', {});
    const bondLayer = mkEl('g', {});
    const fxLayer = mkEl('g', {});
    const molLayer = mkEl('g', {});
    const actorLayer = mkEl('g', {});
    const labelLayer = mkEl('g', {});

    // Mitochondrial Matrix Backdrop
    mkEl('rect', { x: 24, y: 62, width: 602, height: 298, rx: 10, fill: '#fffbeb', stroke: '#ebd38a', 'stroke-width': 1.4 }, bgLayer);
    const matLbl = mkEl('text', { x: 132, y: 82, 'font-size': 11, 'font-weight': 800, fill: '#8a6800' }, bgLayer);
    matLbl.textContent = 'Mitochondrial Matrix • Krebs Cycle';

    // MINIATURE KREBS CYCLE LOCATOR INSET (top-left — highlights where the current step happens!)
    const miniG = mkEl('g', {}, bgLayer);
    mkEl('rect', { x: 32, y: 70, width: 92, height: 92, rx: 10, fill: '#ffffff', stroke: '#e4c65a', 'stroke-width': 1.4 }, miniG);
    const mCx = 78, mCy = 114, mR = 27;
    mkEl('circle', { cx: mCx, cy: mCy, r: mR, fill: '#fff9d6', stroke: '#dfb228', 'stroke-width': 1.4 }, miniG);
    mkEl('circle', { cx: mCx, cy: mCy, r: 16, fill: '#ffffff', stroke: '#ebd06b', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, miniG);
    const miniStepLbl = mkEl('text', { x: mCx, y: mCy + 3.5, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 800, fill: '#0c354d' }, miniG);
    miniStepLbl.textContent = '1/6';
    const miniCapLbl = mkEl('text', { x: mCx, y: 156, 'text-anchor': 'middle', 'font-size': 7.5, 'font-weight': 800, fill: '#8a6800' }, miniG);
    miniCapLbl.textContent = 'CYCLE POSITION';

    // Active highlighted arc & pulsing marker dot on the mini-cycle
    const miniActiveArc = mkEl('path', { fill: 'none', stroke: '#b8296b', 'stroke-width': 4.8, 'stroke-linecap': 'round' }, miniG);
    const miniPulseDot = mkEl('circle', { cx: mCx, cy: mCy - mR, r: 5.5, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 1.6 }, miniG);
    const miniPulseHalo = mkEl('circle', { cx: mCx, cy: mCy - mR, r: 9, fill: 'none', stroke: '#b8296b', 'stroke-width': 2, opacity: 0.6 }, miniG);

    // 6 miniature nodes on exact circumference of mini-cycle (same angles as full cycle!)
    const miniNodeAngles = [-132, -48, 20, 90, 142, 188];
    const miniNodeLabels = ['4C', '6C', '5C', '4C', '4C', '4C'];
    const miniNodes = miniNodeAngles.map((deg, idx) => {
      const a = (deg * Math.PI) / 180;
      const nx = mCx + mR * Math.cos(a);
      const ny = mCy + mR * Math.sin(a);
      const dot = mkEl('circle', { cx: nx.toFixed(1), cy: ny.toFixed(1), r: 6.2, fill: '#ffffff', stroke: '#0c354d', 'stroke-width': 1.2 }, miniG);
      const tEl = mkEl('text', { x: nx.toFixed(1), y: (ny + 2.4).toFixed(1), 'text-anchor': 'middle', 'font-size': 5.8, 'font-weight': 800, fill: '#0c354d' }, miniG);
      tEl.textContent = miniNodeLabels[idx];
      return { dot, tEl, deg };
    });

    function updateMiniMap(stepNum, uCycle, accentColor) {
      const idx = stepNum - 1;
      const d1 = miniNodeAngles[idx];
      let d2 = miniNodeAngles[(idx + 1) % 6];
      if (d2 <= d1) d2 += 360;
      const a1 = (d1 * Math.PI) / 180;
      const a2 = (d2 * Math.PI) / 180;
      const x1 = mCx + mR * Math.cos(a1);
      const y1 = mCy + mR * Math.sin(a1);
      const x2 = mCx + mR * Math.cos(a2);
      const y2 = mCy + mR * Math.sin(a2);
      miniActiveArc.setAttribute('d', `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${mR} ${mR} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`);
      miniActiveArc.setAttribute('stroke', accentColor);

      const midA = ((d1 + (d2 - d1) * (0.2 + 0.6 * uCycle)) * Math.PI) / 180;
      const px = mCx + mR * Math.cos(midA);
      const py = mCy + mR * Math.sin(midA);
      miniPulseDot.setAttribute('cx', px.toFixed(1));
      miniPulseDot.setAttribute('cy', py.toFixed(1));
      miniPulseDot.setAttribute('fill', accentColor);
      miniPulseHalo.setAttribute('cx', px.toFixed(1));
      miniPulseHalo.setAttribute('cy', py.toFixed(1));
      miniPulseHalo.setAttribute('stroke', accentColor);
      miniPulseHalo.setAttribute('r', (6.5 + Math.sin(uCycle * Math.PI * 4) * 2.5).toFixed(1));
      miniStepLbl.textContent = `${stepNum}/6`;

      miniNodes.forEach((mn, i) => {
        const isEnd = i === idx || i === (idx + 1) % 6;
        mn.dot.setAttribute('stroke', isEnd ? accentColor : '#7a94a8');
        mn.dot.setAttribute('fill', isEnd ? '#fff5bf' : '#ffffff');
      });
    }

    // 2 Turns Multiplier Badge
    const turnsPillG = mkEl('g', { opacity: 0 }, labelLayer);
    mkEl('rect', { x: 516, y: 68, width: 98, height: 22, rx: 11, fill: '#fff5bf', stroke: '#dfb228', 'stroke-width': 1.2 }, turnsPillG);
    const turnsPillTxt = mkEl('text', { x: 565, y: 82.5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#6e5200' }, turnsPillG);
    turnsPillTxt.textContent = '×2 turns / glucose';

    // 5 carbon-carbon bonds + aux bonds (CoA, H, P)
    const cBonds = Array.from({ length: 5 }, () =>
      mkEl('line', { stroke: '#3a5970', 'stroke-width': 4.6, 'stroke-linecap': 'round', opacity: 0 }, bondLayer)
    );
    const auxBond = mkEl('line', { stroke: '#248a62', 'stroke-width': 3.6, 'stroke-linecap': 'round', opacity: 0 }, bondLayer);
    const hBond = mkEl('line', { stroke: '#b8296b', 'stroke-width': 2.6, opacity: 0 }, bondLayer);

    // Cleavage FX & Catalytic Flash
    const cleaveLine = mkEl('line', { x1: 425, y1: 164, x2: 425, y2: 292, stroke: '#b8296b', 'stroke-width': 2.6, 'stroke-dasharray': '6 4', opacity: 0 }, fxLayer);
    const cleaveSpark = mkEl('circle', { cx: 425, cy: 228, r: 20, fill: 'none', stroke: '#b8296b', 'stroke-width': 4, opacity: 0 }, fxLayer);
    const flashRing = mkEl('circle', { cx: 325, cy: 228, r: 42, fill: 'none', stroke: '#248a62', 'stroke-width': 5, opacity: 0 }, fxLayer);

    // 6 Carbon Beads (C0..C5)
    const carbons = Array.from({ length: 6 }, () => {
      const g = mkEl('g', { opacity: 0 }, molLayer);
      const circle = mkEl('circle', { cx: 0, cy: 0, r: 19, fill: '#e6f2f8', stroke: '#20719c', 'stroke-width': 2.7 }, g);
      const txt = mkEl('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0c354d' }, g);
      txt.textContent = 'C';
      return { g, circle, txt };
    });

    function styleC(cObj, pal) {
      if (pal === 'navy') {
        cObj.circle.setAttribute('fill', '#ffffff');
        cObj.circle.setAttribute('stroke', '#0c354d');
        cObj.txt.setAttribute('fill', '#0c354d');
      } else if (pal === 'green') {
        cObj.circle.setAttribute('fill', '#e2f5ed');
        cObj.circle.setAttribute('stroke', '#248a62');
        cObj.txt.setAttribute('fill', '#0c354d');
      } else if (pal === 'blue') {
        cObj.circle.setAttribute('fill', '#e6f2f8');
        cObj.circle.setAttribute('stroke', '#20719c');
        cObj.txt.setAttribute('fill', '#0c354d');
      } else {
        cObj.circle.setAttribute('fill', '#fce8f2');
        cObj.circle.setAttribute('stroke', '#b8296b');
        cObj.txt.setAttribute('fill', '#b8296b');
      }
    }

    // Two O beads for O=C=O (CO2)
    const oxyL = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('circle', { cx: 0, cy: 0, r: 11.5, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 1.8 }, oxyL);
    const oxLT = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#ffffff' }, oxyL);
    oxLT.textContent = 'O';

    const oxyR = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('circle', { cx: 0, cy: 0, r: 11.5, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 1.8 }, oxyR);
    const oxRT = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#ffffff' }, oxyR);
    oxRT.textContent = 'O';

    // CoA carrier box (Step 1)
    const coaG = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('rect', { x: -30, y: -15, width: 60, height: 30, rx: 8, fill: '#fff5bf', stroke: '#dfb228', 'stroke-width': 2 }, coaG);
    const coaT = mkEl('text', { x: 0, y: 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#6e5200' }, coaG);
    coaT.textContent = 'CoA';

    // Coenzyme box ([NAD] or [FAD]) + detachable [H] box
    const coenzG = mkEl('g', { opacity: 0 }, actorLayer);
    const coenzRect = mkEl('rect', { x: -24, y: -12, width: 48, height: 24, rx: 5.5, fill: '#ffffff', stroke: '#20719c', 'stroke-width': 2 }, coenzG);
    const coenzTxt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#20719c' }, coenzG);
    coenzTxt.textContent = 'NAD';

    const hBoxG = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('rect', { x: -11, y: -12, width: 22, height: 24, rx: 5, fill: '#fff5bf', stroke: '#b8296b', 'stroke-width': 2 }, hBoxG);
    const hBoxT = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#8f184e' }, hBoxG);
    hBoxT.textContent = 'H';

    // ADP/ATP + P bead (Step 4)
    const nucG = mkEl('g', { opacity: 0 }, actorLayer);
    const nucRect = mkEl('rect', { x: -26, y: -13, width: 52, height: 26, rx: 7, fill: '#ffffff', stroke: '#0c354d', 'stroke-width': 2 }, nucG);
    const nucTxt = mkEl('text', { x: 0, y: 4.5, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#0c354d' }, nucG);
    nucTxt.textContent = 'ADP';

    const pBeadG = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('circle', { cx: 0, cy: 0, r: 13, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 2 }, pBeadG);
    const pBeadT = mkEl('text', { x: 0, y: 4.5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#ffffff' }, pBeadG);
    pBeadT.textContent = 'P';

    // Labels
    const lblMain = mkEl('text', { x: 325, y: 294, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0c354d', opacity: 0 }, labelLayer);
    const lblSub = mkEl('text', { x: 325, y: 326, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: '#4a6375', opacity: 0 }, labelLayer);
    const lblLeft = mkEl('text', { x: 140, y: 94, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#20719c', opacity: 0 }, labelLayer);
    const lblRight = mkEl('text', { x: 500, y: 98, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#b8296b', opacity: 0 }, labelLayer);

    function resetKrebsStage() {
      turnsPillG.setAttribute('opacity', '0');
      cBonds.forEach((b) => b.setAttribute('opacity', '0'));
      [auxBond, hBond, cleaveLine, cleaveSpark, flashRing].forEach((e) => e.setAttribute('opacity', '0'));
      carbons.forEach((c) => c.g.setAttribute('opacity', '0'));
      [oxyL, oxyR, coaG, coenzG, hBoxG, nucG, pBeadG, lblMain, lblSub, lblLeft, lblRight].forEach((e) => e.setAttribute('opacity', '0'));
    }

    let krebsLastTs = performance.now();
    function tickKrebs(now) {
      const dt = Math.min(0.05, (now - krebsLastTs) / 1000);
      krebsLastTs = now;

      const step = activeStageStep.krebs;
      if (!animationsPaused && currentChapter === 'aerobic' && currentSlide === 3 && step !== 'all') {
        krebsSimClock += dt;
        const u = (krebsSimClock / 4.6) % 1;
        const px = krebsTurns === 2 ? '2 ' : '';
        resetKrebsStage();
        if (krebsTurns === 2) turnsPillG.setAttribute('opacity', '1');

        // ===================================================================
        // STEP 1: CITRATE FORMATION (4C Oxaloacetate + 2C Acetyl CoA -> 6C Citrate)
        // ===================================================================
        if (step === '1') {
          updateMiniMap(1, u, '#248a62');
          headerBg.setAttribute('stroke', '#dfb228');
          headerBg.setAttribute('fill', '#fffdf0');
          headerText.setAttribute('fill', '#8a6800');
          headerText.textContent = 'Step 1: Citrate Formation — 4C oxaloacetate joins 2C acetyl group → 6C citrate';
          footerBg.setAttribute('stroke', '#dfb228');
          footerText.textContent = `${px}Oxaloacetate (4C) + ${px}Acetyl CoA (2C)  →  ${px}Citrate (6C) + ${px}CoA (reused)`;

          const joined = u >= 0.46;
          const kIn = ease(Math.min(1, u / 0.46));
          const kOut = joined ? ease(Math.min(1, (u - 0.46) / 0.34)) : 0;

          // Oxaloacetate (4C: c0..c3) slides gently from left to form C1-C4 of 6C citrate
          const oxY = lerp(244, 228, kOut);
          const oxShift = lerp(0, 25, kOut);
          const oxXs = [175, 225, 275, 325].map((x) => x + oxShift);

          for (let i = 0; i < 4; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], joined ? 'green' : 'navy');
            setPos(carbons[i].g, oxXs[i], oxY);
          }
          for (let i = 0; i < 3; i++) {
            setLine(cBonds[i], oxXs[i] + 19, oxY, oxXs[i + 1] - 19, oxY, 1);
          }

          // Acetyl (2C: c4, c5) + CoA descends from top-right to bond onto C4!
          const aY = joined ? oxY : lerp(124, 244, kIn);
          const c4x = joined ? oxXs[3] + 50 : lerp(410, 375, kIn);
          const c5x = c4x + 50;

          carbons[4].g.setAttribute('opacity', '1');
          carbons[5].g.setAttribute('opacity', '1');
          styleC(carbons[4], 'green');
          styleC(carbons[5], 'green');
          setPos(carbons[4].g, c4x, aY);
          setPos(carbons[5].g, c5x, aY);
          setLine(cBonds[4], c4x + 19, aY, c5x - 19, aY, 1);

          // Bond between C4 (oxaloacetate) and C5 (acetyl) forms at join!
          if (joined) {
            setLine(cBonds[3], oxXs[3] + 19, oxY, c4x - 19, oxY, 1);
            const kf = Math.max(0, 1 - kOut * 2.2);
            flashRing.setAttribute('cx', ((oxXs[3] + c4x) / 2).toFixed(1));
            flashRing.setAttribute('cy', oxY.toFixed(1));
            flashRing.setAttribute('opacity', kf.toFixed(2));
          }

          // CoA detaches at join and flies away to be reused in Link Reaction!
          coaG.setAttribute('opacity', '1');
          if (!joined) {
            const coaX = c5x + 62;
            setPos(coaG, coaX, aY);
            setLine(auxBond, c5x + 19, aY, coaX - 30, aY, 1);
          } else {
            const coaX = lerp(487, 520, kOut);
            const coaY = lerp(244, 128, kOut);
            setPos(coaG, coaX, coaY);
            lblRight.setAttribute('x', '508');
            lblRight.setAttribute('y', '104');
            lblRight.setAttribute('fill', '#248a62');
            lblRight.setAttribute('opacity', kOut.toFixed(2));
            lblRight.textContent = `${px}CoA → reused in the link reaction`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          if (!joined) {
            lblMain.textContent = `${px}Oxaloacetate (4C)  +  ${px}Acetyl CoA (2C)`;
            lblSub.textContent = 'Acetyl CoA delivers the 2-carbon acetyl group to oxaloacetate';
          } else {
            lblMain.textContent = `${px}Citrate (6 carbons) → continues to Step 2`;
            lblSub.textContent = '4C + 2C = 6C citrate formed • Coenzyme A returns to the link reaction!';
          }

        // ===================================================================
        // STEP 2: 6C CITRATE -> 5C INTERMEDIATE + CO2 + reduced NAD
        // ===================================================================
        } else if (step === '2') {
          updateMiniMap(2, u, '#b8296b');
          headerBg.setAttribute('stroke', '#e3a9c5');
          headerBg.setAttribute('fill', '#fdf5f9');
          headerText.setAttribute('fill', '#b8296b');
          headerText.textContent = 'Step 2: 1st Decarboxylation & Oxidation — 6C citrate → 5C + CO₂ + reduced NAD';
          footerBg.setAttribute('stroke', '#e3a9c5');
          footerText.textContent = `${px}Citrate (6C) + ${px}NAD → ${px}5C + ${px}CO₂ (waste) + ${px}reduced NAD (→ oxidative phosphorylation)`;

          const yC = 228;
          const kBreak = u < 0.42 ? 0 : ease(Math.min(1, (u - 0.42) / 0.36));
          const shift = kBreak * 25;
          const xs = [200, 250, 300, 350, 400].map((x) => x + shift);

          for (let i = 0; i < 5; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], kBreak > 0.5 ? 'blue' : 'green');
            setPos(carbons[i].g, xs[i], yC);
          }
          for (let i = 0; i < 4; i++) {
            setLine(cBonds[i], xs[i] + 19, yC, xs[i + 1] - 19, yC, 1);
          }

          // C6 detaches as O=C=O (CO2)
          const c6x = lerp(450, 512, kBreak);
          const c6y = lerp(yC, 136, kBreak);
          carbons[5].g.setAttribute('opacity', '1');
          styleC(carbons[5], 'magenta');
          setPos(carbons[5].g, c6x, c6y);
          if (kBreak < 0.16) setLine(cBonds[4], xs[4] + 19, yC, c6x - 19, yC, 1 - kBreak / 0.16);

          if (u >= 0.22 && u < 0.56) {
            const ks = Math.sin(((u - 0.22) / 0.34) * Math.PI);
            cleaveLine.setAttribute('x1', '425'); cleaveLine.setAttribute('x2', '425');
            cleaveSpark.setAttribute('cx', '425');
            cleaveLine.setAttribute('opacity', (ks * 0.95).toFixed(2));
            cleaveSpark.setAttribute('opacity', (ks * 0.9).toFixed(2));
          }

          if (kBreak > 0.25) {
            const ko = Math.min(1, (kBreak - 0.25) / 0.45);
            oxyL.setAttribute('opacity', ko.toFixed(2));
            oxyR.setAttribute('opacity', ko.toFixed(2));
            setPos(oxyL, c6x - 28, c6y);
            setPos(oxyR, c6x + 28, c6y);
            lblRight.setAttribute('x', '510'); lblRight.setAttribute('y', '108');
            lblRight.setAttribute('fill', '#b8296b');
            lblRight.setAttribute('opacity', ko.toFixed(2));
            lblRight.textContent = `${px}CO₂ → diffuses out of cell`;
          }

          // [NAD] picks up [H] off C3 -> [NAD][H] (kept clear of top-left mini-map!)
          coenzG.setAttribute('opacity', '1');
          coenzRect.setAttribute('stroke', '#20719c');
          coenzTxt.setAttribute('fill', '#20719c');
          coenzTxt.textContent = 'NAD';
          hBoxG.setAttribute('opacity', '1');
          if (u < 0.42) {
            const k = ease(u / 0.42);
            coenzRect.setAttribute('fill', '#ffffff');
            setPos(coenzG, lerp(180, 265, k), lerp(132, 184, k));
            setPos(hBoxG, 300, 184);
            setLine(hBond, 300, 196, 300, 209, 1);
          } else {
            coenzRect.setAttribute('fill', '#e6f2f8');
            const nx = lerp(265, 224, kBreak);
            const ny = lerp(184, 134, kBreak);
            setPos(coenzG, nx, ny);
            setPos(hBoxG, nx + 35, ny);
            lblLeft.setAttribute('x', '258'); lblLeft.setAttribute('y', '108');
            lblLeft.setAttribute('fill', '#20719c');
            lblLeft.setAttribute('opacity', kBreak.toFixed(2));
            lblLeft.textContent = `${px}reduced NAD → oxidative phosphorylation`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblMain.textContent = kBreak > 0.5 ? `${px}5-carbon intermediate (5C) → Step 3` : `${px}Citrate (6 carbons)`;
          lblSub.textContent = kBreak > 0.5
            ? `${px}CO₂ diffuses out as waste • ${px}reduced NAD goes to oxidative phosphorylation!`
            : 'Decarboxylation removes 1 carbon while NAD accepts hydrogen';

        // ===================================================================
        // STEP 3: 5C INTERMEDIATE -> 4C INTERMEDIATE + CO2 + reduced NAD
        // ===================================================================
        } else if (step === '3') {
          updateMiniMap(3, u, '#b8296b');
          headerBg.setAttribute('stroke', '#e3a9c5');
          headerBg.setAttribute('fill', '#fdf5f9');
          headerText.setAttribute('fill', '#b8296b');
          headerText.textContent = 'Step 3: 2nd Decarboxylation & Oxidation — 5C → 4C + CO₂ + reduced NAD';
          footerBg.setAttribute('stroke', '#e3a9c5');
          footerText.textContent = `${px}5C intermediate + ${px}NAD  →  ${px}4C intermediate + ${px}CO₂ (waste) + ${px}reduced NAD`;

          const yC = 228;
          const kBreak = u < 0.42 ? 0 : ease(Math.min(1, (u - 0.42) / 0.36));
          const shift = kBreak * 25;
          const xs = [225, 275, 325, 375].map((x) => x + shift);

          for (let i = 0; i < 4; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], kBreak > 0.5 ? 'navy' : 'blue');
            setPos(carbons[i].g, xs[i], yC);
          }
          for (let i = 0; i < 3; i++) {
            setLine(cBonds[i], xs[i] + 19, yC, xs[i + 1] - 19, yC, 1);
          }

          // C5 detaches as 2nd CO2
          const c5x = lerp(425, 512, kBreak);
          const c5y = lerp(yC, 136, kBreak);
          carbons[4].g.setAttribute('opacity', '1');
          styleC(carbons[4], 'magenta');
          setPos(carbons[4].g, c5x, c5y);
          if (kBreak < 0.16) setLine(cBonds[3], xs[3] + 19, yC, c5x - 19, yC, 1 - kBreak / 0.16);

          if (u >= 0.22 && u < 0.56) {
            const ks = Math.sin(((u - 0.22) / 0.34) * Math.PI);
            cleaveLine.setAttribute('x1', '400'); cleaveLine.setAttribute('x2', '400');
            cleaveSpark.setAttribute('cx', '400');
            cleaveLine.setAttribute('opacity', (ks * 0.95).toFixed(2));
            cleaveSpark.setAttribute('opacity', (ks * 0.9).toFixed(2));
          }

          if (kBreak > 0.25) {
            const ko = Math.min(1, (kBreak - 0.25) / 0.45);
            oxyL.setAttribute('opacity', ko.toFixed(2));
            oxyR.setAttribute('opacity', ko.toFixed(2));
            setPos(oxyL, c5x - 28, c5y);
            setPos(oxyR, c5x + 28, c5y);
            lblRight.setAttribute('x', '510'); lblRight.setAttribute('y', '108');
            lblRight.setAttribute('fill', '#b8296b');
            lblRight.setAttribute('opacity', ko.toFixed(2));
            lblRight.textContent = `${px}CO₂ → diffuses out of cell`;
          }

          // [NAD] picks up [H] off C2 -> 2nd [NAD][H] (clear of top-left mini-map!)
          coenzG.setAttribute('opacity', '1');
          coenzRect.setAttribute('stroke', '#20719c');
          coenzTxt.setAttribute('fill', '#20719c');
          coenzTxt.textContent = 'NAD';
          hBoxG.setAttribute('opacity', '1');
          if (u < 0.42) {
            const k = ease(u / 0.42);
            coenzRect.setAttribute('fill', '#ffffff');
            setPos(coenzG, lerp(180, 240, k), lerp(132, 184, k));
            setPos(hBoxG, 275, 184);
            setLine(hBond, 275, 196, 275, 209, 1);
          } else {
            coenzRect.setAttribute('fill', '#e6f2f8');
            const nx = lerp(240, 224, kBreak);
            const ny = lerp(184, 134, kBreak);
            setPos(coenzG, nx, ny);
            setPos(hBoxG, nx + 35, ny);
            lblLeft.setAttribute('x', '258'); lblLeft.setAttribute('y', '108');
            lblLeft.setAttribute('fill', '#20719c');
            lblLeft.setAttribute('opacity', kBreak.toFixed(2));
            lblLeft.textContent = `${px}reduced NAD → oxidative phosphorylation`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblMain.textContent = kBreak > 0.5 ? `${px}4-carbon intermediate (4C) → Step 4` : `${px}5-carbon intermediate (5C)`;
          lblSub.textContent = kBreak > 0.5
            ? `${px}CO₂ diffuses out as waste • ${px}reduced NAD goes to oxidative phosphorylation!`
            : '2nd decarboxylation & dehydrogenation remove 1 carbon and H';

        // ===================================================================
        // STEP 4: SUBSTRATE-LINKED ATP SYNTHESIS (4C -> 4C + ATP)
        // ===================================================================
        } else if (step === '4') {
          updateMiniMap(4, u, '#248a62');
          headerBg.setAttribute('stroke', '#9ed8bf');
          headerBg.setAttribute('fill', '#f3faf7');
          headerText.setAttribute('fill', '#248a62');
          headerText.textContent = 'Step 4: Substrate-Linked ATP — Direct transfer of P to ADP → ATP';
          footerBg.setAttribute('stroke', '#9ed8bf');
          footerText.textContent = `${px}4C intermediate + ${px}ADP + ${px}Pᵢ  →  ${px}4C intermediate + ${px}ATP (for cellular work)`;

          const yC = 234;
          const xs = [250, 300, 350, 400];
          const made = u >= 0.46;

          for (let i = 0; i < 4; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], 'navy');
            setPos(carbons[i].g, xs[i], yC);
          }
          for (let i = 0; i < 3; i++) {
            setLine(cBonds[i], xs[i] + 19, yC, xs[i + 1] - 19, yC, 1);
          }

          nucG.setAttribute('opacity', '1');
          pBeadG.setAttribute('opacity', '1');
          if (!made) {
            const k = ease(u / 0.46);
            nucRect.setAttribute('fill', '#ffffff');
            nucRect.setAttribute('stroke', '#0c354d');
            nucTxt.setAttribute('fill', '#0c354d');
            nucTxt.textContent = 'ADP';
            setPos(nucG, lerp(180, 300, k), lerp(128, 154, k));
            setPos(pBeadG, 300, 190);
            setLine(hBond, 300, 203, 300, 215, 1);
          } else {
            const k = ease(Math.min(1, (u - 0.46) / 0.34));
            nucRect.setAttribute('fill', '#e2f5ed');
            nucRect.setAttribute('stroke', '#248a62');
            nucTxt.setAttribute('fill', '#0f5438');
            nucTxt.textContent = 'ATP';
            const ax = lerp(300, 488, k);
            const ay = lerp(154, 132, k);
            setPos(nucG, ax, ay);
            pBeadG.setAttribute('opacity', Math.max(0, 1 - k * 2.2).toFixed(2));
            setPos(pBeadG, ax, lerp(190, ay + 12, Math.min(1, k * 2)));

            flashRing.setAttribute('cx', '300');
            flashRing.setAttribute('cy', '172');
            flashRing.setAttribute('opacity', Math.max(0, 1 - k * 2.2).toFixed(2));

            lblRight.setAttribute('x', '488'); lblRight.setAttribute('y', '106');
            lblRight.setAttribute('fill', '#248a62');
            lblRight.setAttribute('opacity', k.toFixed(2));
            lblRight.textContent = `${px}ATP → used for cellular work`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblMain.textContent = `${px}4-carbon intermediate (4C) → Step 5`;
          lblSub.textContent = made
            ? `${px}ATP produced by substrate-linked phosphorylation → supplies immediate cellular energy!`
            : `${px}ADP approaches to accept phosphate directly from the 4C intermediate`;

        // ===================================================================
        // STEP 5: FAD REDUCTION (4C + FAD -> 4C + reduced FAD)
        // ===================================================================
        } else if (step === '5') {
          updateMiniMap(5, u, '#b8296b');
          headerBg.setAttribute('stroke', '#e3a9c5');
          headerBg.setAttribute('fill', '#fdf5f9');
          headerText.setAttribute('fill', '#b8296b');
          headerText.textContent = 'Step 5: Dehydrogenation — Hydrogen transferred to FAD → reduced FAD';
          footerBg.setAttribute('stroke', '#e3a9c5');
          footerText.textContent = `${px}4C intermediate + ${px}FAD  →  ${px}4C intermediate + ${px}reduced FAD (→ oxidative phosphorylation)`;

          const yC = 234;
          const xs = [250, 300, 350, 400];
          const picked = u >= 0.46;

          for (let i = 0; i < 4; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], picked ? 'blue' : 'navy');
            setPos(carbons[i].g, xs[i], yC);
          }
          for (let i = 0; i < 3; i++) {
            setLine(cBonds[i], xs[i] + 19, yC, xs[i + 1] - 19, yC, 1);
          }

          coenzG.setAttribute('opacity', '1');
          coenzRect.setAttribute('stroke', '#b8296b');
          coenzTxt.setAttribute('fill', '#b8296b');
          coenzTxt.textContent = 'FAD';
          hBoxG.setAttribute('opacity', '1');

          if (!picked) {
            const k = ease(u / 0.46);
            coenzRect.setAttribute('fill', '#ffffff');
            setPos(coenzG, lerp(180, 265, k), lerp(132, 188, k));
            setPos(hBoxG, 300, 188);
            setLine(hBond, 300, 200, 300, 215, 1);
          } else {
            const k = ease(Math.min(1, (u - 0.46) / 0.34));
            coenzRect.setAttribute('fill', '#fce8f2');
            const nx = lerp(265, 456, k);
            const ny = lerp(188, 134, k);
            setPos(coenzG, nx, ny);
            setPos(hBoxG, nx + 35, ny);

            lblRight.setAttribute('x', '456'); lblRight.setAttribute('y', '108');
            lblRight.setAttribute('fill', '#b8296b');
            lblRight.setAttribute('opacity', k.toFixed(2));
            lblRight.textContent = `${px}reduced FAD → to oxidative phosphorylation`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblMain.textContent = `${px}4-carbon intermediate (4C) → Step 6`;
          lblSub.textContent = picked
            ? `${px}reduced FAD carries hydrogen to Carrier II in oxidative phosphorylation!`
            : `${px}FAD approaches to accept hydrogen from the 4C compound`;

        // ===================================================================
        // STEP 6: REGENERATING OXALOACETATE (4C + NAD -> Oxaloacetate + reduced NAD)
        // ===================================================================
        } else if (step === '6') {
          updateMiniMap(6, u, '#20719c');
          headerBg.setAttribute('stroke', '#a6cde3');
          headerBg.setAttribute('fill', '#f2f8fc');
          headerText.setAttribute('fill', '#20719c');
          headerText.textContent = 'Step 6: Regeneration — Final oxidation produces 3rd reduced NAD & oxaloacetate';
          footerBg.setAttribute('stroke', '#a6cde3');
          footerText.textContent = `Per ${krebsTurns === 2 ? '2 turns (glucose)' : '1 turn'}: ${2 * krebsTurns} CO₂ • ${3 * krebsTurns} reduced NAD • ${1 * krebsTurns} reduced FAD • ${1 * krebsTurns} ATP`;

          const yC = 234;
          const xs = [250, 300, 350, 400];
          const picked = u >= 0.46;

          for (let i = 0; i < 4; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], picked ? 'navy' : 'blue');
            setPos(carbons[i].g, xs[i], yC);
          }
          for (let i = 0; i < 3; i++) {
            setLine(cBonds[i], xs[i] + 19, yC, xs[i + 1] - 19, yC, 1);
          }

          coenzG.setAttribute('opacity', '1');
          coenzRect.setAttribute('stroke', '#20719c');
          coenzTxt.setAttribute('fill', '#20719c');
          coenzTxt.textContent = 'NAD';
          hBoxG.setAttribute('opacity', '1');

          if (!picked) {
            const k = ease(u / 0.46);
            coenzRect.setAttribute('fill', '#ffffff');
            setPos(coenzG, lerp(180, 315, k), lerp(132, 188, k));
            setPos(hBoxG, 350, 188);
            setLine(hBond, 350, 200, 350, 215, 1);
          } else {
            const k = ease(Math.min(1, (u - 0.46) / 0.34));
            coenzRect.setAttribute('fill', '#e6f2f8');
            const nx = lerp(315, 456, k);
            const ny = lerp(188, 134, k);
            setPos(coenzG, nx, ny);
            setPos(hBoxG, nx + 35, ny);

            lblRight.setAttribute('x', '456'); lblRight.setAttribute('y', '108');
            lblRight.setAttribute('fill', '#20719c');
            lblRight.setAttribute('opacity', k.toFixed(2));
            lblRight.textContent = `${px}reduced NAD → to oxidative phosphorylation`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblMain.textContent = picked ? `${px}Oxaloacetate (4C) → reused in Step 1 ↻` : `${px}4-carbon intermediate (4C)`;
          lblSub.textContent = picked
            ? 'Cycle complete — oxaloacetate binds the next acetyl CoA; reduced NAD goes to oxidative phosphorylation!'
            : 'Final dehydrogenation transfers H to NAD to regenerate oxaloacetate';
        }
      }

      requestAnimationFrame(tickKrebs);
    }
    requestAnimationFrame(tickKrebs);
  }

  initOxPhosSimulation();
  initGlycolysisCarbonAnimation();
  initLinkReactionAnimation();
  initKrebsCycleAnimation();
  renderMcq();
  showSlide(0);
})();
