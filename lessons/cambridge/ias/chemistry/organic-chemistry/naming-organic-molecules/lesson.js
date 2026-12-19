(function () {
  'use strict';
  let listeners;

  function formula(text) {
    return text.replace(/[0-9]/g, digit => '₀₁₂₃₄₅₆₇₈₉'[digit]);
  }

  function setupPractice(panel, slide, signal) {
    const questions = slide.questions;
    const answer = panel.querySelector('.nm-answer');
    const previous = panel.querySelector('[data-back]');
    const next = panel.querySelector('[data-next]');
    const check = panel.querySelector('[data-check]');
    let index = 0;

    function show(number) {
      index = number;
      const item = questions[index];
      panel.querySelector('[data-count]').textContent = 'Question ' + (index + 1) + ' of ' + questions.length;
      panel.querySelector('[data-question]').textContent = slide.draw ? item.prompt : formula(item.prompt);
      answer.hidden = true;
      answer.querySelector('h2').textContent = slide.draw ? formula(item.answer) : item.answer;
      answer.querySelector('p').textContent = item.reason;
      previous.disabled = index === 0;
      check.disabled = false;
      next.textContent = index === questions.length - 1 ? 'Restart' : 'Next';
    }

    check.addEventListener('click', () => {
      answer.hidden = false;
      check.disabled = true;
    }, { signal });
    previous.addEventListener('click', () => show(index - 1), { signal });
    next.addEventListener('click', () => show((index + 1) % questions.length), { signal });
    show(0);
  }

  window.MYIN_ENGINE.registerLessonModule('naming-organic-molecules', {
    mount({ deck, lesson }) {
      listeners?.abort();
      listeners = new AbortController();
      const { signal } = listeners;
      const parts = deck.querySelectorAll('.nm-word button');
      const definition = deck.querySelector('.nm-definition');
      const callout = definition.parentElement;
      const hint = callout.querySelector('p');
      let selected;
      function alignDefinition() {
        if (!selected || !callout.clientWidth) return;
        const wordPart = selected.getBoundingClientRect();
        const area = callout.getBoundingClientRect();
        const centre = wordPart.left + wordPart.width / 2 - area.left;
        const left = Math.max(0, Math.min(centre - definition.offsetWidth / 2, area.width - definition.offsetWidth));
        definition.style.left = left + 'px';
        definition.style.setProperty('--pointer', (centre - left) + 'px');
      }
      function explain(part) {
        selected = selected === part ? null : part;
        parts.forEach(btn => btn.setAttribute('aria-pressed', String(btn === selected)));
        definition.hidden = !selected;
        hint.hidden = !!selected;
        if (!selected) return;
        definition.style.setProperty('--ink', getComputedStyle(part).color);
        definition.querySelector('strong').textContent = part.dataset.part;
        definition.querySelector('p').textContent = part.dataset.meaning;
        alignDefinition();
      }
      parts.forEach(btn => btn.addEventListener('click', () => explain(btn), { signal }));
      const observer = new ResizeObserver(alignDefinition);
      observer.observe(callout);
      parts.forEach(btn => observer.observe(btn));
      signal.addEventListener('abort', () => observer.disconnect(), { once: true });

      const stems = ['meth','eth','prop','but','pent','hex','hept','oct','non','dec'];
      const piece = (kind, text) => '<span class="nm-' + kind + '">' + text + '</span>';
      function compoundName(length, branches = [], alcohol = false) {
        const prefix = branches.length ? branches.join(',') + '-' + (branches.length === 2 ? 'di' : '') + 'methyl' : '';
        return piece('prefix', prefix) + piece('stem', stems[length - 1]) +
          piece('ending', alcohol ? 'an' : 'ane') + (alcohol ? piece('suffix', '-1-ol') : '');
      }

      // Carbon 1 is on the left, at the OH end for alcohols.
      function structure(length, branches = [], alcohol = false) {
        const x = position => 50 + (position - 1 + Number(alcohol)) * 110;
        const label = (cx, y, text, kind = 'stem', size = 27) =>
          '<text x="' + cx + '" y="' + y + '" class="nm-' + kind + '" font-size="' + size + '">' + text + '</text>';
        const bond = (path, kind = 'stem') => '<path d="' + path + '" class="nm-' + kind + '"/>';
        // Keep both two-branch examples on the same baseline.
        const twoBranches = branches.length === 2;
        const y = branches.length ? 120 : 50;
        let drawing = '';
        let description = alcohol ? 'HO–' : '';
        if (alcohol) drawing += label(50, y, 'HO', 'suffix') + bond('M82 ' + y + 'H122', 'suffix');
        for (let i = 1; i <= length; i++) {
          const cx = x(i);
          const count = branches.filter(n => n === i).length;
          const hydrogens = 4 - Number(i > 1 || alcohol) - Number(i < length) - count;
          const group = ['C','CH','CH₂','CH₃','CH₄'][hydrogens];
          description += (i > 1 ? '–' : '') + group + '(CH₃)'.repeat(count);
          if (i > 1) drawing += bond('M' + (cx - 72) + ' ' + y + 'h34');
          drawing += label(cx, y, group);
          drawing += label(cx + (count ? 32 : 0), y - 30, i, 'stem', 16);
          for (let j = 0; j < count; j++) {
            const direction = j === 0 ? -1 : 1;
            drawing += bond('M' + cx + ' ' + (y + direction * 22) + 'v' + direction * 46, 'prefix');
            drawing += label(cx, y + direction * 90, 'CH₃', 'prefix');
          }
        }
        return '<svg role="img" aria-label="' + description + '" viewBox="0 0 ' + (x(length) + 50) + ' ' +
          (y + (twoBranches ? 120 : 32)) + '">' + drawing + '</svg>';
      }

      function choices(attribute, render, initial) {
        const controls = deck.querySelectorAll('[data-' + attribute + ']');
        function select(value) {
          controls.forEach(btn => btn.setAttribute('aria-pressed', String(Number(btn.dataset[attribute]) === value)));
          render(value);
        }
        controls.forEach(btn => btn.addEventListener('click', () => select(Number(btn.dataset[attribute])), { signal }));
        select(initial);
      }
      choices('build', step => {
        const branches = step === 2 ? [2] : [];
        deck.querySelector('[data-structure]').innerHTML = structure(3, branches, step > 0);
        deck.querySelector('[data-built-name]').innerHTML = compoundName(3, branches, step > 0);
        deck.querySelector('[data-build-note]').textContent = [
          'Three carbons and only single bonds give prop + ane.',
          'Replace one H on carbon 1 with –OH. Drop the final e and add -1-ol.',
          'Replace one H on carbon 2 with –CH₃. The main chain still has three carbons.'
        ][step];
      }, 0);

      deck.querySelector('.nm-stems').innerHTML = stems.map((stem, i) =>
        '<button type="button" data-chain="' + (i + 1) + '">' + (i + 1) + ' · ' + stem +
        '-<small>' + stem + 'ane</small></button>').join('');
      choices('chain', length => {
        const groups = Array.from({length}, (_, i) => i === 0 || i === length - 1 ? 'CH₃' : 'CH₂');
        const compact = 'CH₃(CH₂)' + formula(String(length - 2)) + 'CH₃';
        deck.querySelector('[data-chain-formula]').textContent = length === 1 ? 'CH₄' : length > 5 ? compact : groups.join('–');
        deck.querySelector('[data-chain-name]').innerHTML = compoundName(length);
      }, 1);

      const families = [
        {rule: 'Count the carbons in the continuous chain. Add -ane to the stem.',
          examples: [[4,[]], [5,[]], [6,[]]]},
        {rule: 'Find the longest chain. Number from the end nearer the methyl branch.',
          examples: [[3,[2]], [4,[2]], [5,[2]], [5,[3]]]},
        {rule: 'Use di- for two methyl groups. Give each a number, even when both are on the same carbon.',
          examples: [[4,[2,2]], [4,[2,3]]]}
      ];
      choices('family', index => {
        const {rule, examples} = families[index];
        deck.querySelector('[data-alkane-rule]').textContent = rule;
        deck.querySelector('.nm-alkanes').innerHTML = examples.map(([length, branches]) =>
          '<article>' + structure(length, branches) + '<strong>' + compoundName(length, branches) + '</strong></article>'
        ).join('');
      }, 0);
      deck.querySelectorAll('[data-nm-practice]').forEach(panel => {
        const index = Number(panel.closest('.slide').dataset.index);
        setupPractice(panel, lesson.slides[index], signal);
      });
    },
    unmount() {
      listeners?.abort();
    }
  });
})();
