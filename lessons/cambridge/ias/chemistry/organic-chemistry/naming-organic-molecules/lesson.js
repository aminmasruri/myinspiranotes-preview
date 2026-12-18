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
      const buttons = deck.querySelectorAll('[data-chain]');
      const names = ['methane', 'ethane', 'propane', 'butane', 'pentane', 'hexane'];
      function choose(length) {
        buttons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.chain) === length)));
        const groups = Array.from({ length }, (_, i) => i === 0 || i === length - 1 ? 'CH₃' : 'CH₂');
        deck.querySelector('[data-chain-formula]').textContent = length === 1 ? 'CH₄' : groups.join('–');
        deck.querySelector('[data-chain-name]').textContent = names[length - 1];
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
