/*
 * Card Draft (Lesson 5: dependent events, D2.2)
 * Drafting cards, drawing tiles and picking testers without putting them back: the first pick changes the second.
 * Key move: after the first pick there is one fewer item in total, and one fewer of the kind you took.
 * 4/10 × 3/9 = 12/90 = 2/15. P(at least one) = 1 − P(none).
 * Traps: using the same probability twice (as if it went back), changing the total but not the top (or the other way).
 */
(function () {
  'use strict';
  var U = window.U8, F = U.fig, P = U.ptxt, fr = U.frac, raw = U.fracRaw;

  function bag() {
    var n = U.randInt(8, 12), a = U.randInt(3, Math.min(6, n - 3));
    return { n: n, a: a, b: n - a };
  }

  function bagQ(name) {
    var s = bag(), second = [s.a - 1, s.n - 1], both = U.fmul([s.a, s.n], second);
    return new U.Q({
      prompt: 'A bag holds ' + s.n + ' power-up tiles: ' + s.a + ' Shield (S) and ' + s.b + ' Boost (B). ' + name + ' draws a tile, keeps it, then draws another.',
      before: F.bag([{ code: 'S', name: 'Shield', count: s.a }, { code: 'B', name: 'Boost', count: s.b }], { style: 'tiles', what: 'tiles' }),
      fields: [
        { label: 'If the first tile is S, P(second is S)', kind: 'prob', answer: second,
          mistakes: [{ value: [s.a, s.n], msg: 'The first tile was kept, so the bag has changed: ' + (s.n - 1) + ' tiles left, and only ' + (s.a - 1) + ' are S.' },
            { value: [s.a, s.n - 1], msg: 'One S is gone, so there are ' + (s.a - 1) + ' S tiles left (out of ' + (s.n - 1) + ').' },
            { value: [s.a - 1, s.n], msg: 'One tile is gone, so there are ' + (s.n - 1) + ' tiles left in total.' }] },
        { label: 'P(both tiles are S)', kind: 'prob', answer: both,
          mistakes: [{ value: U.fmul([s.a, s.n], [s.a, s.n]), msg: 'That would be with the tile put back. Without putting it back, the second fraction is ' + raw(second) + '.' },
            { value: U.fadd([s.a, s.n], second), msg: 'For “and”, multiply the two probabilities.' }] }],
      success: s.a + '/' + s.n + ' × ' + raw(second) + ' = ' + (s.a * (s.a - 1)) + '/' + (s.n * (s.n - 1)) + ' = ' + fr(both) + '.',
      hint: '<p>After an S is taken out, there is one fewer tile in total and one fewer S. Multiply the first probability by the new second probability.</p>',
      solution: U.steps(['First S: ' + s.a + '/' + s.n, 'Left: ' + (s.n - 1) + ' tiles, ' + (s.a - 1) + ' S, so second S: <strong>' + raw(second) + ' = ' + P(second) + '</strong>',
        'P(both S) = ' + s.a + '/' + s.n + ' × ' + raw(second) + ' = ' + (s.a * (s.a - 1)) + '/' + (s.n * (s.n - 1)) + ' = <strong>' + P(both) + '</strong>'])
    });
  }

  var MORE = ['With replacement', 'Without replacement', 'They are the same'];
  function compareQ(name) {
    var s = bag(), w = U.fmul([s.a, s.n], [s.a, s.n]), wo = U.fmul([s.a, s.n], [s.a - 1, s.n - 1]);
    return new U.Q({
      prompt: 'The bag has ' + s.n + ' marbles: ' + s.a + ' marked G (Gem) and ' + s.b + ' marked C (Coin). ' + name + ' draws two marbles. Compare putting the first one back (with replacement) and keeping it (without replacement).',
      before: F.bag([{ code: 'G', name: 'Gem', count: s.a }, { code: 'C', name: 'Coin', count: s.b }], { style: 'marbles', what: 'marbles' }),
      fields: [
        { label: 'P(G, then G) with replacement', kind: 'prob', answer: w,
          mistakes: [{ value: wo, msg: 'With replacement, the first marble goes back: the second draw is still ' + s.a + '/' + s.n + '.' }] },
        { label: 'P(G, then G) without replacement', kind: 'prob', answer: wo,
          mistakes: [{ value: w, msg: 'Without replacement, the bag changes: ' + (s.a - 1) + '/' + (s.n - 1) + ' for the second draw.' }] },
        { label: 'Which way is two Gems more likely?', kind: 'choice', options: MORE, answer: 0,
          mistakes: [{ test: function () { return true; }, msg: 'Compare your two answers. Keeping a Gem leaves fewer Gems for the second draw.' }] }],
      success: 'With: ' + fr(w) + ' (' + U.pct(w).replace('≈ ', '') + '). Without: ' + fr(wo) + ' (' + U.pct(wo).replace('≈ ', '') + '). Keeping the first Gem leaves fewer Gems, so it’s less likely.',
      hint: '<p>With replacement: the same probability twice. Without: the second fraction has one fewer on the top and on the bottom. Change both answers to percents to compare.</p>',
      solution: U.steps(['With replacement: ' + s.a + '/' + s.n + ' × ' + s.a + '/' + s.n + ' = <strong>' + P(w) + '</strong>',
        'Without: ' + s.a + '/' + s.n + ' × ' + (s.a - 1) + '/' + (s.n - 1) + ' = <strong>' + P(wo) + '</strong>', '<strong>With replacement</strong> is more likely.'])
    });
  }

  function deckQ(name) {
    var d = U.randInt(2, 4), k = U.randInt(3, 5), w = U.randInt(3, 5), n = d + k + w;
    var order = U.pick([['Dragon', d, 'Knight', k], ['Knight', k, 'Wizard', w], ['Wizard', w, 'Dragon', d]]);
    var ans = U.fmul([order[1], n], [order[3], n - 1]);
    return new U.Q({
      prompt: 'In the card draft, the deck has ' + n + ' cards: ' + d + ' Dragon (D), ' + k + ' Knight (K) and ' + w + ' Wizard (W). It’s shuffled, and ' + name +
        ' takes two cards without putting any back. What is the probability of a ' + order[0] + ' first, then a ' + order[2] + '?',
      before: F.bag([{ code: 'D', name: 'Dragon', count: d }, { code: 'K', name: 'Knight', count: k }, { code: 'W', name: 'Wizard', count: w }], { style: 'cards', what: 'game cards' }),
      fields: [{ label: 'P(' + order[0] + ', then ' + order[2] + ')', kind: 'prob', answer: ans,
        mistakes: [{ value: U.fmul([order[1], n], [order[3], n]), msg: 'The first card is kept, so only ' + (n - 1) + ' cards are left for the second pick.' },
          { value: U.fmul([order[1], n], [order[3] - 1, n - 1]), msg: 'The first card was a ' + order[0] + ', so all ' + order[3] + ' ' + order[2] + ' cards are still there. Only the total drops by 1.' },
          { value: U.fadd([order[1], n], [order[3], n - 1]), msg: 'Multiply for “first, then”.' }] }],
      success: order[1] + '/' + n + ' × ' + order[3] + '/' + (n - 1) + ' = ' + fr(ans) + '.',
      hint: '<p>First pick: ' + order[0] + ' cards ÷ all cards. For the second pick there is one fewer card in total. A ' + order[0] + ' was taken, so the number of ' + order[2] + ' cards stays the same.</p>',
      solution: U.steps(['P(' + order[0] + ' first) = ' + order[1] + '/' + n, 'P(' + order[2] + ' second) = ' + order[3] + '/' + (n - 1) + ' (one fewer card)',
        'P = ' + order[1] + '/' + n + ' × ' + order[3] + '/' + (n - 1) + ' = ' + (order[1] * order[3]) + '/' + (n * (n - 1)) + ' = <strong>' + P(ans) + '</strong>'])
    });
  }

  function playersQ(name) {
    var n = U.randInt(6, 10), s = U.randInt(2, Math.min(4, n - 3)), o = n - s;
    var both = U.fmul([s, n], [s - 1, n - 1]), neither = U.fmul([o, n], [o - 1, n - 1]);
    return new U.Q({
      prompt: name + ' has a group of ' + n + ' playtesters. ' + s + ' of them are speedrunners. Nia picks 2 different testers at random to try the final boss.',
      fields: [
        { label: 'P(both are speedrunners)', kind: 'prob', answer: both,
          mistakes: [{ value: U.fmul([s, n], [s, n]), msg: 'The same person can’t be picked twice. For the second pick: ' + (s - 1) + ' speedrunners out of ' + (n - 1) + ' testers.' }] },
        { label: 'P(neither is a speedrunner)', kind: 'prob', answer: neither,
          mistakes: [{ value: U.fmul([o, n], [o, n]), msg: 'After the first pick, ' + (o - 1) + ' non-speedrunners are left out of ' + (n - 1) + '.' },
            { value: U.fnot(both), msg: '1 − P(both) is “not both”, which includes picking one speedrunner. Neither means two non-speedrunners: ' + o + '/' + n + ' × ' + (o - 1) + '/' + (n - 1) + '.' }] }],
      success: 'Both: ' + s + '/' + n + ' × ' + (s - 1) + '/' + (n - 1) + ' = ' + fr(both) + '. Neither: ' + o + '/' + n + ' × ' + (o - 1) + '/' + (n - 1) + ' = ' + fr(neither) + '.',
      hint: '<p>Picking 2 different people is “without replacement”: for the second pick there is one fewer person, and one fewer of the kind picked first.</p>',
      solution: U.steps(['Both: ' + s + '/' + n + ' × ' + (s - 1) + '/' + (n - 1) + ' = <strong>' + P(both) + '</strong>',
        'Not speedrunners: ' + n + ' − ' + s + ' = ' + o, 'Neither: ' + o + '/' + n + ' × ' + (o - 1) + '/' + (n - 1) + ' = <strong>' + P(neither) + '</strong>'])
    });
  }

  function treeQ(name) {
    var s = bag(), a = s.a, b = s.b, n = s.n;
    var hide = U.pick(['SS', 'SB', 'BS', 'BB']);
    var second = { SS: [a - 1, n - 1], SB: [b, n - 1], BS: [a, n - 1], BB: [b - 1, n - 1] };
    function lab(k) { return k === hide ? '?' : raw(second[k]); }
    var one = U.fadd(U.fmul([a, n], [b, n - 1]), U.fmul([b, n], [a, n - 1]));
    var names = { SS: 'S, then S', SB: 'S, then B', BS: 'B, then S', BB: 'B, then B' };
    return new U.Q({
      prompt: 'A bag has ' + n + ' tiles: ' + a + ' S and ' + b + ' B. ' + name + ' draws two tiles without putting the first back, and starts a tree diagram. One branch is missing.',
      before: F.tree({ levels: [{ name: 'First tile', labels: ['S', 'B'], probs: [a + '/' + n, b + '/' + n] },
        { name: 'Second tile', labels: ['S', 'B'], probs: function (path) { return path[0] === 'S' ? [lab('SS'), lab('SB')] : [lab('BS'), lab('BB')]; } }], outcomes: true }),
      fields: [
        { label: 'The missing branch (' + names[hide] + ')', kind: 'prob', answer: second[hide],
          mistakes: [{ value: [second[hide][0], n], msg: 'One tile is already out, so the second draw is out of ' + (n - 1) + '.' },
            { value: hide.charAt(0) === hide.charAt(1) ? [second[hide][0] + 1, n - 1] : [second[hide][0] - 1, n - 1],
              msg: hide.charAt(0) === hide.charAt(1) ? 'The first tile was ' + hide.charAt(0) + ', so there is one fewer ' + hide.charAt(0) + ' left.' : 'The first tile was ' + hide.charAt(0) + ', so all the ' + hide.charAt(1) + ' tiles are still in the bag.' }] },
        { label: 'P(one of each)', kind: 'prob', answer: one,
          mistakes: [{ value: U.fmul([a, n], [b, n - 1]), msg: 'That’s S then B only. B then S is also one of each: add the two branches.' },
            { value: U.fadd(U.fmul([a, n], [b, n]), U.fmul([b, n], [a, n])), msg: 'Without putting back, the second branches are out of ' + (n - 1) + '.' }] }],
      success: 'Missing branch: ' + raw(second[hide]) + '. One of each: ' + a + '/' + n + ' × ' + b + '/' + (n - 1) + ' + ' + b + '/' + n + ' × ' + a + '/' + (n - 1) + ' = ' + fr(one) + '.',
      hint: '<p>On the second level there are ' + (n - 1) + ' tiles left, and one fewer of whatever came first. Multiply along each path, then add the paths that give one S and one B.</p>',
      solution: U.steps(['Missing branch (' + names[hide] + '): <strong>' + raw(second[hide]) + '</strong>',
        'S then B: ' + a + '/' + n + ' × ' + b + '/' + (n - 1) + ' = ' + fr(U.fmul([a, n], [b, n - 1])),
        'B then S: ' + b + '/' + n + ' × ' + a + '/' + (n - 1) + ' = ' + fr(U.fmul([b, n], [a, n - 1])),
        'One of each: <strong>' + P(one) + '</strong>'])
    });
  }

  function atLeastQ(name) {
    var n = U.randInt(8, 12), L = U.randInt(1, 2), o = n - L;
    var none = U.fmul([o, n], [o - 1, n - 1]), ans = U.fnot(none);
    return new U.Q({
      prompt: 'Nia’s draft deck has ' + n + ' cards, and ' + (L === 1 ? '1 is Legendary' : '2 are Legendary') + '. ' + name + ' drafts 2 cards without putting any back. What is the probability of getting <strong>at least one</strong> Legendary?',
      fields: [{ label: 'P(at least one Legendary)', kind: 'prob', answer: ans,
        mistakes: [{ value: U.fnot(U.fmul([o, n], [o, n])), msg: 'The first card isn’t put back. P(no Legendary) = ' + o + '/' + n + ' × ' + (o - 1) + '/' + (n - 1) + '.' },
          { value: none, msg: 'That’s P(no Legendary). Take it away from 1.' },
          { value: [2 * L, n], msg: 'Adding the two draws double-counts. Use 1 − P(no Legendary).' }] }],
      success: 'P(none) = ' + o + '/' + n + ' × ' + (o - 1) + '/' + (n - 1) + ' = ' + fr(none) + ', so P(at least one) = 1 − ' + fr(none) + ' = ' + fr(ans) + '.',
      hint: '<p>Find P(no Legendary) first: ' + o + ' of the ' + n + ' cards are not Legendary, then one fewer of each for the second card. At least one = 1 − P(none).</p>',
      solution: U.steps(['Not Legendary: ' + o + ' of ' + n + ' cards',
        'P(none) = ' + o + '/' + n + ' × ' + (o - 1) + '/' + (n - 1) + ' = ' + (o * (o - 1)) + '/' + (n * (n - 1)) + ' = ' + fr(none),
        'P(at least one) = 1 − ' + fr(none) + ' = <strong>' + P(ans) + '</strong>'])
    });
  }

  // Lesson 5 Task 6 (First or Last?): every spot in the draw order has the same chance.
  function orderQ(name) {
    var n = U.randInt(4, 8), k = U.randInt(2, n), ord = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'][k - 1];
    var chain = [];
    for (var i = 0; i < k - 1; i++) chain.push((n - 1 - i) + '/' + (n - i));
    chain.push('1/' + (n - k + 1));
    return new U.Q({
      prompt: n + ' friends draw from a box of ' + n + ' tickets. One ticket is golden. They draw one at a time and keep their ticket. ' + name + ' draws <strong>' + ord + '</strong>. What is P(' + name + ' gets the golden ticket)?',
      fields: [{ label: 'P(' + name + ' gets golden)', kind: 'prob', answer: [1, n],
        mistakes: [{ value: [1, n - k + 1], msg: 'That’s only true if everyone before ' + name + ' missed. Multiply by P(they all missed) too.' },
          { value: [k, n], msg: 'Each spot gets one ticket. Work it through: the people before have to miss first.' }] }],
      success: chain.join(' × ') + ' = 1/' + n + '. Every spot has the same chance.',
      hint: '<p>Everyone before ' + name + ' has to miss (and the tickets aren’t put back). Then ' + name + ' has to pick the golden one from what’s left.</p>',
      solution: U.steps(['Everyone before misses, then ' + name + ' hits: ' + chain.join(' × '), 'Most parts cancel: <strong>1/' + n + '</strong>', 'Going first or last makes no difference'])
    });
  }

  function make(index, nextName) {
    var name = nextName();
    return [bagQ, compareQ, deckQ, playersQ, treeQ, atLeastQ, orderQ][index](name, nextName);
  }
  U.BANK.l5 = make;
  U.BANK.l5.questions = 7;
})();
