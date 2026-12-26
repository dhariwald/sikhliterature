/* Bookmarks and "continue reading".
   Everything is kept in this browser, on this computer, and sent nowhere.
     Reading page   B, or Bookmarks in the settings, marks the verse being read
                    (the slide, in slideshow mode); again on the same verse
                    takes the mark off. The last place read is kept by itself.
     Main page      lists the last place read and every bookmark. Each can be
                    given a label, such as the name of a class.
   A bookmark's link ends in #at-v12 (verse 12) or #at-p30 (the 30th block, in
   prose), so it still finds the verse if the page is edited. */
window.SIKHLIT_BOOKMARKS = (function () {
  'use strict';

  var KEY = 'sikhlit.bookmarks.v1', LAST = 'sikhlit.last.v1';

  function read(k, none) { try { return JSON.parse(localStorage.getItem(k)) || none; } catch (e) { return none; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function all() { return read(KEY, []); }

  /* ------------------------------------------------------- reading pages */

  /* The verse number a block ends with, English (12) or Gurmukhi ॥੧੨॥. */
  function verseNo(el) {
    if (!el.classList.contains('rdr-verse')) return null;
    var ps = el.querySelectorAll('.rdr-v-split > p'), en = ps[ps.length - 1].textContent;
    var m = /\((\d+)\)[\s\d]*$/.exec(en);
    return m ? m[1] : null;
  }

  function idOf(el) {
    var n = verseNo(el), list = R().blocks();
    if (n) {
      /* Some pages count from 1 more than once: then the number is no guide. */
      var same = list.filter(function (b) { return verseNo(b) === n; });
      if (same.length === 1) return 'v' + n;
    }
    return 'p' + list.indexOf(el);
  }

  function find(id) {
    var list = R().blocks();
    if (id[0] === 'p') return list[+id.slice(1)];
    return list.filter(function (b) { return verseNo(b) === id.slice(1); })[0];
  }

  function R() { return window.SIKHLIT_READER; }

  function heading(tag) {
    var h = document.querySelector('article ' + tag);
    if (!h) return '';
    var c = h.cloneNode(true);
    c.querySelectorAll('.headerlink, sup').forEach(function (x) { x.remove(); });
    c.querySelectorAll('.rdr-akhar').forEach(function (x) { x.textContent = x.getAttribute('data-gm'); });
    return c.textContent.trim();
  }

  function place(el) {
    var n = verseNo(el), words = '';
    if (!n) {
      var c = el.cloneNode(true);
      c.querySelectorAll('sup').forEach(function (x) { x.remove(); });
      words = c.textContent.trim().split(/\s+/).slice(0, 7).join(' ') + '\u2026';
    }
    return { path: location.pathname, id: idOf(el), page: heading('h1'), title: heading('h2'),
             at: n ? 'verse ' + n : '\u201c' + words + '\u201d', label: '', t: Date.now() };
  }

  function isHere(b, id) { return b.path === location.pathname && b.id === id; }

  function paint() {
    document.querySelectorAll('.bm-on').forEach(function (e) { e.classList.remove('bm-on'); });
    all().forEach(function (b) {
      var el = b.path === location.pathname && find(b.id);
      if (el) el.classList.add('bm-on');
    });
    lists.forEach(function (f) { f(); });
  }

  var toast, timer;
  function say(text) {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'bm-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(function () { toast.hidden = true; }, 1800);
  }

  function toggle() {
    var el = R().here();
    if (!el) return;
    var p = place(el), list = all();
    var rest = list.filter(function (b) { return !isHere(b, p.id); });
    var off = rest.length < list.length;
    write(KEY, off ? rest : [p].concat(list));
    say((off ? 'Bookmark removed: ' : 'Bookmarked: ') + p.at);
    paint();
  }

  function start() {
    var m = /^#at-([vp]\d+)$/.exec(location.hash), saveSoon;
    function jump(id) { var el = find(id); if (el) R().go(el); }
    if (m) {
      jump(m[1]);
      /* The page settles as its typefaces arrive. */
      if (document.fonts) document.fonts.ready.then(function () { jump(m[1]); });
    }
    window.addEventListener('hashchange', function () {
      var h = /^#at-([vp]\d+)$/.exec(location.hash);
      if (h) jump(h[1]);
    });
    window.addEventListener('keydown', function (e) {
      if (e.key !== 'b' && e.key !== 'B' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.matches && e.target.matches('input, select, textarea, [contenteditable]')) return;
      e.preventDefault();
      toggle();
    });
    function keep() {
      clearTimeout(saveSoon);
      saveSoon = setTimeout(function () {
        var el = R().here();
        if (el) write(LAST, place(el));
      }, 600);
    }
    ['scroll', 'keydown', 'click'].forEach(function (t) { window.addEventListener(t, keep, { passive: true }); });
    keep();
    paint();
  }

  /* --------------------------------------------------------------- lists */

  var lists = [];

  function rowFor(b, editable) {
    var d = document.createElement('div');
    d.className = 'bm-row';
    var a = document.createElement('a');
    a.href = b.path + '#at-' + b.id;
    a.textContent = b.page + ', ' + b.at;
    if (b.title) {
      var s = document.createElement('span');
      s.textContent = b.title;
      a.appendChild(s);
    }
    d.appendChild(a);
    if (!editable) return d;
    function change(f) {
      write(KEY, all().map(function (x) { return x.path === b.path && x.id === b.id ? f(x) : x; }).filter(Boolean));
    }
    var i = document.createElement('input');
    i.type = 'text';
    i.placeholder = 'Label';
    i.setAttribute('aria-label', 'Label for this bookmark');
    i.maxLength = 40;
    i.value = b.label || '';
    i.addEventListener('input', function () { change(function (x) { x.label = i.value; return x; }); });
    var x = document.createElement('button');
    x.type = 'button';
    x.textContent = '\u00d7';
    x.title = 'Remove bookmark';
    x.setAttribute('aria-label', 'Remove bookmark');
    x.addEventListener('click', function (e) {
      e.stopPropagation();
      change(function () { return null; });
      if (R() && !document.querySelector('.idx')) paint(); else lists.forEach(function (f) { f(); });
    });
    d.appendChild(i);
    d.appendChild(x);
    return d;
  }

  /* The list in the settings. */
  function panel() {
    var box = document.createElement('div');
    box.className = 'bm-list';
    lists.push(function () {
      box.textContent = '';
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = 'Bookmark this place <kbd>B</kbd>';
      b.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
      box.appendChild(b);
      all().forEach(function (x) { box.appendChild(rowFor(x, true)); });
    });
    lists[lists.length - 1]();
    return box;
  }

  /* The main page. */
  function home() {
    var idx = document.querySelector('.idx-home');
    if (!idx) return;
    var box = document.createElement('div');
    box.className = 'bm-list bm-home';
    idx.parentNode.insertBefore(box, idx);
    lists.push(function () {
      box.textContent = '';
      function part(title, rows) {
        if (!rows.length) return;
        var h = document.createElement('h2');
        h.textContent = title;
        box.appendChild(h);
        rows.forEach(function (r) { box.appendChild(r); });
      }
      var last = read(LAST, null);
      part('Continue reading', last ? [rowFor(last, false)] : []);
      part('Bookmarks', all().map(function (b) { return rowFor(b, true); }));
      box.hidden = !box.firstChild;
    });
    lists[lists.length - 1]();
  }
  home();

  return { panel: panel, start: start, verseNo: verseNo };
})();
