(function () {
  'use strict';

  let listeners;
  window.MYIN_ENGINE.registerLessonModule('introducing-functional-groups', {
    mount({ deck }) {
      listeners?.abort();
      listeners = new AbortController();
      const { signal } = listeners;
      const player = deck.querySelector('[data-fg-player]');
      const questions = player.querySelector('template').content.children;
      const stage = player.querySelector('[data-fg-stage]');
      const counter = player.querySelector('[data-fg-counter]');
      const previous = player.querySelector('[data-fg-previous]');
      const next = player.querySelector('[data-fg-next]');
      const check = player.querySelector('[data-fg-check]');
      let index = 0;

      function showQuestion(number) {
        index = number;
        stage.replaceChildren(questions[index].cloneNode(true));
        counter.textContent = 'Question ' + (index + 1) + ' of ' + questions.length;
        previous.disabled = index === 0;
        next.disabled = index === questions.length - 1;
        check.disabled = false;
      }

      check.addEventListener('click', () => {
        stage.querySelector('.fg-answer').hidden = false;
        check.disabled = true;
      }, { signal });
      next.addEventListener('click', () => showQuestion(index + 1), { signal });
      previous.addEventListener('click', () => showQuestion(index - 1), { signal });
      player.querySelector('[data-fg-restart]').addEventListener('click', () => showQuestion(0), { signal });
      showQuestion(0);
    },
    unmount() {
      listeners?.abort();
      listeners = null;
    }
  });
})();
