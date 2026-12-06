(() => {
  'use strict';
  const engine = window.LatinEngine;
  const $ = id => document.getElementById(id);
  const selected = name => Array.from(document.querySelectorAll(`input[name="${name}"]:checked`), el => el.value);
  const setChecks = (name, checked) => document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = checked; });
  let currentVerb = null;
  let activeInput = null;
  let answers = [];
  let checked = false;

  function make(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }
  function clearFeedback() {
    $('quiz-result').textContent = '';
    answers.forEach(({input, feedback}) => {
      input.classList.remove('is-correct', 'is-incorrect');
      input.removeAttribute('aria-invalid');
      feedback.textContent = '';
    });
    checked = false;
  }
  function render() {
    const container = $('quiz-grids');
    container.replaceChildren();
    answers = [];
    activeInput = null;
    selected('form').forEach(id => {
      const form = engine.forms.find(item => item.id === id);
      if (!form) return;
      const generated = engine.generate(currentVerb, id);
      const card = make('section', 'quiz-card');
      const heading = make('div', 'card-heading');
      heading.append(make('p', 'card-category', form.group), make('h3', '', form.label));
      if (form.hint) heading.append(make('p', 'card-hint', form.hint));
      card.append(heading);
      const grid = make('div', form.kind === 'single' ? 'answer-grid single-grid' : 'answer-grid');
      const slotOrder = form.kind === 'finite' ? [0,3,1,4,2,5] : generated.map((_, i) => i);
      const labels = form.kind === 'finite' ? ['1st singular','2nd singular','3rd singular','1st plural','2nd plural','3rd plural'] : form.kind === 'imperative' ? ['2nd singular','2nd plural'] : ['Your answer'];
      slotOrder.forEach(index => {
        const field = make('label', 'answer-field');
        field.append(make('span', 'answer-label', labels[index]));
        const input = document.createElement('input');
        input.type = 'text'; input.autocomplete = 'off'; input.autocapitalize = 'off'; input.spellcheck = false;
        input.setAttribute('aria-label', `${form.label}, ${labels[index]}`);
        const feedback = make('span', 'answer-feedback');
        input.addEventListener('focus', () => { activeInput = input; });
        input.addEventListener('input', () => { if (checked) clearFeedback(); });
        field.append(input, feedback);
        grid.append(field);
        answers.push({input, feedback, accepted: generated[index]});
      });
      card.append(grid);
      container.append(card);
    });
    $('verb-details').textContent = `${currentVerb.principalParts} · ${currentVerb.meaning} · ${currentVerb.conjugation === '3i' ? '3rd -iō' : currentVerb.conjugation + (currentVerb.conjugation === '1' ? 'st' : currentVerb.conjugation === '2' ? 'nd' : currentVerb.conjugation === '3' ? 'rd' : 'th')} conjugation`;
    $('quiz-result').textContent = '';
    checked = false;
  }
  function start() {
    const conjugations = selected('conjugation');
    const forms = selected('form');
    if (!conjugations.length || !forms.length) {
      $('setup-message').textContent = 'Choose at least one conjugation and one verb form.';
      return;
    }
    const candidates = engine.verbs.filter(v => conjugations.includes(v.conjugation));
    const nonrepeat = candidates.filter(v => !currentVerb || v.id !== currentVerb.id);
    const pool = nonrepeat.length ? nonrepeat : candidates;
    currentVerb = pool[Math.floor(Math.random() * pool.length)];
    render();
    $('quiz').hidden = false;
    $('setup-message').textContent = 'Ready when you are.';
    $('quiz').scrollIntoView({behavior:'smooth', block:'start'});
  }
  $('select-all-conjugations').addEventListener('click', () => setChecks('conjugation', true));
  $('clear-conjugations').addEventListener('click', () => setChecks('conjugation', false));
  $('select-all-forms').addEventListener('click', () => setChecks('form', true));
  $('clear-forms').addEventListener('click', () => setChecks('form', false));
  $('start-drill').addEventListener('click', start);
  $('new-verb').addEventListener('click', start);
  $('edit-settings').addEventListener('click', () => $('setup').scrollIntoView({behavior:'smooth', block:'start'}));
  $('clear-answers').addEventListener('click', () => { answers.forEach(({input}) => {input.value = '';}); clearFeedback(); });
  $('check-answers').addEventListener('click', () => {
    let correct = 0;
    answers.forEach(({input, feedback, accepted}) => {
      const valid = engine.check(input.value, accepted, {requireMacrons:true});
      if (valid) correct++;
      input.classList.toggle('is-correct', valid);
      input.classList.toggle('is-incorrect', !valid);
      input.setAttribute('aria-invalid', String(!valid));
      feedback.textContent = valid ? 'Correct' : `Answer: ${accepted[0]}`;
    });
    checked = true;
    $('quiz-result').textContent = `${correct} of ${answers.length} correct. Macrons count.`;
  });
  $('macron-buttons').addEventListener('mousedown', event => event.preventDefault());
  $('macron-buttons').addEventListener('click', event => {
    const button = event.target.closest('button[data-macron]');
    if (!button || !activeInput) return;
    const input = activeInput;
    input.focus();
    input.setRangeText(button.dataset.macron, input.selectionStart, input.selectionEnd, 'end');
    input.dispatchEvent(new Event('input', {bubbles:true}));
  });
})();
