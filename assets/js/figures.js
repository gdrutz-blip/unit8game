/*
 * Diagrams for Nia's Game Jam (Grade 8 Unit 8: Probability), drawn as SVG.
 * Black outlines on white. Every picture has a text label for screen readers,
 * and nothing is shown by colour alone: every region, sector and item has a number or a word.
 * Load after common.js.
 *   venn2     a 2-circle Venn diagram with a count in each region (or "?")
 *   venn3     a 3-circle Venn diagram with a count in each region (or "?")
 *   tree      a tree diagram (2 or 3 levels), labelled branches, optional branch probabilities
 *   spinner   a spinner with labelled sectors drawn in proportion
 *   bag       a bag of marbles or tiles, or a row of cards, each with a letter on it
 *   dice      the 6 × 6 grid of outcomes for two dice (sums or pairs)
 */
(function () {
  'use strict';
  var U = window.U8, esc = U.esc;

  function n1(v) { return +v.toFixed(1); }
  function txt(x, y, s, anchor, cls) {
    return '<text class="' + (cls || 'fig-label') + '" x="' + n1(x) + '" y="' + n1(y) + '" text-anchor="' + (anchor || 'middle') + '" dominant-baseline="middle">' + esc(s) + '</text>';
  }
  function line(x1, y1, x2, y2, cls) {
    return '<line class="' + (cls || 'fig-line') + '" x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '"/>';
  }
  function rect(x, y, w, h, cls, rx) {
    return '<rect class="' + (cls || 'fig-shape') + '" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '"' + (rx ? ' rx="' + rx + '"' : '') + '/>';
  }
  function circ(cx, cy, r, cls) {
    return '<circle class="' + (cls || 'fig-shape') + '" cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(r) + '"/>';
  }
  function fig(w, h, body, label, caption, cls) {
    return '<figure class="dnl fig' + (cls ? ' ' + cls : '') + '"><svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '">' + body +
      '</svg>' + (caption ? '<figcaption>' + caption + '</figcaption>' : '') + '</figure>';
  }
  function show(v) { return v == null ? '' : typeof v === 'number' ? U.fmt(v) : String(v); }
  function say(v) { return v === '?' ? 'unknown (?)' : v == null || v === '' ? 'not shown' : show(v); }

  /**
   * 2-circle Venn. o = { a: 'Phone', b: 'Console', onlyA, both, onlyB, neither, title: 'All 30 testers' }.
   * A count can be a number, '?' or null (left blank).
   */
  function venn2(o) {
    var s = rect(8, 8, 344, 214, 'fig-box', 10) +
      circ(135, 122, 80, 'fig-venn') + circ(225, 122, 80, 'fig-venn') +
      txt(18, 26, o.title || '', 'start', 'fig-label small fig-given') +
      txt(105, 52, o.a, 'middle', 'fig-label small') + txt(255, 52, o.b, 'middle', 'fig-label small') +
      txt(100, 125, show(o.onlyA), 'middle', 'fig-count') + txt(180, 125, show(o.both), 'middle', 'fig-count') +
      txt(260, 125, show(o.onlyB), 'middle', 'fig-count') + txt(330, 202, show(o.neither), 'end', 'fig-count');
    var label = 'Venn diagram. The box is ' + (o.title || 'everyone') + '. Two circles overlap: ' + o.a + ' and ' + o.b + '. ' +
      o.a + ' only: ' + say(o.onlyA) + '. Both: ' + say(o.both) + '. ' + o.b + ' only: ' + say(o.onlyB) + '. Outside both circles: ' + say(o.neither) + '.';
    return fig(360, 230, s, label, o.caption, 'venn-fig');
  }

  /**
   * 3-circle Venn. o = { a, b, c (names), r: { a, b, c, ab, ac, bc, abc, none }, title }.
   * 'a' is "A only", 'ab' is "A and B but not C", and so on.
   */
  function venn3(o) {
    var r = o.r;
    var s = rect(8, 8, 354, 266, 'fig-box', 10) +
      circ(148, 112, 72, 'fig-venn') + circ(222, 112, 72, 'fig-venn') + circ(185, 172, 72, 'fig-venn') +
      txt(18, 26, o.title || '', 'start', 'fig-label small fig-given') +
      txt(92, 52, o.a, 'middle', 'fig-label small') + txt(278, 52, o.b, 'middle', 'fig-label small') + txt(185, 260, o.c, 'middle', 'fig-label small') +
      txt(118, 98, show(r.a), 'middle', 'fig-count') + txt(252, 98, show(r.b), 'middle', 'fig-count') + txt(185, 205, show(r.c), 'middle', 'fig-count') +
      txt(185, 82, show(r.ab), 'middle', 'fig-count') + txt(146, 158, show(r.ac), 'middle', 'fig-count') + txt(224, 158, show(r.bc), 'middle', 'fig-count') +
      txt(185, 132, show(r.abc), 'middle', 'fig-count') + txt(345, 255, show(r.none), 'end', 'fig-count');
    var label = 'Venn diagram with three overlapping circles: ' + o.a + ', ' + o.b + ' and ' + o.c + '. The box is ' + (o.title || 'everyone') + '. ' +
      o.a + ' only: ' + say(r.a) + '. ' + o.b + ' only: ' + say(r.b) + '. ' + o.c + ' only: ' + say(r.c) + '. ' +
      o.a + ' and ' + o.b + ' only: ' + say(r.ab) + '. ' + o.a + ' and ' + o.c + ' only: ' + say(r.ac) + '. ' + o.b + ' and ' + o.c + ' only: ' + say(r.bc) + '. ' +
      'All three: ' + say(r.abc) + '. Outside all three circles: ' + say(r.none) + '.';
    return fig(370, 282, s, label, o.caption, 'venn-fig');
  }

  /**
   * A tree diagram. o = {
   *   levels: [{ name: 'Character', labels: ['Nova', 'Atlas'], probs: ['1/2', '1/2'] or function (path) → [...] }],
   *   outcomes: true to list each outcome at the end of its branch
   * }
   * A probability label can be '?' to ask for it.
   */
  function tree(o) {
    var L = o.levels, leaves = 1;
    L.forEach(function (lv) { leaves *= lv.labels.length; });
    var gap = leaves <= 4 ? 46 : leaves <= 6 ? 36 : leaves <= 9 ? 30 : 26;
    var colW = L.length >= 3 ? 116 : 136, x0 = 16, top = 40, half = 38;
    function nodeX(k) { return x0 + (k + 1) * colW - 30; }
    var longest = 0;
    if (o.outcomes) {
      var w = 0;
      L.forEach(function (lv) { w += Math.max.apply(null, lv.labels.map(function (l) { return String(l).length; })) + 2; });
      longest = w * 7.4 + 10;
    }
    var W = Math.ceil(nodeX(L.length - 1) + half + 8 + longest), H = top + leaves * gap + 6;
    var lines = '', labels = '', out = '', heads = '', probWords = L.map(function () { return []; }), leafIndex = 0;
    // Draws the children of the node at (level - 1) with this path; returns that node's y.
    function draw(level, path) {
      if (level === L.length) {
        var y = top + leafIndex * gap + gap / 2;
        leafIndex++;
        if (o.outcomes) out += txt(nodeX(L.length - 1) + half + 8, y, path.join(', '), 'start', 'fig-label small fig-given');
        return y;
      }
      var lv = L[level], probs = typeof lv.probs === 'function' ? lv.probs(path) : lv.probs;
      var ys = lv.labels.map(function (lab) { return draw(level + 1, path.concat([lab])); });
      var my = (ys[0] + ys[ys.length - 1]) / 2;
      var sx = level === 0 ? x0 + 6 : nodeX(level - 1) + half, ex = nodeX(level) - half;
      ys.forEach(function (cy, k) {
        lines += line(sx, my, ex, cy, 'fig-line thin');
        labels += txt(nodeX(level), cy, lv.labels[k], 'middle', 'fig-node');
        if (probs) {
          var t = 0.55, mx = sx + (ex - sx) * t, mY = my + (cy - my) * t + (cy < my ? -10 : cy > my ? 10 : -10);
          labels += txt(mx, mY, probs[k], 'middle', 'fig-label small');
          probWords[level].push((path.length ? path.join(', ') + ' then ' : '') + lv.labels[k] + ': ' + (probs[k] === '?' ? 'unknown (?)' : probs[k]));
        }
      });
      return my;
    }
    var rootY = draw(0, []);
    L.forEach(function (lv, k) { heads += txt(nodeX(k), 16, lv.name, 'middle', 'fig-label small fig-given'); });
    if (o.outcomes) heads += txt(nodeX(L.length - 1) + half + 8, 16, 'Outcome', 'start', 'fig-label small fig-given');
    var s = circ(x0, rootY, 5, 'fig-dot') + lines + labels + out + heads;
    var label = 'Tree diagram. ' + L.map(function (lv) { return lv.name + ': ' + lv.labels.join(', '); }).join('. ') + '. ' +
      leaves + ' branches end on the right.' + (probWords[0].length ? ' Branch probabilities: ' + [].concat.apply([], probWords).join('; ') + '.' : '');
    return fig(W, H, s, label, o.caption, 'tree-fig');
  }

  /** A spinner. sectors = [{ label: 'Coin', size: 3 }, ...] (sizes are parts of the whole, drawn in proportion). */
  function spinner(sectors, o) {
    o = o || {};
    var cx = 130, cy = 132, R = 104, total = 0, s = '', a = -Math.PI / 2;
    sectors.forEach(function (sc) { total += sc.size; });
    sectors.forEach(function (sc, k) {
      var sweep = sc.size / total * 2 * Math.PI, b = a + sweep;
      var x1 = cx + R * Math.cos(a), y1 = cy + R * Math.sin(a), x2 = cx + R * Math.cos(b), y2 = cy + R * Math.sin(b);
      var cls = 'fig-sector' + (k % 2 ? ' alt' : '');
      if (sectors.length === 1) s += circ(cx, cy, R, cls);
      else s += '<path class="' + cls + '" d="M' + cx + ' ' + cy + ' L' + n1(x1) + ' ' + n1(y1) + ' A' + R + ' ' + R + ' 0 ' + (sweep > Math.PI ? 1 : 0) + ' 1 ' + n1(x2) + ' ' + n1(y2) + ' Z"/>';
      var mid = (a + b) / 2, rr = sweep < 0.6 ? R * 0.72 : R * 0.6;
      s += txt(cx + rr * Math.cos(mid), cy + rr * Math.sin(mid), sc.label, 'middle', sweep < 0.75 ? 'fig-label tiny fig-given' : 'fig-label small fig-given');
      a = b;
    });
    s += circ(cx, cy, 6, 'fig-dot') + line(cx, cy, cx + 44, cy - 44, 'fig-line') +
      '<polygon class="fig-dot" points="' + n1(cx + 50) + ',' + n1(cy - 50) + ' ' + n1(cx + 36) + ',' + n1(cy - 44) + ' ' + n1(cx + 44) + ',' + n1(cy - 36) + '"/>';
    // Group the labels for the description: "Coin on 3 of 8 equal parts".
    var groups = {}, order = [];
    sectors.forEach(function (sc) { if (!(sc.label in groups)) { groups[sc.label] = 0; order.push(sc.label); } groups[sc.label] += sc.size; });
    var label = 'A spinner' + (o.name ? ' (' + o.name + ')' : '') + ' cut into ' + sectors.length + ' sectors. ' + order.map(function (l) {
      return l + ': ' + groups[l] + ' of ' + total + ' equal parts';
    }).join('; ') + '.';
    return fig(260, 250, s, label, o.caption == null ? 'Drawn to scale: bigger sectors are more likely.' : o.caption, 'small-fig');
  }

  /**
   * A bag of marbles or tiles, or a row of cards.
   * items = [{ code: 'S', name: 'Shield', count: 4 }, ...]; o = { style: 'marbles' | 'tiles' | 'cards', what: 'tiles' }
   */
  function bag(items, o) {
    o = o || {};
    var style = o.style || 'marbles', all = [];
    items.forEach(function (it) { for (var i = 0; i < it.count; i++) all.push(it); });
    var n = all.length, per = style === 'cards' ? Math.min(8, n) : Math.min(6, Math.ceil(Math.sqrt(n * 1.6)));
    var rows = Math.ceil(n / per), cw = style === 'cards' ? 38 : 36, chh = style === 'cards' ? 56 : 36;
    var gridW = per * cw, gridH = rows * (chh + 6);
    var W = Math.max(240, gridW + 70), H = gridH + (style === 'cards' ? 30 : 70);
    var s = '', gx = (W - gridW) / 2, gy = style === 'cards' ? 14 : 46;
    if (style !== 'cards') {
      s += '<path class="fig-bag" d="M' + n1(gx - 22) + ' 40 Q' + n1(gx - 34) + ' ' + n1(H - 8) + ' ' + n1(W / 2) + ' ' + n1(H - 6) +
        ' Q' + n1(gx + gridW + 34) + ' ' + n1(H - 8) + ' ' + n1(gx + gridW + 22) + ' 40 Z"/>' +
        '<path class="fig-line thin" fill="none" d="M' + n1(gx - 22) + ' 40 Q' + n1(W / 2) + ' 22 ' + n1(gx + gridW + 22) + ' 40"/>';
    }
    all.forEach(function (it, i) {
      var col = i % per, row = Math.floor(i / per);
      var x = gx + col * cw + cw / 2, y = gy + row * (chh + 6) + chh / 2;
      if (style === 'marbles') s += circ(x, y, 15, 'fig-item');
      else if (style === 'tiles') s += rect(x - 15, y - 15, 30, 30, 'fig-item', 4);
      else s += rect(x - 16, y - 25, 32, 50, 'fig-item', 5);
      s += txt(x, y + 1, it.code, 'middle', 'fig-item-text');
    });
    var what = o.what || style;
    var label = (style === 'cards' ? 'A row of ' + n + ' ' + what + ' face up: ' : 'A bag with ' + n + ' ' + what + ': ') +
      items.map(function (it) { return it.count + ' ' + it.name + ' (' + it.code + ')'; }).join(', ') + '.';
    var key = items.map(function (it) { return '<strong>' + esc(it.code) + '</strong> = ' + esc(it.name) + ' (' + it.count + ')'; }).join(' · ');
    return fig(W, H, s, label, key, 'small-fig');
  }

  /**
   * All 36 outcomes for two dice. o = { show: 'sum' | 'pair', mark: function (a, b) → true to circle that cell }.
   * Rows are Die 1, columns are Die 2.
   */
  function dice(o) {
    o = o || {};
    var c = 38, x0 = 56, y0 = 50, s = '', marked = 0;
    s += txt(x0 + 3 * c, 14, 'Die 2 →', 'middle', 'fig-label small fig-given') + txt(4, y0 - 12, 'Die 1 ↓', 'start', 'fig-label small fig-given');
    for (var k = 1; k <= 6; k++) {
      s += txt(x0 + (k - 0.5) * c, y0 - 12, String(k), 'middle', 'fig-label small') + txt(x0 - 14, y0 + (k - 0.5) * c, String(k), 'middle', 'fig-label small');
    }
    for (var a = 1; a <= 6; a++) {
      for (var b = 1; b <= 6; b++) {
        var x = x0 + (b - 1) * c, y = y0 + (a - 1) * c, on = o.mark && o.mark(a, b);
        s += rect(x, y, c, c, on ? 'fig-cell on' : 'fig-cell');
        if (on) { s += circ(x + c / 2, y + c / 2, 14, 'fig-ring'); marked++; }
        s += txt(x + c / 2, y + c / 2 + 1, o.show === 'pair' ? a + ',' + b : String(a + b), 'middle', o.show === 'pair' ? 'fig-cell-text tiny' : 'fig-cell-text');
      }
    }
    var label = 'A 6 by 6 grid of all 36 outcomes for rolling two dice. Rows are Die 1 (1 to 6), columns are Die 2 (1 to 6). Each cell shows ' +
      (o.show === 'pair' ? 'the pair of numbers rolled' : 'the sum of the two dice') + '.' + (o.mark ? ' ' + marked + ' cells are circled.' : '');
    return fig(x0 + 6 * c + 12, y0 + 6 * c + 10, s, label, o.caption, 'grid-fig');
  }

  U.fig = { venn2: venn2, venn3: venn3, tree: tree, spinner: spinner, bag: bag, dice: dice };
})();
