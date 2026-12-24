/*
 * Player Sort (Lesson 1: Venn diagrams, D2.1)
 * Nia's team surveys playtesters and sorts them in Venn diagrams.
 * Key move: fill the middle ("both") first. A only = n(A) − both. "Or" = A + B − both. "Not A" = total − n(A).
 * Traps: forgetting to take "both" out of each circle, counting "both" twice for "or",
 * dividing by the circle instead of the total, forgetting the people outside the circles.
 */
(function () {
  'use strict';
  var U = window.U8, f = U.fmt, F = U.fig, P = U.ptxt;

  var PAIRS = [
    { a: 'Phone', b: 'Console', aw: 'play on a phone', bw: 'play on a console', none: 'play on neither' },
    { a: 'Streams', b: 'Mods', aw: 'watch game streams', bw: 'have made a mod', none: 'do neither' },
    { a: 'Headphones', b: 'Controller', aw: 'use headphones', bw: 'use a controller', none: 'use neither' },
    { a: 'Co-op', b: 'Speedrun', aw: 'play co-op games', bw: 'have tried speedrunning', none: 'do neither' },
    { a: 'Puzzle', b: 'Racing', aw: 'like puzzle games', bw: 'like racing games', none: 'like neither' }
  ];

  /** A random survey that fills all four parts of a 2-circle Venn. */
  function survey() {
    var T = U.pick([20, 25, 30, 40, 50]);
    var neither = U.randInt(1, Math.round(T * 0.2)), both = U.randInt(2, Math.round(T * 0.25));
    var R = T - neither - both;
    var onlyA = U.randInt(Math.ceil(R * 0.3), Math.floor(R * 0.7)), onlyB = R - onlyA;
    var p = U.pick(PAIRS);
    return { T: T, neither: neither, both: both, onlyA: onlyA, onlyB: onlyB, nA: onlyA + both, nB: onlyB + both, p: p };
  }
  function venn(s, o) {
    o = o || {};
    return F.venn2({ a: s.p.a, b: s.p.b, title: 'All ' + s.T + ' testers',
      onlyA: o.onlyA !== undefined ? o.onlyA : s.onlyA, both: o.both !== undefined ? o.both : s.both,
      onlyB: o.onlyB !== undefined ? o.onlyB : s.onlyB, neither: o.neither !== undefined ? o.neither : s.neither });
  }
  function facts(s) {
    return s.T + ' playtesters answered Nia’s survey. ' + s.nA + ' ' + s.p.aw + ', ' + s.nB + ' ' + s.p.bw + ', and ' + s.both + ' do both.';
  }

  function fillQ(name) {
    var s = survey();
    return new U.Q({
      prompt: facts(s) + ' ' + name + ' is filling in the Venn diagram. What goes in each “only” part?',
      before: venn(s, { onlyA: '?', onlyB: '?', neither: null }),
      fields: [
        { label: s.p.a + ' only', kind: 'num', answer: s.onlyA,
          mistakes: [{ value: s.nA, msg: s.nA + ' counts everyone in the ' + s.p.a + ' circle, including the ' + s.both + ' in the middle. Take the middle out: ' + s.nA + ' − ' + s.both + '.' }] },
        { label: s.p.b + ' only', kind: 'num', answer: s.onlyB,
          mistakes: [{ value: s.nB, msg: s.nB + ' counts everyone in the ' + s.p.b + ' circle, including the middle. Take the ' + s.both + ' out.' }] }],
      success: s.p.a + ' only = ' + s.nA + ' − ' + s.both + ' = ' + s.onlyA + '. ' + s.p.b + ' only = ' + s.nB + ' − ' + s.both + ' = ' + s.onlyB + '.',
      hint: '<p>The ' + s.both + ' testers who do both sit in the middle, and they are also counted in each circle’s total. “Only” = circle total − both.</p>',
      solution: U.steps(['Middle (both): ' + s.both, s.p.a + ' only: ' + s.nA + ' − ' + s.both + ' = <strong>' + s.onlyA + '</strong>',
        s.p.b + ' only: ' + s.nB + ' − ' + s.both + ' = <strong>' + s.onlyB + '</strong>'])
    });
  }

  function neitherQ(name) {
    var s = survey(), inside = s.nA + s.nB - s.both;
    return new U.Q({
      prompt: facts(s) + ' How many testers ' + s.p.none + '? ' + name + ' needs the number outside both circles.',
      before: venn(s, { onlyA: null, onlyB: null, neither: '?' }),
      fields: [{ label: 'Neither', kind: 'num', answer: s.neither,
        mistakes: [{ value: s.T - s.nA - s.nB, msg: 'The ' + s.both + ' testers who do both were taken away twice. In the circles: ' + s.nA + ' + ' + s.nB + ' − ' + s.both + ' = ' + inside + '.' },
          { value: s.T - s.nA - s.nB - s.both, msg: 'Add the circles, then take “both” away once (it was counted twice): ' + s.nA + ' + ' + s.nB + ' − ' + s.both + '.' },
          { value: inside, msg: 'That’s how many are inside the circles. Neither means outside them: total − ' + inside + '.' }] }],
      success: 'Inside the circles: ' + s.nA + ' + ' + s.nB + ' − ' + s.both + ' = ' + inside + '. Neither: ' + s.T + ' − ' + inside + ' = ' + s.neither + '.',
      hint: '<p>First count everyone inside the circles: n(A) + n(B) − both (the middle was counted twice). Then take that away from the total.</p>',
      solution: U.steps(['Inside the circles: ' + s.nA + ' + ' + s.nB + ' − ' + s.both + ' = ' + inside, 'Neither: ' + s.T + ' − ' + inside + ' = <strong>' + s.neither + '</strong>'])
    });
  }

  function andNotQ(name) {
    var s = survey(), notA = s.T - s.nA;
    return new U.Q({
      prompt: name + ' picks one tester at random from the Venn diagram to win early access. Find each probability.',
      before: venn(s),
      fields: [
        { label: 'P(' + s.p.a + ' and ' + s.p.b + ')', kind: 'prob', answer: [s.both, s.T],
          mistakes: [{ value: [s.both, s.nA], msg: 'Divide by everyone (' + s.T + '), not just the ' + s.p.a + ' circle.' },
            { value: [s.nA + s.nB - s.both, s.T], msg: 'That’s “or” (either circle). “And” means in both circles: just the middle.' }] },
        { label: 'P(not ' + s.p.a + ')', kind: 'prob', answer: [notA, s.T],
          mistakes: [{ value: [s.neither, s.T], msg: 'Not ' + s.p.a + ' is everyone outside the ' + s.p.a + ' circle: ' + s.p.b + ' only and neither.' },
            { value: [s.onlyB, s.T], msg: 'Don’t forget the ' + s.neither + ' outside both circles: they are not ' + s.p.a + ' either.' },
            { value: [s.onlyA, s.T], msg: 'That’s ' + s.p.a + ' only. “Not ' + s.p.a + '” is everything outside that circle.' }] }],
      success: 'P(and) = ' + s.both + '/' + s.T + ' and P(not ' + s.p.a + ') = 1 − ' + s.nA + '/' + s.T + ' = ' + notA + '/' + s.T + '.',
      hint: '<p>“And” is the middle only. “Not ' + s.p.a + '” is everything outside the ' + s.p.a + ' circle, or 1 − P(' + s.p.a + '). Always divide by the total, ' + s.T + '.</p>',
      solution: U.steps(['P(' + s.p.a + ' and ' + s.p.b + ') = ' + s.both + ' ÷ ' + s.T + ' = <strong>' + P([s.both, s.T]) + '</strong>',
        'n(' + s.p.a + ') = ' + s.onlyA + ' + ' + s.both + ' = ' + s.nA + ', so not ' + s.p.a + ' = ' + s.T + ' − ' + s.nA + ' = ' + notA,
        'P(not ' + s.p.a + ') = ' + notA + ' ÷ ' + s.T + ' = <strong>' + P([notA, s.T]) + '</strong>'])
    });
  }

  function orQ(name) {
    var s = survey(), or = s.nA + s.nB - s.both;
    return new U.Q({
      prompt: facts(s) + ' ' + name + ' picks one tester at random. What is the probability that they ' + s.p.aw + ' <strong>or</strong> ' + s.p.bw + '?',
      fields: [{ label: 'P(' + s.p.a + ' or ' + s.p.b + ')', kind: 'prob', answer: [or, s.T],
        mistakes: [{ value: [s.nA + s.nB, s.T], msg: 'The ' + s.both + ' who do both were counted twice, once in each circle. Take them away once: ' + s.nA + ' + ' + s.nB + ' − ' + s.both + '.' },
          { value: [s.both, s.T], msg: 'That’s “and” (both). “Or” means either circle, including the middle.' },
          { value: [s.nA + s.nB + s.both, s.T], msg: 'Subtract “both”, don’t add it: n(A) + n(B) − n(both).' },
          { value: [s.T - or, s.T], msg: 'That’s neither. “Or” is everyone inside the circles.' }] }],
      success: 'P(A or B) = (' + s.nA + ' + ' + s.nB + ' − ' + s.both + ') ÷ ' + s.T + ' = ' + or + '/' + s.T + '.',
      hint: '<p>Use P(A or B) = (n(A) + n(B) − n(both)) ÷ total. The testers who do both are inside each circle’s count, so take them away once.</p>',
      solution: U.steps(['n(A or B) = ' + s.nA + ' + ' + s.nB + ' − ' + s.both + ' = ' + or, 'P = ' + or + ' ÷ ' + s.T + ' = <strong>' + P([or, s.T]) + '</strong>'])
    });
  }

  function onlyQ(name) {
    var s = survey(), flip = Math.random() < 0.5;
    var only = flip ? s.onlyB : s.onlyA, circle = flip ? s.nB : s.nA, who = flip ? s.p.b : s.p.a, other = flip ? s.p.a : s.p.b;
    return new U.Q({
      prompt: name + ' picks one tester at random from the Venn diagram for a video interview. Find each probability.',
      before: venn(s),
      fields: [
        { label: 'P(' + who + ' but not ' + other + ')', kind: 'prob', answer: [only, s.T],
          mistakes: [{ value: [circle, s.T], msg: 'That’s the whole ' + who + ' circle. “But not ' + other + '” leaves out the middle: ' + who + ' only.' },
            { value: [only, circle], msg: 'Divide by everyone (' + s.T + '), not just the circle.' }] },
        { label: 'P(neither)', kind: 'prob', answer: [s.neither, s.T],
          mistakes: [{ value: [s.T - s.neither, s.T], msg: 'That’s everyone inside the circles. Neither is the number outside both.' }] }],
      success: who + ' only is ' + only + ' of ' + s.T + '; neither is ' + s.neither + ' of ' + s.T + '.',
      hint: '<p>“' + who + ' but not ' + other + '” is the part of the ' + who + ' circle outside the middle. “Neither” is outside both circles. Divide each count by ' + s.T + '.</p>',
      solution: U.steps(['P(' + who + ' only) = ' + only + ' ÷ ' + s.T + ' = <strong>' + P([only, s.T]) + '</strong>',
        'P(neither) = ' + s.neither + ' ÷ ' + s.T + ' = <strong>' + P([s.neither, s.T]) + '</strong>'])
    });
  }

  function threeQ(name) {
    var r = { a: U.randInt(2, 9), b: U.randInt(2, 9), c: U.randInt(2, 9), ab: U.randInt(1, 5), ac: U.randInt(1, 5), bc: U.randInt(1, 5), abc: U.randInt(1, 4) };
    var S = r.a + r.b + r.c + r.ab + r.ac + r.bc + r.abc;
    var T = Math.ceil((S + 1) / 10) * 10;
    r.none = T - S;
    var nC = r.c + r.ac + r.bc + r.abc, two = r.ab + r.ac + r.bc, atLeast = Math.random() < 0.5;
    var good = atLeast ? two + r.abc : two;
    var what = atLeast ? 'at least two' : 'exactly two';
    return new U.Q({
      prompt: 'Nia asks ' + T + ' testers which devices they play on: phone, console or PC. ' + name + ' sorted the answers in this Venn diagram.',
      before: F.venn3({ a: 'Phone', b: 'Console', c: 'PC', r: r, title: 'All ' + T + ' testers' }),
      fields: [
        { label: 'How many play on PC in total?', kind: 'num', answer: nC,
          mistakes: [{ value: r.c, msg: 'That’s PC only. Add every part inside the PC circle, including the overlaps and the very middle.' },
            { value: r.c + r.ac + r.bc, msg: 'Don’t forget the middle part (all three): they play on PC too.' }] },
        { label: 'P(a tester plays on ' + what + ' devices)', kind: 'prob', answer: [good, T],
          mistakes: atLeast ? [{ value: [two, T], msg: '“At least two” includes the ' + r.abc + ' in the very middle, who play on all three.' }]
            : [{ value: [two + r.abc, T], msg: '“Exactly two” leaves out the middle: those ' + r.abc + ' play on all three.' }] }],
      success: 'PC: ' + r.c + ' + ' + r.ac + ' + ' + r.bc + ' + ' + r.abc + ' = ' + nC + '. ' + (atLeast ? 'At least two' : 'Exactly two') + ': ' + good + ' of ' + T + '.',
      hint: '<p>Each circle’s total is every number inside it, overlaps included. “Exactly two” is the three parts where just two circles overlap; “at least two” adds the middle.</p>',
      solution: U.steps(['PC circle: ' + r.c + ' + ' + r.ac + ' + ' + r.bc + ' + ' + r.abc + ' = <strong>' + nC + '</strong>',
        'Exactly two: ' + r.ab + ' + ' + r.ac + ' + ' + r.bc + ' = ' + two + (atLeast ? '; add all three (' + r.abc + '): ' + good : ''),
        'P = ' + good + ' ÷ ' + T + ' = <strong>' + P([good, T]) + '</strong>'])
    });
  }

  // Lesson 1 Task 6 (Broken Survey?): percents that add past 100 % are people counted twice.
  function overlapQ(name) {
    var pa = 5 * U.randInt(8, 16), pb = 5 * U.randInt(Math.max(8, 21 - pa / 5 + 1), 18), lo = pa + pb - 100, hi = Math.min(pa, pb);
    if (lo <= 0 || lo === hi) { pa = 60; pb = 70; lo = 30; hi = 60; }
    return new U.Q({
      prompt: name + '’s teammate posts: “Our survey says ' + pa + ' % of testers play on a phone and ' + pb + ' % play on a console. That’s ' + (pa + pb) +
        ' %, so the survey is broken.” It isn’t broken: some testers do both. What is the <strong>smallest</strong> and the <strong>largest</strong> percent who could play on both?',
      fields: [{ label: 'Smallest percent on both', kind: 'num', answer: lo, suffix: '%',
          mistakes: [{ value: pa + pb, msg: 'That’s the two circles added. The extra over 100 % is the overlap.' },
            { value: 0, msg: 'The circles add to ' + (pa + pb) + ' %, more than everyone. At least ' + (pa + pb) + ' − 100 = ' + lo + ' % must be in both.' }] },
        { label: 'Largest percent on both', kind: 'num', answer: hi, suffix: '%',
          mistakes: [{ value: Math.max(pa, pb), msg: 'Both can’t be bigger than the smaller circle: only ' + hi + ' % play on ' + (pa < pb ? 'a phone' : 'a console') + '.' },
            { value: 100, msg: 'The overlap sits inside each circle, so it can’t be bigger than the smaller one (' + hi + ' %).' }] }],
      success: 'Smallest: ' + pa + ' + ' + pb + ' − 100 = ' + lo + ' % (nobody plays neither). Largest: ' + hi + ' % (the smaller circle sits inside the bigger one).',
      hint: '<p>If nobody plays neither, the circles cover 100 %, and the extra over 100 % is counted twice. The overlap can never be bigger than the smaller circle.</p>',
      solution: U.steps(['Smallest: ' + pa + ' % + ' + pb + ' % − 100 % = <strong>' + lo + ' %</strong> (no one plays neither)',
        'Largest: the smaller circle is ' + hi + ' %, so at most <strong>' + hi + ' %</strong> play on both'])
    });
  }

  function make(index, nextName) {
    var name = nextName();
    return [fillQ, neitherQ, andNotQ, orQ, onlyQ, threeQ, overlapQ][index](name, nextName);
  }
  U.BANK.l1 = make;
  U.BANK.l1.questions = 7;
})();
