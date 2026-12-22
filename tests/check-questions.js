/*
 * Automated check of every question generator. Run from the repo folder:
 *   node tests/check-questions.js          (2000 random questions per question type)
 *   node tests/check-questions.js 5000     (more)
 * For each game it builds many random questions and checks that:
 * - the stored right answers pass the game's own checker,
 * - every probability also passes as an unreduced fraction, a decimal and a percent (30% and 30 %),
 * - a nearby wrong answer is rejected,
 * - probabilities are from 0 to 1 and counts are whole numbers,
 * - no text shows NaN, undefined, Infinity or "Theo", a Unicode fraction character, or a comma in a big number.
 * Then it scans every file in the site for Unicode fraction characters.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.join(__dirname, '..');
var ctx = { window: {}, document: {}, Math: Math, console: console };
ctx.window = ctx;
vm.createContext(ctx);
function load(rel) { vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }); }
load('assets/js/common.js');
load('assets/js/figures.js');
for (var i = 1; i <= 5; i++) load('assets/js/lessons/l' + i + '.js');
load('assets/js/lessons/boss.js');
var U = ctx.U8;

// Unicode vulgar fractions (U+00BC to U+00BE, U+2150 to U+215F, U+2189) and the fraction slash (U+2044).
var UNI_FRAC = /[\u00bc-\u00be\u2150-\u215f\u2189\u2044]/;
var COMMA_NUM = /\d,\d{3}/;

var RUNS = +(process.argv[2] || 2000);
var banks = Object.keys(U.BANK);
var failures = 0, checked = 0, probForms = 0, perBank = {};
function fail(bank, idx, msg, q) {
  failures++;
  if (failures <= 25) console.log('FAIL ' + bank + ' q' + idx + ': ' + msg + (q ? '\n   prompt: ' + q.o.prompt.replace(/<[^>]+>/g, '') : ''));
}
function strip(s) { return String(s).replace('≈ ', ''); }

/** Every way a student might type a right probability. */
function probForms_(fr) {
  var r = U.red(fr), v = r[0] / r[1], out = [U.frac(r), (r[0] * 3) + '/' + (r[1] * 3), strip(U.dec(r)), strip(U.pct(r)), strip(U.pct(r)).replace('%', ' %')];
  if (!U.terminates(v)) out.push(v.toFixed(4), (v * 100).toFixed(1) + '%');
  return out.filter(function (s) {
    // A 1-decimal percent of a tiny repeating value has only 1 significant digit: not a fair test.
    var p = U.parseProb(s);
    return p && (p.exact || U.terminates(v) || p.sig >= 2);
  });
}

banks.forEach(function (bank) {
  var n = U.BANK[bank].questions || 6;
  perBank[bank] = 0;
  for (var idx = 0; idx < n; idx++) {
    for (var r = 0; r < RUNS; r++) {
      var q;
      try { q = U.BANK[bank](idx, U.namePicker()); } catch (e) { fail(bank, idx, 'threw ' + e.stack); break; }
      checked++; perBank[bank]++;
      var text = [q.o.prompt, q.o.before || '', q.o.hint, q.o.solution, q.o.success || ''].concat(q.o.fields.map(function (f) {
        return f.label + ' ' + (f.options || []).join(' ') + ' ' + (f.mistakes || []).map(function (m) { return m.msg; }).join(' ');
      })).join(' ');
      if (/NaN|undefined|Infinity|\bTheo\b|\[object/.test(text)) fail(bank, idx, 'bad text: ' + text.match(/.{0,40}(NaN|undefined|Infinity|Theo|\[object).{0,40}/)[0], q);
      var plain = text.replace(/<[^>]*>/g, ' ');
      if (UNI_FRAC.test(text)) fail(bank, idx, 'Unicode fraction character in: ' + plain.match(/.{0,30}[\u00bc-\u00be\u2150-\u215f\u2189\u2044].{0,30}/)[0], q);
      if (COMMA_NUM.test(plain)) fail(bank, idx, 'comma in a number: ' + plain.match(/.{0,30}\d,\d{3}.{0,30}/)[0], q);

      var ans = q.answers();
      var res = q.checkValues(ans);
      if (!res.ok) fail(bank, idx, 'right answer rejected: ' + JSON.stringify(ans) + ' → ' + JSON.stringify(res), q);
      // The answer as the game shows it (spaced thousands) must pass too.
      var shown = q.o.fields.map(function (f, fi) { return f.kind === 'num' ? U.fmt(f.answer) : ans[fi]; });
      if (!q.checkValues(shown).ok) fail(bank, idx, 'shown answer rejected: ' + JSON.stringify(shown), q);

      q.o.fields.forEach(function (f, fi) {
        function withValue(v) { var a = ans.slice(); a[fi] = v; return q.checkValues(a); }
        if (f.kind === 'choice') {
          if (!(f.answer >= 0 && f.answer < f.options.length)) fail(bank, idx, 'choice answer out of range', q);
          var seen = {};
          f.options.forEach(function (o) { if (seen[o]) fail(bank, idx, 'duplicate option ' + o, q); seen[o] = 1; });
          f.options.forEach(function (o, k) { if (k !== f.answer && withValue(k).ok) fail(bank, idx, 'wrong choice accepted: ' + o, q); });
          return;
        }
        if (f.kind === 'num') {
          if (Math.round(f.answer) !== f.answer) fail(bank, idx, 'count is not a whole number: ' + f.answer, q);
          if (f.answer < 0) fail(bank, idx, 'negative count: ' + f.answer, q);
          if (withValue(String(f.answer + 1)).ok) fail(bank, idx, 'wrong count accepted: ' + (f.answer + 1), q);
          return;
        }
        if (f.kind === 'prob') {
          var fr = f.answer, v = fr[0] / fr[1];
          if (!(Array.isArray(fr) && fr[1] > 0 && Math.round(fr[0]) === fr[0] && Math.round(fr[1]) === fr[1])) fail(bank, idx, 'answer is not a fraction: ' + JSON.stringify(fr), q);
          if (v < 0 || v > 1) fail(bank, idx, 'probability out of range: ' + JSON.stringify(fr), q);
          probForms_(fr).forEach(function (form) {
            probForms++;
            var rr = withValue(form);
            if (!rr.ok) fail(bank, idx, 'equivalent form rejected: ' + form + ' for ' + U.frac(fr) + ' → ' + JSON.stringify(rr), q);
          });
          var wrong = [fr[0] + 1, fr[1]];
          if (Math.abs(wrong[0] / wrong[1] - v) > 1e-9 && withValue(wrong[0] + '/' + wrong[1]).ok) fail(bank, idx, 'wrong probability accepted: ' + wrong.join('/'), q);
          var off = v + 0.05 <= 1 ? v + 0.05 : v - 0.05;
          if (withValue(String(+off.toFixed(4))).ok) fail(bank, idx, 'decimal 0.05 off accepted: ' + off, q);
        }
      });
    }
  }
});

// Scan the whole site for Unicode fraction characters and comma thousands in pages.
var fileFails = 0, scanned = 0;
(function walk(dir) {
  fs.readdirSync(dir).forEach(function (name) {
    if (name === '.git' || name === 'node_modules') return;
    var p = path.join(dir, name), st = fs.statSync(p);
    if (st.isDirectory()) return walk(p);
    if (!/\.(html|js|css|md|svg)$/.test(name)) return;
    scanned++;
    var body = fs.readFileSync(p, 'utf8');
    if (UNI_FRAC.test(body)) { fileFails++; console.log('FAIL ' + path.relative(root, p) + ': Unicode fraction character'); }
    if (/\.html$/.test(name) && COMMA_NUM.test(body.replace(/<[^>]*>/g, ' '))) { fileFails++; console.log('FAIL ' + path.relative(root, p) + ': comma in a number'); }
  });
})(root);

console.log(banks.map(function (b) { return b + ' ' + perBank[b]; }).join(', '));
console.log(banks.length + ' games, ' + checked + ' questions checked, ' + probForms + ' equivalent probability forms checked, ' + failures + ' failures.');
console.log(scanned + ' site files scanned for Unicode fractions and comma thousands, ' + fileFails + ' failures.');
process.exit(failures || fileFails ? 1 : 0);
