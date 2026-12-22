/*
 * The Unit 8 Toolkit (probability), as a panel on every game page.
 * The calculator is a separate button (calculators are allowed in Unit 8).
 * Closed by default. Nothing here is sent anywhere.
 */
(function () {
  'use strict';
  var U = window.U8;
  var bar = document.querySelector('.topbar');
  if (!bar || document.body.classList.contains('teacher-page')) return;

  function rows(list) { return '<ul>' + list.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>'; }

  var CONV = [['1/2', '0.5', '50%'], ['1/4', '0.25', '25%'], ['3/4', '0.75', '75%'], ['1/5', '0.2', '20%'], ['1/10', '0.1', '10%'],
    ['1/3', '0.333…', '≈ 33.3%'], ['1/6', '0.1666…', '≈ 16.7%'], ['1/8', '0.125', '12.5%']];
  var convRows = CONV.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('');

  var SECTIONS = [
    ['Probability basics', rows([
      '<strong>P(event) = favourable outcomes ÷ total outcomes</strong> (when the outcomes are equally likely).',
      'Every probability is from <strong>0</strong> (impossible) to <strong>1</strong> (certain). 1/2 is an even chance.',
      '<strong>Complement:</strong> P(not A) = 1 − P(A).',
      '<strong>At least one:</strong> P(at least one) = 1 − P(none).'])],
    ['Venn diagrams', rows([
      'Fill the middle (“both”) first, then the “only” parts, then the outside (“neither”).',
      'A only = n(A) − n(both).',
      '<strong>“or”</strong> means in A, in B or in both: P(A or B) = (n(A) + n(B) − n(both)) ÷ total.',
      '<strong>“and”</strong> means in both: P(A and B) = n(both) ÷ total.',
      'Neither = total − (n(A) + n(B) − n(both)).'])],
    ['Counting outcomes', rows([
      '<strong>Counting principle:</strong> multiply the number of choices at each step. 3 characters × 2 weapons × 4 maps = 24 builds.',
      'A <strong>tree diagram</strong> or a <strong>table</strong> lists every outcome. Count the ends of the branches.',
      'Two dice: 6 × 6 = <strong>36</strong> outcomes. There are 11 possible sums, but they are not equally likely.'])],
    ['Theoretical vs experimental', rows([
      '<strong>Theoretical:</strong> what should happen: favourable ÷ total.',
      '<strong>Experimental:</strong> what did happen: times it happened ÷ number of trials.',
      '<strong>Expected count = P × number of trials.</strong> 1/4 × 200 = 50.',
      'More trials → the experimental probability usually gets closer to the theoretical one.'])],
    ['Two events', rows([
      '<strong>Independent</strong> (the first doesn’t change the second: coin and die, spin again, put it back): P(A and B) = P(A) × P(B).',
      '<strong>Dependent</strong> (no putting back): the second probability changes. There is one fewer item, and one fewer of the kind you took.',
      'Without putting back: 4/10 × 3/9 = 12/90 = 2/15.',
      'On a tree, multiply along the branches. Add the branch ends you want.'])],
    ['Fraction, decimal, percent', '<p>Divide the top by the bottom for the decimal. Multiply the decimal by 100 for the percent.</p>' +
      '<table class="tk-table"><thead><tr><th scope="col">Fraction</th><th scope="col">Decimal</th><th scope="col">Percent</th></tr></thead><tbody>' +
      convRows + '</tbody></table><p>Any of the three is a correct answer in these games. For repeating decimals, give at least 3 digits (0.167 or 16.7%) or use the fraction.</p>'],
    ['Which tool?', rows(U.TOOLS.map(function (t) { return '<strong>' + t + ':</strong> ' + U.TOOL_CLUES[t]; }))]
  ];

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'calc-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'tk-panel');
  toggle.innerHTML = '<span aria-hidden="true">📐</span><span class="calc-toggle-text"> Toolkit</span>';
  toggle.setAttribute('aria-label', 'Toolkit');
  bar.insertBefore(toggle, bar.querySelector('.score'));

  var panel = document.createElement('section');
  panel.id = 'tk-panel';
  panel.className = 'calc-panel tk-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-label', 'Unit 8 Toolkit');
  panel.innerHTML =
    '<div class="calc-head"><span class="calc-title">Unit 8 Toolkit</span>' +
    '<button type="button" class="calc-close" aria-label="Close the Toolkit">✕</button></div>' +
    '<div class="tk-body">' + SECTIONS.map(function (s, k) {
      return '<details' + (k === 0 ? ' open' : '') + '><summary>' + s[0] + '</summary>' + s[1] + '</details>';
    }).join('') + '</div>' +
    '<p class="calc-note">Probability: favourable ÷ total, from 0 to 1.</p>';
  document.body.appendChild(panel);

  function open() {
    document.dispatchEvent(new CustomEvent('u8-panel', { detail: 'tk' }));
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.classList.add('on');
    panel.querySelector('summary').focus({ preventScroll: true });
  }
  function close() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.classList.remove('on');
    toggle.focus({ preventScroll: true });
  }
  toggle.addEventListener('click', function () { if (panel.hidden) open(); else close(); });
  // Opening the calculator closes the Toolkit (they sit in the same spot).
  document.addEventListener('u8-panel', function (e) {
    if (e.detail !== 'tk' && !panel.hidden) { panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.classList.remove('on'); }
  });
  panel.querySelector('.calc-close').addEventListener('click', close);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
