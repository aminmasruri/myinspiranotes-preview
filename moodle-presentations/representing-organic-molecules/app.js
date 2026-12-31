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
      slideBadge.textContent = activeSlide.dataset.badge || 'Lesson';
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

  // Slide 5: Empirical formula quick reveal
  const empiricalBtn = document.getElementById('empiricalRevealBtn');
  const empiricalAnswer = document.getElementById('empiricalRevealAnswer');
  if (empiricalBtn && empiricalAnswer) {
    empiricalBtn.addEventListener('click', () => {
      const nextHidden = !empiricalAnswer.hidden;
      empiricalAnswer.hidden = nextHidden;
      empiricalBtn.setAttribute('aria-expanded', String(!nextHidden));
    });
  }

  // Slide 6: 16-question formula conversion practice
  const skeletons = {
    branched: ['M20 150L110 98L200 150L290 98M110 98V-6', '', '0 -24 310 196'],
    alcohol: ['M20 150L110 98L200 150L290 98M110 98V10', '<text class="org-atom" x="117" y="-6">OH</text>', '0 -24 310 196'],
    methylpentane: ['M20 76L100 30L180 76L260 30L340 76M180 76V168', '', '0 0 360 190'],
    nitrile: ['M30 108L75 30H165H240M165 24H240M165 36H240', '<text class="org-atom" x="255" y="30">N</text>', '0 -4 285 145'],
    ring: ['M60 20H160L210 106.6L160 193.2H60L10 106.6Z', '', '-20 0 260 216'],
    alkene: ['M20 100L110 48L200 100L290 48M110 57L192 104', '', '0 0 310 148']
  };
  const structuralTask = 'Write the structural, molecular and empirical formulae.';
  const countsTask = 'Write the molecular and empirical formulae.';
  const conversionQuestions = [
    ['branched', structuralTask, { Structural: 'CH₃CH(CH₃)CH₂CH₃', Molecular: 'C₅H₁₂', Empirical: 'C₅H₁₂' }, 'Count the branch as a fifth carbon. The ratio 5 : 12 cannot be simplified.'],
    ['CH₃CH₂CH₂CH₂CH₃', 'Draw the skeletal formula and write the molecular formula.', { Skeletal: 'Pentane skeletal formula', Molecular: 'C₅H₁₂' }, 'Four bonds connect five carbon atoms in one unbranched chain.'],
    ['Propene displayed formula', structuralTask, { Structural: 'CH₃CH=CH₂', Molecular: 'C₃H₆', Empirical: 'CH₂' }, 'Keep the double bond. Divide both atom counts by 3.'],
    ['CH₃CH=CH₂', 'Draw the skeletal formula. Give the general formula for open-chain alkenes with one double bond.', { Skeletal: 'Propene skeletal formula', General: 'CₙH₂ₙ' }, 'The terminal double bond joins the last two carbon atoms.'],
    ['alcohol', structuralTask, { Structural: 'CH₃CH(OH)CH₂CH₃', Molecular: 'C₄H₁₀O', Empirical: 'C₄H₁₀O' }, 'Include the hydrogen bonded to oxygen. One oxygen prevents further simplification.'],
    ['CH₃CH(Cl)CH₃', 'Draw the displayed formula and give the molecular formula.', { Displayed: '2-chloropropane displayed formula', Molecular: 'C₃H₇Cl' }, 'The middle carbon bonds to two carbons, one chlorine and one hydrogen.'],
    ['methylpentane', structuralTask, { Structural: 'CH₃CH₂CH(CH₃)CH₂CH₃', Molecular: 'C₆H₁₄', Empirical: 'C₃H₇' }, 'The five-carbon chain has one methyl branch. Divide both counts by 2.'],
    ['CH₃CH(CH₃)CH₂CH₃', 'Draw the displayed formula, including every hydrogen.', { Displayed: '2-methylbutane displayed formula' }, 'The branch point has three carbon neighbours and one hydrogen.'],
    ['alkene', structuralTask, { Structural: 'CH₃CH=CHCH₃', Molecular: 'C₄H₈', Empirical: 'CH₂' }, 'Each carbon in the double bond carries one hydrogen. Divide both counts by 4.'],
    ['ring', structuralTask, { Structural: '(CH₂)₆ in a ring', Molecular: 'C₆H₁₂', Empirical: 'CH₂' }, 'Each corner represents a CH₂ group. The ring closes with a single bond.'],
    ['CH₃COOH', countsTask, { Molecular: 'C₂H₄O₂', Empirical: 'CH₂O' }, 'The COOH group contributes one carbon, two oxygens and one hydrogen.'],
    ['nitrile', structuralTask, { Structural: 'CH₃CH₂C≡N', Molecular: 'C₃H₅N', Empirical: 'C₃H₅N' }, 'Count the carbon at the start of the triple bond. It carries no hydrogen.'],
    ['Butan-2-ol displayed formula', 'Draw the skeletal formula and write the structural formula.', { Skeletal: 'alcohol', Structural: 'CH₃CH(OH)CH₂CH₃' }, 'Keep the OH group visible on carbon 2.'],
    ['CH₃OCH₃', countsTask, { Molecular: 'C₂H₆O', Empirical: 'C₂H₆O' }, 'The single oxygen means the ratio 2 : 6 : 1 is already in its simplest form.'],
    ['CₙH₂ₙ₊₂', 'An alkane has eight carbon atoms. Write its molecular and empirical formulae.', { Molecular: 'C₈H₁₈', Empirical: 'C₄H₉' }, 'Substitute n = 8 to get 18 hydrogens. Divide both counts by 2.'],
    ['CH₂', 'An alkene has this empirical formula and Mr = 56. Find its molecular formula and draw one possible skeletal formula (C = 12, H = 1).', { Molecular: 'C₄H₈', Skeletal: 'alkene' }, '56 ÷ (12 + 2) = 4. Multiply both subscripts by 4. But-2-ene is one possible answer.']
  ];

  const convPrevBtn = document.getElementById('convPrevBtn');
  const convNextBtn = document.getElementById('convNextBtn');
  const convProgress = document.getElementById('convProgress');
  const convGiven = document.getElementById('convGiven');
  const convTask = document.getElementById('convTask');
  const convAnswer = document.getElementById('convAnswer');
  const convCheckBtn = document.getElementById('convCheckBtn');
  let convIndex = 0;

  function renderRepresentation(value) {
    if (skeletons[value]) {
      const [path, label, box] = skeletons[value];
      return '<svg class="org-diagram" role="img" aria-label="Skeletal formula" viewBox="' + box + '"><path fill="none" stroke-linejoin="round" d="' + path + '"/>' + label + '</svg>';
    }
    const existing = document.querySelector('.org-card svg[aria-label="' + value + '"]');
    if (existing) {
      return existing.outerHTML;
    }
    return '<span class="org-formula">' + value + '</span>';
  }

  function setConvReveal(show) {
    convAnswer.hidden = !show;
    convCheckBtn.textContent = show ? 'Hide answer' : 'Check answer';
    convCheckBtn.setAttribute('aria-expanded', String(show));
  }

  function showConversion(i) {
    convIndex = i;
    const [given, task, results, explanation] = conversionQuestions[i];
    convProgress.textContent = 'Question ' + (i + 1) + ' of ' + conversionQuestions.length;
    convGiven.innerHTML = renderRepresentation(given);
    convTask.textContent = task;
    convAnswer.innerHTML = Object.entries(results).map(([label, val]) =>
      '<div class="convert-row"><span>' + label + '</span>' + renderRepresentation(val) + '</div>'
    ).join('') + '<p class="convert-explain">' + explanation + '</p>';
    setConvReveal(false);
    convPrevBtn.disabled = i === 0;
    convNextBtn.textContent = i === conversionQuestions.length - 1 ? 'Restart ↺' : 'Next →';
  }

  convPrevBtn.addEventListener('click', () => {
    if (convIndex > 0) showConversion(convIndex - 1);
  });
  convNextBtn.addEventListener('click', () => {
    showConversion((convIndex + 1) % conversionQuestions.length);
  });
  convCheckBtn.addEventListener('click', () => setConvReveal(convAnswer.hidden));
  showConversion(0);

  // Slide 7: 5-question exam-style MCQ
  const mcqBank = [
    {
      q: 'Which formula shows every atom and every bond in an organic molecule?',
      options: ['Molecular', 'Displayed', 'Empirical', 'General'],
      ans: 1,
      explain: 'A displayed formula includes each atom and every covalent bond.'
    },
    {
      q: 'What is the molecular formula of CH₃CH(OH)CH₂CH₃?',
      options: ['C₄H₉O', 'C₄H₁₀O', 'C₃H₈O', 'C₄H₈O'],
      ans: 1,
      explain: 'Count 4 C atoms, 3 + 1 + 1 + 2 + 3 = 10 H atoms, and one O atom.'
    },
    {
      q: 'What is the empirical formula of C₆H₁₂?',
      options: ['CH₂', 'C₃H₆', 'C₆H₁₂', 'CH'],
      ans: 0,
      explain: 'Divide both subscripts by 6 to obtain the simplest ratio, 1 : 2.'
    },
    {
      q: 'An acyclic alkene has five carbon atoms and one C=C bond. What is its molecular formula?',
      options: ['C₅H₁₂', 'C₅H₈', 'C₅H₁₀', 'C₅H₅'],
      ans: 2,
      explain: 'Substitute n = 5 into the general formula CₙH₂ₙ.'
    },
    {
      q: 'In a skeletal formula, where are carbon atoms normally implied?',
      options: [
        'Only at the ends of lines',
        'Only where lines change direction',
        'At unlabelled line ends and vertices',
        'Only next to oxygen atoms'
      ],
      ans: 2,
      explain: 'Unlabelled ends and vertices represent carbon atoms, with hydrogen atoms inferred from carbon valency.'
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
        const allBtns = Array.from(mcqOptions.children);
        allBtns.forEach((b, bi) => {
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
