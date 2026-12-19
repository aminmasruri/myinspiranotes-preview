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

      const substitutions = deck.querySelectorAll('[data-sub]');
      function selectGroup(group) {
        const bare = group === 'H';
        const prefix = group === 'Cl' ? 'chloro' : 'methyl';
        substitutions.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.sub === group)));
        deck.querySelector('[data-branch]').textContent = bare ? '' : group;
        deck.querySelector('[data-branch-line]').style.display = bare ? 'none' : '';
        deck.querySelector('[data-centre]').textContent = bare ? 'CH₂' : 'CH';
        deck.querySelector('[data-prefix]').textContent = bare ? '' : '2-' + prefix;
        deck.querySelector('[data-prefix-note]').textContent = bare ? 'No prefix' : group + ' on carbon 2 → 2-' + prefix;
      }
      substitutions.forEach(btn => btn.addEventListener('click', () => selectGroup(btn.dataset.sub), { signal }));
      selectGroup('Cl');
      const buttons = deck.querySelectorAll('[data-chain]');
      const names = ['methane', 'ethane', 'propane', 'butane', 'pentane', 'hexane'];
      function choose(length) {
        buttons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.chain) === length)));
        const groups = Array.from({ length }, (_, i) => i === 0 || i === length - 1 ? 'CH₃' : 'CH₂');
        deck.querySelector('[data-chain-formula]').textContent = length === 1 ? 'CH₄' : groups.join('–');
        const stem = document.createElement('span');
        stem.className = 'nm-stem';
        stem.textContent = names[length - 1].slice(0, -3);
        const ending = document.createElement('span');
        ending.className = 'nm-ending';
        ending.textContent = 'ane';
        deck.querySelector('[data-chain-name]').replaceChildren(stem, ending);
      }
      buttons.forEach(button => {
        button.addEventListener('click', () => choose(Number(button.dataset.chain)), { signal });
      });
      choose(4);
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
