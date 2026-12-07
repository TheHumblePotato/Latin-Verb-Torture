(() => {
  'use strict';
  const engine = window.LatinEngine;
  const $ = id => document.getElementById(id);
  const selected = name => Array.from(document.querySelectorAll(`input[name="${name}"]:checked`), el => el.value);
  const setChecks = (name, checked) => document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = checked; });
  let currentVerb = null;
  let currentGender = null;
  let activeInput = null;
  let answers = [];
  let navigation = [];
  const seenKey = 'latin-verb-torture-seen';
  let seen = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(seenKey) || '[]');
    if (Array.isArray(saved)) seen = new Set(saved.filter(id => typeof id === 'string'));
  } catch (_) { /* Practice still works if storage is unavailable. */ }
  let checked = false;

  function make(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }
  const defaultForms = new Set(['present_active','imperfect_active','future_active','perfect_active','pluperfect_active','present_passive','imperfect_passive','perfect_passive','pluperfect_passive','present_active_participle','perfect_passive_participle','present_active_infinitive','present_passive_infinitive']);
  const groups = ['Indicative active','Indicative passive','Subjunctive active','Subjunctive passive','Imperative','Participles','Infinitives','Gerunds and supines','Periphrastic indicative','Periphrastic subjunctive'];
  const prettyLabel = form => form.label.replace(/ participle$/i, '').replace(/ infinitive$/i, '');
  for (const group of groups) {
    const section = make('section', 'form-group');
    section.append(make('h3', '', group));
    engine.forms.filter(form => form.group === group).forEach(form => {
      const label = document.createElement('label');
      const input = document.createElement('input'); input.type = 'checkbox'; input.name = 'form'; input.value = form.id; input.checked = defaultForms.has(form.id);
      label.append(input, document.createTextNode(prettyLabel(form)));
      section.append(label);
    });
    $('form-options').append(section);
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
    navigation = [];
    activeInput = null;
    const groupContainers = new Map();
    selected('form').forEach(id => {
      const form = engine.forms.find(item => item.id === id);
      if (!form) return;
      const generated = engine.generate(currentVerb, id, currentGender);
      const card = make('section', 'quiz-card');
      const heading = make('div', 'card-heading');
      heading.append(make('h4', '', prettyLabel(form)));
      if (form.hint) heading.append(make('p', 'card-hint', form.hint));
      card.append(heading);
      const grid = make('div', form.kind === 'single' ? 'answer-grid single-grid' : 'answer-grid');
      const slotOrder = form.kind === 'finite' ? [0,3,1,4,2,5] : generated.map((_, i) => i);
      const labelSets = {participle:['Nominative singular','Nominative plural'], finite:['1st singular','2nd singular','3rd singular','1st plural','2nd plural','3rd plural'], imperative:['2nd singular','2nd plural'], future_active:['2nd singular','3rd singular','2nd plural','3rd plural'], future_passive:['2nd singular','3rd singular','3rd plural'], gerund:['Genitive','Dative','Accusative','Ablative'], supine:['Accusative','Ablative']};
      const labels = labelSets[form.kind] || ['Your answer'];
      const cardInputs = [];
      slotOrder.forEach(index => {
        const field = make('label', 'answer-field');
        field.append(make('span', 'answer-label', labels[index]));
        const input = document.createElement('input');
        input.type = 'text'; input.autocomplete = 'off'; input.autocapitalize = 'off'; input.spellcheck = false;
        input.setAttribute('aria-label', `${form.label}, ${labels[index]}`);
        const feedback = make('span', 'answer-feedback');
        input.addEventListener('focus', () => { activeInput = input; });
        input.addEventListener('keydown', event => {
          if (event.key === 'Enter' && !event.isComposing && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
            event.preventDefault();
            const next = navigation[navigation.indexOf(input) + 1];
            if (next) next.focus();
            return;
          }
          if (event.key !== '=' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || input.selectionStart !== input.selectionEnd) return;
          const pos = input.selectionStart, previous = input.value.slice(pos - 1, pos);
          const macrons = {a:'ā',e:'ē',i:'ī',o:'ō',u:'ū',A:'Ā',E:'Ē',I:'Ī',O:'Ō',U:'Ū'};
          if (!macrons[previous]) return;
          event.preventDefault(); input.setRangeText(macrons[previous], pos - 1, pos, 'end');
          input.dispatchEvent(new Event('input', {bubbles:true}));
        });
        input.addEventListener('input', () => { if (checked) clearFeedback(); });
        field.append(input, feedback);
        grid.append(field);
        answers.push({input, feedback, accepted: generated[index]});
        cardInputs[index] = input;
      });
      navigation.push(...cardInputs);
      card.append(grid);
      if (!groupContainers.has(form.group)) {
        const group = make('section', 'practice-group');
        group.append(make('h3', '', form.group));
        const cards = make('div', 'practice-cards'); group.append(cards); container.append(group); groupContainers.set(form.group, cards);
      }
      groupContainers.get(form.group).append(card);
    });
    $('verb-details').textContent = `${currentVerb.principalParts} · ${currentVerb.meaning} · ${{m:'masculine',f:'feminine',n:'neuter'}[currentGender]} · ${currentVerb.conjugation === '3i' ? '3rd -iō' : currentVerb.conjugation + (currentVerb.conjugation === '1' ? 'st' : currentVerb.conjugation === '2' ? 'nd' : currentVerb.conjugation === '3' ? 'rd' : 'th')} conjugation`;
    $('quiz-result').textContent = '';
    checked = false;
  }
  function start() {
    const conjugations = selected('conjugation');
    const forms = selected('form');
    const gender = selected('gender')[0];
    if (!conjugations.length || !forms.length || !gender) {
      $('setup-message').textContent = 'Choose at least one conjugation and verb form, and select a gender.';
      return;
    }
    const candidates = engine.verbs.filter(v => conjugations.includes(v.conjugation));
    let pool = candidates.filter(v => !seen.has(v.id));
    if (!pool.length) {
      candidates.forEach(v => seen.delete(v.id));
      pool = candidates.length > 1 ? candidates.filter(v => !currentVerb || v.id !== currentVerb.id) : candidates;
    }
    currentVerb = pool[Math.floor(Math.random() * pool.length)];
    seen.add(currentVerb.id);
    try { localStorage.setItem(seenKey, JSON.stringify([...seen])); } catch (_) { /* Continue without persistence. */ }
    currentGender = gender;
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
