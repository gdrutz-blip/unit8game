/*
 * Power-Ups (Lesson 4: independent events, D2.2)
 * Random power-ups, coin flips, dice and spinners in Nia's game: the first result doesn't change the second.
 * Key move: P(A and B) = P(A) × P(B). At least one = 1 − P(none). Expected count = P × number of games.
 * Traps: adding instead of multiplying, P(at least one) = P + P, forgetting a branch of the tree.
 */
(function () {
  'use strict';
  var U = window.U8, f = U.fmt, F = U.fig, P = U.ptxt, fr = U.frac;

  var DIE = [[1, 'a 6'], [2, 'a 5 or a 6'], [3, 'an even number'], [3, 'an odd number'], [2, 'a number less than 3'], [4, 'a number greater than 2'], [1, 'a 4']];
  var POWERS = ['Shield', 'Boost', 'Magnet', 'Freeze', 'Heal', 'Ghost'];

  function parts(counts) {
    var list = [];
    Object.keys(counts).forEach(function (k) { for (var i = 0; i < counts[k]; i++) list.push({ label: k, size: 1 }); });
    return U.shuffle(list);
  }

  function coinDieQ(name) {
    var coin = U.pick(['heads', 'tails']), die = U.pick(DIE), a = [1, 2], b = [die[0], 6], ans = U.fmul(a, b);
    return new U.Q({
      prompt: 'To start a match, ' + name + '’s game flips a coin and rolls a die. A double bonus happens on ' + coin + ' <strong>and</strong> ' + die[1] + '. What is the probability of the double bonus?',
      fields: [{ label: 'P(' + coin + ' and ' + die[1] + ')', kind: 'prob', answer: ans,
        mistakes: [{ value: U.fadd(a, b), msg: '“And” for independent events means multiply, not add.' },
          { value: b, msg: 'That’s just the die. The coin has to land on ' + coin + ' too: multiply by 1/2.' },
          { value: [1, 12], msg: 'There is more than one way to roll ' + die[1] + ': ' + die[0] + ' of the 6 numbers work.' }] }],
      success: '1/2 × ' + die[0] + '/6 = ' + fr(ans) + '.',
      hint: '<p>The coin doesn’t change the die, so the events are independent: P(A and B) = P(A) × P(B). You can check with a table of 2 × 6 = 12 outcomes.</p>',
      solution: U.steps(['P(' + coin + ') = 1/2', 'P(' + die[1] + ') = ' + die[0] + '/6', 'P(both) = 1/2 × ' + die[0] + '/6 = ' + die[0] + '/12 = <strong>' + P(ans) + '</strong>'])
    });
  }

  function spinnerDieQ(name) {
    var d = U.pick([4, 5, 8]), k = U.randInt(1, d - 1), die = U.pick(DIE), a = [k, d], b = [die[0], 6], ans = U.fmul(a, b);
    return new U.Q({
      prompt: name + ' spins the power spinner, then rolls a die. A Boost only works on ' + die[1] + '. What is the probability of spinning Boost <strong>and</strong> rolling ' + die[1] + '?',
      before: F.spinner(parts({ Boost: k, Miss: d - k }), { name: 'power spinner' }),
      fields: [{ label: 'P(Boost and ' + die[1] + ')', kind: 'prob', answer: ans,
        mistakes: [{ value: U.fadd(a, b), msg: 'Multiply for “and”. The spinner doesn’t change the die, so P(Boost) × P(' + die[1] + ').' },
          { value: U.fmul([k, d - k], b), msg: 'P(Boost) is ' + k + ' out of all ' + d + ' parts.' }] }],
      success: k + '/' + d + ' × ' + die[0] + '/6 = ' + fr(ans) + '.',
      hint: '<p>Find P(Boost) from the spinner (Boost parts ÷ all parts) and P(' + die[1] + ') from the die. Independent events: multiply.</p>',
      solution: U.steps(['P(Boost) = ' + k + '/' + d, 'P(' + die[1] + ') = ' + die[0] + '/6',
        'P(both) = ' + k + '/' + d + ' × ' + die[0] + '/6 = ' + (k * die[0]) + '/' + (d * 6) + ' = <strong>' + P(ans) + '</strong>'])
    });
  }

  function twiceQ(name) {
    if (Math.random() < 0.5) {
      var N = U.randInt(4, 6), list = POWERS.slice(0, N), x = U.pick(list), y = Math.random() < 0.5 ? x : U.pick(list.filter(function (p) { return p !== x; }));
      var ans = [1, N * N];
      return new U.Q({
        prompt: 'Each round, the game gives a random power-up. All ' + N + ' are equally likely: ' + list.join(', ') + '. The same one can come again. ' +
          name + ' wants ' + (x === y ? x + ' in round 1 <strong>and</strong> ' + x + ' again in round 2.' : x + ' in round 1 <strong>and</strong> ' + y + ' in round 2.'),
        fields: [{ label: 'P(' + x + ', then ' + y + ')', kind: 'prob', answer: ans,
          mistakes: [{ value: [2, N], msg: 'Multiply for “and”: 1/' + N + ' × 1/' + N + '.' },
            { value: [1, N], msg: 'That’s one round. Both rounds have to work: 1/' + N + ' × 1/' + N + '.' },
            { value: [1, N * (N - 1)], msg: 'The power-ups go back in each round (the same one can come again), so round 2 is still 1/' + N + '.' }] }],
        success: '1/' + N + ' × 1/' + N + ' = 1/' + (N * N) + '.',
        hint: '<p>Round 1 doesn’t change round 2: the events are independent. Multiply the two probabilities.</p>',
        solution: U.steps(['P(' + x + ') = 1/' + N + ' in round 1', 'P(' + y + ') = 1/' + N + ' in round 2', 'P(both) = 1/' + N + ' × 1/' + N + ' = <strong>' + P(ans) + '</strong>'])
      });
    }
    var pc = U.pick([10, 20, 25, 30, 40, 50]), p = U.red([pc, 100]), ans2 = U.fmul(p, p);
    return new U.Q({
      prompt: 'A loot crate has a ' + pc + '% chance of a Legendary item every time it’s opened. ' + name + ' opens two crates. What is the probability that <strong>both</strong> are Legendary?',
      fields: [{ label: 'P(both Legendary)', kind: 'prob', answer: ans2,
        mistakes: [{ value: U.fadd(p, p), msg: 'Adding gives the wrong answer. “Both” means multiply: ' + pc + '% × ' + pc + '%.' },
          { value: p, msg: 'That’s one crate. Both crates must be Legendary: multiply the two chances.' }] }],
      success: U.dec(p) + ' × ' + U.dec(p) + ' = ' + U.dec(ans2) + ' = ' + U.pct(ans2) + '.',
      hint: '<p>Each crate is independent. Write ' + pc + '% as a decimal (' + U.dec(p) + ') or a fraction (' + fr(p) + '), then multiply.</p>',
      solution: U.steps([pc + '% = ' + U.dec(p) + ' = ' + fr(p), 'P(both) = ' + U.dec(p) + ' × ' + U.dec(p) + ' = ' + U.dec(ans2), '= <strong>' + P(ans2) + '</strong>'])
    });
  }

  var AT = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 10], [3, 10], [2, 5]];
  function atLeastQ(name) {
    var p = U.pick(AT), r = p[1] <= 5 && p[0] === 1 && Math.random() < 0.4 ? 3 : 2;
    var q = U.fnot(p), none = r === 3 ? U.fmul(q, q, q) : U.fmul(q, q), ans = U.fnot(none);
    var allHit = r === 3 ? U.fmul(p, p, p) : U.fmul(p, p);
    return new U.Q({
      prompt: 'Every time a player opens a chest, there is a ' + fr(p) + ' chance of a Golden Key. ' + name + ' opens ' + r + ' chests. What is the probability of getting <strong>at least one</strong> Golden Key?',
      fields: [{ label: 'P(at least one key)', kind: 'prob', answer: ans,
        mistakes: [{ value: [r * p[0], p[1]], msg: 'Adding ' + fr(p) + ' ' + r + ' times counts some outcomes twice. Use 1 − P(no keys at all).' },
          { value: allHit, msg: 'That’s a key every time. “At least one” is easier as 1 − P(no keys).' },
          { value: none, msg: 'That’s P(no keys). Take it away from 1.' }] }],
      success: 'P(no key) = ' + fr(q) + (r === 3 ? ' × ' + fr(q) : '') + ' × ' + fr(q) + ' = ' + fr(none) + ', so P(at least one) = 1 − ' + fr(none) + ' = ' + fr(ans) + '.',
      hint: '<p>“At least one” is the opposite of “none”. Find P(no key) for one chest (1 − ' + fr(p) + '), multiply it for all ' + r + ' chests, then take that from 1.</p>',
      solution: U.steps(['P(no key in one chest) = 1 − ' + fr(p) + ' = ' + fr(q),
        'P(no key in ' + r + ' chests) = ' + (r === 3 ? fr(q) + ' × ' + fr(q) + ' × ' + fr(q) : fr(q) + ' × ' + fr(q)) + ' = ' + fr(none),
        'P(at least one) = 1 − ' + fr(none) + ' = <strong>' + P(ans) + '</strong>'])
    });
  }

  var MINI = [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [2, 5], [1, 5], [3, 5]];
  function expectedQ(name) {
    var a = U.pick(MINI), b = U.pick(MINI), pr = U.fmul(a, b), N = pr[1] * U.pick([10, 20, 25, 50]);
    var exp = pr[0] * N / pr[1];
    return new U.Q({
      prompt: 'A player gets a trophy for winning two separate mini-games in a row. The chance of winning the first is ' + fr(a) + ' and the second is ' + fr(b) +
        ' (one doesn’t affect the other). ' + name + ' expects ' + f(N) + ' attempts on launch day.',
      fields: [
        { label: 'P(win both)', kind: 'prob', answer: pr,
          mistakes: [{ value: U.fadd(a, b), msg: 'Multiply for “and”: ' + fr(a) + ' × ' + fr(b) + '.' }] },
        { label: 'Expected trophies in ' + f(N) + ' attempts', kind: 'num', answer: exp,
          mistakes: [{ value: N * a[0] / a[1], msg: 'That’s only the first mini-game. Use P(win both) × ' + f(N) + '.' },
            { value: N * b[0] / b[1], msg: 'That’s only the second mini-game. Use P(win both) × ' + f(N) + '.' }] }],
      success: fr(a) + ' × ' + fr(b) + ' = ' + fr(pr) + ', and ' + fr(pr) + ' × ' + f(N) + ' = ' + f(exp) + ' trophies.',
      hint: '<p>Independent events: multiply to get P(win both). Expected count = probability × number of attempts.</p>',
      solution: U.steps(['P(win both) = ' + fr(a) + ' × ' + fr(b) + ' = <strong>' + P(pr) + '</strong>', 'Expected = ' + fr(pr) + ' × ' + f(N) + ' = <strong>' + f(exp) + '</strong>'])
    });
  }

  function treeQ(name) {
    var p = U.pick([[1, 4], [1, 3], [1, 5], [2, 5], [3, 10]]), q = U.fnot(p);
    var both = U.fmul(p, p), one = U.fadd(U.fmul(p, q), U.fmul(q, p));
    return new U.Q({
      prompt: 'Each round, a random drop is Rare with a probability of ' + fr(p) + ', or Common. The rounds are independent. ' + name + ' drew a tree for two rounds.',
      before: F.tree({ levels: [{ name: 'Round 1', labels: ['Rare', 'Common'], probs: [fr(p), fr(q)] }, { name: 'Round 2', labels: ['Rare', 'Common'], probs: [fr(p), fr(q)] }], outcomes: true }),
      fields: [
        { label: 'P(Rare, then Rare)', kind: 'prob', answer: both,
          mistakes: [{ value: U.fadd(p, p), msg: 'Multiply along the branches: ' + fr(p) + ' × ' + fr(p) + '.' }] },
        { label: 'P(exactly one Rare)', kind: 'prob', answer: one,
          mistakes: [{ value: U.fmul(p, q), msg: 'That’s Rare then Common. Common then Rare also has exactly one Rare: add both branches.' },
            { value: U.fadd(p, q), msg: 'Multiply along each branch first, then add the branches that fit.' }] }],
      success: 'Rare, Rare: ' + fr(p) + ' × ' + fr(p) + ' = ' + fr(both) + '. Exactly one: ' + fr(U.fmul(p, q)) + ' + ' + fr(U.fmul(q, p)) + ' = ' + fr(one) + '.',
      hint: '<p>Multiply along a path to get the probability of that outcome. When more than one path fits, add them.</p>',
      solution: U.steps(['Rare, Rare: ' + fr(p) + ' × ' + fr(p) + ' = <strong>' + P(both) + '</strong>',
        'Rare, Common: ' + fr(p) + ' × ' + fr(q) + ' = ' + fr(U.fmul(p, q)), 'Common, Rare: ' + fr(q) + ' × ' + fr(p) + ' = ' + fr(U.fmul(q, p)),
        'Exactly one: ' + fr(U.fmul(p, q)) + ' + ' + fr(U.fmul(q, p)) + ' = <strong>' + P(one) + '</strong>'])
    });
  }

  // Lesson 4 Task 7 (Which Upgrade?) and the test's spinner question (find the Gold sections from P(both)).
  function upgradeQ(name) {
    if (Math.random() < 0.4) {
      var d = U.pick([4, 5, 6, 8, 10]), k = U.randInt(1, d - 1), both = U.red([k * k, d * d]);
      return new U.Q({
        prompt: 'Players spin ' + name + '’s spinner twice. It has ' + d + ' equal sections, and some are Gold. ' + name + ' wants P(Gold on both spins) = ' + P(both) + '. How many sections should be Gold?',
        fields: [{ label: 'Gold sections', kind: 'num', answer: k,
          mistakes: [{ value: k * k, msg: P(both) + ' is for two spins. Find P(Gold) on one spin first: what fraction times itself gives ' + P(both) + '?' },
            { value: both[0], msg: P(both) + ' is for two spins. Which P(Gold) × P(Gold) gives ' + P(both) + '?' }] }],
        success: k + '/' + d + ' × ' + k + '/' + d + ' = ' + (k * k) + '/' + (d * d) + (U.red([k * k, d * d])[1] !== d * d ? ' = ' + P(both) : '') + ', so ' + k + ' of the ' + d + ' sections.',
        hint: '<p>The spins are independent: P(both) = P(Gold) × P(Gold). Try fractions with ' + d + ' on the bottom.</p>',
        solution: U.steps(['P(Gold) × P(Gold) = ' + P(both), 'P(Gold) = ' + k + '/' + d + ' (' + k + '/' + d + ' × ' + k + '/' + d + ' = ' + (k * k) + '/' + (d * d) + ')', '<strong>' + k + '</strong> Gold sections'])
      });
    }
    var p1 = U.pick([8, 9]), n = U.randInt(2, 4), p2 = U.pick([4, 5, 6]), miss = [10 - p2, 10], none = [1, 1];
    for (var i = 0; i < n; i++) none = U.fmul(none, miss);
    var win = U.fnot(none), better = win[0] / win[1] > p1 / 10 ? 1 : 0;
    if (Math.abs(win[0] / win[1] - p1 / 10) < 1e-9) { n = 2; p2 = 5; none = [1, 4]; win = [3, 4]; better = 0; }
    var opts = ['Laser (1 shot, P(hit) = 0.' + p1 + ')', 'Multi Shot (' + n + ' shots, each P(hit) = 0.' + p2 + ')'];
    return new U.Q({
      prompt: name + '’s boss fight has two upgrades. You win if <strong>at least one</strong> shot hits, and the shots are independent. ' + opts[0] + ' or ' + opts[1] + '?',
      fields: [{ label: 'P(Multi Shot wins)', kind: 'prob', answer: win,
          mistakes: [{ value: [Math.min(n * p2, 10), 10], msg: 'Adding the shots can go past 1. Find P(every shot misses) and take it from 1.' },
            { value: none, msg: 'That’s P(every shot misses). Take it away from 1.' }] },
        { label: 'Better upgrade', kind: 'choice', options: opts, answer: better,
          mistakes: [{ test: function () { return true; }, msg: 'Compare ' + U.dec(win) + ' with 0.' + p1 + '.' }] }],
      success: 'Multi Shot: 1 − ' + U.dec(miss) + (n > 1 ? '^' + n : '') + ' = ' + U.dec(win) + '. Laser: 0.' + p1 + '. ' + (better ? 'Multi Shot' : 'Laser') + ' is better.',
      hint: '<p>At least one hit = 1 − P(every shot misses). Each shot misses with P = ' + U.dec(miss) + '.</p>',
      solution: U.steps(['P(all ' + n + ' miss) = ' + U.dec(miss) + ' multiplied ' + n + ' times = ' + U.dec(none), 'P(Multi Shot wins) = 1 − ' + U.dec(none) + ' = <strong>' + U.dec(win) + '</strong>',
        'Laser: 0.' + p1 + ', so <strong>' + (better ? 'Multi Shot' : 'Laser') + '</strong> is better'])
    });
  }

  function make(index, nextName) {
    var name = nextName();
    return [coinDieQ, spinnerDieQ, twiceQ, atLeastQ, expectedQ, treeQ, upgradeQ][index](name, nextName);
  }
  U.BANK.l4 = make;
  U.BANK.l4.questions = 7;
})();
