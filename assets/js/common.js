/*
 * Shared code for every game at Nia's Game Jam (Grade 8 Unit 8: Probability).
 * - Random helpers and a rotating name list (never "Theo").
 * - Answer checking for numbers, probabilities (3/10, 0.3 or 30%), points, expressions and choices.
 * - Tables for hints (the diagrams are in figures.js).
 * - Progress saved in localStorage on this device only.
 * - A round engine: instant feedback, a hint after one wrong try,
 *   the worked solution after a second wrong try.
 */
(function () {
  'use strict';

  // ---------- Names ----------
  var NAMES = [
    'Amara', 'Priya', 'Mateo', 'Aiyana', 'Kenji', 'Fatima', 'Noah', 'Leila',
    'Diego', 'Mei', 'Omar', 'Sofia', 'Arjun', 'Chloé', 'Kwame', 'Ana',
    'Hiro', 'Nadia', 'Elena', 'Tariq', 'Grace', 'Samir', 'Yusuf', 'Maya',
    'Ravi', 'Isabelle', 'Dev', 'Zainab', 'Lucas', 'Talia', 'Jonah', 'Ayesha',
    'Marcus', 'Lina', 'Owen', 'Esi', 'Gabriel', 'Mohammed', 'Riya', 'Ben'
  ].filter(function (n) { return !/^theo/i.test(n); }); // never use "Theo"

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pick(arr) { return arr[randInt(0, arr.length - 1)]; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = randInt(0, i);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /** Returns a function that hands out names with no repeats until the list runs out. */
  function namePicker() {
    var queue = [];
    return function () {
      if (!queue.length) queue = shuffle(NAMES);
      return queue.pop();
    };
  }
  /** A random whole number that isn't 0. */
  function nonZero(min, max) {
    for (;;) { var n = randInt(min, max); if (n) return n; }
  }

  // ---------- Numbers ----------
  /** Rounds away floating-point noise (0.1 + 0.2 → 0.3) without rounding real digits. */
  function clean(n) { return parseFloat(n.toFixed(9)); }

  /** A number for display, with a real minus sign: −3, 0.75, 12. */
  function fmt(n) {
    var s = String(clean(n));
    if (/e/.test(s)) s = clean(n).toFixed(12).replace(/0+$/, '').replace(/\.$/, '');
    var neg = s.charAt(0) === '-';
    if (neg) s = s.slice(1);
    var parts = s.split('.');
    if (parts[0].length >= 5) parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    if (parts[1] && parts[1].length >= 5) parts[1] = parts[1].replace(/(\d{3})(?=\d)/g, '$1\u00a0');
    s = parts.join('.');
    return neg ? '−' + s : s;
  }
  /** Rounded to one decimal place for answers: 50.27 → 50.3. */
  function r1(n) { return Math.round(n * 10) / 10; }
  /** Rounded to two decimal places (money). */
  function r2(n) { return Math.round(n * 100) / 100; }
  /** A number in brackets when it's negative, for substitution: 3(−4). */
  function br(n) { return n < 0 ? '(' + fmt(n) + ')' : fmt(n); }

  /** Common typing fixes: real minus signs, spaces, a ÷ sign or a fraction slash for /. */
  function tidy(raw) {
    return String(raw == null ? '' : raw).toLowerCase()
      .replace(/[−–—]/g, '-').replace(/[÷\u2044\u2215]/g, '/')
      .trim();
  }

  /**
   * Turns what a student typed into a number, or null if it isn't one.
   * Accepts: 12  −3  0.5  .5  1,5 (decimal comma)  7/2  3 1/2  x = 5  9.0
   */
  function parseNum(raw) {
    var s = tidy(raw);
    if (!s) return null;
    s = s.replace(/^[a-z]+\s*=\s*/, '');                 // "x = 5" → "5"
    var mixed = /^(-?)(\d+)\s+(\d+)\/(\d+)$/.exec(s);    // 3 1/2
    if (mixed) return (mixed[1] ? -1 : 1) * (+mixed[2] + mixed[3] / mixed[4]);
    s = s.replace(/\s+/g, '').replace(/^\$/, '');
    s = s.replace(/^(-?\d+),(\d{1,2})$/, '$1.$2');       // 1,5 → 1.5
    s = s.replace(/,(?=\d{3}(?:\D|$))/g, '');            // 1,200 → 1200
    var f = /^(-?)(\d+\.?\d*|\.\d+)\/(\d+\.?\d*)$/.exec(s);
    if (f) return +f[3] === 0 ? null : (f[1] ? -1 : 1) * (f[2] / f[3]);
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
    return parseFloat(s);
  }

  /** Exact match (with a tiny floating-point tolerance), so 9 and 9.0 are the same. */
  function same(a, b) {
    return a != null && b != null && Math.abs(a - b) < 1e-6;
  }

  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }

  // ---------- Probabilities: fractions, decimals and percents ----------
  /** A fraction [n, d] in lowest terms. */
  function red(fr) {
    var g = gcd(fr[0], fr[1]) || 1;
    return [fr[0] / g, fr[1] / g];
  }
  function fmul() {
    var n = 1, d = 1;
    for (var i = 0; i < arguments.length; i++) { n *= arguments[i][0]; d *= arguments[i][1]; }
    return red([n, d]);
  }
  function fadd(a, b) { return red([a[0] * b[1] + b[0] * a[1], a[1] * b[1]]); }
  function fsub(a, b) { return red([a[0] * b[1] - b[0] * a[1], a[1] * b[1]]); }
  /** 1 − P */
  function fnot(a) { return red([a[1] - a[0], a[1]]); }
  /** Plain-text fraction in lowest terms: frac([6, 36]) → '1/6'. A whole number shows as a whole number. */
  function frac(fr) {
    var r = red(fr);
    return r[1] === 1 ? String(r[0]) : r[0] + '/' + r[1];
  }
  /** The fraction as typed, not reduced: 6/36. */
  function fracRaw(fr) { return fr[0] + '/' + fr[1]; }
  /** True when the decimal ends within 4 places (3/8 = 0.375), so a decimal answer must be exact. */
  function terminates(v) { return Math.abs(Math.round(v * 10000) - v * 10000) < 1e-6; }
  /** How many decimal places to show so a repeating answer keeps at least 2 digits that count. */
  function placesFor(v, min) {
    if (v <= 0) return min;
    return Math.max(min, 1 - Math.floor(Math.log(v) / Math.LN10));
  }
  /** A probability as a percent: '30%', '37.5%', '≈ 16.7%', '≈ 2.8%'. */
  function pct(fr) {
    var v = fr[0] / fr[1] * 100;
    if (Math.abs(Math.round(v * 100) - v * 100) < 1e-6) return fmt(clean(v)) + '%';
    return '≈ ' + v.toFixed(placesFor(v, 1)) + '%';
  }
  /** A probability as a decimal: exact when it ends within 4 places, otherwise rounded (≈ 0.1667). */
  function dec(fr) {
    var v = fr[0] / fr[1];
    if (terminates(v)) return fmt(clean(v));
    return '≈ ' + clean(+v.toFixed(placesFor(v, 4)));
  }
  /** For worked solutions: '2/15 ≈ 13.3%' or '3/10 = 30%'. Unreduced fractions are reduced first: '6/36 = 1/6 ≈ 16.7%'. */
  function ptxt(fr) {
    var r = red(fr), p = pct(r), head = (r[0] !== fr[0] ? fracRaw(fr) + ' = ' : '') + frac(r);
    return head + (p.charAt(0) === '≈' ? ' ' : ' = ') + p;
  }

  /**
   * Reads a typed probability: a fraction (3/10, 6 / 36), a decimal (0.3, .3) or a percent (30%, 30 %).
   * Returns { v, exact, places, sig, whole, pct } or null. "P(A) = 0.3" also works.
   */
  function parseProb(raw) {
    if (Array.isArray(raw)) return { v: raw[0] / raw[1], exact: true, fr: red(raw) };
    if (typeof raw === 'number') return { v: raw, exact: true };
    var s = tidy(raw).replace(/\s+/g, '').replace(/^p(\([^)]*\))?=/, '').replace(/percent$/, '%');
    if (!s) return null;
    s = s.replace(/^(\d+),(\d+)(%?)$/, '$1.$2$3');            // 0,3 → 0.3 (decimal comma)
    var f = /^(\d+\.?\d*|\.\d+)\/(\d+\.?\d*|\.\d+)$/.exec(s);
    if (f) return +f[2] === 0 ? null : { v: f[1] / f[2], exact: true };
    var m = /^(\d+\.?\d*|\.\d+)(%?)$/.exec(s);
    if (!m) return null;
    var digits = m[1], places = (digits.split('.')[1] || '').length;
    var sig = digits.replace('.', '').replace(/^0+/, '').length;
    if (m[2]) return { v: parseFloat(digits) / 100, places: places + 2, sig: sig, pct: true };
    return { v: parseFloat(digits), places: places, sig: sig, whole: digits.indexOf('.') === -1 };
  }
  /**
   * Does a typed probability t equal the stored one a?
   * Fractions must be equal (any equivalent form). Decimals and percents must be exact when the
   * answer ends within 4 decimal places; for repeating decimals (1/6) they must have at least
   * 2 digits that count and be within one unit of the last digit typed (0.17, 0.167, 16.7%, 0.1667).
   */
  function probEq(t, a) {
    if (!t || !a) return false;
    var p = a.v;
    if (t.exact || terminates(p)) return Math.abs(t.v - p) < 1e-9;
    return t.sig >= 2 && Math.abs(t.v - p) <= Math.pow(10, -t.places) + 1e-12;
  }

  // ---------- Expressions like 3n + 5 or 8c + 2g ----------
  /**
   * Reads an expression into { map: { n: 3, '': 5 }, dup: true if a kind of term appears twice }.
   * Accepts 3n+5, 5 + 3n, -2x+3, n, -n, 0.5n, 1/2n, n/2, 3*n, 3×n, and "y = 3n + 5".
   * Returns { error: 'brackets' } for brackets, or null if it can't be read.
   */
  function parseExpr(raw) {
    var s = tidy(raw).replace(/\s+/g, '').replace(/[×·*]/g, '');
    s = s.replace(/^[a-z]+=(?=.)/, '');                  // "xp=5n+20" → "5n+20"
    if (!s) return null;
    if (/[()]/.test(s)) return { error: 'brackets' };
    if (!/^[0-9a-z.+\-\/]+$/.test(s)) return null;
    var parts = s.match(/[+-]?[^+-]+/g);
    if (!parts || parts.join('') !== s) return null;
    var map = {}, count = {}, dup = false;
    for (var i = 0; i < parts.length; i++) {
      var m = /^([+-]?)(\d*\.?\d*)(?:\/(\d*\.?\d+))?([a-z]*)(?:\/(\d*\.?\d+))?$/.exec(parts[i]);
      if (!m) return null;
      var vars = m[4], coefText = m[2];
      if (coefText === '.' || (!coefText && !vars) || (m[3] && !coefText)) return null;
      var v = coefText ? parseFloat(coefText) : 1;
      if (m[3]) v /= parseFloat(m[3]);
      if (m[5]) v /= parseFloat(m[5]);
      if (!isFinite(v)) return null;
      if (m[1] === '-') v = -v;
      var key = vars.split('').sort().join('');
      map[key] = clean((map[key] || 0) + v);
      count[key] = (count[key] || 0) + 1;
      if (count[key] > 1) dup = true;
    }
    return { map: map, dup: dup };
  }
  function exprEq(a, b) {
    if (!a || !b || a.error || b.error) return false;
    var keys = Object.keys(a.map).concat(Object.keys(b.map));
    return keys.every(function (k) { return same(a.map[k] || 0, b.map[k] || 0); });
  }
  /**
   * Shows terms the way the unit writes them, without combining anything:
   * fmtExpr([[3, 'x'], [-2, '']]) → '3x − 2', fmtExpr([[1, 'c'], [-1, 'g']]) → 'c − g'.
   */
  function fmtExpr(terms) {
    var out = '';
    terms.forEach(function (t, i) {
      var c = clean(t[0]), v = t[1] || '';
      if (c === 0 && terms.length > 1) return;
      var a = Math.abs(c);
      var body = v ? (a === 1 ? '' : fmt(a)) + v : fmt(a);
      if (!out) out = (c < 0 ? '−' : '') + body;
      else out += (c < 0 ? ' − ' : ' + ') + body;
    });
    return out || '0';
  }
  /** Rate × n + initial value, written the unit's way: 5n + 20, 60 − 4n, 0.5n + 0.25. */
  function rule(rate, start, v) {
    v = v || 'n';
    if (rate < 0 && start > 0) return fmt(start) + ' − ' + (rate === -1 ? '' : fmt(-rate)) + v;
    return fmtExpr([[rate, v], [start, '']]);
  }

  // ---------- Inequalities like n ≥ 7 ----------
  var FLIP = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' };
  /** Reads n ≥ 7, n >= 7, x<-3 or 7 ≤ n into { v, op, value }. "n = 7" gives { equals: true }. */
  function parseIneq(raw) {
    var s = tidy(raw).replace(/\s+/g, '').replace(/>=|=>/g, '≥').replace(/<=|=</g, '≤');
    var m = /^([a-z]+)(≥|≤|>|<)(.+)$/.exec(s);
    if (m) {
      var v1 = parseNum(m[3]);
      return v1 === null ? null : { v: m[1], op: m[2], value: v1 };
    }
    m = /^(.+)(≥|≤|>|<)([a-z]+)$/.exec(s);
    if (m) {
      var v2 = parseNum(m[1]);
      return v2 === null ? null : { v: m[3], op: FLIP[m[2]], value: v2 };
    }
    m = /^([a-z]+)=(.+)$/.exec(s);
    if (m && parseNum(m[2]) !== null) return { equals: true, v: m[1], value: parseNum(m[2]) };
    return null;
  }
  function ineqEq(a, b) {
    return !!(a && b && !a.equals && !b.equals && a.op === b.op && same(a.value, b.value));
  }
  function fmtIneq(v, op, value) { return v + ' ' + op + ' ' + fmt(value); }

  // ---------- Points like (−2, 4) ----------
  /** Reads (−2, 4), −2, 4, (−2 4) or −2;4 into { x, y }, or null. */
  function parsePoint(raw) {
    var s = tidy(raw).replace(/^[a-z]′?'?\s*=?\s*/, '').replace(/[()\[\]]/g, ' ').trim();
    var parts = s.split(/\s*[,;]\s*|\s+/).filter(function (t) { return t !== ''; });
    if (parts.length !== 2) return null;
    var x = parseNum(parts[0]), y = parseNum(parts[1]);
    return x === null || y === null ? null : { x: x, y: y };
  }
  function pointEq(a, b) { return !!(a && b && same(a.x, b.x) && same(a.y, b.y)); }
  /** A point for display: (−2, 4). */
  function pt(x, y) { return '(' + fmt(x) + ', ' + fmt(y) + ')'; }

  // ---------- Progress (this device only) ----------
  var KEY = 'nias-game-jam-u8-progress';
  function loadProgress() {
    try {
      var data = JSON.parse(window.localStorage.getItem(KEY));
      return data && typeof data === 'object' ? data : {};
    } catch (e) {
      return {};
    }
  }
  function saveResult(gameId, stars) {
    var data = loadProgress();
    var prev = data[gameId] || {};
    data[gameId] = {
      done: true,
      best: Math.max(prev.best || 0, stars),
      plays: (prev.plays || 0) + 1
    };
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage blocked: still playable */ }
    return data[gameId];
  }
  function resetProgress() {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  }

  // ---------- Small DOM helpers ----------
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function starsText(n, max) {
    var s = '';
    for (var i = 0; i < max; i++) s += i < n ? '★' : '☆';
    return s;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function disableAll(root) {
    Array.prototype.forEach.call(root.querySelectorAll('input, button, select'), function (e) { e.disabled = true; });
  }
  /** Shows ✓ or ✗ on an input and its mark span (if it has one). */
  function markInput(input, ok) {
    input.classList.toggle('right', ok);
    input.classList.toggle('wrong', !ok);
    var mark = input.id && document.getElementById('mark-' + input.id);
    if (mark) {
      mark.textContent = ok ? '✓ Right' : '✗ Check this one';
      mark.className = 'mark ' + (ok ? 'right' : 'wrong');
    }
  }

  // ---------- Pictures used in questions and hints ----------
  /** A table: heads = ['Step n', 'Coins'], rows = [[1, 9], [2, 14]]. Cells can be HTML. changes = ['+5', ...] between rows. */
  function table(heads, rows, changes) {
    var html = '<table class="ratio-table pattern-table"><thead><tr>' +
      heads.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') +
      (changes ? '<th scope="col"><span class="sr-only">Change</span></th>' : '') + '</tr></thead><tbody>';
    rows.forEach(function (r, i) {
      html += '<tr>' + r.map(function (c, j) { return j === 0 ? '<th scope="row">' + c + '</th>' : '<td>' + c + '</td>'; }).join('');
      if (changes) html += '<td class="op">' + (i < changes.length && changes[i] ? '↓ ' + changes[i] : '') + '</td>';
      html += '</tr>';
    });
    return html + '</tbody></table>';
  }

  /** Python code, shown exactly as typed (4-space indents). */
  function code(text) {
    return '<pre class="code"><code>' + esc(text) + '</code></pre>';
  }

  /** A dot graph of a pattern: points = [[0, 20], [1, 25], ...]. Each dot is labelled with its value. */
  function dotGraph(points, o) {
    o = o || {};
    var W = 340, H = 220, L = 46, R = 320, T = 18, B = 180;
    var xs = points.map(function (p) { return p[0]; }), ys = points.map(function (p) { return p[1]; });
    var xMax = Math.max.apply(null, xs.concat([4]));
    var yMin = Math.min(0, Math.min.apply(null, ys)), yMax = Math.max.apply(null, ys);
    var span = yMax - yMin || 1;
    function X(x) { return +(L + (x / xMax) * (R - L)).toFixed(1); }
    function Y(y) { return +(B - ((y - yMin) / span) * (B - T)).toFixed(1); }
    var s = '<line class="axis" x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '"/>' +
      '<line class="axis" x1="' + L + '" y1="' + B + '" x2="' + L + '" y2="' + T + '"/>';
    for (var x = 0; x <= xMax; x++) {
      s += '<line class="grid" x1="' + X(x) + '" y1="' + T + '" x2="' + X(x) + '" y2="' + B + '"/>' +
        '<text class="dnl-text" x="' + X(x) + '" y="' + (B + 18) + '" text-anchor="middle">' + x + '</text>';
    }
    points.forEach(function (p) {
      s += '<circle class="dot" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="6"/>' +
        '<text class="dot-label" x="' + (X(p[0]) + 9) + '" y="' + (Y(p[1]) - 8) + '">' + fmt(p[1]) + '</text>';
    });
    var label = o.label || ('Dot graph with points ' + points.map(function (p) { return '(' + p[0] + ', ' + fmt(p[1]) + ')'; }).join(', '));
    return '<figure class="dnl graph"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + s +
      '</svg><figcaption>' + (o.caption || ('Steps across (' + (o.x || 'n') + '), ' + (o.y || 'value') + ' up')) + '</figcaption></figure>';
  }

  /**
   * A number line for an inequality.
   * o = { min, max, value, closed: true/false, dir: 'right'|'left' } (leave value out for a blank line)
   */
  function ineqLine(o) {
    var L = 24, R = 316, Yl = 40, n = o.max - o.min;
    function X(v) { return +(L + 10 + ((v - o.min) / n) * (R - L - 20)).toFixed(1); }
    var s = '<line class="nl-axis" x1="' + L + '" y1="' + Yl + '" x2="' + R + '" y2="' + Yl + '"/>' +
      '<path class="nl-axis-head" d="M' + R + ' ' + Yl + ' l-9 -6 v12 z"/><path class="nl-axis-head" d="M' + L + ' ' + Yl + ' l9 -6 v12 z"/>';
    for (var v = o.min; v <= o.max; v++) {
      s += '<line class="dnl-tick" x1="' + X(v) + '" y1="' + (Yl - 7) + '" x2="' + X(v) + '" y2="' + (Yl + 7) + '"/>' +
        '<text class="dnl-text" x="' + X(v) + '" y="' + (Yl + 28) + '" text-anchor="middle">' + fmt(v) + '</text>';
    }
    var label = 'Number line from ' + fmt(o.min) + ' to ' + fmt(o.max);
    if (o.value != null) {
      var x0 = X(o.value), x1 = o.dir === 'right' ? R - 4 : L + 4;
      s += '<line class="nl-ray" x1="' + x0 + '" y1="' + Yl + '" x2="' + x1 + '" y2="' + Yl + '"/>' +
        '<path class="nl-ray-head" d="M' + x1 + ' ' + Yl + (o.dir === 'right' ? ' l-12 -8 v16 z' : ' l12 -8 v16 z') + '"/>' +
        '<circle class="nl-dot ' + (o.closed ? 'closed' : 'open') + '" cx="' + x0 + '" cy="' + Yl + '" r="8"/>';
      label += ', with ' + (o.closed ? 'a closed' : 'an open') + ' dot at ' + fmt(o.value) + ' and an arrow to the ' + o.dir;
    }
    return '<figure class="dnl numline"><svg viewBox="0 0 340 80" role="img" aria-label="' + esc(label) + '">' + s + '</svg></figure>';
  }

  // ---------- A question made of answer boxes and choices ----------
  /**
   * o = {
   *   prompt: HTML, before: HTML under the prompt (a table, graph or code),
   *   fields: [{
   *     label: HTML, kind: 'num' | 'prob' | 'expr' | 'ineq' | 'choice',
   *     answer: number | [3, 10] (prob: a fraction) | '3n + 5' | 'n ≥ 7' | index of the right option,
   *     options: ['…', '…'] (choice only),
   *     accept: [other answers that also count],
   *     mistakes: [{ value, msg }]   // a spotted wrong answer gets its own feedback
   *     wrong: 'message when no mistake matched',
   *     prefix, suffix: text beside the box,
   *     loose: true (expr) to accept an answer that isn't in simplest form,
   *     okTest: function (parsed) → true for other answers that count (like n ≥ 7.33 or n ≥ 8)
   *   }],
   *   success: 'message', hint: HTML, solution: HTML
   * }
   */
  var KIND_HELP = {
    num: 'Type a number, like 12, −3 or 2.5.',
    prob: 'Type a probability as a fraction (3/10), a decimal (0.3) or a percent (30%).',
    expr: 'Type an expression, like 3n + 5.',
    ineq: 'Type an inequality, like n ≥ 7. Use the ≥ and ≤ buttons, or type >= and <=.',
    point: 'Type a point with a comma between the numbers, like (−2, 4).'
  };

  function Q(o) {
    this.o = o;
    // Parse the stored answers once, so checking is the same every time.
    o.fields.forEach(function (f) {
      f._ans = parseKind(f.kind, f.answer);
      f._accept = (f.accept || []).map(function (a) { return parseKind(f.kind, a); });
      (f.mistakes || []).forEach(function (m) { if (m.value != null) m._v = parseKind(f.kind, m.value); });
      // A spotted mistake that equals the right answer would never be shown: drop it.
      if (f.mistakes) f.mistakes = f.mistakes.filter(function (m) { return m.test || m._v == null || !matches(f.kind, m._v, f._ans); });
    });
  }
  function parseKind(kind, v) {
    if (kind === 'choice') return v;
    if (kind === 'num') return typeof v === 'number' ? v : parseNum(v);
    if (kind === 'prob') return parseProb(v);
    if (kind === 'expr') return parseExpr(v);
    if (kind === 'ineq') return parseIneq(v);
    if (kind === 'point') return typeof v === 'object' && v ? v : parsePoint(v);
    return null;
  }
  function matches(kind, a, b) {
    if (kind === 'choice') return a === b;
    if (kind === 'num') return same(a, b);
    if (kind === 'prob') return probEq(a, b);
    if (kind === 'expr') return exprEq(a, b);
    if (kind === 'ineq') return ineqEq(a, b);
    if (kind === 'point') return pointEq(a, b);
    return false;
  }
  /**
   * Like matches, but a number field with tol: true accepts small rounding differences:
   * rounded to one decimal at the end. (Within 0.1, or 0.3% for big answers.)
   * tol can also be a number: the largest difference allowed.
   */
  function near(f, a, b) {
    if (f.kind === 'num' && f.tol && a != null && b != null) {
      var t = typeof f.tol === 'number' ? f.tol : Math.max(0.1001, Math.abs(b) * 0.003);
      return Math.abs(a - b) <= t;
    }
    return matches(f.kind, a, b);
  }
  Q.near = near;
  Q.parseKind = parseKind;
  Q.matches = matches;

  Q.prototype.render = function (c) {
    var self = this, o = this.o;
    var html = '<p class="prompt">' + o.prompt + '</p>' + (o.before || '') + '<div class="answer-list">';
    o.fields.forEach(function (f, i) {
      var id = 'f-' + i;
      if (f.kind === 'choice') {
        html += '<div class="answer-line choice-line"><span class="choice-label" id="lbl-' + id + '">' + f.label + '</span>' +
          '<div class="options" role="group" aria-labelledby="lbl-' + id + '">' +
          f.options.map(function (opt, k) {
            return '<button type="button" class="option" data-field="' + i + '" data-k="' + k + '">' + opt + '</button>';
          }).join('') + '</div><span class="mark" id="mark-' + id + '"></span></div>';
        return;
      }
      html += '<div class="answer-line"><label for="' + id + '">' + f.label + '</label>' +
        '<div class="input-row">' + (f.prefix ? '<span class="affix">' + f.prefix + '</span>' : '') +
        '<input id="' + id + '" class="' + (f.kind === 'num' ? '' : f.kind === 'point' || f.kind === 'prob' ? 'mid' : 'wide') + '" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false">' +
        (f.suffix ? '<span class="affix">' + f.suffix + '</span>' : '') + '</div>' +
        (f.kind === 'ineq' ? '<div class="sym-row" aria-label="Insert a symbol">' + ['<', '>', '≤', '≥'].map(function (sym) {
          return '<button type="button" class="sym" data-for="' + id + '" data-sym="' + sym + '" aria-label="Insert ' +
            ({ '<': 'less than', '>': 'greater than', '≤': 'less than or equal to', '≥': 'greater than or equal to' })[sym] + '">' + sym + '</button>';
        }).join('') + '</div>' : '') +
        '<span class="mark" id="mark-' + id + '"></span></div>';
    });
    html += '</div>';
    c.innerHTML = html;
    this.root = c;
    this.picks = {};
    Array.prototype.forEach.call(c.querySelectorAll('button.option'), function (btn) {
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', function () {
        var fi = btn.getAttribute('data-field');
        Array.prototype.forEach.call(c.querySelectorAll('button.option[data-field="' + fi + '"]'), function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        self.picks[fi] = +btn.getAttribute('data-k');
      });
    });
    Array.prototype.forEach.call(c.querySelectorAll('button.sym'), function (btn) {
      btn.addEventListener('click', function () {
        var inp = document.getElementById(btn.getAttribute('data-for'));
        var at = inp.selectionStart == null ? inp.value.length : inp.selectionStart;
        var end = inp.selectionEnd == null ? at : inp.selectionEnd;
        var sym = btn.getAttribute('data-sym');
        inp.value = inp.value.slice(0, at) + sym + inp.value.slice(end);
        inp.focus();
        try { inp.setSelectionRange(at + 1, at + 1); } catch (e) { /* ignore */ }
      });
    });
    // A question can wire up its own buttons (like the trial simulator) after it is drawn.
    if (o.onRender) o.onRender(c);
  };

  /** Reads the boxes. Returns { values } or { incomplete }. */
  Q.prototype.read = function () {
    var self = this, values = [];
    for (var i = 0; i < this.o.fields.length; i++) {
      var f = this.o.fields[i];
      if (f.kind === 'choice') {
        if (self.picks[i] == null) return { incomplete: 'Pick an answer for every question before you check.' };
        values.push(self.picks[i]);
        continue;
      }
      var raw = document.getElementById('f-' + i).value;
      if (!raw.trim()) return { incomplete: 'Fill in every box before you check.' };
      values.push(raw);
    }
    return { values: values };
  };

  /**
   * Checks typed values (strings for boxes, indexes for choices).
   * Used by the game and by the automated tests. Returns { incomplete } or { ok, message, results }.
   */
  Q.prototype.checkValues = function (values) {
    var o = this.o, notes = [], results = [], allOk = true;
    for (var i = 0; i < o.fields.length; i++) {
      var f = o.fields[i], v = parseKind(f.kind, values[i]);
      if (f.kind === 'expr' && v && v.error === 'brackets') return { incomplete: 'Write it without brackets: combine the like terms first.' };
      if (v === null || v === undefined) return { incomplete: KIND_HELP[f.kind] || 'Check your answer.' };
      if (f.kind === 'prob' && v.whole && v.v > 1) return { incomplete: 'A probability is from 0 to 1. If you mean a percent, add the % sign (' + values[i].trim() + '%). Or write it as a fraction or a decimal.' };
      var ok = (f.okTest ? !!f.okTest(v) : false) || near(f, v, f._ans) || f._accept.some(function (a) { return near(f, v, a); });
      var note = null;
      if (ok && f.kind === 'expr' && v.dup && !f.loose) {
        ok = false;
        note = 'That’s equal, but it isn’t in simplest form yet. Combine the like terms.';
      }
      if (!ok && !note && f.kind === 'ineq') {
        if (v.equals) note = 'The answer is a range, not one number. Use <, >, ≤ or ≥.';
        else if (f._ans && v.v !== f._ans.v) note = 'Use the letter ' + f._ans.v + ', like the question does.';
      }
      if (!ok && !note && f.kind === 'prob' && v.v > 1) {
        note = 'A probability can’t be more than 1 (100%). Check your work.';
      }
      if (!ok && !note && f.kind === 'prob' && !v.exact && f._ans && (Math.abs(v.v - f._ans.v) < 0.01 || (v.sig < 2 && Math.abs(v.v - f._ans.v) <= Math.pow(10, -v.places)))) {
        note = terminates(f._ans.v) ? 'Close! This one has an exact decimal: give every digit, or use a fraction.'
          : 'Close! Round to more digits (like 0.167 or 16.7%), or use a fraction.';
      }
      if (!ok && !note) {
        var hit = (f.mistakes || []).filter(function (m) {
          return m.test ? m.test(v) : near(f, v, m._v);
        })[0];
        note = hit ? hit.msg : (f.wrong || (o.fields.length > 1 ? 'Check ' + (f.label ? '“' + String(f.label).replace(/<[^>]+>/g, '') + '”' : 'that answer') + '.' : ''));
      }
      results.push(ok);
      if (!ok) { allOk = false; if (note && notes.indexOf(note) === -1) notes.push(note); }
    }
    return allOk ? { ok: true, message: o.success || '', results: results } : { ok: false, message: notes.join(' '), results: results };
  };

  Q.prototype.check = function () {
    var read = this.read();
    if (read.incomplete) return read;
    var r = this.checkValues(read.values);
    if (r.incomplete) return r;
    var self = this;
    this.o.fields.forEach(function (f, i) {
      if (f.kind === 'choice') {
        var mark = document.getElementById('mark-f-' + i);
        mark.textContent = r.results[i] ? '✓ Right' : '✗ Check this one';
        mark.className = 'mark ' + (r.results[i] ? 'right' : 'wrong');
      } else {
        markInput(document.getElementById('f-' + i), r.results[i]);
      }
    });
    self.lastOk = r.ok;
    return r;
  };
  Q.prototype.hint = function () { return this.o.hint; };
  Q.prototype.solution = function () { return this.o.solution; };
  Q.prototype.lock = function () {
    var root = this.root;
    disableAll(root);
    this.o.fields.forEach(function (f, i) {
      if (f.kind !== 'choice') return;
      var btn = root.querySelector('button.option[data-field="' + i + '"][data-k="' + f.answer + '"]');
      if (btn) btn.classList.add('answer');
    });
  };
  /** The right answers as a student would type them (used by the automated tests). */
  Q.prototype.answers = function () {
    return this.o.fields.map(function (f) {
      if (f.kind === 'num') return String(f.answer);
      if (f.kind === 'prob') return Array.isArray(f.answer) ? frac(f.answer) : String(f.answer);
      if (f.kind === 'point' && typeof f.answer === 'object') return pt(f.answer.x, f.answer.y);
      return f.answer;
    });
  };

  /** Adds up terms [[3,'c'],[2,'g'],[5,'c']] → simplified terms, in first-seen order. */
  function combine(terms) {
    var order = [], sum = {};
    terms.forEach(function (t) {
      if (!(t[1] in sum)) { order.push(t[1]); sum[t[1]] = 0; }
      sum[t[1]] = clean(sum[t[1]] + t[0]);
    });
    var out = order.filter(function (k) { return sum[k] !== 0; }).map(function (k) { return [sum[k], k]; });
    // Numbers go last, as the unit writes them.
    out.sort(function (a, b) { return (a[1] === '' ? 1 : 0) - (b[1] === '' ? 1 : 0); });
    return out.length ? out : [[0, '']];
  }
  /** A worked solution from a list of lines. */
  function steps(lines) {
    return '<ol>' + lines.map(function (l) {
      // "8/20 = 8/20 = 2/5" → "8/20 = 2/5" (a fraction written out, then repeated by ptxt).
      l = l.replace(/(= (?:<strong>)?)(\d+\/\d+) = (<strong>)?\2(?![\d\/])/g, '$1$3$2');
      return '<li>' + l + '</li>';
    }).join('') + '</ol>';
  }

  // ---------- "Which tool?" from the Unit 8 Toolkit ----------
  var TOOLS = ['Venn diagram', 'Counting principle', 'Experimental probability', 'Expected count', 'Complement (1 − P)', 'Independent events', 'Dependent events'];
  var TOOL_CLUES = {
    'Venn diagram': '“both”, “only”, “neither”, “or” with two groups that overlap: P(A or B) = (n(A) + n(B) − n(both)) ÷ total',
    'Counting principle': '“how many different”, “combinations”, “builds”: multiply the number of choices at each step',
    'Experimental probability': '“in testing”, “out of the trials”, “it happened”: times it happened ÷ number of trials',
    'Expected count': '“how many times would you expect”, “predict”, “out of 500 games”: probability × number of trials',
    'Complement (1 − P)': '“not”, “at least one”, “fails”: P(not A) = 1 − P(A); P(at least one) = 1 − P(none)',
    'Independent events': '“and” when the first result doesn’t change the second (coin and die, put it back, spin again): multiply',
    'Dependent events': '“without putting it back”, “draft”, “pick two different people”: the second probability changes (one fewer item)'
  };

  // ---------- Round engine ----------
  var PRAISE = ['Nice work!', 'Yes!', 'Correct!', 'You got it!', 'Great thinking!', 'Spot on!'];

  /**
   * cfg = {
   *   id: 'best-buy', questions: 6,
   *   makeQuestion(index, nextName) → question object:
   *     render(container)       draw the question
   *     check() → { incomplete: 'message' } (no try used)
   *             | { ok: true, message } | { ok: false, message }
   *     hint() → HTML string     shown after the first wrong try
   *     solution() → HTML string shown after the second wrong try
   *     lock()                   disable inputs when the question is over
   * }
   */
  function runRound(cfg) {
    var total = cfg.questions || 6;
    var $ = function (id) { return document.getElementById(id); };
    var els = {
      play: $('play'), summary: $('summary'), form: $('qform'),
      question: $('question'), feedback: $('feedback'),
      check: $('check'), next: $('next'),
      progress: $('progress'), progressLabel: $('progress-label'), score: $('score')
    };
    var index, points, tries, q, finished, firstTry, nextName, practice, sawSolution;

    // "Try a similar one": after a worked solution, a fresh question of the same kind, for practice (no points).
    var similar = document.createElement('button');
    similar.type = 'button';
    similar.className = 'btn';
    similar.id = 'similar';
    similar.textContent = 'Try a similar one';
    similar.hidden = true;
    els.next.parentNode.insertBefore(similar, els.next);

    function setFeedback(kind, html) {
      els.feedback.className = 'feedback ' + kind;
      els.feedback.innerHTML = html;
    }

    function updateScore() {
      els.score.textContent = 'Points: ' + points;
    }

    function start() {
      index = 0; points = 0; firstTry = 0;
      nextName = namePicker();
      els.summary.hidden = true;
      els.play.hidden = false;
      els.progress.max = total;
      updateScore();
      showQuestion();
    }

    function showQuestion(isPractice) {
      tries = 0; finished = false; sawSolution = false;
      practice = !!isPractice;
      q = cfg.makeQuestion(index, nextName, practice);
      U8.current = q; // lets automated tests read the question; the game does not use it
      els.question.innerHTML = '';
      q.render(els.question);
      setFeedback('', '');
      els.check.hidden = false;
      els.next.hidden = true;
      similar.hidden = true;
      els.progress.value = index;
      els.progressLabel.textContent = 'Question ' + (index + 1) + ' of ' + total + (practice ? ' · practice (no points)' : '');
      if (practice) els.question.insertAdjacentHTML('afterbegin', '<p class="practice-tag">Practice: same kind of question, new numbers. It doesn’t change your points.</p>');
      var first = els.question.querySelector('input, button, select');
      if (first && (index > 0 || practice)) first.focus({ preventScroll: true });
    }

    function onCheck(evt) {
      evt.preventDefault();
      if (finished) { goNext(); return; }
      var r = q.check();
      if (r.incomplete) {
        setFeedback('info', r.incomplete);
        return;
      }
      tries++;
      var note = '';
      if (r.ok) {
        if (!practice) {
          points += tries === 1 ? 2 : 1;
          if (tries === 1) firstTry++;
        }
        setFeedback('good', '<p><strong>' + pick(PRAISE) + '</strong> ' + (r.message || '') + '</p>' + note);
        endQuestion();
      } else if (tries === 1) {
        setFeedback('try',
          '<p><strong>Not quite.</strong> ' + (r.message || '') + '</p>' + note +
          '<div class="hint"><h2>Hint</h2>' + q.hint() + '</div>' +
          '<p class="small">Fix your answer and press Check again.</p>');
      } else {
        setFeedback('show',
          '<p><strong>Let’s look at it together.</strong></p>' +
          '<div class="solution"><h2>Worked solution</h2>' + q.solution() + '</div>' +
          '<p class="small">Want to try the method yourself? Press <strong>Try a similar one</strong> for new numbers, just for practice.</p>');
        sawSolution = true;
        endQuestion();
      }
    }

    function endQuestion() {
      finished = true;
      q.lock();
      updateScore();
      els.check.hidden = true;
      els.next.hidden = false;
      els.next.textContent = index + 1 >= total ? 'See my stars →' : 'Next →';
      similar.hidden = !sawSolution;
      els.next.focus({ preventScroll: true });
    }

    function goNext() {
      index++;
      if (index >= total) showSummary();
      else showQuestion();
    }

    function showSummary() {
      var max = total * 2;
      var stars = points >= Math.ceil(max * 0.8) ? 3 : points >= Math.ceil(max * 0.5) ? 2 : 1;
      var record = saveResult(cfg.id, stars);
      els.progress.value = total;
      els.play.hidden = true;
      els.summary.hidden = false;
      els.summary.innerHTML =
        '<h2>Round complete!</h2>' +
        '<p class="big-stars" role="img" aria-label="' + stars + ' out of 3 stars">' + starsText(stars, 3) + '</p>' +
        '<p>You scored <strong>' + points + ' of ' + max + '</strong> points. ' +
        firstTry + ' of ' + total + ' right on the first try.</p>' +
        (record.best > stars ? '<p class="small">Your best is ' + record.best + ' stars.</p>' : '') +
        '<p class="small">2 points for a first-try answer, 1 point for a second-try answer. Practice questions don’t change your points.</p>' +
        '<div class="actions">' +
        '<button type="button" class="btn primary" id="again">Play again</button>' +
        '<a class="btn" href="../">Back to the game jam</a></div>';
      document.getElementById('again').addEventListener('click', start);
      els.summary.querySelector('h2').setAttribute('tabindex', '-1');
      els.summary.querySelector('h2').focus();
    }

    els.form.addEventListener('submit', onCheck);
    els.next.addEventListener('click', goNext);
    similar.addEventListener('click', function () { showQuestion(true); });
    start();
  }

  /** Each lesson file adds its question maker here: U8.BANK['l1'] = function (index, nextName, practice) { … }. */
  var BANK = {};

  window.U8 = {
    randInt: randInt, pick: pick, shuffle: shuffle, namePicker: namePicker, nonZero: nonZero,
    clean: clean, fmt: fmt, r1: r1, r2: r2, br: br, parseNum: parseNum, same: same, gcd: gcd,
    red: red, fmul: fmul, fadd: fadd, fsub: fsub, fnot: fnot, frac: frac, fracRaw: fracRaw, pct: pct, dec: dec, ptxt: ptxt,
    parseProb: parseProb, probEq: probEq, terminates: terminates,
    parseExpr: parseExpr, exprEq: exprEq, fmtExpr: fmtExpr, rule: rule, combine: combine,
    parseIneq: parseIneq, ineqEq: ineqEq, fmtIneq: fmtIneq, FLIP: FLIP,
    parsePoint: parsePoint, pointEq: pointEq, pt: pt,
    loadProgress: loadProgress, saveResult: saveResult, resetProgress: resetProgress,
    el: el, esc: esc, starsText: starsText, disableAll: disableAll, markInput: markInput,
    table: table, code: code, dotGraph: dotGraph, ineqLine: ineqLine,
    Q: Q, steps: steps, TOOLS: TOOLS, TOOL_CLUES: TOOL_CLUES,
    runRound: runRound, NAMES: NAMES, BANK: BANK
  };
})();
