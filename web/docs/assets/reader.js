/* Reader mode.
   A small e-reader laid over the page: typeface, size, measure, leading,
   alignment, page tint, collapsible sidebars, and a slide-at-a-time
   slideshow mode. Everything is remembered in the browser; nothing is sent
   anywhere and nothing is needed from the network except the webfonts the
   reader actually picks. */
(function () {
  'use strict';

  var KEY = 'sikhlit.reader.v1';
  var POS = 'sikhlit.pos.';
  var root = document.documentElement;
  var G = window.SIKHLIT_GURMUKHI;

  /* ---------------------------------------------------------------- fonts */

  var FONTS = [
    { id: 'lora',        name: 'Lora',                      family: 'Lora',
      v2: 'Lora:ital,wght@0,400;0,600;1,400;1,600', v1: 'Lora:400,400i,700,700i' },
    { id: 'literata',    name: 'Literata  ·  Play Books',   family: 'Literata',
      v2: 'Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400;1,7..72,600', v1: 'Literata:400,400i,700,700i' },
    { id: 'garamond',    name: 'EB Garamond',               family: 'EB Garamond',
      v2: 'EB+Garamond:ital,wght@0,400;0,600;1,400;1,600', v1: 'EB+Garamond:400,400i,700,700i' },
    { id: 'goudy',       name: 'Sorts Mill Goudy',          family: 'Sorts Mill Goudy',
      v2: 'Sorts+Mill+Goudy:ital@0;1', v1: 'Sorts+Mill+Goudy:400,400i' },
    { id: 'crimson',     name: 'Crimson Pro',               family: 'Crimson Pro',
      v2: 'Crimson+Pro:ital,wght@0,400;0,600;1,400;1,600', v1: 'Crimson+Pro:400,400i,700,700i' },
    { id: 'newsreader',  name: 'Newsreader',                family: 'Newsreader',
      v2: 'Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400;1,6..72,600', v1: 'Newsreader:400,400i,700,700i' },
    { id: 'sourceserif', name: 'Source Serif',              family: 'Source Serif 4',
      v2: 'Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400;1,8..60,600', v1: 'Source+Serif+4:400,400i,700,700i' },
    { id: 'baskerville', name: 'Libre Baskerville',         family: 'Libre Baskerville',
      v2: 'Libre+Baskerville:ital,wght@0,400;0,700;1,400', v1: 'Libre+Baskerville:400,400i,700' },
    { id: 'georgia',     name: 'Georgia  ·  no download',   family: 'Georgia' },
    { id: 'inter',       name: 'Inter  ·  sans',            family: 'Inter', sans: true,
      v2: 'Inter:ital,opsz,wght@0,14..32,400;0,14..32,600;1,14..32,400;1,14..32,600', v1: 'Inter:400,400i,700,700i' },
    { id: 'atkinson',    name: 'Atkinson Hyperlegible  ·  sans', family: 'Atkinson Hyperlegible', sans: true,
      v2: 'Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400;1,700', v1: 'Atkinson+Hyperlegible:400,400i,700,700i' },
    { id: 'system',      name: 'System sans  ·  no download', family: 'system-ui', sans: true, bare: true }
  ];

  /* Gurmukhi typefaces. Latin text always uses the typeface above; Gurmukhi
     letters fall through to whichever of these is chosen. Fonts uploaded to
     docs/assets/fonts/ are appended automatically (see gurmukhi-fonts.js). */
  var GM_FONTS = [
    { id: 'noto-serif',  name: 'Noto Serif Gurmukhi',  family: 'Noto Serif Gurmukhi',
      v2: 'Noto+Serif+Gurmukhi:wght@400;600', v1: 'Noto+Serif+Gurmukhi:400,600' },
    { id: 'noto-sans',   name: 'Noto Sans Gurmukhi',   family: 'Noto Sans Gurmukhi',
      v2: 'Noto+Sans+Gurmukhi:wght@400;600', v1: 'Noto+Sans+Gurmukhi:400,600' },
    { id: 'anek',        name: 'Anek Gurmukhi',        family: 'Anek Gurmukhi',
      v2: 'Anek+Gurmukhi:wght@400;600', v1: 'Anek+Gurmukhi:400,600' },
    { id: 'mukta',       name: 'Mukta Mahee',          family: 'Mukta Mahee',
      v2: 'Mukta+Mahee:wght@400;600', v1: 'Mukta+Mahee:400,600' },
    { id: 'baloo',       name: 'Baloo Paaji 2',        family: 'Baloo Paaji 2',
      v2: 'Baloo+Paaji+2:wght@400;600', v1: 'Baloo+Paaji+2:400,600' }
  ].concat(window.SIKHLIT_FONTS || []);

  var loaded = {};

  function loadFont(f) {
    if (loaded[f.id]) return;
    if (f.faces) {                       /* a font file hosted on this site */
      loaded[f.id] = true;
      var css = '';
      f.faces.forEach(function (x) {
        css += '@font-face{font-family:"' + f.family + '";src:url("' + x.url + '");' +
               'font-weight:' + x.weight + ';font-style:' + x.style + ';font-display:swap;}';
      });
      var st = document.createElement('style');
      st.textContent = css;
      document.head.appendChild(st);
      return;
    }
    if (!f.v2) return;
    loaded[f.id] = true;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=' + f.v2 + '&display=swap';
    /* Google's v2 endpoint is strict about axis names. If it refuses the
       request, fall back to the older, laxer endpoint before giving up. */
    link.onerror = function () {
      if (!f.v1) return;
      var alt = document.createElement('link');
      alt.rel = 'stylesheet';
      alt.href = 'https://fonts.googleapis.com/css?family=' + f.v1 + '&display=swap';
      document.head.appendChild(alt);
    };
    document.head.appendChild(link);
  }

  function stack(f, g) {
    var gm = (g.ascii ? '' : '"' + g.family + '", ') + '"Noto Serif Gurmukhi"';
    var tail = f.sans
      ? gm + ', system-ui, -apple-system, "Segoe UI", sans-serif'
      : gm + ', Georgia, serif';
    return (f.bare ? f.family : '"' + f.family + '"') + ', ' + tail;
  }

  function fontById(id) {
    for (var i = 0; i < FONTS.length; i++) if (FONTS[i].id === id) return FONTS[i];
    return FONTS[0];
  }

  function gmFontById(id) {
    for (var i = 0; i < GM_FONTS.length; i++) if (GM_FONTS[i].id === id) return GM_FONTS[i];
    return GM_FONTS[0];
  }

  /* -------------------------------------------------------------- settings */

  var DEFAULTS = {
    font: 'lora',
    gmfont: 'noto-serif',
    gurmukhi: true,  // show the Gurmukhi text
    gmscale: 100,    // Gurmukhi verses, per cent of the text size
    larivaar: false, // close the gaps between the words of a verse
    assist: false,   // larivaar: colour every other word
    english: true,   // show the English of verses and Gurbani quotes
    translit: true,  // show the transliteration in Gurbani quotes
    marks: true,     // long vowels and dots on romanised words (sākhī / sakhi)
    join: 6,         // split view: a chhand averaging this many words a line or
                     // fewer has its lines set two by two (0 = never)
    accent: '',      // '' = the site's orange, otherwise #rrggbb
    pspace: 100,     // space between paragraphs and verses, per cent
    speed: 30,       // auto-scroll, pixels a second
    layout: 'split', // split | lines   -- how a verse is laid out
    perslide: 'verse', // verse | line  -- slideshow, line-by-line layout only
    build: false,    // slideshow, 1 verse per slide: reveal the lines one at a time
    wheel: false,    // slideshow: the mouse wheel changes slide
    scale: 100,      // per cent
    measure: 42,     // rem
    leading: 185,    // hundredths
    align: 'left',
    tint: true,      // light tint behind quotations and question blocks
    center: false,   // centre Gurbani quotations
    theme: 'auto',   // auto | day | sepia | night
    nav: true,
    toc: true,
    para: false
  };

  var S = load();

  function load() {
    var out = {}, k;
    for (k in DEFAULTS) out[k] = DEFAULTS[k];
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      for (k in DEFAULTS) if (raw[k] !== undefined && raw[k] !== null) out[k] = raw[k];
    } catch (e) { /* private mode, blocked storage — defaults are fine */ }
    return out;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }

  function applyTheme() {
    var b = document.body;
    if (S.theme === 'auto') { b.removeAttribute('data-reader-tint'); return; }
    if (S.theme === 'sepia') {
      b.setAttribute('data-md-color-scheme', 'default');
      b.setAttribute('data-reader-tint', 'sepia');
    } else {
      b.removeAttribute('data-reader-tint');
      b.setAttribute('data-md-color-scheme', S.theme === 'night' ? 'slate' : 'default');
    }
  }

  function apply() {
    var f = fontById(S.font), g = gmFontById(S.gmfont);
    loadFont(f);
    loadFont(g);
    root.style.setProperty('--reader-stack', stack(f, g));
    root.style.setProperty('--reader-gm', (g.ascii ? '' : '"' + g.family + '", ') + '"Noto Serif Gurmukhi", serif');
    root.style.setProperty('--reader-gm-scale', (S.gmscale / 100).toFixed(2));
    root.style.setProperty('--reader-para', (S.pspace / 100).toFixed(2));
    root.style.setProperty('--reader-scale', (S.scale / 100).toFixed(2));
    root.style.setProperty('--reader-measure', S.measure >= 99 ? '100%' : S.measure + 'rem');
    root.style.setProperty('--reader-grid', S.measure >= 99 ? '100%' : (S.measure + 26) + 'rem');
    root.style.setProperty('--reader-leading', (S.leading / 100).toFixed(2));
    root.style.setProperty('--reader-align', S.align === 'justify' ? 'justify' : 'left');
    document.body.setAttribute('data-reader-align', S.align);
    document.body.classList.toggle('reader-no-nav', !S.nav);
    document.body.classList.toggle('reader-no-toc', !S.toc);
    document.body.classList.toggle('reader-no-gm', !S.gurmukhi);
    document.body.classList.toggle('reader-larivaar', S.larivaar);
    document.body.classList.toggle('reader-assist', S.larivaar && S.assist);
    document.body.classList.toggle('reader-no-en', !S.english);
    document.body.classList.toggle('reader-no-tr', !S.translit);
    document.body.classList.toggle('reader-no-tint', !S.tint);
    document.body.classList.toggle('reader-center-gurbani', S.center);
    document.body.classList.toggle('rdr-layout-lines', S.layout === 'lines');
    document.body.classList.toggle('rdr-one-line', S.layout === 'lines' && S.perslide === 'line');
    ['--md-accent-fg-color', '--md-typeset-a-color'].forEach(function (v) {
      if (S.accent) document.body.style.setProperty(v, S.accent);
      else document.body.style.removeProperty(v);
    });
    applyTheme();
    if (marked) { applyAkhar(g); applyMarks(); applyJoin(); }
    if (para) fitOpening();
  }

  /* The parts of the page's text that a setting rewrites. All of it waits until
     build() has worked out what is what (marked). */
  var marked = false, akhar = null, romanised = [], plain = false;

  /* A Gurbani Akhar font: put the text into its layout, but only once the font
     itself has arrived, or the page would show the bare English letters. */
  function applyAkhar(g) {
    var want = g.ascii ? g.family : null;
    if (want === akhar) return;
    akhar = want;
    var host = article();
    G.hideAkhar(host);
    if (!want) return;
    document.fonts.load('20px "' + want + '"').then(function (got) {
      if (akhar !== want || !got.length) return;
      root.style.setProperty('--reader-akhar', '"' + want + '"');
      var bold = (g.faces || []).some(function (x) { return x.weight >= 600; });
      root.style.setProperty('--reader-akhar-heavy', bold ? '0' : '.02em');
      G.showAkhar(host);
    }, function () { akhar = null; });
  }

  /* sākhī / sakhi */
  function applyMarks() {
    if (plain === !S.marks) return;
    plain = !S.marks;
    if (!romanised.length) {
      romanised = G.textNodes(article(), /[\u00C0-\u024F\u1E00-\u1EFF]/).filter(function (n) {
        return !n.parentNode.closest('.rdr-akhar');
      }).map(function (n) {
        return { n: n, full: n.nodeValue, bare: n.nodeValue.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC') };
      });
    }
    romanised.forEach(function (x) { x.n.nodeValue = plain ? x.bare : x.full; });
  }

  /* Split view: where a chhand's lines are short, set them two to a line. The
     length is judged over the whole chhand on the page, so that its verses all
     look alike; the English follows if its own lines are short enough. */
  function applyJoin() {
    var all = [].slice.call(article().querySelectorAll('.rdr-verse')), by = {};
    all.forEach(function (v) {
      var m = by[v.dataset.metre] = by[v.dataset.metre] || { g: 0, gl: 0, e: 0, el: 0 };
      m.g += +v.dataset.gw; m.gl += +v.dataset.gl; m.e += +v.dataset.ew; m.el += +v.dataset.el;
    });
    all.forEach(function (v) {
      var m = by[v.dataset.metre];
      var gm = m.g / m.gl <= S.join, en = gm && m.e / m.el <= S.join + 2;
      v.querySelectorAll('.rdr-v-split > p').forEach(function (p) {
        var isGm = p.classList.contains('rdr-gm');
        var brs = p.querySelectorAll('br.rdr-br'), on = (isGm ? gm : en) && brs.length % 2 === 1;
        brs.forEach(function (b, i) { b.classList.toggle('rdr-join', on && i % 2 === 0); });
      });
    });
  }

  /* Paint the stored settings before first paint, so nothing reflows. */
  apply();

  /* ------------------------------------------------------------ slideshow */

  var units = [], at = 0, para = false;
  var bar, count, prevBtn, nextBtn, progress;

  function article() { return document.querySelector('article.md-content__inner'); }

  /* --------------------------------------------------------------- verses
     Each verse is rebuilt into one block that holds two views of it:
       .rdr-v-split   every Gurmukhi line, then every English line
       .rdr-v-lines   a Gurmukhi line, its English, the next Gurmukhi line...
     The reader picks one with "Verse layout". The .md file may be written
     either way:
       split          a Gurmukhi paragraph, then an English paragraph
       interleaved    Gurmukhi and English lines alternating, in one
                      paragraph (backslash line breaks) or as alternating
                      one-line paragraphs
     Lines are paired when the counts allow. A Gurmukhi line that holds two
     padas (Chaupai) is halved at its middle । or ॥ if that makes the counts
     match its English. A verse that can't be paired is left exactly as
     written and shows the same in both layouts. */

  var END_GM = /\u0965\s*[\u0A66-\u0A6F]+\s*\u0965\s*$/;   /* ॥੩॥ */
  var END_EN = /\(\s*\d+\s*\)\s*$/;                         /* (3)  */

  function isGmText(t) { var s = gmShare(t); return s.g > 0 && s.g > s.l * 2; }
  function txt(nodes) { return nodes.map(function (n) { return n.textContent; }).join(''); }

  /* A paragraph's lines, as lists of nodes, split at each <br>. */
  function linesOf(p) {
    var out = [[]];
    Array.prototype.slice.call(p.childNodes).forEach(function (n) {
      if (n.nodeName === 'BR') out.push([]);
      else out[out.length - 1].push(n);
    });
    return out.filter(function (l) { return txt(l).trim(); });
  }

  /* Halve a Gurmukhi line at the । or ॥ nearest its middle. */
  function halve(line) {
    var t = txt(line).trim(), re = /[\u0964\u0965]\s+(?=[^\s\u0964\u0965\u0A66-\u0A6F])/g, m, best = -1;
    while ((m = re.exec(t))) {
      var cut = m.index + 1;
      if (best < 0 || Math.abs(cut - t.length / 2) < Math.abs(best - t.length / 2)) best = cut;
    }
    if (best < 0) return null;
    return [[document.createTextNode(t.slice(0, best).trim())],
            [document.createTextNode(t.slice(best).trim())]];
  }

  function pairUp(gm, en) {
    if (gm.length === en.length) return gm.map(function (g, i) { return [g, en[i]]; });
    var halves = [];
    for (var i = 0; i < gm.length; i++) {
      var h = halve(gm[i]);
      if (!h) return null;
      halves.push(h[0], h[1]);
    }
    if (halves.length !== en.length) return null;
    return halves.map(function (g, i) { return [g, en[i]]; });
  }

  function isPara(e) { return e && e.tagName === 'P'; }

  /* Starting at a Gurmukhi paragraph: the run of (Gurmukhi, English)
     paragraph pairs that make up one verse, ending at its verse number. */
  function verseRun(start) {
    var els = [], gm = [], en = [], pairs = [], e = start;
    while (isPara(e) && isGmText(e.textContent)) {
      var t = e.nextElementSibling;
      if (!isPara(t) || isGmText(t.textContent) || isLabel(t)) break;
      var gl = linesOf(e), tl = linesOf(t), pr = pairUp(gl, tl);
      if (!pr) break;
      els.push(e, t); gm = gm.concat(gl); en = en.concat(tl); pairs = pairs.concat(pr);
      if (END_GM.test(e.textContent) || END_EN.test(t.textContent)) break;
      e = t.nextElementSibling;
    }
    return els.length ? { els: els, gm: gm, en: en, pairs: pairs } : null;
  }

  /* One paragraph whose lines alternate Gurmukhi, English, Gurmukhi... */
  function mixedRun(p) {
    var lines = linesOf(p);
    if (lines.length < 2 || lines.length % 2) return null;
    var gm = [], en = [], pairs = [];
    for (var i = 0; i < lines.length; i += 2) {
      if (!isGmText(txt(lines[i])) || isGmText(txt(lines[i + 1]))) return null;
      gm.push(lines[i]); en.push(lines[i + 1]); pairs.push([lines[i], lines[i + 1]]);
    }
    return { els: [p], gm: gm, en: en, pairs: pairs };
  }

  function cloneLine(nodes) {
    var f = document.createDocumentFragment();
    nodes.forEach(function (n) {
      var c = n.cloneNode(true);
      if (c.nodeType === 1) {
        c.removeAttribute('id');
        c.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); });
      }
      f.appendChild(c);
    });
    return f;
  }

  function fill(p, lines) {
    lines.forEach(function (l, i) {
      if (i) {
        var br = document.createElement('br');
        br.className = 'rdr-br';
        p.appendChild(br);
        p.appendChild(document.createTextNode(' '));   /* shows if the break is closed up */
      }
      l.forEach(function (n) { p.appendChild(n); });
    });
    return p;
  }

  function makeVerse(run) {
    var v = document.createElement('div');
    v.className = 'rdr-verse';
    /* line by line: copies */
    var lines = document.createElement('div');
    lines.className = 'rdr-v-lines';
    run.pairs.forEach(function (pr) {
      var d = document.createElement('div');
      d.className = 'rdr-pair';
      var g = document.createElement('p'); g.className = 'rdr-gm rdr-pg';
      var e = document.createElement('p'); e.className = 'rdr-pe';
      g.appendChild(cloneLine(pr[0])); e.appendChild(cloneLine(pr[1]));
      d.appendChild(g); d.appendChild(e);
      lines.appendChild(d);
    });
    /* split: the original nodes, moved, so footnote anchors keep their ids */
    var split = document.createElement('div');
    split.className = 'rdr-v-split';
    var gp = fill(document.createElement('p'), run.gm); gp.className = 'rdr-gm';
    split.appendChild(gp);
    split.appendChild(fill(document.createElement('p'), run.en));
    v.appendChild(split);
    v.appendChild(lines);
    /* measured for applyJoin() */
    v.dataset.gl = run.gm.length;
    v.dataset.el = run.en.length;
    v.dataset.gw = run.gm.reduce(function (n, l) { return n + G.countWords(txt(l)); }, 0);
    v.dataset.ew = run.en.reduce(function (n, l) { return n + txt(l).trim().split(/\s+/).length; }, 0);
    return v;
  }

  function buildVerses() {
    var host = article();
    if (!host || host.dataset.versesBuilt) return;
    host.dataset.versesBuilt = '1';
    var e = host.firstElementChild, metre = '';
    while (e) {
      var run = null;
      if (isLabel(e)) { e.classList.add('rdr-metre'); metre = e.textContent.trim(); }
      if (isPara(e) && !isLabel(e)) {
        run = isGmText(e.textContent) ? verseRun(e) : (gmShare(e.textContent).g ? mixedRun(e) : null);
      }
      if (!run) { e = e.nextElementSibling; continue; }
      var after = run.els[run.els.length - 1].nextElementSibling;
      var v = makeVerse(run);
      v.dataset.metre = metre;
      host.insertBefore(v, run.els[0]);
      run.els.forEach(function (x) { x.remove(); });
      e = after;
    }
  }

  /* ------------------------------------------------------------- gurmukhi
     Marks every piece of Gurmukhi on the page so it can be hidden:
       p.rdr-gm       a whole paragraph in Gurmukhi (a verse)
       span.rdr-gml   one Gurmukhi line inside a mixed block (Sri Mukhvaak),
                      together with the line break after it
       span.rdr-gmw   a Gurmukhi word inside an English line (*Dohra* ਦੋਹਰਾ) */

  var GM = /[\u0A00-\u0A7F]/g;
  var GM_RUN = /\s?\([\u0A00-\u0A7F\u0964\u0965\s,.;:'"!?\-]*[\u0A00-\u0A7F]\)|[\u0A00-\u0A7F\u0964\u0965][\u0A00-\u0A7F\u0964\u0965\s,.;:'"!?()\-]*[\u0A00-\u0A7F\u0964\u0965]|[\u0A00-\u0A7F]/g;

  function gmShare(t) {
    var g = (t.match(GM) || []).length;
    var l = (t.match(/[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/g) || []).length;
    return { g: g, l: l };
  }

  function markGurmukhi() {
    var host = article();
    if (!host || host.dataset.gmMarked) return;
    host.dataset.gmMarked = '1';
    host.querySelectorAll('p').forEach(function (p) {
      if (p.closest('.footnote, .rdr-next')) return;
      var s = gmShare(p.textContent);
      if (!s.g) return;
      if (s.g > s.l * 2) { p.classList.add('rdr-gm'); return; }
      /* Split a mixed paragraph into its lines at each <br>. */
      var lines = [[]];
      Array.prototype.slice.call(p.childNodes).forEach(function (n) {
        lines[lines.length - 1].push(n);
        if (n.nodeName === 'BR') lines.push([]);
      });
      lines.forEach(function (nodes) {
        var text = nodes.map(function (n) { return n.textContent; }).join('');
        var ls = gmShare(text);
        if (!ls.g) return;
        if (ls.g > ls.l * 2 && nodes.length) {
          var wrap = document.createElement('span');
          wrap.className = 'rdr-gml';
          p.insertBefore(wrap, nodes[0]);
          nodes.forEach(function (n) { wrap.appendChild(n); });
          return;
        }
        nodes.forEach(function (n) { wrapRuns(n); });
      });
    });
  }

  /* A quotation holding whole lines of Gurmukhi, other than the question block
     under the titles, can be centred (the "Centre Gurbani quotes" switch). */
  function markGurbani() {
    var host = article();
    if (!host) return;
    host.querySelectorAll('blockquote').forEach(function (q) {
      var before = q.previousElementSibling;
      if (before && /^H[1-6]$/.test(before.tagName)) return;
      if (!q.querySelector('.rdr-gm, .rdr-gml')) return;
      q.classList.add('rdr-gurbani');
      /* Its other lines: transliteration (all italic) or English. */
      var seen = false;
      q.querySelectorAll('p').forEach(function (p) {
        if (p.classList.contains('quote-src')) return;
        if (p.classList.contains('rdr-gm')) { seen = true; return; }
        var lines = [[]];
        Array.prototype.slice.call(p.childNodes).forEach(function (n) {
          lines[lines.length - 1].push(n);
          if (n.nodeName === 'BR' || (n.classList && n.classList.contains('rdr-gml'))) lines.push([]);
        });
        lines.forEach(function (nodes) {
          var text = nodes.map(function (n) { return n.textContent; }).join('').trim();
          if (!text) return;
          if (nodes[0].classList && nodes[0].classList.contains('rdr-gml')) { seen = true; return; }
          if (!seen) return;
          var solid = nodes.filter(function (n) { return n.textContent.trim(); });
          var tr = solid.every(function (n) { return n.nodeName === 'EM' || n.nodeName === 'SUP'; }) &&
                   !/^The word/.test(text);
          var w = document.createElement('span');
          w.className = tr ? 'rdr-tr' : 'rdr-en';
          p.insertBefore(w, nodes[0]);
          nodes.forEach(function (n) { w.appendChild(n); });
        });
      });
    });
  }

  function wrapRuns(node) {
    if (node.nodeType === 1) {
      Array.prototype.slice.call(node.childNodes).forEach(wrapRuns);
      return;
    }
    if (node.nodeType !== 3 || !GM.test(node.nodeValue)) { GM.lastIndex = 0; return; }
    GM.lastIndex = 0;
    var t = node.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
    GM_RUN.lastIndex = 0;
    while ((m = GM_RUN.exec(t))) {
      if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
      var sp = document.createElement('span');
      sp.className = 'rdr-gmw';
      sp.textContent = m[0];
      frag.appendChild(sp);
      last = m.index + m[0].length;
    }
    if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }


  function buildUnits() {
    units = [];
    var host = article();
    if (!host) return;
    var buf = [];
    var kids = host.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      var tag = el.tagName.toLowerCase();
      if (tag === 'hr' || el.classList.contains('footnote') ||
          el.classList.contains('md-source-file') || el.classList.contains('rdr-unit-on')) {
        el.classList.remove('rdr-unit-on');
      }
      if (tag === 'hr' || el.classList.contains('footnote') || el.classList.contains('md-source-file')) continue;
      if (!el.textContent.trim()) continue;
      /* The "Notes" heading: its footnotes are not slides, so neither is it. */
      if (/^h[1-6]$/.test(tag) && /^notes?$/i.test(el.textContent.replace(/\W+$/, '').trim())) continue;
      if (el.classList.contains('rdr-verse')) {
        if (S.layout === 'lines' && S.perslide === 'line') {
          el.querySelectorAll('.rdr-pair').forEach(function (pr) { buf.push(pr); units.push(buf); buf = []; });
        } else { buf.push(el); units.push(buf); buf = []; }
        continue;
      }
      var gm = el.classList.contains('rdr-gm');
      if (gm && !S.gurmukhi) continue;       /* hidden: not a slide of its own */
      buf.push(el);
      /* Headings, metre labels and Gurmukhi verses lead into the block that
         follows them, so a verse and its translation share one slide. */
      if (!/^h[1-6]$/.test(tag) && !gm && !isLabel(el)) { units.push(buf); buf = []; }
    }
    if (buf.length) units.push(buf);
  }

  /* ---------------------------------------------------------- opening slide
     The first slide of a reading (its titles and the question block under
     them) is left up while a class walks in, so on a computer screen it is
     always shown whole: the words are set as large as they can be with
     nothing left to scroll to. "The story" and "Key lines" go in a second
     column. Phones and narrow windows keep the ordinary scrolling slide. */

  var OPEN_MIN_WIDTH = 900;                 /* px; narrower than this scrolls */

  function isOpening(unit) {
    return unit[0].tagName === 'H1' && unit[unit.length - 1].tagName === 'BLOCKQUOTE';
  }

  /* Sort the question block into its two columns, once. */
  function markOpening() {
    var host = article(), h1 = host && host.querySelector(':scope > h1');
    var q = h1 && h1.nextElementSibling;
    while (q && /^H[2-6]$/.test(q.tagName)) q = q.nextElementSibling;
    if (!q || q.tagName !== 'BLOCKQUOTE') return;
    var side = null, main = document.createElement('div');
    main.className = 'rdr-open-main';
    var into = main;
    Array.prototype.slice.call(q.children).forEach(function (c) {
      var b = c.tagName === 'P' && c.firstElementChild;
      var label = b && b.tagName === 'STRONG' ? b.textContent.trim().toLowerCase() : '';
      if (label.indexOf('big question') === 0) c.classList.add('rdr-bigq');
      if (label.indexOf('the story') === 0 && !side) {
        side = into = document.createElement('div');
        side.className = 'rdr-open-side';
      } else if (label && label.indexOf('key line') !== 0) {
        into = main;                        /* e.g. a "What happened before" box */
      }
      into.appendChild(c);
    });
    if (!side) { while (main.firstChild) q.appendChild(main.firstChild); return; }
    q.appendChild(main);
    q.appendChild(side);
    q.classList.add('rdr-open-cols');
  }

  function fitOpening() {
    var b = document.body;
    var on = para && units.length > 0 && isOpening(units[at]) && window.innerWidth >= OPEN_MIN_WIDTH;
    b.classList.toggle('rdr-opening', on);
    if (!on) return;
    var host = article(), aud = document.querySelector('.aud-bar');
    var room = window.innerHeight - bar.offsetHeight - (aud ? aud.offsetHeight : 0);
    host.style.setProperty('--open-room', room + 'px');
    var last = units[at][units[at].length - 1];
    function fits(px) {
      host.style.setProperty('--open-size', px + 'px');
      return last.getBoundingClientRect().bottom - host.getBoundingClientRect().top <= room * 0.98 && host.scrollWidth <= host.clientWidth + 1;
    }
    var lo = 8, hi = window.innerHeight * 0.05;
    if (fits(hi)) return;
    while (hi - lo > 0.25) { var mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
    fits(lo);
  }

  /* A short metre label: italics, optionally followed by the same word in
     Gurmukhi, e.g. *Dohra* or *Chaupai* ਚੌਪਈ. */
  function isLabel(el) {
    if (el.classList.contains('rdr-metre')) return true;
    if (el.tagName.toLowerCase() !== 'p') return false;
    var c = el.firstElementChild;
    if (!c || c.tagName.toLowerCase() !== 'em') return false;
    var rest = el.textContent.replace(c.textContent, '');
    return !/[A-Za-z0-9]/.test(rest) && el.textContent.trim().length < 40;
  }

  /* Lines revealed one at a time within a slide (line by line, 1 verse per
     slide, "Reveal lines one at a time"). step = how many are showing. */
  var reveal = [], step = 0;

  function building() { return S.build && S.layout === 'lines' && S.perslide === 'verse'; }

  function paintReveal() {
    reveal.forEach(function (p, k) { p.classList.toggle('rdr-hidden', k >= step); });
    paintBar();
  }

  function paintBar() {
    count.textContent = (at + 1) + ' / ' + units.length;
    prevBtn.disabled = at === 0 && step <= 1;
    var end = at === units.length - 1 && step >= reveal.length;
    var onward = end && document.querySelector('a.rdr-next');
    nextBtn.disabled = end && !onward;
    nextBtn.innerHTML = onward ? 'Next reading &#8594;' : '&#8594;';
    nextBtn.classList.toggle('rdr-onward', !!onward);
  }

  function show(i, fromEnd) {
    if (!units.length) return;
    at = Math.max(0, Math.min(units.length - 1, i));
    var host = article();
    host.querySelectorAll('.rdr-hidden').forEach(function (e) { e.classList.remove('rdr-hidden'); });
    host.querySelectorAll('.rdr-unit-on').forEach(function (e) { e.classList.remove('rdr-unit-on', 'rdr-unit-first'); });
    units[at].forEach(function (e) {
      e.classList.add('rdr-unit-on');
      var v = e.classList.contains('rdr-pair') && e.closest('.rdr-verse');
      if (v) v.classList.add('rdr-unit-on');
    });
    units[at][0].classList.add('rdr-unit-first');
    reveal = [];
    if (building()) {
      units[at].forEach(function (e) {
        if (e.classList.contains('rdr-verse')) reveal = reveal.concat([].slice.call(e.querySelectorAll('.rdr-pair')));
      });
    }
    step = reveal.length ? (fromEnd ? reveal.length : 1) : 0;
    paintReveal();
    fitOpening();
    progress.style.width = ((at + 1) / units.length * 100) + '%';
    window.scrollTo(0, 0);
    try { localStorage.setItem(POS + location.pathname, String(at)); } catch (e) {}
  }

  function forward() {
    if (step < reveal.length) { step++; paintReveal(); return; }
    if (at < units.length - 1) { show(at + 1); return; }
    var link = document.querySelector('a.rdr-next');
    if (link) {
      try { localStorage.setItem(POS + new URL(link.href).pathname, '0'); } catch (e) {}
      location.href = link.href;
    }
  }

  function back() {
    if (step > 1) { step--; paintReveal(); return; }
    if (at > 0) show(at - 1, true);
  }

  function paraAvailable() { buildUnits(); return units.length >= 3; }

  /* Rebuild the slides after a setting changes, staying on the same text. */
  function reslide() {
    if (!para) { buildUnits(); return; }
    var here = units.length ? units[at][units[at].length - 1] : null;
    var verse = here && here.closest ? here.closest('.rdr-verse') : null;
    buildUnits();
    var i = 0;
    for (var u = 0; u < units.length; u++) {
      var hit = units[u].some(function (x) {
        return x === here || (verse && (x === verse || (x.closest && x.closest('.rdr-verse') === verse)));
      });
      if (hit) { i = u; break; }
    }
    show(i);
  }

  function setPara(on) {
    if (on && !paraAvailable()) on = false;
    para = on;
    document.body.classList.toggle('rdr-para', on);
    bar.hidden = !on;
    if (on) {
      var start = 0;
      try { start = parseInt(localStorage.getItem(POS + location.pathname) || '0', 10) || 0; } catch (e) {}
      show(start);
    } else {
      var keep = units.length ? units[at][0] : null;
      article().querySelectorAll('.rdr-unit-on').forEach(function (e) { e.classList.remove('rdr-unit-on', 'rdr-unit-first'); });
      fitOpening();
      if (keep) keep.scrollIntoView({ block: 'center' });
    }
    return on;
  }

  /* --------------------------------------------------------------- places
     For bookmarks.js: which block of the page is being read, and going to one.
     A place is a verse, or in prose a paragraph. */

  function blocks() {
    return article() ? [].slice.call(article().children).filter(function (e) {
      return !/^(HR|H1|DIV|BUTTON|AUDIO)$/.test(e.tagName) && !e.matches('.rdr-metre, .rdr-gm, .rdr-next') || e.matches('.rdr-verse');
    }) : [];
  }
  function hasBlocks() { return !document.querySelector('.idx') && blocks().length > 2; }

  window.SIKHLIT_READER = {
    blocks: blocks,
    here: function () {
      var all = blocks();
      if (para) {
        for (var k = units[at].length - 1; k >= 0; k--) {
          var b = units[at][k].closest('.rdr-verse') || units[at][k];
          if (all.indexOf(b) >= 0) return b;
        }
        return null;
      }
      var line = window.innerHeight * 0.22;
      return all.filter(function (e) { return e.getBoundingClientRect().bottom > line; })[0] || all[all.length - 1];
    },
    go: function (el) {
      if (!para) {
        window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.2);
        return;
      }
      for (var u = 0; u < units.length; u++) {
        if (units[u].some(function (x) { return x === el || el.contains(x); })) { show(u); return; }
      }
    }
  };

  /* ---------------------------------------------------------------- panel */

  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  }

  function seg(name, opts, get, set) {
    var html = '<div class="rdr-seg">';
    opts.forEach(function (o) {
      html += '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>';
    });
    html += '</div>';
    var node = el(html);
    function paint() {
      node.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.v === String(get())));
      });
    }
    node.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      set(b.dataset.v);
      paint();
    });
    paint();
    node.repaint = paint;
    return node;
  }

  function row(label, value, control) {
    var r = el('<div class="rdr-row"><div class="rdr-label"><span>' + label +
              '</span><span class="rdr-val">' + (value || '') + '</span></div></div>');
    r.appendChild(control);
    return r;
  }

  function slider(min, max, step, get, set, fmt, valueNode) {
    var i = el('<input type="range" min="' + min + '" max="' + max + '" step="' + step + '">');
    i.value = get();
    i.addEventListener('input', function () {
      set(parseInt(i.value, 10));
      if (valueNode) valueNode.textContent = fmt(parseInt(i.value, 10));
    });
    i.sync = function () { i.value = get(); if (valueNode) valueNode.textContent = fmt(get()); };
    return i;
  }

  function build() {
    if (document.querySelector('.rdr-fab')) return;
    buildVerses();
    markGurmukhi();
    markGurbani();
    markOpening();
    if (article()) {
      article().querySelectorAll('p.rdr-gm, .rdr-gml').forEach(G.markWords);
      marked = true;
      apply();
    }

    /* floating buttons */
    var fab = el('<div class="rdr-fab"></div>');
    var navBtn = el('<button type="button" class="rdr-navbtn" title="Sidebars" aria-label="Toggle sidebars">' +
      '<svg viewBox="0 0 24 24"><path d="M3 5h18v2H3V5m0 6h18v2H3v-2m0 6h18v2H3v-2Z"/></svg></button>');
    var aaBtn = el('<button type="button" title="Reader settings" aria-label="Reader settings">Aa</button>');
    var hasGm = !!document.querySelector('.rdr-gm, .rdr-gml, .rdr-gmw');
    fab.appendChild(navBtn);
    fab.appendChild(aaBtn);
    document.body.appendChild(fab);

    /* slideshow furniture */
    progress = el('<div class="rdr-progress"></div>');
    bar = el('<div class="rdr-bar" hidden></div>');
    bar.appendChild(progress);
    prevBtn = el('<button type="button" aria-label="Previous slide">&#8592;</button>');
    count = el('<span class="rdr-count"></span>');
    nextBtn = el('<button type="button" aria-label="Next slide">&#8594;</button>');
    var exit = el('<button type="button" class="rdr-exit">Exit</button>');
    bar.appendChild(prevBtn); bar.appendChild(count); bar.appendChild(nextBtn); bar.appendChild(exit);
    document.body.appendChild(bar);

    /* the panel: slideshow on top, everything else in groups that fold away */
    var panel = el('<div class="rdr-panel" hidden role="dialog" aria-label="Reader settings"></div>');

    function sw(label, get, set) {
      var l = el('<label class="rdr-switch"><span>' + label + '</span><input type="checkbox"></label>');
      var box = l.querySelector('input');
      box.checked = get();
      box.addEventListener('change', function () { set(box.checked); });
      l.sync = function () { box.checked = get(); };
      return l;
    }
    /* A switch or slider that only has to store its value and repaint. */
    function plainSw(label, key) {
      return sw(label, function () { return S[key]; }, function (v) { S[key] = v; apply(); save(); });
    }
    function slideRow(label, key, min, max, step, fmt) {
      var r = row(label, fmt(S[key]), document.createComment(''));
      r.appendChild(slider(min, max, step, function () { return S[key]; },
        function (v) { S[key] = v; apply(); save(); }, fmt, r.querySelector('.rdr-val')));
      return r;
    }
    function picker(label, fonts, key, now) {
      var s = el('<select aria-label="' + label + '"></select>');
      fonts.forEach(function (f) {
        var o = document.createElement('option');
        o.value = f.id; o.textContent = f.name;
        s.appendChild(o);
      });
      s.value = now;
      s.addEventListener('change', function () { S[key] = s.value; apply(); save(); });
      return row(label, '', s);
    }
    function pct(v) { return v + '%'; }

    var OPEN = 'sikhlit.reader.open', opened;
    try { opened = JSON.parse(localStorage.getItem(OPEN) || 'null'); } catch (e) {}
    opened = opened || { Page: true };
    function group(title, items) {
      items = items.filter(Boolean);
      if (!items.length) return;
      var d = el('<details class="rdr-group"><summary>' + title + '</summary></details>');
      d.open = !!opened[title];
      d.addEventListener('toggle', function () {
        opened[title] = d.open;
        try { localStorage.setItem(OPEN, JSON.stringify(opened)); } catch (e) {}
      });
      items.forEach(function (i) { d.appendChild(i); });
      panel.appendChild(d);
    }

    /* slideshow */
    var hasVerses = !!document.querySelector('.rdr-verse');
    var hasQuotes = !!document.querySelector('.rdr-gurbani');
    var paraSw = sw('Slideshow mode', function () { return para; }, function (v) {
      var on = setPara(v);
      S.para = on; save();
      paraSw.sync();
      if (on) { stopScroll(); panel.hidden = true; }
    });
    var wheelSw = sw('Mouse wheel changes slide', function () { return S.wheel; },
      function (v) { S.wheel = v; save(); });
    wheelSw.classList.add('rdr-sub', 'rdr-desktop');
    var note = el('<p class="rdr-note">One slide at a time. Move with the arrow buttons, &#8592; &#8594;, space, a presenter clicker, or a swipe.</p>');
    panel.appendChild(paraSw);
    panel.appendChild(wheelSw);
    panel.appendChild(note);

    /* page */
    var marks = window.SIKHLIT_BOOKMARKS;
    if (marks && hasBlocks()) group('Bookmarks', [marks.panel()]);
    group('Page', [
      row('Background', '', seg('theme', [
        ['auto', 'Auto'], ['day', 'Day'], ['sepia', 'Sepia'], ['night', 'Night']
      ], function () { return S.theme; }, function (v) { S.theme = v; apply(); save(); })),
      row('Accent colour', '', accentPicker()),
      picker('Typeface', FONTS, 'font', fontById(S.font).id),
      slideRow('Text size', 'scale', 80, 300, 5, pct),
      slideRow('Page width', 'measure', 28, 99, 1, function (v) { return v >= 99 ? 'full' : v + 'rem'; }),
      slideRow('Line spacing', 'leading', 130, 260, 5, function (v) { return (v / 100).toFixed(2); }),
      slideRow('Paragraph spacing', 'pspace', 0, 300, 10, pct),
      row('Alignment', '', seg('align', [['left', 'Ragged'], ['justify', 'Justified']],
        function () { return S.align; }, function (v) { S.align = v; apply(); save(); }))
    ]);

    function accentPicker() {
      var box = el('<div class="rdr-accents"></div>');
      var any = el('<input type="color" aria-label="Any other colour" title="Any other colour">');
      function paint() {
        box.querySelectorAll('button').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.dataset.c === S.accent));
        });
        any.value = S.accent || '#ff6e42';
      }
      function pick(c) { S.accent = c; apply(); save(); paint(); }
      [['', 'Orange', '#ff6e42'], ['#d99000', 'Basanti'], ['#2f6fde', 'Blue'], ['#3f51b5', 'Indigo'],
       ['#1f8a5b', 'Green'], ['#b3261e', 'Red'], ['#8a5a2b', 'Brown'], ['#7a7a7a', 'Grey']].forEach(function (c) {
        var b = el('<button type="button" title="' + c[1] + '" aria-label="' + c[1] + '"></button>');
        b.dataset.c = c[0];
        b.style.background = c[2] || c[0];
        b.addEventListener('click', function () { pick(c[0]); });
        box.appendChild(b);
      });
      any.addEventListener('input', function () { pick(any.value); });
      box.appendChild(any);
      paint();
      return box;
    }

    /* Gurmukhi and English. One of the two always stays on. */
    function setGurmukhi(v) {
      S.gurmukhi = v;
      if (!v) S.english = true;
      apply(); save();
      gmSw.sync(); enSw.sync();
      reslide();
    }
    var gmSw = sw('Show Gurmukhi <kbd>G</kbd>', function () { return S.gurmukhi; }, setGurmukhi);
    function setLarivaar(v) {
      S.larivaar = v; apply(); save();
      lariSw.sync();
      assistSw.style.display = v ? '' : 'none';
    }
    var lariSw = sw('Larivaar <kbd>L</kbd>', function () { return S.larivaar; }, setLarivaar);
    var assistSw = plainSw('Larivaar assist: colour every other word', 'assist');
    assistSw.classList.add('rdr-sub');
    assistSw.style.display = S.larivaar ? '' : 'none';
    group('Gurmukhi', hasGm ? [
      gmSw, lariSw, assistSw,
      picker('Gurmukhi typeface', GM_FONTS, 'gmfont', gmFontById(S.gmfont).id),
      slideRow('Gurmukhi size', 'gmscale', 70, 220, 5, pct)
    ] : []);

    var enSw = sw('Show English', function () { return S.english; }, function (v) {
      S.english = v;
      if (!v && !S.gurmukhi) S.gurmukhi = true;
      apply(); save();
      gmSw.sync(); enSw.sync();
      reslide();
    });
    group('English', [
      (hasVerses || hasQuotes) && enSw,
      hasQuotes && plainSw('Transliteration in Gurbani quotes', 'translit'),
      plainSw('Accent marks (s\u0101kh\u012b, not sakhi)', 'marks')
    ]);

    /* verses and quotes */
    var layoutRow = row('Verse layout', '', seg('layout', [['split', 'Split view'], ['lines', 'Line by line']],
      function () { return S.layout; }, function (v) {
        S.layout = v; apply(); save();
        paintLayout();
        reslide();
      }));
    var joinRow = slideRow('Join short lines', 'join', 0, 10, 1,
      function (v) { return v ? 'up to ' + v + ' words' : 'off'; });
    joinRow.appendChild(el('<p class="rdr-note">Split view: a chhand whose lines average this many words or fewer is set two lines to a line.</p>'));
    var perRow = row('Slideshow', '', seg('perslide', [['verse', '1 verse per slide'], ['line', '1 line per slide']],
      function () { return S.perslide; }, function (v) {
        S.perslide = v; apply(); save();
        paintLayout();
        reslide();
      }));
    var buildSw = sw('Reveal lines one at a time', function () { return S.build; },
      function (v) { S.build = v; save(); reslide(); });
    buildSw.classList.add('rdr-sub');
    perRow.appendChild(buildSw);
    function paintLayout() {
      joinRow.style.display = S.layout === 'split' ? '' : 'none';
      perRow.style.display = S.layout === 'lines' ? '' : 'none';
      buildSw.style.display = S.perslide === 'verse' ? '' : 'none';
    }
    paintLayout();
    group('Verses and quotes', [
      hasVerses && layoutRow, hasVerses && joinRow, hasVerses && perRow,
      document.querySelector('article blockquote') && plainSw('Light tint behind quotes', 'tint'),
      hasQuotes && plainSw('Centre Gurbani quotes', 'center')
    ]);

    /* screen */
    var navSw = plainSw('Navigation sidebar', 'nav'), tocSw = plainSw('Contents sidebar', 'toc');
    navSw.classList.add('rdr-desktop');
    tocSw.classList.add('rdr-desktop');
    var scrollSw = sw('Auto-scroll', function () { return !!scrolling; }, function (v) {
      if (!v) { stopScroll(); return; }
      if (para) { setPara(false); S.para = false; save(); paraSw.sync(); }
      panel.hidden = true;
      startScroll();
    });
    var speedRow = slideRow('Auto-scroll speed', 'speed', 5, 150, 5, function (v) { return String(v); });
    speedRow.appendChild(el('<p class="rdr-note">A click, a key or the mouse wheel stops it.</p>'));
    group('Screen', document.querySelector('.idx-home') ? [scrollSw, speedRow] : [navSw, tocSw, scrollSw, speedRow]);

    /* Moves the page down at a steady pace until the reader does anything. */
    var scrolling = 0;
    function startScroll() {
      var y = window.scrollY, last = null;
      function step(t) {
        if (last !== null) {
          y += S.speed * (t - last) / 1000;
          window.scrollTo(0, y);
          if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1) { stopScroll(); return; }
        }
        last = t;
        scrolling = requestAnimationFrame(step);
      }
      scrolling = requestAnimationFrame(step);
      scrollSw.sync();
    }
    function stopScroll() {
      if (!scrolling) return;
      cancelAnimationFrame(scrolling);
      scrolling = 0;
      scrollSw.sync();
    }
    ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach(function (t) {
      window.addEventListener(t, stopScroll, { passive: true });
    });

    var reset = el('<button type="button" class="rdr-reset">Reset to defaults</button>');
    reset.addEventListener('click', function () {
      for (var k in DEFAULTS) S[k] = DEFAULTS[k];
      save();
      location.reload();
    });
    panel.appendChild(reset);

    document.body.appendChild(panel);

    aaBtn.addEventListener('click', function () {
      panel.hidden = !panel.hidden;
      aaBtn.setAttribute('aria-pressed', String(!panel.hidden));
    });
    navBtn.addEventListener('click', function () {
      var on = !(S.nav && S.toc);
      S.nav = on; S.toc = on; apply(); save();
      navSw.sync(); tocSw.sync();
      navBtn.setAttribute('aria-pressed', String(!on));
    });
    navBtn.setAttribute('aria-pressed', String(!(S.nav && S.toc)));

    document.addEventListener('click', function (e) {
      if (panel.hidden) return;
      if (e.target.closest('.rdr-panel') || e.target.closest('.rdr-fab')) return;
      panel.hidden = true;
      aaBtn.setAttribute('aria-pressed', 'false');
    });

    /* slideshow wiring */
    prevBtn.addEventListener('click', function () { back(); });
    nextBtn.addEventListener('click', forward);
    exit.addEventListener('click', function () { setPara(false); S.para = false; save(); paraSw.sync(); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { panel.hidden = true; return; }
      if (e.target.matches('input, select, textarea, [contenteditable]')) return;
      if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey && !e.altKey &&
          hasGm) {
        e.preventDefault(); setGurmukhi(!S.gurmukhi); return;
      }
      if ((e.key === 'l' || e.key === 'L') && !e.ctrlKey && !e.metaKey && !e.altKey && hasGm) {
        e.preventDefault(); setLarivaar(!S.larivaar); return;
      }
      if (!para) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault(); forward();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault(); back();
      } else if (e.key === 'Home') { e.preventDefault(); show(0); }
      else if (e.key === 'End') { e.preventDefault(); show(units.length - 1); }
      else if (e.key === 'Escape') { setPara(false); S.para = false; save(); paraSw.sync(); }
    });

    /* Mouse wheel (opt-in). A slide taller than the screen scrolls first and
       only turns over at its end. One turn per flick: a trackpad's coasting
       is ignored until the wheel has been still for a moment. */
    var wheelLock = false, wheelAcc = 0, wheelQuiet = null;
    document.addEventListener('wheel', function (e) {
      if (!para || !S.wheel || e.ctrlKey) return;
      if (e.target.closest('.rdr-panel')) return;
      var dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      if (Math.abs(dy) < Math.abs(e.deltaX)) return;
      var se = document.scrollingElement || document.documentElement;
      var atBottom = se.scrollTop + window.innerHeight >= se.scrollHeight - 2;
      var atTop = se.scrollTop <= 0;
      if ((dy > 0 && !atBottom) || (dy < 0 && !atTop)) return;
      e.preventDefault();
      clearTimeout(wheelQuiet);
      wheelQuiet = setTimeout(function () { wheelLock = false; wheelAcc = 0; }, 260);
      if (wheelLock) return;
      wheelAcc += dy;
      if (Math.abs(wheelAcc) < 40) return;
      wheelLock = true; wheelAcc = 0;
      if (dy > 0) forward(); else back();
    }, { passive: false });

    var tx = 0, ty = 0;
    document.addEventListener('touchstart', function (e) {
      if (!para || e.touches.length !== 1) return;
      tx = e.touches[0].clientX; ty = e.touches[0].clientY;
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (!para || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - tx;
      var dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) forward(); else back(); }
    }, { passive: true });

    /* The opening slide is measured, so measure again when the window changes,
       or when its words change size because a typeface has just arrived. */
    window.addEventListener('resize', function () { if (para) fitOpening(); });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        if (document.body.classList.contains('rdr-opening')) fitOpening();
      });
      article().querySelectorAll(':scope > h1, :scope > h2, :scope > h3, :scope > blockquote, .rdr-open-main > *, .rdr-open-side > *')
        .forEach(function (e) { ro.observe(e); });
    }

    /* Only offer slideshow mode where there is something to page through. */
    if (!paraAvailable()) {
      paraSw.style.display = 'none';
      wheelSw.style.display = 'none';
      note.style.display = 'none';
    } else if (S.para) {
      setPara(true);
      paraSw.sync();
    }

    if (marks && hasBlocks()) marks.start();

    /* Keep our tint in step if the theme's own day/night toggle is used. */
    new MutationObserver(function () {
      if (S.theme === 'auto') return;
      var now = document.body.getAttribute('data-md-color-scheme');
      var want = S.theme === 'night' ? 'slate' : 'default';
      if (now !== want) {
        S.theme = now === 'slate' ? 'night' : 'day';
        applyTheme(); save();
        panel.querySelectorAll('.rdr-seg').forEach(function (n) { if (n.repaint) n.repaint(); });
      }
    }).observe(document.body, { attributes: true, attributeFilter: ['data-md-color-scheme'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
