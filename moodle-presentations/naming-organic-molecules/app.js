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
    'slide_8',
    'slide_9',
    'slide_10',
    'slide_11',
    'slide_12',
    'slide_13',
    'slide_14'
  ];

  let currentIndex = 0;
  let currentScale = 1;
  let bridgePort = null;

  const stage = document.getElementById('deckStage');
  const slides = Array.from(document.querySelectorAll('.slide[data-slide-id]'));
  const slideBadge = document.getElementById('slideBadge');
  const slideHeading = document.getElementById('slideHeading');

  function fitStage() {
    currentScale = Math.max(0.2, Math.min(window.innerWidth / 1600, window.innerHeight / 900));
    stage.style.setProperty('--stage-scale', String(currentScale));
    alignDefinition();
  }
  window.addEventListener('resize', fitStage);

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
      slideBadge.textContent = secBadge ? 'AS LEVEL CHEMISTRY · NAMING ORGANIC MOLECULES · ' + secBadge.toUpperCase() : 'AS LEVEL CHEMISTRY · NAMING ORGANIC MOLECULES';
      slideHeading.textContent = activeSlide.dataset.title || '';
    }

    if (currentIndex === 1) alignDefinition();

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

  function formula(text) {
    return text.replace(/[0-9]/g, (digit) => '₀₁₂₃₄₅₆₇₈₉'[digit]);
  }

  // Slide 1: Interactive name anatomy callout
  const parts = Array.from(document.querySelectorAll('.nm-word button'));
  const definition = document.getElementById('nmDefinition');
  const callout = document.getElementById('nmCallout');
  const hint = document.getElementById('nmHint');
  let selectedPart = null;

  function alignDefinition() {
    if (!selectedPart || !callout || !callout.clientWidth) return;
    const wordRect = selectedPart.getBoundingClientRect();
    const areaRect = callout.getBoundingClientRect();
    const centre = (wordRect.left + wordRect.width / 2 - areaRect.left) / currentScale;
    const defWidth = definition.offsetWidth || 480;
    const left = Math.max(0, Math.min(centre - defWidth / 2, callout.clientWidth - defWidth));
    definition.style.left = left + 'px';
    definition.style.setProperty('--pointer', (centre - left) + 'px');
  }

  function explainPart(partBtn) {
    selectedPart = selectedPart === partBtn ? null : partBtn;
    parts.forEach((btn) => btn.setAttribute('aria-pressed', String(btn === selectedPart)));
    definition.hidden = !selectedPart;
    hint.hidden = Boolean(selectedPart);
    if (!selectedPart) return;
    definition.style.setProperty('--ink', getComputedStyle(partBtn).color);
    definition.querySelector('strong').textContent = partBtn.dataset.part;
    definition.querySelector('p').textContent = partBtn.dataset.meaning;
    alignDefinition();
  }

  parts.forEach((btn) => btn.addEventListener('click', () => explainPart(btn)));

  // Shared SVG structure & compound name generators (Slides 2, 3, 4)
  const stems = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];
  const piece = (kind, text) => '<span class="nm-' + kind + '">' + text + '</span>';

  function compoundName(length, branches = [], alcohol = false) {
    const prefix = branches.length
      ? branches.join(',') + '-' + (branches.length === 2 ? 'di' : '') + 'methyl'
      : '';
    return (
      piece('prefix', prefix) +
      piece('stem', stems[length - 1]) +
      piece('ending', alcohol ? 'an' : 'ane') +
      (alcohol ? piece('suffix', '-1-ol') : '')
    );
  }

  function structureSvg(length, branches = [], alcohol = false) {
    const x = (position) => 50 + (position - 1 + Number(alcohol)) * 110;
    const label = (cx, y, text, kind = 'stem', size = 27) =>
      '<text x="' + cx + '" y="' + y + '" class="nm-' + kind + '" font-size="' + size + '">' + text + '</text>';
    const bond = (path, kind = 'stem') => '<path d="' + path + '" class="nm-' + kind + '"/>';
    const twoBranches = branches.length === 2;
    const y = branches.length ? 120 : 50;
    let drawing = '';
    let description = alcohol ? 'HO–' : '';
    if (alcohol) drawing += label(50, y, 'HO', 'suffix') + bond('M82 ' + y + 'H122', 'suffix');
    for (let i = 1; i <= length; i += 1) {
      const cx = x(i);
      const count = branches.filter((n) => n === i).length;
      const hydrogens = 4 - Number(i > 1 || alcohol) - Number(i < length) - count;
      const group = ['C', 'CH', 'CH₂', 'CH₃', 'CH₄'][hydrogens];
      description += (i > 1 ? '–' : '') + group + '(CH₃)'.repeat(count);
      if (i > 1) drawing += bond('M' + (cx - 72) + ' ' + y + 'h34');
      drawing += label(cx, y, group);
      drawing += label(cx + (count ? 32 : 0), y - 30, i, 'stem', 16);
      for (let j = 0; j < count; j += 1) {
        const direction = j === 0 ? -1 : 1;
        drawing += bond('M' + cx + ' ' + (y + direction * 22) + 'v' + direction * 46, 'prefix');
        drawing += label(cx, y + direction * 90, 'CH₃', 'prefix');
      }
    }
    return (
      '<svg role="img" aria-label="' + description + '" viewBox="0 0 ' + (x(length) + 50) + ' ' +
      (y + (twoBranches ? 120 : 32)) + '">' + drawing + '</svg>'
    );
  }

  function wireChoices(attribute, render, initial) {
    const controls = Array.from(document.querySelectorAll('[data-' + attribute + ']'));
    function select(value) {
      controls.forEach((btn) => btn.setAttribute('aria-pressed', String(Number(btn.dataset[attribute]) === value)));
      render(value);
    }
    controls.forEach((btn) => btn.addEventListener('click', () => select(Number(btn.dataset[attribute]))));
    select(initial);
  }

  // Slide 2: From propane to 2-methylpropan-1-ol
  wireChoices('build', (step) => {
    const branches = step === 2 ? [2] : [];
    document.querySelector('[data-structure]').innerHTML = structureSvg(3, branches, step > 0);
    document.querySelector('[data-built-name]').innerHTML = compoundName(3, branches, step > 0);
    document.querySelector('[data-build-note]').textContent = [
      'Three carbons and only single bonds give prop + ane.',
      'Replace one H on carbon 1 with –OH. Drop the final e and add -1-ol.',
      'Replace one H on carbon 2 with –CH₃. The main chain still has three carbons.'
    ][step];
  }, 0);

  // Slide 3: Carbon stems meth- to dec-
  const stemsHost = document.getElementById('nmStems');
  stemsHost.innerHTML = stems.map((stem, i) =>
    '<button type="button" data-chain="' + (i + 1) + '">' + (i + 1) + ' · ' + stem + '-<small>' + stem + 'ane</small></button>'
  ).join('');
  wireChoices('chain', (length) => {
    const groups = Array.from({ length }, (_, i) => (i === 0 || i === length - 1 ? 'CH₃' : 'CH₂'));
    const compact = 'CH₃(CH₂)' + formula(String(length - 2)) + 'CH₃';
    document.querySelector('[data-chain-formula]').textContent =
      length === 1 ? 'CH₄' : length > 5 ? compact : groups.join('–');
    document.querySelector('[data-chain-name]').innerHTML = compoundName(length);
  }, 1);

  // Slide 4: Alkanes straight & branched chains
  const families = [
    {
      rule: 'Count the carbons in the continuous chain. Add -ane to the stem.',
      examples: [[4, []], [5, []], [6, []]]
    },
    {
      rule: 'Find the longest chain. Number from the end nearer the methyl branch.',
      examples: [[3, [2]], [4, [2]], [5, [2]], [5, [3]]]
    },
    {
      rule: 'Use di- for two methyl groups. Give each a number, even when both are on the same carbon.',
      examples: [[4, [2, 2]], [4, [2, 3]]]
    }
  ];
  wireChoices('family', (index) => {
    const { rule, examples } = families[index];
    document.querySelector('[data-alkane-rule]').textContent = rule;
    document.getElementById('nmAlkanes').innerHTML = examples.map(([length, branches]) =>
      '<article>' + structureSvg(length, branches) + '<strong>' + compoundName(length, branches) + '</strong></article>'
    ).join('');
  }, 0);

  // Slides 12 & 13: Two-way practice banks
  const practiceBanks = {
    name: {
      draw: false,
      questions: [
        { prompt: 'CH3CH2CH2CH2CH3', answer: 'pentane', reason: 'The continuous chain has five carbons.' },
        { prompt: 'CH3CH(CH3)CH2CH3', answer: '2-methylbutane', reason: 'The longest chain has four carbons and a branch at carbon 2.' },
        { prompt: 'CH3C(CH3)2CH2CH3', answer: '2,2-dimethylbutane', reason: 'Both methyl branches attach to carbon 2.' },
        { prompt: 'CH2=CHCH2CH3', answer: 'but-1-ene', reason: 'The double bond starts at carbon 1.' },
        { prompt: 'CH3CH=C(CH3)CH2CH3', answer: '3-methylpent-2-ene', reason: 'The double bond starts at carbon 2 and the methyl group is on carbon 3.' },
        { prompt: 'CH3CHBrCH2CH3', answer: '2-bromobutane', reason: 'Bromine has the lower position 2.' },
        { prompt: 'CH3CH2CH(OH)CH2CH2CH3', answer: 'hexan-3-ol', reason: 'The –OH group is on carbon 3 counting from the left.' },
        { prompt: 'CH3CH2CH(OH)CH2OH', answer: 'butane-1,2-diol', reason: 'Number from the –CH₂OH end.' },
        { prompt: 'CH3CH2CH2CHO', answer: 'butanal', reason: 'The –CHO carbon completes a four-carbon chain.' },
        { prompt: 'CH3CH2COCH3', answer: 'butan-2-one', reason: 'Number from the end nearer C=O.' },
        { prompt: 'CH3CH2CH2COOH', answer: 'butanoic acid', reason: 'Count the carboxyl carbon as carbon 1.' },
        { prompt: 'HCOOCH2CH3', answer: 'ethyl methanoate', reason: 'The oxygen carries ethyl. The acid part has just one carbon.' },
        { prompt: 'CH3CN', answer: 'ethanenitrile', reason: 'The nitrile carbon is one of the two carbons.' },
        { prompt: 'CH3CH2NH2', answer: 'ethanamine', reason: 'Ethylamine is also accepted. The alkyl group has two carbons.' },
        { prompt: 'HOCH2CH(NH2)COOH', answer: '2-amino-3-hydroxypropanoic acid', reason: 'Count from –COOH and list amino before hydroxy.' }
      ]
    },
    draw: {
      draw: true,
      questions: [
        { prompt: '3-methylpentane', answer: 'CH3CH2CH(CH3)CH2CH3', reason: 'Attach a methyl group to carbon 3 of pentane.' },
        { prompt: 'penta-1,4-diene', answer: 'CH2=CHCH2CH=CH2', reason: 'Place double bonds at both ends of the five-carbon chain.' },
        { prompt: 'pentan-2-ol', answer: 'CH3CH(OH)CH2CH2CH3', reason: 'Place –OH on carbon 2.' },
        { prompt: '5-methylhexan-3-one', answer: 'CH3CH2COCH2CH(CH3)CH3', reason: 'Put C=O at carbon 3 and a methyl group at carbon 5.' },
        { prompt: 'butyl ethanoate', answer: 'CH3COOCH2CH2CH2CH3', reason: 'Join the four-carbon butyl group to the oxygen of ethanoate.' },
        { prompt: 'hexanenitrile', answer: 'CH3CH2CH2CH2CH2CN', reason: 'The carbon of –CN is the sixth carbon in the total.' },
        { prompt: '3-hydroxybutanal', answer: 'CH3CH(OH)CH2CHO', reason: 'Count the aldehyde carbon as carbon 1.' }
      ]
    }
  };

  document.querySelectorAll('[data-nm-practice]').forEach((panel) => {
    const key = panel.dataset.nmPractice;
    const bank = practiceBanks[key];
    if (!bank) return;
    const questions = bank.questions;
    const countEl = panel.querySelector('[data-count]');
    const qEl = panel.querySelector('[data-question]');
    const ansBox = panel.querySelector('.nm-answer');
    const backBtn = panel.querySelector('[data-back]');
    const checkBtn = panel.querySelector('[data-check]');
    const nextBtn = panel.querySelector('[data-next]');
    const restartBtn = panel.querySelector('[data-restart]');
    let idx = 0;

    function showQ(n) {
      idx = n;
      const item = questions[idx];
      countEl.textContent = 'Question ' + (idx + 1) + ' of ' + questions.length;
      qEl.textContent = bank.draw ? item.prompt : formula(item.prompt);
      ansBox.hidden = true;
      ansBox.querySelector('h2').textContent = bank.draw ? formula(item.answer) : item.answer;
      ansBox.querySelector('p').textContent = item.reason;
      backBtn.disabled = idx === 0;
      checkBtn.disabled = false;
      nextBtn.textContent = idx === questions.length - 1 ? 'Restart ↺' : 'Next →';
    }

    checkBtn.addEventListener('click', () => {
      ansBox.hidden = false;
      checkBtn.disabled = true;
    });
    backBtn.addEventListener('click', () => {
      if (idx > 0) showQ(idx - 1);
    });
    nextBtn.addEventListener('click', () => showQ((idx + 1) % questions.length));
    restartBtn.addEventListener('click', () => showQ(0));
    showQ(0);
  });

  fitStage();
  showSlide(0);
})();
