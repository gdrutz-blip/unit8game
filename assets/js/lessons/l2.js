/*
 * Character Builder (Lesson 2: tree diagrams and sample spaces, D2.1)
 * Players build a character for Nia's game: a hero, a weapon, a map. Then dice for random events.
 * Key move: counting principle: multiply the number of choices at each step. A tree or a table lists them all.
 * Traps: adding the choices instead of multiplying, thinking the 11 dice sums are equally likely,
 * forgetting one step of the build, P(one outcome) when the event has several.
 */
(function () {
  'use strict';
  var U = window.U8, F = U.fig, P = U.ptxt;

  var HEROES = ['Nova', 'Atlas', 'Echo', 'Rune', 'Kestrel', 'Juno'];
  var WEAPONS = ['Sword', 'Bow', 'Staff', 'Hammer', 'Shield'];
  var MAPS = ['Swamp', 'Skyline', 'Desert', 'Canyon', 'Station', 'Harbour', 'Tundra', 'Sewers'];
  var OUTFITS = ['Gold', 'Neon', 'Stealth', 'Classic'];

  function some(list, n) { return U.shuffle(list).slice(0, n); }
  function optionsTable(cols) {
    var max = Math.max.apply(null, cols.map(function (c) { return c[1].length; })), rows = [];
    for (var i = 0; i < max; i++) rows.push(cols.map(function (c) { return c[1][i] || ''; }));
    return '<table class="ratio-table"><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + c[0] + ' (' + c[1].length + ')</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }

  function countQ(name) {
    var a = U.randInt(2, 5), b = U.randInt(2, 4), c = U.randInt(2, 5);
    var h = some(HEROES, a), w = some(WEAPONS, b), m = some(MAPS, c), hero = h[0], total = a * b * c;
    return new U.Q({
      prompt: 'In Nia’s game, a player builds a run by picking one hero, one weapon and one map. ' + name + ' wants to know how many different builds there are.',
      before: optionsTable([['Hero', h], ['Weapon', w], ['Map', m]]),
      fields: [
        { label: 'Different builds', kind: 'num', answer: total,
          mistakes: [{ value: a + b + c, msg: 'Adding counts the options, not the builds. Each hero goes with every weapon and every map: multiply.' },
            { value: a * b, msg: 'Don’t forget the map: that’s a third choice to multiply by.' },
            { value: a * c, msg: 'Don’t forget the weapon: multiply all three choices.' },
            { value: b * c, msg: 'Don’t forget the hero: multiply all three choices.' }] },
        { label: 'Builds that use ' + hero, kind: 'num', answer: b * c,
          mistakes: [{ value: b + c, msg: 'With ' + hero + ' picked, there are still ' + b + ' weapons × ' + c + ' maps.' },
            { value: total, msg: 'That’s every build. Only count the ones with ' + hero + ': the hero is fixed, so multiply the other choices.' }] }],
      success: a + ' × ' + b + ' × ' + c + ' = ' + total + ' builds, and ' + b + ' × ' + c + ' = ' + (b * c) + ' of them use ' + hero + '.',
      hint: '<p>Counting principle: multiply the number of choices at each step. For one hero, the hero is already chosen: multiply only the other choices.</p>',
      solution: U.steps(['Builds: ' + a + ' heroes × ' + b + ' weapons × ' + c + ' maps = <strong>' + total + '</strong>',
        'With ' + hero + ': 1 × ' + b + ' × ' + c + ' = <strong>' + (b * c) + '</strong>'])
    });
  }

  function treeQ(name) {
    var levels, desc, pick;
    if (Math.random() < 0.65) {
      var a = U.randInt(2, 3), b = a === 3 ? U.randInt(2, 4) : U.randInt(2, 4);
      var h = some(HEROES, a), o = some(OUTFITS, b);
      levels = [{ name: 'Hero', labels: h }, { name: 'Outfit', labels: o }];
      desc = 'Each player gets a random hero and a random outfit.';
      pick = [h[U.randInt(0, a - 1)], o[U.randInt(0, b - 1)]];
    } else {
      var m3 = some(MAPS, 3);
      levels = [{ name: 'Time', labels: ['Day', 'Night'] }, { name: 'Weather', labels: ['Rain', 'Clear'] }, { name: 'Map', labels: m3 }];
      desc = 'Each level gets a random time of day, weather and map.';
      pick = [U.pick(['Day', 'Night']), U.pick(['Rain', 'Clear']), U.pick(m3)];
    }
    var n = 1;
    levels.forEach(function (lv) { n *= lv.labels.length; });
    var sum = levels.reduce(function (t, lv) { return t + lv.labels.length; }, 0);
    return new U.Q({
      prompt: desc + ' ' + name + ' drew a tree diagram of the sample space. Every outcome is equally likely.',
      before: F.tree({ levels: levels, outcomes: true }),
      fields: [
        { label: 'Outcomes in the sample space', kind: 'num', answer: n,
          mistakes: [{ value: sum, msg: 'Count the ends of the branches on the right, not the choices. Or multiply the choices at each step.' }] },
        { label: 'P(' + pick.join(', ') + ')', kind: 'prob', answer: [1, n],
          mistakes: [{ value: [1, sum], msg: 'Divide by the number of outcomes (the ends of the branches), which is ' + n + '.' }] }],
      success: levels.map(function (lv) { return lv.labels.length; }).join(' × ') + ' = ' + n + ' outcomes, and ' + pick.join(', ') + ' is just one of them: 1/' + n + '.',
      hint: '<p>Count the branch ends on the right (or multiply the choices at each step). One exact outcome is 1 out of that many.</p>',
      solution: U.steps(['Outcomes: ' + levels.map(function (lv) { return lv.labels.length; }).join(' × ') + ' = <strong>' + n + '</strong>',
        pick.join(', ') + ' is 1 outcome, so P = <strong>' + P([1, n]) + '</strong>'])
    });
  }

  function propertyQ(name) {
    var a = U.randInt(2, 4), m, s;
    do { m = some(MAPS, U.randInt(4, 6)); s = m.filter(function (x) { return x.charAt(0) === 'S'; }).length; } while (s < 1 || s === m.length);
    var h = some(HEROES, a), hero = h[0], total = a * m.length;
    return new U.Q({
      prompt: 'The game picks a random hero and a random map for each match. ' + name + ' wants the chances of landing on a map that starts with S.',
      before: optionsTable([['Hero', h], ['Map', m]]),
      fields: [
        { label: 'P(a map that starts with S)', kind: 'prob', answer: [a * s, total],
          mistakes: [{ value: [s, total], msg: 'Each S map goes with every hero, so there are ' + a + ' × ' + s + ' outcomes with an S map.' },
            { value: [1, m.length], msg: 'There are ' + s + ' maps that start with S, not just one.' }] },
        { label: 'P(' + hero + ' on a map that starts with S)', kind: 'prob', answer: [s, total],
          mistakes: [{ value: [1, total], msg: 'There are ' + s + ' S maps, so ' + s + ' outcomes have ' + hero + ' on an S map.' },
            { value: [s, m.length], msg: 'The hero has to be ' + hero + ' too. Out of all ' + total + ' outcomes (' + a + ' × ' + m.length + '), how many fit?' }] }],
      success: a + ' × ' + m.length + ' = ' + total + ' outcomes. S maps: ' + (a * s) + ' of them. ' + hero + ' on an S map: ' + s + ' of them.',
      hint: '<p>Find the total number of outcomes first: heroes × maps. Then count the outcomes that fit. You can list them in a table: heroes down the side, maps across the top.</p>',
      solution: U.steps(['Total: ' + a + ' × ' + m.length + ' = ' + total + ' outcomes',
        'Maps starting with S: ' + m.filter(function (x) { return x.charAt(0) === 'S'; }).join(', ') + ' (' + s + ')',
        'S map, any hero: ' + a + ' × ' + s + ' = ' + (a * s) + ', so P = ' + (a * s) + '/' + total + ' = <strong>' + P([a * s, total]) + '</strong>',
        hero + ' on an S map: ' + s + ' outcomes, so P = <strong>' + P([s, total]) + '</strong>'])
    });
  }

  function countSum(k) { var n = 0; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) if (a + b === k) n++; return n; }

  function diceSumQ(name) {
    var k = U.randInt(3, 11), c = countSum(k);
    return new U.Q({
      prompt: 'In Nia’s game, a move is decided by rolling two dice and adding them. ' + name + ' made a grid of every outcome.',
      before: F.dice({ show: 'sum' }),
      fields: [
        { label: 'Outcomes for two dice', kind: 'num', answer: 36,
          mistakes: [{ value: 11, msg: 'There are 11 different sums, but 36 outcomes: count every cell in the grid (6 × 6).' },
            { value: 12, msg: 'Each die has 6 sides, so multiply: 6 × 6.' }] },
        { label: 'P(sum of ' + k + ')', kind: 'prob', answer: [c, 36],
          mistakes: [{ value: [1, 11], msg: 'The 11 sums are not equally likely. Count the cells in the grid that show ' + k + '.' },
            { value: [1, 36], msg: 'More than one cell shows ' + k + '. Count them all.' }] }],
      success: '6 × 6 = 36 outcomes, and ' + c + ' cells show ' + k + ': ' + c + '/36.',
      hint: '<p>Each die has 6 sides, so the sample space has 6 × 6 cells. Count the cells that show the sum you want.</p>',
      solution: F.dice({ show: 'sum', mark: function (a, b) { return a + b === k; }, caption: 'The circled cells show a sum of ' + k + '.' }) +
        U.steps(['Outcomes: 6 × 6 = <strong>36</strong>', 'Cells with ' + k + ': ' + c, 'P(sum of ' + k + ') = ' + c + '/36 = <strong>' + P([c, 36]) + '</strong>'])
    });
  }

  function diceEventQ(name) {
    var k, ev = U.pick([
      function () { return { text: 'doubles (both dice the same)', test: function (a, b) { return a === b; }, sums: null }; },
      function () { k = U.randInt(6, 9); return { text: 'a sum greater than ' + k, test: function (a, b) { return a + b > k; }, sums: 12 - k }; },
      function () { k = U.randInt(4, 6); return { text: 'a sum of ' + k + ' or less', test: function (a, b) { return a + b <= k; }, sums: k - 1 }; },
      function () { return { text: 'a sum that is a multiple of 3', test: function (a, b) { return (a + b) % 3 === 0; }, sums: 4 }; },
      function () { return { text: 'a sum that is even', test: function (a, b) { return (a + b) % 2 === 0; }, sums: 6 }; }
    ])();
    var c = 0;
    for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) if (ev.test(a, b)) c++;
    var mistakes = [];
    if (ev.sums) mistakes.push({ value: [ev.sums, 11], msg: 'The 11 sums are not equally likely. Count cells in the 36-cell grid, not sums.' });
    mistakes.push({ value: [c, 11], msg: 'Divide by all 36 outcomes, not by the 11 sums.' });
    return new U.Q({
      prompt: name + ' rolls two dice for a bonus. The bonus happens on ' + ev.text + '. What is the probability of the bonus?',
      before: F.dice({ show: Math.random() < 0.5 ? 'sum' : 'pair' }),
      fields: [{ label: 'P(bonus)', kind: 'prob', answer: [c, 36], mistakes: mistakes }],
      success: c + ' of the 36 outcomes give ' + ev.text + ': ' + c + '/36.',
      hint: '<p>Use the grid: count every cell that gives ' + ev.text + '. Then divide by 36.</p>',
      solution: F.dice({ show: 'sum', mark: ev.test, caption: 'The circled cells give ' + ev.text + '.' }) +
        U.steps(['Cells that fit: ' + c + ' of 36', 'P = ' + c + '/36 = <strong>' + P([c, 36]) + '</strong>'])
    });
  }

  function threeStepQ(name) {
    var spin = some(['Lava', 'Ice', 'Wind', 'Storm'], U.randInt(3, 4)), sp = spin.length, total = 2 * 6 * sp;
    var coin = U.pick(['heads', 'tails']);
    var die = U.pick([['an even number', 3], ['a number greater than 4', 2], ['a 6', 1], ['a number less than 4', 3], ['a 1 or a 2', 2]]);
    var target = U.pick(spin), good = die[1];
    return new U.Q({
      prompt: 'A random event in Nia’s game flips a coin, rolls a die and spins a spinner with ' + sp + ' equal parts (' + spin.join(', ') + '). ' +
        name + ' wants the chance of ' + coin + ', ' + die[0] + ' and ' + target + '.',
      before: F.spinner(spin.map(function (l) { return { label: l, size: 1 }; }), { name: 'weather spinner' }),
      fields: [
        { label: 'Outcomes in the sample space', kind: 'num', answer: total,
          mistakes: [{ value: 2 + 6 + sp, msg: 'Multiply the choices at each step: 2 × 6 × ' + sp + '.' }] },
        { label: 'P(' + coin + ', ' + die[0] + ', ' + target + ')', kind: 'prob', answer: [good, total],
          mistakes: good > 1 ? [{ value: [1, total], msg: 'There is more than one way to roll ' + die[0] + ': ' + die[1] + ' of the 6 numbers work.' }] : [] }],
      success: '2 × 6 × ' + sp + ' = ' + total + ' outcomes; 1 × ' + good + ' × 1 = ' + good + ' of them fit.',
      hint: '<p>Counting principle for the total: 2 × 6 × ' + sp + '. Then count the outcomes that fit the same way: how many ways for the coin, the die and the spinner, multiplied.</p>',
      solution: U.steps(['Total: 2 × 6 × ' + sp + ' = <strong>' + total + '</strong>',
        'Ways that fit: 1 (' + coin + ') × ' + good + ' (' + die[0] + ') × 1 (' + target + ') = ' + good,
        'P = ' + good + '/' + total + ' = <strong>' + P([good, total]) + '</strong>'])
    });
  }

  // Lesson 2 Task 6 (Make It 1 in 4): pick the two-dice rule with the probability Nia wants.
  var RULES = [
    ['the product is odd', function (a, b) { return a * b % 2 === 1; }], ['both dice are even', function (a, b) { return a % 2 === 0 && b % 2 === 0; }],
    ['the sum is 8, 10 or 12', function (a, b) { return [8, 10, 12].indexOf(a + b) >= 0; }], ['the sum is even', function (a, b) { return (a + b) % 2 === 0; }],
    ['the sum is 7', function (a, b) { return a + b === 7; }], ['you roll doubles', function (a, b) { return a === b; }],
    ['the numbers differ by 1', function (a, b) { return Math.abs(a - b) === 1; }], ['the product is a multiple of 5', function (a, b) { return a * b % 5 === 0; }],
    ['the sum is 11 or 12', function (a, b) { return a + b >= 11; }], ['the sum is 10 or more', function (a, b) { return a + b >= 10; }],
    ['the product is even', function (a, b) { return a * b % 2 === 0; }], ['the sum is 4 or less', function (a, b) { return a + b <= 4; }],
    ['both dice are less than 3', function (a, b) { return a < 3 && b < 3; }], ['the numbers differ by 3 or more', function (a, b) { return Math.abs(a - b) >= 3; }]
  ];
  function cells(fn) { var n = 0; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) if (fn(a, b)) n++; return n; }
  function ruleQ(name) {
    var all = RULES.map(function (r) { return { t: r[0], n: cells(r[1]) }; });
    var target = U.pick([9, 6, 3, 18]);
    var right = U.pick(all.filter(function (r) { return r.n === target; }));
    var others = U.shuffle(all.filter(function (r) { return r.n !== target; })), opts = [right], seen = {};
    seen[target] = 1;
    others.forEach(function (r) { if (opts.length < 4 && !seen[r.n]) { seen[r.n] = 1; opts.push(r); } });
    opts = U.shuffle(opts);
    var want = U.red([target, 36]);
    return new U.Q({
      prompt: name + ' is making a two-dice mini-game. She wants a rule that wins with probability exactly <strong>' + P(want) + '</strong>. Which rule works? (Use the 36-cell table.)',
      fields: [{ label: 'The player wins when…', kind: 'choice', options: opts.map(function (r) { return r.t; }), answer: opts.indexOf(right),
        mistakes: opts.map(function (r, i) { return { value: i, msg: '“' + r.t + '” works in ' + r.n + ' of the 36 cells: ' + P(U.red([r.n, 36])) + '.' }; }) }],
      success: '“' + right.t + '” works in ' + target + ' of the 36 cells: ' + target + '/36 = ' + P(want) + '.',
      hint: '<p>' + P(want) + ' of 36 cells is ' + target + ' cells. Count the cells for each rule in a 6 × 6 table.</p>',
      solution: '<ul>' + opts.map(function (r) { return '<li>' + r.t + ': ' + r.n + '/36' + (r === right ? ' = <strong>' + P(want) + '</strong>' : '') + '</li>'; }).join('') + '</ul>'
    });
  }

  function make(index, nextName) {
    var name = nextName();
    return [countQ, treeQ, propertyQ, diceSumQ, diceEventQ, threeStepQ, ruleQ][index](name, nextName);
  }
  U.BANK.l2 = make;
  U.BANK.l2.questions = 7;
})();
