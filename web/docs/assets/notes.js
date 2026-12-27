/* Highlights and notes.
   Select words in a reading: a small box offers four colours and a note. Click a
   highlight to read or change its note, change its colour, or remove it.
   Everything is kept in this browser, on this computer, and sent nowhere.

   A highlight is remembered by its verse (v12) or its place on the page (c30)
   and by its words, not by where it sits in the HTML. So it stays on the same
   words in split view or line by line, in larivaar, and in any typeface, and
   it is found again if the page is edited around it.

   It is painted with the browser's own highlighter (CSS.highlights), which
   leaves the page's HTML alone. A browser without one gets no highlights. */
window.SIKHLIT_NOTES = (function () {
  'use strict';

  var KEY = 'sikhlit.notes.v1', SHOW = 'sikhlit.notes.show', LASTC = 'sikhlit.notes.colour';
  var COLOURS = [['yellow', 'Yellow'], ['green', 'Green'], ['blue', 'Blue'], ['pink', 'Pink']];
  var can = !!(window.CSS && CSS.highlights && window.Highlight) && !document.querySelector('.idx');

  function read(k, none) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? none : v; } catch (e) { return none; }
  }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function all() { return read(KEY, []); }
  function mine() { return all().filter(function (m) { return m.path === location.pathname; }); }
  function shown() { return read(SHOW, true); }

  function article() { return document.querySelector('article.md-content__inner'); }
  function parts() {
    return [].slice.call(article().children).filter(function (e) {
      return !e.matches('hr, button, audio, script, style, .rdr-notes, .rdr-next, .footnote, .md-source-file');
    });
  }

  /* ------------------------------------------------- the words of a block */

  /* Letters and numbers only, without accents, so that no setting changes them. */
  var DROP = /[^\p{L}\p{N}\u0A00-\u0A7F\u0964\u0965]/gu;
  function core(c) { return c.normalize('NFD').replace(DROP, ''); }

  /* Every character a block shows, in order: { c, n, node, a, b, box }. Line by
     line, the Gurmukhi is taken first and then the English, as in split view. */
  function chars(block) {
    var on = document.body.classList;
    var lines = on.contains('rdr-layout-lines') || (on.contains('rdr-layout-para') && block.classList.contains('rdr-prose'));
    var hosts = [block];
    if (block.classList.contains('rdr-verse')) {
      hosts = lines ? [].concat([].slice.call(block.querySelectorAll('.rdr-v-lines .rdr-pg')),
                                [].slice.call(block.querySelectorAll('.rdr-v-lines .rdr-pe')))
                    : [].slice.call(block.querySelectorAll('.rdr-v-split'));
    }
    var out = [];
    hosts.forEach(function (h) {
      var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), node;
      while ((node = w.nextNode())) {
        var up = node.parentNode;
        if (up.closest('sup, .headerlink')) continue;
        var box = up.closest('p, li, h1, h2, h3, h4, h5, h6') || h;
        if (up.classList.contains('rdr-akhar')) {
          /* An older font: its letters do not line up one to one, so take the word. */
          up.getAttribute('data-gm').split('').forEach(function (c) {
            out.push({ c: c, n: core(c), node: node, a: 0, b: node.length, box: box, word: true });
          });
        } else {
          for (var i = 0; i < node.length; i++) {
            var c = node.nodeValue[i];
            out.push({ c: c, n: core(c), node: node, a: i, b: i + 1, box: box });
          }
        }
      }
    });
    return out;
  }

  function idOf(block, i) {
    var n = block.classList.contains('rdr-verse') && window.SIKHLIT_BOOKMARKS.verseNo(block);
    return n ? 'v' + n : 'c' + i;
  }

  /* Where a piece's words are in a list of characters: [first, last]. */
  function locate(list, words, nth) {
    var text = '', at = [];
    list.forEach(function (u, i) { for (var k = 0; k < u.n.length; k++) at.push(i); text += u.n; });
    var p = -1;
    for (var k = 0; k <= nth; k++) {
      var q = text.indexOf(words, p + 1);
      if (q < 0) break;
      p = q;
    }
    return p < 0 ? null : [at[p], at[p + words.length - 1]];
  }

  function rangesOf(list) {
    var out = [], r = null, last = null;
    list.forEach(function (u) {
      if (!r || u.box !== last.box) { r = document.createRange(); r.setStart(u.node, u.a); out.push(r); }
      r.setEnd(u.node, u.b);
      last = u;
    });
    return out;
  }

  /* ------------------------------------------------------------ painting */

  var live = [];                             /* { t, ranges } */

  function paint() {
    if (!can) return;
    COLOURS.forEach(function (c) { CSS.highlights.delete('note-' + c[0]); });
    CSS.highlights.delete('note-has');
    live = [];
    var marks = shown() ? mine() : [];
    if (!marks.length) return;
    var blocks = parts(), ids = blocks.map(idOf), cache = [];
    function text(i) { return cache[i] || (cache[i] = chars(blocks[i])); }
    var by = {}, has = [];
    marks.forEach(function (m) {
      var ranges = [];
      m.parts.forEach(function (p) {
        /* Its own block first; if the page has changed, any block with the words. */
        var order = ids.map(function (id, i) { return i; }).filter(function (i) { return ids[i] === p.id; });
        order = order.concat(ids.map(function (id, i) { return i; }).filter(function (i) { return ids[i] !== p.id; }));
        for (var k = 0; k < order.length; k++) {
          var list = text(order[k]), hit = locate(list, p.words, ids[order[k]] === p.id ? p.nth : 0);
          if (hit) { ranges = ranges.concat(rangesOf(list.slice(hit[0], hit[1] + 1))); break; }
        }
      });
      live.push({ t: m.t, ranges: ranges });
      by[m.colour] = (by[m.colour] || []).concat(ranges);
      if (m.note) has = has.concat(ranges);
    });
    function put(name, ranges) {
      if (!ranges || !ranges.length) return;
      var h = new Highlight();
      ranges.forEach(function (r) { h.add(r); });
      CSS.highlights.set(name, h);
    }
    COLOURS.forEach(function (c) { put('note-' + c[0], by[c[0]]); });
    put('note-has', has);
  }

  var soon = 0;
  function repaint() {
    if (!can || soon) return;
    soon = requestAnimationFrame(function () { soon = 0; paint(); });
  }

  /* -------------------------------------------------------------- making */

  function heading(tag) {
    var h = article().querySelector(tag);
    if (!h) return '';
    return chars(h).map(function (u) { return u.c; }).join('').trim();
  }

  /* The chosen words, as { parts, quote, verse }, or null. */
  function picked(range) {
    var found = { parts: [], quote: '', verse: '' };
    parts().forEach(function (block, i) {
      if (!range.intersectsNode(block)) return;
      var list = chars(block), run = [];
      function inside(u) {
        if (!range.intersectsNode(u.node)) return false;
        if (u.word) {
          return !(range.endContainer === u.node && range.endOffset === 0) &&
                 !(range.startContainer === u.node && range.startOffset === u.node.length);
        }
        return range.comparePoint(u.node, u.a) >= 0 && range.comparePoint(u.node, u.b) <= 0;
      }
      function close(start) {
        var words = run.map(function (u) { return u.n; }).join('');
        if (words) {
          var id = idOf(block, i), nth = 0, hit;
          while ((hit = locate(list, words, nth)) && hit[0] < start) {
            var next = locate(list, words, nth + 1);
            if (!next || next[0] === hit[0]) break;
            nth++;
          }
          found.parts.push({ id: id, words: words, nth: nth });
          if (id[0] === 'v' && !found.verse) found.verse = id.slice(1);
          var box = null;
          run.forEach(function (u) {
            if (box && u.box !== box) found.quote += ' ';
            box = u.box;
            found.quote += u.c;
          });
          found.quote += ' ';
        }
        run = [];
      }
      var first = 0;
      list.forEach(function (u, k) {
        if (!inside(u)) { if (run.length) close(first); return; }
        if (!run.length && !u.n) return;       /* start on a letter */
        if (!run.length) first = k;
        run.push(u);
      });
      if (run.length) close(first);
    });
    found.quote = found.quote.replace(/\s+/g, ' ').trim();
    return found.parts.length ? found : null;
  }

  function change(t, f) {
    var ok = write(KEY, all().map(function (m) { return m.t === t ? f(m) : m; }).filter(Boolean));
    paint();
    refresh();
    return ok;
  }

  function add(p, colour) {
    var m = { t: Date.now(), path: location.pathname, page: heading('h1'), title: heading('h2'),
              verse: p.verse, parts: p.parts, quote: p.quote, colour: colour, note: '' };
    var ok = write(KEY, all().concat(m));
    write(LASTC, colour);
    paint();
    refresh();
    return ok ? m : null;
  }

  /* ------------------------------------------------------------- the box */

  var pop = null, held = null;

  function closePop() { if (pop) { pop.remove(); pop = null; held = null; } }

  function openPop(rect, mark, choice) {
    closePop();
    held = choice || null;
    pop = document.createElement('div');
    pop.className = 'nt-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', mark ? 'Highlight' : 'Highlight these words');
    var rowEl = document.createElement('div');
    rowEl.className = 'nt-row';
    COLOURS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nt-dot nt-' + c[0];
      b.title = c[1];
      b.setAttribute('aria-label', c[1]);
      if (mark) b.setAttribute('aria-pressed', String(mark.colour === c[0]));
      b.addEventListener('click', function () {
        if (mark) {
          mark.colour = c[0];
          write(LASTC, c[0]);
          change(mark.t, function (m) { m.colour = c[0]; return m; });
          rowEl.querySelectorAll('.nt-dot').forEach(function (d) { d.setAttribute('aria-pressed', String(d === b)); });
          return;
        }
        add(held, c[0]);
        getSelection().removeAllRanges();
        closePop();
      });
      rowEl.appendChild(b);
    });
    var act = document.createElement('button');
    act.type = 'button';
    act.className = 'nt-act';
    act.textContent = mark ? 'Remove' : 'Note';
    act.addEventListener('click', function () {
      if (mark) { change(mark.t, function () { return null; }); closePop(); return; }
      var m = add(held, read(LASTC, 'yellow'));
      getSelection().removeAllRanges();
      if (m) openPop(rect, m);
    });
    rowEl.appendChild(act);
    pop.appendChild(rowEl);
    if (mark) {
      var box = document.createElement('textarea');
      box.rows = 3;
      box.placeholder = 'Write a note';
      box.setAttribute('aria-label', 'Note');
      box.value = mark.note || '';
      box.addEventListener('input', function () { change(mark.t, function (m) { m.note = box.value; return m; }); });
      pop.appendChild(box);
    }
    document.body.appendChild(pop);
    /* Above the words; below them on a touch screen, whose own menu sits above. */
    var h = pop.offsetHeight, w = pop.offsetWidth, foot = window.innerHeight - 60;
    var above = rect.top - h - 10, below = rect.bottom + 14;
    var touch = window.matchMedia('(pointer: coarse)').matches;
    var top = touch ? (below + h < foot ? below : above) : (above > 8 ? above : below);
    pop.style.top = Math.max(8, Math.min(top, foot - h)) + 'px';
    pop.style.left = Math.max(8, Math.min(rect.left + rect.width / 2 - w / 2, window.innerWidth - w - 8)) + 'px';
    if (mark && !touch) pop.querySelector('textarea').focus({ preventScroll: true });
  }

  function start() {
    if (!can) return;
    var down = false, wait;
    function look() {
      if (down || (pop && pop.contains(document.activeElement))) return;
      var s = getSelection();
      if (!s.rangeCount || s.isCollapsed) { if (held) closePop(); return; }
      var r = s.getRangeAt(0), host = article();
      if (!host.contains(r.commonAncestorContainer)) return;
      var p = picked(r);
      if (p) openPop(r.getBoundingClientRect(), null, p);
    }
    function later() { clearTimeout(wait); wait = setTimeout(look, 200); }
    document.addEventListener('selectionchange', later);
    document.addEventListener('pointerdown', function (e) {
      if (pop && pop.contains(e.target)) return;
      down = true;
      closePop();
    });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      document.addEventListener(t, function (e) {
        if (pop && pop.contains(e.target)) return;
        down = false; later();
      });
    });
    /* Choosing a colour must not lose the chosen words. */
    document.addEventListener('mousedown', function (e) {
      if (pop && pop.contains(e.target) && e.target.tagName !== 'TEXTAREA') e.preventDefault();
    });
    window.addEventListener('scroll', function () { if (held) closePop(); }, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (!pop) return;
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); getSelection().removeAllRanges(); closePop(); }
      else if (!pop.contains(e.target)) closePop();
    }, true);
    article().addEventListener('click', function (e) {
      if (e.target.closest('a, button, input, audio') || !getSelection().isCollapsed) return;
      for (var i = live.length - 1; i >= 0; i--) {
        for (var j = 0; j < live[i].ranges.length; j++) {
          var rects = live[i].ranges[j].getClientRects();
          for (var k = 0; k < rects.length; k++) {
            var q = rects[k];
            if (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) continue;
            openPop(q, mine().filter(function (m) { return m.t === live[i].t; })[0]);
            return;
          }
        }
      }
    });
    document.addEventListener('sikhlit:text', repaint);
    paint();
    function fromLink() {
      var m = /^#note-(\d+)$/.exec(location.hash);
      if (m) go(+m[1]);
    }
    window.addEventListener('hashchange', fromLink);
    fromLink();
    if (/^#note-/.test(location.hash) && document.fonts) document.fonts.ready.then(fromLink);
  }

  function go(t) {
    var hit = live.filter(function (x) { return x.t === t; })[0];
    if (!hit || !hit.ranges.length) return;
    var e = hit.ranges[0].startContainer.parentNode;
    var block = parts().filter(function (b) { return b.contains(e); })[0];
    if (block) window.SIKHLIT_READER.go(block);
  }

  /* ------------------------------------------- the list, in the settings */

  var refresh = function () {};

  function where(m) { return m.page + (m.verse ? ', verse ' + m.verse : ''); }

  function asText(list) {
    var page = null;
    return list.map(function (m) {
      var head = m.page + (m.title ? ' \u2014 ' + m.title : ''), out = '';
      if (head !== page) out = (page ? '\n' : '') + head + '\n';
      page = head;
      return out + '\n' + (m.verse ? 'Verse ' + m.verse + ': ' : '') + '\u201c' + m.quote + '\u201d\n' + (m.note ? m.note + '\n' : '');
    }).join('');
  }

  function ordered(list) {
    return list.slice().sort(function (a, b) { return a.path < b.path ? -1 : a.path > b.path ? 1 : a.t - b.t; });
  }

  /* On a reading, its own highlights; on the index pages, all of them. */
  function panel(done) {
    var index = !!document.querySelector('.idx');
    if (!can && !index) return null;
    var box = document.createElement('div');
    box.className = 'nt-list';
    refresh = function () {
      box.textContent = '';
      var list = index ? ordered(all()) : mine().sort(function (a, b) {
        function y(m) { var h = live.filter(function (x) { return x.t === m.t; })[0]; return h && h.ranges[0] ? h.ranges[0] : null; }
        var p = y(a), q = y(b);
        return p && q ? p.compareBoundaryPoints(Range.START_TO_START, q) : a.t - b.t;
      });
      if (!list.length) {
        var none = document.createElement('p');
        none.className = 'rdr-note';
        none.textContent = index ? 'No highlights yet. Select words in a reading to make one.'
                                 : 'Select words in the reading to highlight them or write a note.';
        box.appendChild(none);
      }
      list.forEach(function (m) {
        var a = document.createElement('a');
        a.className = 'nt-item nt-' + m.colour;
        a.href = m.path + '#note-' + m.t;
        var q = document.createElement('span'), at = document.createElement('small');
        at.textContent = index ? where(m) : m.verse ? 'Verse ' + m.verse : '';
        q.textContent = m.quote.length > 90 ? m.quote.slice(0, 88).trim() + '\u2026' : m.quote;
        if (at.textContent) a.appendChild(at);
        a.appendChild(q);
        if (m.note) { var n = document.createElement('b'); n.textContent = m.note; a.appendChild(n); }
        a.addEventListener('click', function (e) {
          if (m.path !== location.pathname) return;
          e.preventDefault();
          go(m.t);
          if (done) done();
        });
        box.appendChild(a);
      });
      if (all().length) {
        var copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'rdr-reset';
        copy.textContent = 'Copy all my notes';
        copy.addEventListener('click', function () {
          navigator.clipboard.writeText(asText(ordered(all()))).then(
            function () { copy.textContent = 'Copied. Paste them anywhere.'; },
            function () { copy.textContent = 'This browser did not allow copying.'; });
        });
        box.appendChild(copy);
      }
    };
    refresh();
    return box;
  }

  return {
    start: start, panel: panel, can: can, shown: shown,
    show: function (v) { write(SHOW, v); closePop(); paint(); }
  };
})();
