/*
 * Playtest Lab (Lesson 3: theoretical vs experimental probability, D2.2)
 * Nia's team tests spinners, dice and loot drops, then compares what should happen with what did happen.
 * Key move: theoretical = favourable ÷ total. Experimental = times it happened ÷ trials. Expected count = P × trials.
 * More trials → the experimental probability usually gets closer to the theoretical one.
 * Traps: dividing by the wrong total, mixing up the two kinds, expecting results to match exactly.
 */
(function () {
  'use strict';
  var U = window.U8, f = U.fmt, F = U.fig, P = U.ptxt;

  /** Equal parts in a scrambled order, so students count them: counts = { Coin: 3, Gem: 2 }. */
  function parts(counts) {
    var list = [];
    Object.keys(counts).forEach(function (k) { for (var i = 0; i < counts[k]; i++) list.push({ label: k, size: 1 }); });
    // Spread the labels out so no colour or position gives it away, but keep it readable.
    for (var tries = 0; tries < 30; tries++) {
      var s = U.shuffle(list), ok = true;
      for (var j = 0; j < s.length; j++) if (s[j].label === s[(j + 1) % s.length].label && Object.keys(counts).length > 2) { ok = false; break; }
      if (ok || tries === 29) return s;
    }
    return list;
  }

  function spinnerQ(name) {
    var total = U.pick([8, 10, 12]), labels = ['Coin', 'Gem', 'Skin', 'Miss'];
    var c = { Gem: U.randInt(1, 3), Skin: 1, Miss: U.randInt(1, 3) };
    c.Coin = total - c.Gem - c.Skin - c.Miss;
    var target = U.pick(labels), n = c[target], not = total - n;
    return new U.Q({
      prompt: 'Nia’s loot spinner has ' + total + ' equal parts. ' + name + ' spins it once. Find the theoretical probabilities.',
      before: F.spinner(parts(c), { name: 'loot spinner' }),
      fields: [
        { label: 'P(' + target + ')', kind: 'prob', answer: [n, total],
          mistakes: [{ value: [1, 4], msg: 'The four prizes are not equally likely: count the parts for ' + target + ' out of ' + total + '.' },
            { value: [n, total - n], msg: 'Divide by all ' + total + ' parts, not by the parts that aren’t ' + target + '.' }] },
        { label: 'P(not ' + target + ')', kind: 'prob', answer: [not, total],
          mistakes: [{ value: [n, total], msg: 'That’s P(' + target + '). “Not” is every other part: 1 − P(' + target + ').' }] }],
      success: target + ' is on ' + n + ' of ' + total + ' parts, so P = ' + n + '/' + total + ' and P(not) = ' + not + '/' + total + '.',
      hint: '<p>Count the equal parts that say ' + target + '. Theoretical probability = favourable parts ÷ all parts. “Not” = 1 − P.</p>',
      solution: U.steps(['Parts with ' + target + ': ' + n + ' of ' + total, 'P(' + target + ') = <strong>' + P([n, total]) + '</strong>',
        'P(not ' + target + ') = 1 − ' + n + '/' + total + ' = ' + not + '/' + total + ' = <strong>' + P([not, total]) + '</strong>'])
    });
  }

  function experimentalQ(name) {
    var t = U.pick([20, 25, 40, 50]), w = U.randInt(Math.ceil(t * 0.2), Math.floor(t * 0.8)), k = U.pick([4, 5, 10]), N = t * k, pred = w * k;
    return new U.Q({
      prompt: name + ' playtested the boss level. Testers beat it ' + w + ' times in ' + t + ' tries. Nia plans ' + f(N) + ' more tries at the launch party.',
      fields: [
        { label: 'Experimental P(beat the boss)', kind: 'prob', answer: [w, t],
          mistakes: [{ value: [w, t - w], msg: 'Divide by all ' + t + ' tries, not by the losses.' },
            { value: [t - w, t], msg: 'That’s the chance of losing. Use the number of wins.' }] },
        { label: 'Expected wins in ' + f(N) + ' tries', kind: 'num', answer: pred,
          mistakes: [{ value: w, msg: 'Scale up: ' + w + '/' + t + ' of ' + f(N) + ' tries.' },
            { value: N - pred, msg: 'That’s the expected losses. Use P(win) × ' + f(N) + '.' }] }],
      success: 'Experimental P = ' + w + '/' + t + '. Expected wins = ' + w + '/' + t + ' × ' + f(N) + ' = ' + f(pred) + '.',
      hint: '<p>Experimental probability = times it happened ÷ number of trials. Expected count = probability × number of trials.</p>',
      solution: U.steps(['Experimental P = ' + w + ' ÷ ' + t + ' = <strong>' + P([w, t]) + '</strong>',
        'Expected wins = ' + w + '/' + t + ' × ' + f(N) + ' = <strong>' + f(pred) + '</strong>'])
    });
  }

  function expectedQ(name) {
    var useDie = Math.random() < 0.5, fr, what, m, N, intro, before = '';
    if (useDie) {
      var faces = U.pick([[1, 'a 6'], [2, 'a 5 or a 6'], [3, 'an even number'], [2, 'a 1 or a 2'], [4, 'a number less than 5']]);
      fr = [faces[0], 6]; what = 'rolls ' + faces[1];
      m = U.pick([20, 30, 50, 100]); N = 6 * m;
      intro = 'In Nia’s board-game level, a player who ' + what + ' finds a hidden key.';
    } else {
      var d = U.pick([5, 8, 10]), a = U.randInt(1, d === 5 ? 2 : 3);
      fr = [a, d]; what = 'lands on Key';
      var c = { Key: a, Miss: d - a };
      before = F.spinner(parts(c), { name: 'key spinner' });
      m = U.pick([10, 20, 25, 40]); N = d * m;
      intro = 'In another level, a player spins this spinner and finds a hidden key when it lands on Key.';
    }
    var exp = fr[0] * N / fr[1];
    return new U.Q({
      prompt: intro + ' ' + name + ' expects ' + f(N) + ' turns to be played on launch day.',
      before: before,
      fields: [
        { label: 'Theoretical P(key)', kind: 'prob', answer: fr,
          mistakes: useDie ? [] : [{ value: [fr[0], fr[1] - fr[0]], msg: 'Divide by all ' + fr[1] + ' parts.' }] },
        { label: 'Expected keys in ' + f(N) + ' turns', kind: 'num', answer: exp,
          mistakes: [{ value: N - exp, msg: 'That’s the turns with no key. Use P(key) × ' + f(N) + '.' },
            { value: N / fr[1], msg: 'Multiply by the top of the fraction too: ' + U.frac(fr) + ' × ' + f(N) + '.' }] }],
      success: 'P(key) = ' + U.frac(fr) + ', so expect ' + U.frac(fr) + ' × ' + f(N) + ' = ' + f(exp) + ' keys.',
      hint: '<p>Find the theoretical probability first (favourable ÷ total). Expected count = probability × number of trials.</p>',
      solution: U.steps(['P(key) = ' + fr[0] + '/' + fr[1] + ' = <strong>' + P(fr) + '</strong>',
        'Expected = ' + fr[0] + '/' + fr[1] + ' × ' + f(N) + ' = ' + f(fr[0] * N) + ' ÷ ' + fr[1] + ' = <strong>' + f(exp) + '</strong>'])
    });
  }

  var ELEMENTS = ['Fire', 'Water', 'Earth', 'Air'];
  var MORE = ['Run many more trials', 'Run fewer trials', 'Stop as soon as it matches', 'Nothing can change it'];

  function tableQ(name) {
    var n = U.pick([20, 40, 50, 60]), counts = [0, 0, 0, 0];
    for (var i = 0; i < n; i++) counts[U.randInt(0, 3)]++;
    var k = U.randInt(0, 3), target = ELEMENTS[k];
    return new U.Q({
      prompt: 'The element spinner has 4 equal parts: Fire, Water, Earth and Air. ' + name + ' spun it ' + n + ' times and recorded the results.',
      before: U.table(['Element', 'Times'], ELEMENTS.map(function (e, j) { return [e, counts[j]]; })),
      fields: [
        { label: 'Experimental P(' + target + ')', kind: 'prob', answer: [counts[k], n],
          mistakes: [{ value: [1, 4], msg: '1/4 is the theoretical probability. Experimental uses the table: times it happened ÷ ' + n + '.' }] },
        { label: 'Theoretical P(' + target + ')', kind: 'prob', answer: [1, 4],
          mistakes: [{ value: [counts[k], n], msg: 'That’s the experimental probability (from the table). Theoretical comes from the spinner: 1 of 4 equal parts.' }] },
        { label: 'To get results closer to the theoretical probability, ' + name + ' should…', kind: 'choice', options: MORE, answer: 0,
          mistakes: [{ test: function () { return true; }, msg: 'With more trials, the experimental probability usually gets closer to the theoretical one.' }] }],
      success: target + ' came up ' + counts[k] + ' of ' + n + ' times, close to (but not always exactly) 1/4. More trials usually bring them closer.',
      hint: '<p>Experimental: times it happened ÷ total spins (' + n + '). Theoretical: favourable parts ÷ all parts on the spinner. A few trials can be off by luck.</p>',
      solution: U.steps(['Experimental P(' + target + ') = ' + counts[k] + ' ÷ ' + n + ' = <strong>' + P([counts[k], n]) + '</strong>',
        'Theoretical P(' + target + ') = <strong>1/4 = 25%</strong>', '<strong>Run many more trials</strong>: the more trials, the closer the results usually get.'])
    });
  }

  var SIM = [[1, 4], [1, 5], [3, 10], [2, 5], [1, 8], [3, 8]];

  function simQ(name) {
    var fr = U.pick(SIM), d = fr[1], a = fr[0], exp = 1000 * a / d;
    var c = { Rare: a, Common: d - a };
    var before = F.spinner(parts(c), { name: 'drop spinner' }) +
      '<div class="sim"><p><strong>Trial simulator.</strong> Each press spins the drop spinner again, with new random results.</p>' +
      '<div class="actions"><button type="button" class="btn" data-sim="10">Run 10</button><button type="button" class="btn" data-sim="100">Run 100</button>' +
      '<button type="button" class="btn" data-sim="1000">Run 1000</button></div><div class="sim-results" aria-live="polite"></div>' +
      '<p class="sim-note">Try each button a few times and watch the experimental probability.</p></div>';
    var runs = [];
    function onRender(root) {
      var out = root.querySelector('.sim-results');
      Array.prototype.forEach.call(root.querySelectorAll('[data-sim]'), function (btn) {
        btn.addEventListener('click', function () {
          var n = +btn.getAttribute('data-sim'), hits = 0;
          for (var i = 0; i < n; i++) if (Math.random() < a / d) hits++;
          runs.unshift([f(n), f(hits), U.frac([hits, n]) + ' = ' + U.pct([hits, n]).replace('≈ ', '')]);
          runs = runs.slice(0, 6);
          out.innerHTML = U.table(['Trials', 'Rare', 'Experimental P(Rare)'], runs) +
            '<p class="sim-note">Theoretical P(Rare) is the same every time. The newest run is at the top.</p>';
        });
      });
    }
    return new U.Q({
      prompt: 'Nia’s drop spinner gives a Rare skin or a Common skin. ' + name + ' wants to see how experimental results compare with the theoretical probability.',
      before: before,
      onRender: onRender,
      fields: [
        { label: 'Theoretical P(Rare)', kind: 'prob', answer: fr,
          mistakes: [{ value: [1, 2], msg: 'Rare and Common are not equally likely. Count the Rare parts out of all ' + d + '.' }] },
        { label: 'Expected Rare skins in 1000 spins', kind: 'num', answer: exp,
          mistakes: [{ value: 1000 - exp, msg: 'That’s the expected Common skins.' }] },
        { label: 'Which runs are usually closer to the theoretical probability?', kind: 'choice', options: ['Runs of 10', 'Runs of 1000', 'They are always the same'], answer: 1,
          mistakes: [{ test: function () { return true; }, msg: 'Look at the simulator: runs of 1000 bounce around much less than runs of 10.' }] }],
      success: 'P(Rare) = ' + U.frac(fr) + ', so about ' + f(exp) + ' in 1000 spins. Bigger runs land closer to ' + U.pct(fr) + '.',
      hint: '<p>Theoretical: Rare parts ÷ all parts. Expected count = P × 1000. Press Run 10 and Run 1000 a few times each and compare the last column with the theoretical probability.</p>',
      solution: U.steps(['P(Rare) = ' + a + '/' + d + ' = <strong>' + P(fr) + '</strong>', 'Expected in 1000 spins: ' + a + '/' + d + ' × 1000 = <strong>' + f(exp) + '</strong>',
        '<strong>Runs of 1000</strong> are usually closer. Runs of 10 can be far off just by luck.'])
    });
  }

  function closerQ(name, nextName) {
    var other = nextName();
    var fr = U.pick([[1, 4], [1, 5], [1, 2], [2, 5]]), p = fr[0] / fr[1];
    var smallN = 20, bigN = U.pick([400, 500, 1000]);
    var lucky = Math.random() < 0.25, x, y;
    for (;;) {
      x = U.randInt(1, smallN - 1); y = Math.round(bigN * p) + U.randInt(-Math.round(bigN * 0.06), Math.round(bigN * 0.06));
      var dx = Math.abs(x / smallN - p), dy = Math.abs(y / bigN - p);
      if (lucky ? dx + 0.01 < dy : dy + 0.03 < dx) break;
    }
    var closer = Math.abs(x / smallN - p) < Math.abs(y / bigN - p) ? 0 : 1;
    var names = [name + ' (' + x + ' out of ' + smallN + ')', other + ' (' + f(y) + ' out of ' + f(bigN) + ')'];
    return new U.Q({
      prompt: 'A power-up should appear with a theoretical probability of ' + U.frac(fr) + '. In testing, ' + name + ' saw it ' + x + ' times in ' + smallN +
        ' games. ' + other + ' ran a bot that saw it ' + f(y) + ' times in ' + f(bigN) + ' games.',
      fields: [
        { label: name + '’s experimental probability', kind: 'prob', answer: [x, smallN] },
        { label: 'Whose result is closer to ' + U.frac(fr) + ' (' + U.pct(fr) + ')?', kind: 'choice', options: names, answer: closer,
          mistakes: [{ test: function () { return true; }, msg: 'Change both results to percents, then compare each with ' + U.pct(fr) + '.' }] }],
      success: name + ': ' + U.pct([x, smallN]).replace('≈ ', '') + '. ' + other + ': ' + U.pct([y, bigN]).replace('≈ ', '') + '. ' +
        (closer === 1 ? 'More trials usually land closer.' : 'This time the small test got lucky. Usually, more trials land closer.'),
      hint: '<p>Experimental = times it happened ÷ games. Write each result as a percent and see which is nearer ' + U.pct(fr) + '.</p>',
      solution: U.steps([name + ': ' + x + ' ÷ ' + smallN + ' = <strong>' + P([x, smallN]) + '</strong>',
        other + ': ' + f(y) + ' ÷ ' + f(bigN) + ' = ' + P([y, bigN]), 'Theoretical: ' + P(fr),
        '<strong>' + (closer ? other : name) + '</strong> is closer.' + (closer ? ' With more trials, results usually get closer to the theoretical probability.' : ' Small tests can get lucky, but usually more trials land closer.')])
    });
  }

  // Lesson 3 Task 6 (Real or Fake?): real coin flips almost always have a streak of 4 or more in 20 flips.
  function longest(s) { var best = 1, run = 1; for (var i = 1; i < s.length; i++) { run = s[i] === s[i - 1] ? run + 1 : 1; best = Math.max(best, run); } return best; }
  function heads(s) { return s.filter(function (x) { return x === 'H'; }).length; }
  function realFlips() {
    for (var t = 0; t < 500; t++) {
      var s = []; for (var i = 0; i < 20; i++) s.push(Math.random() < 0.5 ? 'H' : 'T');
      if (longest(s) >= 4 && longest(s) <= 6 && heads(s) >= 8 && heads(s) <= 12) return s;
    }
    return 'HHHHTTHTTTTTHHTHHHTT'.split('');
  }
  function fakeFlips() {
    for (var t = 0; t < 500; t++) {
      var s = [Math.random() < 0.5 ? 'H' : 'T'];
      for (var i = 1; i < 20; i++) {
        var same = s[i - 1] === s[i - 2] ? false : Math.random() < 0.3;
        s.push(same ? s[i - 1] : (s[i - 1] === 'H' ? 'T' : 'H'));
      }
      if (longest(s) <= 2 && heads(s) >= 9 && heads(s) <= 11) return s;
    }
    return 'HTHTHHTHTTHTHTHHTHTH'.split('');
  }
  function streakQ(name, nextName) {
    var other = nextName ? nextName() : 'Bea';
    if (other === name) other = name === 'Bea' ? 'Ali' : 'Bea';
    var real = realFlips(), fake = fakeFlips(), fakeFirst = Math.random() < 0.5;
    var people = fakeFirst ? [[name, fake], [other, real]] : [[name, real], [other, fake]];
    var faker = fakeFirst ? name : other, honest = fakeFirst ? other : name;
    return new U.Q({
      prompt: 'Two testers say they each flipped a coin 20 times. One of them made it up. Who?',
      before: '<p class="scene">' + people.map(function (p) { return '<strong>' + p[0] + ':</strong> ' + p[1].join(' '); }).join('<br>') + '</p>',
      fields: [{ label: 'Who made it up?', kind: 'choice', options: [people[0][0], people[1][0]], answer: fakeFirst ? 0 : 1,
        mistakes: [{ test: function () { return true; }, msg: honest + '’s longest streak is ' + longest(fakeFirst ? real : fake) + ' in a row. Real flips almost always have a streak like that. Look at the other list’s streaks.' }] }],
      success: faker + ' never gets more than 2 in a row. In 20 real flips, a streak of 4 or more happens about 77 % of the time. ' + honest + '’s streak of ' + longest(real) + ' looks real.',
      hint: '<p>Find the longest streak (same result in a row) in each list. People who make up flips switch too often and avoid long streaks.</p>',
      solution: U.steps([faker + ': longest streak 2, switches almost every flip', honest + ': longest streak ' + longest(real),
        'Real flips usually have a streak of 4 or more, so <strong>' + faker + '</strong> made it up'])
    });
  }

  function make(index, nextName) {
    var name = nextName();
    return [spinnerQ, experimentalQ, expectedQ, tableQ, simQ, closerQ, streakQ][index](name, nextName);
  }
  U.BANK.l3 = make;
  U.BANK.l3.questions = 7;
})();
