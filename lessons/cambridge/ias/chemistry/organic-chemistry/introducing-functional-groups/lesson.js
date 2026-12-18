(function () {
  'use strict';

  let listeners;

  function setupNavigation(host, count, render, reset, signal) {
    let index = 0;
    const counter = host.querySelector('[data-fg-counter]');
    const previous = host.querySelector('[data-fg-previous]');
    const next = host.querySelector('[data-fg-next]');
    const restart = host.querySelector('[data-fg-restart]');

    function show() {
      counter.textContent = 'Question ' + (index + 1) + ' of ' + count;
      previous.disabled = index === 0;
      next.disabled = index === count - 1;
      render(index);
    }

    previous.addEventListener('click', () => {
      if (index > 0) { index--; show(); }
    }, { signal });
    next.addEventListener('click', () => {
      if (index < count - 1) { index++; show(); }
    }, { signal });
    restart.addEventListener('click', () => {
      reset();
      index = 0;
      show();
    }, { signal });
    show();
    return () => index;
  }

  function mountPlayer(host, signal) {
    const cards = Array.from(host.querySelectorAll('.fg-exercise-card'));
    const check = host.querySelector('[data-fg-check]');
    const revealed = cards.map(() => false);

    function render(index) {
      cards.forEach((card, i) => {
        card.hidden = i !== index;
        card.querySelector('.fg-answer').hidden = !revealed[i];
      });
      check.disabled = revealed[index];
    }

    const activeIndex = setupNavigation(host, cards.length, render, () => {
      revealed.fill(false);
    }, signal);

    check.addEventListener('click', () => {
      const index = activeIndex();
      revealed[index] = true;
      render(index);
    }, { signal });
  }

  function mountQuiz(host, bank, lessonId, signal) {
    const question = host.querySelector('[data-fg-question]');
    const options = host.querySelector('[data-fg-options]');
    const feedback = host.querySelector('[data-fg-feedback]');
    const check = host.querySelector('[data-fg-check]');
    let states = bank.map(() => ({ selected: null, revealed: false }));

    function render(index) {
      const item = bank[index];
      const state = states[index];
      question.textContent = item.q;
      options.replaceChildren();
      item.options.forEach((text, optionIndex) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quiz-opt-btn';
        button.textContent = text;
        button.disabled = state.revealed;
        button.setAttribute('aria-pressed', String(state.selected === optionIndex));
        if (state.selected === optionIndex) button.classList.add('fg-selected');
        if (state.revealed && optionIndex === item.ans) button.classList.add('correct');
        if (state.revealed && state.selected === optionIndex && optionIndex !== item.ans) {
          button.classList.add('wrong');
        }
        button.onclick = () => {
          state.selected = optionIndex;
          render(index);
        };
        options.appendChild(button);
      });
      feedback.hidden = !state.revealed;
      feedback.textContent = state.revealed ? item.explain : '';
      check.disabled = state.revealed;
    }

    const activeIndex = setupNavigation(host, bank.length, render, () => {
      states = bank.map(() => ({ selected: null, revealed: false }));
    }, signal);

    check.addEventListener('click', () => {
      const index = activeIndex();
      const state = states[index];
      if (state.revealed) return;
      state.revealed = true;
      render(index);
      if (state.selected !== null) {
        window.dispatchEvent(new CustomEvent('myin:quizanswer', {
          detail: {
            counterId: 'fg-s7',
            chapterId: lessonId,
            questionIndex: index,
            totalQuestions: bank.length,
            isCorrect: state.selected === bank[index].ans
          }
        }));
      }
    }, { signal });
  }

  window.MYIN_ENGINE.registerLessonModule('introducing-functional-groups', {
    mount({ deck, lesson, lessonId, resolveAsset }) {
      // Revalidate the lesson stylesheet so returning visitors receive the new
      // practice layout even if an older package stylesheet is cached.
      const cssUrl = new URL(resolveAsset('lesson.css'), document.baseURI);
      const stylesheet = Array.from(document.querySelectorAll('link[data-lesson-css]'))
        .find(link => link.href === cssUrl.href);
      if (stylesheet) {
        cssUrl.searchParams.set('v', '20261213d');
        stylesheet.href = cssUrl.href;
      }
      listeners?.abort();
      listeners = new AbortController();
      const signal = listeners.signal;
      deck.querySelectorAll('[data-fg-player]').forEach(host => mountPlayer(host, signal));
      const quiz = deck.querySelector('[data-fg-quiz]');
      const bank = lesson.slides.find(slide => slide.id === 'fg-s7')?.quizBank;
      if (quiz && bank?.length) mountQuiz(quiz, bank, lessonId, signal);
    },
    unmount() {
      listeners?.abort();
      listeners = null;
    }
  });
})();
