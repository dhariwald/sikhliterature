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

  /* Page, ink and accent colours chosen together. Every ink has a contrast of at
     least 10 with its page, every accent at least 4.5. */
  var THEMES = [
    { id: 'spring',    name: 'Spring',    bg: '#fdeef2', ink: '#43242f', accent: '#b8326a' },
    { id: 'neela',     name: 'Neela',     bg: '#0f1d3a', ink: '#c3d7f5', accent: '#6fabff' },
    { id: 'lamplight', name: 'Lamplight', bg: '#241810', ink: '#eadcc6', accent: '#e0a050' },
    { id: 'forest',    name: 'Forest',    bg: '#12241c', ink: '#dfe6da', accent: '#8fc79a' }
  ];

  function themeById(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return null;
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
    accent: '',      // '' = the theme's own, otherwise #rrggbb
    pspace: 100,     // space between paragraphs and verses, per cent
    gap: 100,        // space between a verse's Gurmukhi and its English, per cent
    speed: 30,       // auto-scroll, pixels a second
    wrap: 0,         // slideshow: a chhand averaging more words a line than this
                     // has its Gurmukhi lines broken (0 = never)
    layout: 'split', // split | lines | para | flow   -- how a verse is laid out
    picked: false,   // the reader has chosen a layout; until then prose is set
                     // in paragraphs and everything else in split view
    perslide: 'verse', // verse | line  -- slideshow, line-by-line layout only
    build: false,    // slideshow, 1 verse per slide: reveal the lines one at a time
    wheel: false,    // slideshow: the mouse wheel changes slide
    slidenotes: true, // slideshow: a slide's footnotes at its foot
    notesize: 72,    // their size, per cent of the text size
    before: 'off',   // off | en | both  -- slideshow: the verse before, small, at the top
    /* "The progress bar" is all of it: the slideshow's footer, and the rail on
       the right in ordinary scrolling. */
    place: true,     // section names on it
    track: true,     // the whole of it: names, line, slideshow buttons
    footsize: 100,   // its size, per cent
    ahead: true,     // name the sections still to come
    slidebar: 'foot', // foot | side  -- where it is in the slideshow
    arrows: true,    // the slideshow's arrow buttons
    scale: 100,      // per cent
    measure: 42,     // rem
    ml: -1,          // margins, per cent of the window's width (left, right)
    mr: -1,          // or height (top, bottom); -1 = left to the page
    mt: -1,
    mb: -1,
    leading: 185,    // hundredths
    align: 'left',
    tint: true,      // light tint behind quotations and question blocks
    center: false,   // centre Gurbani quotations
    theme: 'auto',   // auto | day | sepia | night | custom, or one of THEMES
    bg: '#faf6ec',   // the page colour when theme is custom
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
      /* One slider used to set both spaces. */
      if (raw.gap === undefined) out.gap = out.pspace;
      /* Saved before "picked" was: only split view may never have been a choice. */
      if (raw.picked === undefined) out.picked = out.layout !== 'split';
      if (!/^(auto|day|sepia|night|custom)$/.test(out.theme) && !themeById(out.theme)) out.theme = 'auto';   /* a theme since removed */
      if (typeof raw.before === 'boolean') out.before = raw.before ? 'en' : 'off';   /* it was a switch */
    } catch (e) { /* private mode, blocked storage — defaults are fine */ }
    return out;
  }

  function save() {
    var out = {};
    for (var k in S) out[k] = S[k];
    if (!S.picked) out.layout = DEFAULTS.layout;     /* this page's own, not a setting */
    try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) {}
  }

  /* Is a page of this colour dark enough to want light text? */
  function isDark(hex) {
    var c = [1, 3, 5].map(function (i) {
      var v = parseInt(hex.substr(i, 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] < 0.18;
  }

  function scheme() {
    var t = themeById(S.theme), page = t ? t.bg : S.theme === 'custom' ? S.bg : null;
    return S.theme === 'night' || (page && isDark(page)) ? 'slate' : 'default';
  }

  function applyTheme() {
    var b = document.body, t = themeById(S.theme), accent = S.accent || (t && t.accent);
    ['--md-accent-fg-color', '--md-typeset-a-color'].forEach(function (v) {
      if (accent) b.style.setProperty(v, accent);
      else b.style.removeProperty(v);
    });
    b.classList.toggle('rdr-accented', !!accent);
    if (t) b.style.setProperty('--reader-ink', t.ink);
    else b.style.removeProperty('--reader-ink');
    if (S.theme === 'auto') { b.removeAttribute('data-reader-tint'); return; }
    if (S.theme === 'sepia') {
      b.setAttribute('data-md-color-scheme', 'default');
      b.setAttribute('data-reader-tint', 'sepia');
    } else {
      if (t || S.theme === 'custom') {
        b.style.setProperty('--reader-bg', t ? t.bg : S.bg);
        b.setAttribute('data-reader-tint', 'custom');
      } else b.removeAttribute('data-reader-tint');
      b.setAttribute('data-md-color-scheme', scheme());
    }
  }

  function apply() {
    var f = fontById(S.font), g = gmFontById(S.gmfont);
    loadFont(f);
    loadFont(g);
    root.style.setProperty('--reader-stack', stack(f, g));
    root.style.setProperty('--md-text-font', stack(f, g));   /* menus, sidebars, search */
    root.style.setProperty('--reader-gm', (g.ascii ? '' : '"' + g.family + '", ') + '"Noto Serif Gurmukhi", serif');
    root.style.setProperty('--reader-gm-scale', (S.gmscale / 100).toFixed(2));
    root.style.setProperty('--reader-para', (S.pspace / 100).toFixed(2));
    root.style.setProperty('--reader-gap', (S.gap / 100).toFixed(2));
    root.style.setProperty('--reader-scale', (S.scale / 100).toFixed(2));
    root.style.setProperty('--reader-measure', S.measure >= 99 ? '100%' : S.measure + 'rem');
    root.style.setProperty('--reader-grid', S.measure >= 99 ? '100%' : (S.measure + 26) + 'rem');
    [['ml', 'vw'], ['mr', 'vw'], ['mt', 'vh'], ['mb', 'vh']].forEach(function (m) {
      document.body.classList.toggle('rdr-' + m[0], S[m[0]] >= 0);
      root.style.setProperty('--rdr-' + m[0], Math.max(0, S[m[0]]) + m[1]);
    });
    document.body.classList.toggle('rdr-edge', S.mr >= 0 && S.mr < 5);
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
    var laid = !!document.querySelector('.rdr-verse');
    document.body.classList.toggle('rdr-layout-para', laid && S.layout === 'para');
    document.body.classList.toggle('rdr-layout-auto', !S.picked);
    document.body.classList.toggle('rdr-layout-flow', flowing());
    document.body.classList.toggle('rdr-one-line', S.layout === 'para' || (S.layout === 'lines' && S.perslide === 'line'));
    document.body.classList.toggle('rdr-no-foot', !S.track);
    root.style.setProperty('--rdr-foot', (S.footsize / 100).toFixed(2));
    document.body.classList.toggle('rdr-foot-big', S.footsize > 110);
    applyTheme();
    document.body.classList.toggle('rdr-no-place', !S.place);
    if (marked) { applyAkhar(g); applyMarks(); applyJoin(); applyWrap(); textChanged(); }
    document.body.classList.toggle('rdr-no-arrows', !S.arrows);
    if (bar) { settleBar(); layRail(); if (para) paintBar(); }
    if (para) { fitOpening(); paintNotes(); paintBefore(); }
  }

  /* Continuous: the Gurmukhi alone, run together as in a manuscript. */
  function flowing() { return S.layout === 'flow' && !!document.querySelector('.rdr-verse'); }

  /* Tells notes.js to find its words again. */
  function textChanged() { document.dispatchEvent(new Event('sikhlit:text')); }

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
      textChanged();
    }, function () { akhar = null; });
  }

  function bare(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC'); }

  /* sākhī / sakhi */
  function applyMarks() {
    if (plain === !S.marks) return;
    plain = !S.marks;
    if (!romanised.length) {
      romanised = G.textNodes(article(), /[\u00C0-\u024F\u1E00-\u1EFF]/).filter(function (n) {
        return !n.parentNode.closest('.rdr-akhar');
      }).map(function (n) {
        return { n: n, full: n.nodeValue, bare: bare(n.nodeValue) };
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
  var unitSection = [];                      /* which section each slide is in */
  var bar, count, prevBtn, nextBtn;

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
    /* Prose: several passages, each of one long unbroken line. */
    var words = run.gm.reduce(function (n, l) { return n + G.countWords(txt(l)); }, 0);
    if (run.els.length > 2 && run.gm.length === run.els.length / 2 && words / run.gm.length >= 15) {
      v.classList.add('rdr-prose');
    }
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
    /* A verse is one paragraph to a language. Prose keeps a paragraph for each
       passage, so that "Between paragraphs" has something to space. */
    function lay(lines, cls) {
      (v.classList.contains('rdr-prose') ? lines.map(function (l) { return [l]; }) : [lines]).forEach(function (part) {
        var p = fill(document.createElement('p'), part);
        if (cls) p.className = cls;
        split.appendChild(p);
        split.appendChild(document.createTextNode(' '));
      });
    }
    lay(run.gm, 'rdr-gm');
    lay(run.en, '');
    v.appendChild(split);
    v.appendChild(lines);
    /* measured for applyJoin() */
    v.dataset.gl = run.gm.length;
    v.dataset.el = run.en.length;
    v.dataset.gw = words;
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
    cutUnits();
    unitSection = units.map(function (u) { return sectionOf(u[0]); });
  }

  function isRunning(e) { return e.matches('.rdr-verse, .rdr-gm'); }

  function cutUnits() {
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
      if (!el.textContent.trim() || el === slideNotes || el === beforeBox) continue;
      /* The "Notes" heading: its footnotes are not slides, so neither is it. */
      if (/^h[1-6]$/.test(tag) && /^notes?$/i.test(el.textContent.replace(/\W+$/, '').trim())) continue;
      if (flowing() && buf.some(isRunning) && sections.some(function (s) { return s.el === el; })) { units.push(buf); buf = []; }
      if (el.classList.contains('rdr-verse')) {
        if (flowing()) { buf.push(el); continue; }
        if ((S.layout === 'lines' && S.perslide === 'line') || (S.layout === 'para' && el.classList.contains('rdr-prose'))) {
          el.querySelectorAll('.rdr-pair').forEach(function (pr) { buf.push(pr); units.push(buf); buf = []; });
        } else { buf.push(el); units.push(buf); buf = []; }
        continue;
      }
      var gm = el.classList.contains('rdr-gm');
      if (flowing()) {
        /* One slide to a section, of all its Gurmukhi. */
        if (gm || isLabel(el)) { buf.push(el); continue; }
        if (tag === 'p' && el.previousElementSibling && el.previousElementSibling.classList.contains('rdr-gm')) continue;
        if (buf.some(isRunning)) { units.push(buf); buf = []; }
      }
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
    var room = window.innerHeight - barHeight() - (aud ? aud.offsetHeight : 0);
    host.style.setProperty('--open-room', room + 'px');
    var tall = S.mb >= 0 ? room - window.innerHeight * S.mb / 100 : room * 0.98;
    var last = units[at][units[at].length - 1];
    function fits(px) {
      host.style.setProperty('--open-size', px + 'px');
      return last.getBoundingClientRect().bottom - host.getBoundingClientRect().top <= tall && host.scrollWidth <= host.clientWidth + 1;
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

  /* --------------------------------------------------------------- sections
     Where the reader is in the reading. The bar at the foot of the screen
     names the section being read, with the one before it on its left and the
     one after on its right, under a progress line cut into the same sections.
     That is for the slideshow. In ordinary scrolling the line stands upright on
     the right of the text instead (the rail, below).

     The names come from "The story" in the question block:
         - **38–58** Through the thickets
     A chapter without that list is one section, called by its own title. Any
     heading further down the page (Discussion, or the headings of a prose
     chapter) begins a section too.

     sections[i] = { name, opening: nothing but titles and question block,
                     el: first block, blocks, stops: the blocks that can be read,
                     kids: the parts inside it, [{ name, el }] }

     Kids are headings that keep coming back through the page, such as stanza 1
     to 8 in each ashtpadi of Sukhmani Sahib. They are not sections. The bar lists
     them under the section they are in, on one line. */

  var sections = [], verses = [];            /* verses: { n, el }, in page order */
  var STORY = /^(?:.*?\s)?(\d+)(?:\s*[\u2013-]\s*(\d+))?$/;   /* "38–58", "Opening 1–3" */

  function plainText(e) {
    var c = e.cloneNode(true);
    c.querySelectorAll('.headerlink, sup').forEach(function (x) { x.remove(); });
    return c.textContent.replace(/\s*\([^()]*[\u0A00-\u0A7F][^()]*\)/g, '').replace(/\s+/g, ' ').trim();
  }

  /* The verse number a block ends with: (12) or, in the Gurmukhi, ॥੧੨॥ */
  function verseNumber(e) {
    var p = e;
    if (e.classList.contains('rdr-verse')) { p = e.querySelectorAll('.rdr-v-split > p'); p = p[p.length - 1]; }
    else if (!isPara(e)) return 0;
    var c = p.cloneNode(true);
    c.querySelectorAll('sup').forEach(function (x) { x.remove(); });
    var t = c.textContent.trim(), m = /\((\d+)\)$/.exec(t) || /\u0965\s*([\u0A66-\u0A6F]+)\s*\u0965$/.exec(t);
    return m ? +m[1].replace(/[\u0A66-\u0A6F]/g, function (d) { return d.charCodeAt(0) - 0x0A66; }) : 0;
  }

  function storyList(q) {
    var out = [];
    q.querySelectorAll('li').forEach(function (li) {
      var b = li.firstElementChild, m = b && b.tagName === 'STRONG' && STORY.exec(b.textContent.trim());
      if (!m) return;
      var c = li.cloneNode(true);
      c.removeChild(c.firstElementChild);
      out.push({ from: +m[1], name: plainText(c) });
    });
    return out;
  }

  function findSections() {
    var host = article();
    sections = []; verses = [];
    if (!host || document.querySelector('.idx')) return;
    var flow = [].slice.call(host.children).filter(function (e) {
      return !/^(HR|BUTTON|AUDIO|STYLE|SCRIPT)$/.test(e.tagName) && !e.matches('.footnote, .md-source-file') && e.textContent.trim();
    });
    if (!flow.length) return;
    function isHead(e) { return !!e && /^H[1-3]$/.test(e.tagName); }

    /* The titles at the top. The subtitle (h2) names the chapter best. */
    var top = 0, title = '';
    while (isHead(flow[top])) {
      var t = plainText(flow[top]);
      if (/[A-Za-z]/.test(t) && (!title || flow[top].tagName === 'H2')) title = t;
      top++;
    }
    var starts = [{ at: 0, name: title || document.title }], todo = [];
    var heads = [];                          /* every heading after the titles: { at, name } */
    var last = 0, free = top;                /* the last verse number, and the first block after it */
    for (var i = top; i < flow.length; i++) {
      var e = flow[i];
      if (isHead(e)) {
        var name = plainText(e);
        if (/^notes?$/i.test(name)) break;
        if (name) heads.push({ at: i, name: name });
        if (name && !isHead(flow[i - 1])) starts.push({ at: i, name: name });
        free = i;
        continue;
      }
      if (e.tagName === 'BLOCKQUOTE') {
        var story = storyList(e);
        if (story.length) { todo = story; last = 0; free = i + 1; }
        continue;
      }
      var n = verseNumber(e);
      if (!n) continue;
      if (!verses.length || verses[verses.length - 1].n !== n) verses.push({ n: n, el: e });
      for (var k = 0; k < todo.length; k++) {
        /* its first verse, or one that runs that verse together with others */
        if (n === todo[k].from || (k === 0 && last < todo[k].from && n > todo[k].from && last < n)) {
          /* An English paragraph left over from the verse before stays with it. */
          while (free < i && isPara(flow[free]) && !isLabel(flow[free]) && !isGmText(flow[free].textContent)) free++;
          starts.push({ at: free, name: todo[k].name });
          todo = todo.slice(k + 1);
          break;
        }
      }
      last = n;
      free = i + 1;
    }
    var times = {};
    heads.forEach(function (h) { times['=' + h.name] = (times['=' + h.name] || 0) + 1; });
    function comesBack(h) { return times['=' + h.name] > 2; }
    starts = starts.filter(function (s) { return !s.at || !comesBack(s); });
    var inner = heads.filter(comesBack);
    starts.forEach(function (s, k) {
      var end = k + 1 < starts.length ? starts[k + 1].at : flow.length;
      var part = flow.slice(s.at, end);
      if (!part.length) return;
      var stops = part.filter(function (x) { return !/^H[1-6]$/.test(x.tagName) && !isLabel(x) && !x.matches('.rdr-next'); });
      var had = {}, kids = [];
      inner.forEach(function (h) {
        /* a second Shalok inside stanza 1 is part of that stanza */
        if (h.at < s.at || h.at >= end || had['=' + h.name]) return;
        had['=' + h.name] = 1;
        kids.push({ name: h.name, el: flow[h.at] });
      });
      sections.push({ name: s.name, kids: kids, opening: s.at === 0 && part[part.length - 1].tagName === 'BLOCKQUOTE', el: part[0], blocks: part, stops: stops.length ? stops : [part[0]] });
    });
  }

  function sectionOf(e) {
    var b = e.closest('.rdr-verse') || e;
    for (var i = sections.length - 1; i > 0; i--) if (sections[i].blocks.indexOf(b) >= 0) return i;
    return 0;
  }

  /* Which kid of section i a block is in, or -1. */
  function kidOf(i, block) {
    var s = sections[i], n = s.blocks.indexOf(block), j = -1;
    s.kids.forEach(function (k, x) { if (s.blocks.indexOf(k.el) <= n) j = x; });
    return j;
  }

  /* "Canto IV, stanza 3" */
  function nameOf(i, kid) {
    var s = sections[i], k = s.kids[kid];
    return s.name + (k ? ', ' + (/^\d+$/.test(k.name) ? 'stanza ' : '') + k.name : '');
  }

  var track, trackGrip, nowName, prevName, nextName, tip, current = -1;

  /* i = which section, part = how much of it has been read, 0 to 1 */
  function paintPlace() {
    if (!sections.length || !track) return;
    var i, part, k, kid = -1;
    if (para) {
      i = unitSection[at];
      var first = unitSection.indexOf(i), all = unitSection.filter(function (x) { return x === i; }).length;
      /* On a section's first slide the handle is on its dot, on the last slide of
         all at the end of the line. */
      var down = running() ? window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight) : 0;
      part = at === units.length - 1 && !running() ? 1 : (at - first + Math.min(1, down)) / all;
      var shown = units[at][units[at].length - 1];
      kid = kidOf(i, shown.closest('.rdr-verse') || shown);
    } else {
      var line = window.innerHeight * 0.22, doc = document.documentElement;
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 2) line = window.innerHeight;
      i = 0;
      for (k = 1; k < sections.length; k++) if (sections[k].el.getBoundingClientRect().top <= line) i = k;
      var a = sections[i].el.getBoundingClientRect().top, blocks = sections[i].blocks;
      var z = blocks[blocks.length - 1].getBoundingClientRect().bottom;
      part = Math.max(0, Math.min(1, (line - a) / Math.max(1, z - a)));
      if (!i && window.scrollY <= 0) part = 0;
      sections[i].kids.forEach(function (x, j) { if (x.el.getBoundingClientRect().top <= line) kid = j; });
    }
    [].forEach.call(track.children, function (seg, j) {
      seg.firstChild.style.width = (j < i ? 100 : j > i ? 0 : part * 100) + '%';
      seg.classList.toggle('rdr-past', j <= i);
    });
    if (!trackHeld && track.children[i]) {
      var seg = track.children[i];
      trackGrip.style.left = seg.offsetLeft + part * seg.offsetWidth + 'px';
    }
    current = i;
    paintRail(i, part, kid);
    var onward = document.querySelector('a.rdr-next'), after = sections[i + 1];
    label(nowName, nameOf(i, kid));
    /* The opening (titles and question block) is not a section to go back to. */
    label(prevName, i > 1 || (i && !sections[0].opening) ? sections[i - 1].name : '');
    label(nextName, after ? (S.ahead ? after.name : 'Next section')
      : onward ? onward.querySelector('.rdr-next__name').textContent.replace(/\s*\u2192$/, '') : '');
  }

  function label(node, text) {
    if (!S.marks) text = bare(text);
    if (node.dataset.name === text) return;
    node.dataset.name = text;
    node.firstChild.textContent = text;
    node.title = text;
    if (node.tagName === 'BUTTON') node.style.visibility = text ? '' : 'hidden';
  }

  function goSection(i) {
    if (i < 0) return;
    if (i >= sections.length) { nextReading(); return; }
    if (i === 0 && !para) { window.scrollTo(0, 0); return; }
    window.SIKHLIT_READER.go(sections[i].el);
  }

  /* The verse with this number: the next one down the page if the numbering
     starts again partway, otherwise the only one. */
  function goVerse(n) {
    var hits = verses.filter(function (v) { return v.n === n; });
    if (!hits.length) return false;
    var here = window.SIKHLIT_READER.here();
    var on = here && hits.filter(function (v) {
      return here.compareDocumentPosition(v.el) & Node.DOCUMENT_POSITION_FOLLOWING;
    })[0];
    window.SIKHLIT_READER.go((on || hits[0]).el);
    return true;
  }

  /* ---------------------------------------------------------------- rail
     Ordinary scrolling, and the slideshow if the reader likes: an upright dotted
     line on the right with a dot where each section begins, solid as far as the
     reader has come, and a round handle at the place itself. The page gives up the
     room for it (reading.css), so it is beside the text and not over it.
       wide screens     every section's name, beside its dot
       narrow screens   the line alone; the contents button slides the names out
     Under the section being read is a line of the parts inside it (kids), if it has
     any; slid out, there is one under every section.
     A click on a name or on the line goes there; the handle can be dragged. */

  var rail, railIn, railRun, railRead, railGrip, railTip, shade, listBtn;
  var dots = [], rows = [], tops = [], railHeld = false, trackHeld = false;

  var CHEVRONS = '<svg viewBox="0 0 24 24"><path d="m12 5.4 4.9 4.9-1.4 1.4L12 8.2l-3.5 3.5-1.4-1.4L12 5.4Zm0 13.2-4.9-4.9 1.4-1.4 3.5 3.5 3.5-3.5 1.4 1.4-4.9 4.9Z"/></svg>';

  function railHas(c) { return rail.classList.contains('rdr-rail-' + c); }

  /* A handle that follows the pointer until it is let go. */
  function dragging(grip, start, move, stop) {
    var on = false;
    grip.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      on = true;
      grip.setPointerCapture(e.pointerId);
      grip.classList.add('rdr-held');
      start();
      e.preventDefault();
    });
    grip.addEventListener('pointermove', function (e) { if (on) move(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
      grip.addEventListener(t, function () {
        if (!on) return;
        on = false;
        grip.classList.remove('rdr-held');
        stop();
        paintPlace();
      });
    });
  }

  function buildRail() {
    rail = el('<nav class="rdr-rail" aria-label="Sections of this reading"><div class="rdr-rail-in"></div></nav>');
    railIn = rail.firstChild;
    railRun = el('<div class="rdr-rail-run"></div>');
    railRead = el('<div class="rdr-rail-read"></div>');
    railGrip = el('<div class="rdr-grip rdr-rail-grip" aria-hidden="true">' + CHEVRONS + '</div>');
    railTip = el('<div class="rdr-tip rdr-rail-tip" hidden></div>');
    railIn.appendChild(railRun);
    railIn.appendChild(railRead);
    dots = sections.map(function (s, i) {
      var b = el('<button type="button" class="rdr-rail-dot"><span></span></button>');
      b.addEventListener('click', function (e) { openRail(false); goSection(i); if (e.detail) b.blur(); });
      railIn.appendChild(b);
      return b;
    });
    rows = sections.map(function (s, i) {
      if (!s.kids.length) return null;
      var row = el('<div class="rdr-rail-kids" hidden></div>');
      s.kids.forEach(function (k, j) {
        var b = el('<button type="button"></button>');
        b.textContent = k.name;
        b.setAttribute('aria-label', nameOf(i, j));
        b.addEventListener('click', function (e) { openRail(false); window.SIKHLIT_READER.go(k.el); if (e.detail) b.blur(); });
        row.appendChild(b);
      });
      railIn.appendChild(row);
      return row;
    });
    railIn.appendChild(railGrip);
    railIn.appendChild(railTip);
    shade = el('<div class="rdr-shade" hidden></div>');
    shade.addEventListener('click', function () { openRail(false); });
    document.body.appendChild(shade);
    document.body.appendChild(rail);

    listBtn = el('<button type="button" class="rdr-listbtn" title="Sections" aria-label="Sections of this reading" aria-expanded="false">' +
      '<svg viewBox="0 0 24 24"><path d="M3 5h12v2H3V5m0 6h12v2H3v-2m0 6h12v2H3v-2M18 4.5h3v3h-3v-3m0 6h3v3h-3v-3m0 6h3v3h-3v-3Z"/></svg></button>');
    listBtn.addEventListener('click', function () { listBtn.blur(); openRail(!railHas('open')); });
    var fab = document.querySelector('.rdr-fab');
    fab.insertBefore(listBtn, fab.firstChild);

    function heightOf(e) { return Math.max(0, Math.min(railIn.clientHeight - 1, e.clientY - railIn.getBoundingClientRect().top)); }
    /* Where in the reading a height on the rail stands for. */
    function under(y) {
      var j = 0;
      for (var k = 0; k < sections.length; k++) if (y >= tops[k]) j = k;
      return spot(j, (y - tops[j]) / (tops[j + 1] - tops[j]));
    }
    function hint(e) {
      var y = heightOf(e), u = under(y);
      /* Where the names are already there, the verse is enough. */
      say(railTip, u, railHas('names') && !railHas('crowded'));
      railTip.style.top = Math.max(12, Math.min(railIn.clientHeight - 12, y)) + 'px';
      return u;
    }
    railRun.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch' && !railHeld) hint(e); });
    railRun.addEventListener('pointerleave', function () { if (!railHeld) railTip.hidden = true; });
    railRun.addEventListener('click', function (e) { railTip.hidden = true; goSpot(under(heightOf(e))); });

    dragging(railGrip, function () { railHeld = true; }, function (e) {
      var u = hint(e), s = sections[u.section];
      setGrip(heightOf(e));
      if (para) { goSpot(u); return; }
      var a = s.el.getBoundingClientRect().top, z = s.blocks[s.blocks.length - 1].getBoundingClientRect().bottom;
      window.scrollTo(0, u.section || u.part > .01 ? window.scrollY + a + u.part * (z - a) - window.innerHeight * 0.22 + 1 : 0);
    }, function () { railHeld = false; railTip.hidden = true; });

    if (window.ResizeObserver) new ResizeObserver(layRail).observe(rail);
    layRail();
  }

  function setGrip(y) {
    railGrip.style.top = y + 'px';
    railRead.style.height = y + 'px';
  }

  /* Slide the names out over the page, or put them away again. */
  function openRail(on) {
    if (!rail || railHas('open') === on) return;
    rail.classList.toggle('rdr-rail-open', on);
    document.body.classList.toggle('rdr-list-open', on);
    shade.hidden = !on;
    listBtn.setAttribute('aria-expanded', String(on));
    layRail();
    if (on) rail.scrollTop = tops[current] - rail.clientHeight * 0.4;
    else rail.scrollTop = 0;
  }

  /* Set out the dots. A section gets length for its verses, but never so little
     that its name has no line of its own. With more sections than there is height
     for, some names are left out, and the one being read is always kept; slid
     out, there is room to scroll and every name is there. */
  function layRail() {
    if (rail && rail.clientHeight) {
      var n = sections.length, open = railHas('open');
      document.body.classList.toggle('rdr-rail-one', n < 2);
      var names = open || (S.place && n > 1 && window.matchMedia('(min-width: 60em)').matches);
      rail.classList.toggle('rdr-rail-names', names);
      railIn.style.height = '';
      var lineH = parseFloat(getComputedStyle(dots[0]).lineHeight) || 18, high = railIn.clientHeight, all = 0, y = 0;
      var least = names ? lineH * (open ? 1.9 : 1.35) : 6;
      /* slid out, a section with a line of parts under it needs room for that too */
      var extra = open ? lineH * 1.5 : 0, withKids = rows.filter(Boolean).length;
      if (open && n * least + withKids * extra > high) { high = n * least + withKids * extra; railIn.style.height = high + 'px'; }
      var spare = high - withKids * extra;
      least = Math.min(least, spare / n);
      sections.forEach(function (s) { all += s.stops.length; });
      tops = sections.map(function (s, i) {
        var t = y;
        y += least + (rows[i] ? extra : 0) + (spare - n * least) * s.stops.length / all;
        return t;
      });
      tops.push(high);
      rail.classList.toggle('rdr-rail-crowded', names && least < lineH);
      dots.forEach(function (d, i) {
        d.style.top = tops[i] + 'px';
        d.classList.toggle('rdr-rail-two', !rows[i] && tops[i + 1] - tops[i] >= lineH * 2.2);
        if (rows[i]) rows[i].style.top = tops[i] + lineH * .7 + 'px';
      });
    }
    paintPlace();
  }

  function paintRail(i, part, kid) {
    if (!rail || !rail.clientHeight || !tops.length) return;
    if (!railHeld) setGrip(tops[i] + part * (tops[i + 1] - tops[i]));
    var lineH = parseFloat(getComputedStyle(dots[0]).lineHeight) || 18, crowded = railHas('crowded');
    var open = railHas('open'), under = railHas('names') && rows[i] && !open;
    var free = -1e9;
    dots.forEach(function (d, k) {
      var name = S.marks ? sections[k].name : bare(sections[k].name);
      var told = k <= i || S.ahead;
      d.firstChild.textContent = told ? name : '';
      d.title = told ? name : '';
      d.setAttribute('aria-label', told ? name : 'Section ' + (k + 1));
      if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      d.classList.toggle('rdr-past', k < i);
      var room = (!crowded && !under) || k === i || (tops[k] - free >= lineH * .98 && (k > i || tops[i] - tops[k] >= lineH * .98));
      d.classList.toggle('rdr-rail-mute', !room);
      if (room) free = tops[k] + (under && k === i ? lineH * 1.2 : 0);
      var row = rows[k];
      if (!row) return;
      row.hidden = !(open ? told : under && k === i);
      [].forEach.call(row.children, function (b, j) {
        if (k === i && j === kid) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    });
  }

  /* A point partway through a section: the verse or paragraph there. */
  function spot(j, f) {
    f = Math.max(0, Math.min(0.9999, f));
    var st = sections[j].stops, stop = st[Math.floor(f * st.length)], n = 0;
    verses.forEach(function (v) { if (v.el === stop) n = v.n; });
    return { section: j, part: f, stop: stop, n: n, kid: kidOf(j, stop) };
  }

  function say(node, u, verseOnly) {
    var name = nameOf(u.section, u.kid);
    if ((u.section > current && !S.ahead) || (verseOnly && u.n)) name = '';
    if (!S.marks) name = bare(name);
    node.textContent = [name, u.n ? 'verse ' + u.n : ''].filter(Boolean).join(', ');
    node.hidden = !node.textContent;
  }

  function goSpot(u) {
    if (u.section === 0 && u.stop === sections[0].stops[0]) goSection(0);
    else window.SIKHLIT_READER.go(u.stop);
  }

  /* The slideshow's progress line. Hovering names the section and verse; a click goes there. */
  function buildTrack() {
    sections.forEach(function (s) {
      var seg = el('<i><b></b></i>');
      seg.style.flexGrow = s.stops.length;
      track.appendChild(seg);
    });
    trackGrip = el('<div class="rdr-grip rdr-track-grip" aria-hidden="true">' + CHEVRONS + '</div>');
    bar.insertBefore(trackGrip, tip);
    function under(x) {
      var j = 0, box;
      [].forEach.call(track.children, function (seg, k) { if (x >= seg.getBoundingClientRect().left) j = k; });
      box = track.children[j].getBoundingClientRect();
      return spot(j, (x - box.left) / box.width);
    }
    function hint(e) {
      var u = under(e.clientX);
      say(tip, u);
      var half = tip.offsetWidth / 2 + 8;
      tip.style.left = Math.max(half, Math.min(window.innerWidth - half, e.clientX)) + 'px';
      return u;
    }
    track.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch' && !trackHeld) hint(e); });
    dragging(trackGrip, function () { trackHeld = true; }, function (e) {
      var u = hint(e), seg = track.children[u.section];
      trackGrip.style.left = seg.offsetLeft + u.part * seg.offsetWidth + 'px';
      goSpot(u);
    }, function () { trackHeld = false; tip.hidden = true; });
    track.addEventListener('pointerleave', function () { if (!trackHeld) tip.hidden = true; });
    track.addEventListener('click', function (e) {
      goSpot(under(e.clientX));
      tip.hidden = true;
    });
  }

  /* Lines revealed one at a time within a slide (line by line, 1 verse per
     slide, "Reveal lines one at a time"). step = how many are showing. */
  var reveal = [], step = 0;

  function building() { return S.build && S.layout === 'lines' && S.perslide === 'verse'; }

  function paintReveal() {
    reveal.forEach(function (p, k) { p.classList.toggle('rdr-hidden', k >= step); });
    /* A note waits for its line, but its place is kept so nothing jumps. */
    if (slideNotes) [].forEach.call(slideNotes.children, function (n) {
      n.classList.toggle('rdr-waits', !!n.ref.closest('.rdr-hidden'));
    });
    paintBar();
  }

  /* The footnotes of what is on the slide, at its foot. A full slide
     gives up its empty margins for them; past that, it scrolls. */
  var slideNotes = null;

  function paintNotes() {
    if (slideNotes) { slideNotes.remove(); slideNotes = null; article().classList.remove('rdr-tight'); }
    if (!para || !S.slidenotes || !units.length || document.body.classList.contains('rdr-opening')) return;
    var box = el('<aside class="rdr-notes" aria-label="Footnotes on this slide"></aside>'), seen = {};
    units[at].forEach(function (u) {
      u.querySelectorAll('a.footnote-ref').forEach(function (a) {
        var id = (a.getAttribute('href') || '').slice(1), li = document.getElementById(id);
        if (!li || seen[id] || !a.getClientRects().length) return;   /* not in the layout being shown */
        seen[id] = true;
        var n = document.createElement('div'), c = li.cloneNode(true);
        c.querySelectorAll('.footnote-backref').forEach(function (b) { b.remove(); });
        c.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); });
        n.className = 'rdr-note1';
        n.innerHTML = '<sup></sup><div></div>';
        n.firstChild.textContent = a.textContent;
        while (c.firstChild) n.lastChild.appendChild(c.firstChild);
        n.ref = a;
        box.appendChild(n);
      });
    });
    if (!box.firstChild) return;
    slideNotes = box;
    article().appendChild(box);
    var doc = document.documentElement;
    box.style.fontSize = S.notesize + '%';
    article().classList.toggle('rdr-tight', doc.scrollHeight > window.innerHeight + 1);
  }

  function paintBar() {
    count.textContent = (at + 1) + ' / ' + units.length;
    prevBtn.disabled = at === 0 && step <= 1 && !(running() && window.scrollY > 0);
    var end = at === units.length - 1 && step >= reveal.length && !(running() && window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 2);
    var onward = end && document.querySelector('a.rdr-next');
    nextBtn.disabled = end && !onward;
    nextBtn.innerHTML = onward && !onSide() ? 'Next reading &#8594;' : '&#8594;';
    nextBtn.classList.toggle('rdr-onward', !!onward && !onSide());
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
    document.body.classList.toggle('rdr-running', flowing() && units[at].some(isRunning));
    reveal = [];
    if (building()) {
      units[at].forEach(function (e) {
        if (e.classList.contains('rdr-verse')) reveal = reveal.concat([].slice.call(e.querySelectorAll('.rdr-pair')));
      });
    }
    step = reveal.length ? (fromEnd ? reveal.length : 1) : 0;
    fitOpening();
    paintNotes();
    paintBefore();
    paintReveal();
    paintPlace();
    window.scrollTo(0, fromEnd && running() ? document.documentElement.scrollHeight : 0);
    try { localStorage.setItem(POS + location.pathname, String(at)); } catch (e) {}
  }

  /* The verse before, small, at the top of the slide, so that a verse is not read
     on its own. This one stays in the middle, where it would be anyway, as long as
     there is room. When there is not, it moves down a little, then the margins
     close up, then the verse before gives up its first lines, and last of all
     goes, rather than make the slide scroll. */
  var beforeBox = null;

  function dropBefore() {
    if (beforeBox) beforeBox.remove();
    beforeBox = null;
    article().classList.remove('rdr-close');
  }

  function paintBefore() {
    dropBefore();
    var host = article(), doc = document.documentElement;
    if (!para || S.before === 'off' || !at || flowing() || !units.length) return;
    var was = units[at - 1], e = was[was.length - 1];
    if (!e.matches('.rdr-verse, .rdr-pair') || !units[at][units[at].length - 1].matches('.rdr-verse, .rdr-pair')) return;
    var both = S.before === 'both' && S.gurmukhi && S.english, gm = both || !S.english;
    var lines = e.matches('.rdr-pair') ? [e] : S.layout === 'split' ? [e.querySelector('.rdr-v-split')] : [].slice.call(e.querySelectorAll('.rdr-pair'));
    beforeBox = el('<aside class="rdr-before" aria-hidden="true"><div></div></aside>');
    lines.forEach(function (l) {
      [].forEach.call(l.children, function (p) {
        if (!both && p.classList.contains('rdr-gm') !== gm) return;
        var c = p.cloneNode(true);
        c.querySelectorAll('sup').forEach(function (x) { x.remove(); });
        c.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); });
        beforeBox.firstChild.appendChild(c);
      });
    });
    if (!beforeBox.firstChild.firstChild) { beforeBox = null; return; }
    host.appendChild(beforeBox);
    var line = parseFloat(getComputedStyle(beforeBox).lineHeight), tall = beforeBox.firstChild.offsetHeight;
    /* How far the slide is too long, with this much kept free below the verse. */
    function over(below) {
      host.style.setProperty('--before-h', below + 'px');
      return Math.max(0, doc.scrollHeight - window.innerHeight);
    }
    var much = over(tall), left = much && over(Math.max(0, tall - much - 1));
    if (left) {
      host.classList.add('rdr-close');
      much = over(tall);
      left = much && over(Math.max(0, tall - much - 1));
    }
    if (left) {
      tall = Math.floor((tall - left) / line) * line;
      if (tall < line) { dropBefore(); return; }
      beforeBox.classList.add('rdr-cut');
    }
    beforeBox.style.height = tall + 'px';
  }

  /* A long slide of continuous text turns a screen at a time, keeping a couple of
     lines in view. */
  function running() { return document.body.classList.contains('rdr-running'); }
  function turn(by) {
    if (!running()) return false;
    var was = window.scrollY, page = window.innerHeight - barHeight();
    window.scrollTo(0, was + by * page * 0.82);
    return Math.abs(window.scrollY - was) > 2;
  }

  function forward() {
    if (turn(1)) return;
    if (step < reveal.length) { step++; paintReveal(); return; }
    if (at < units.length - 1) { show(at + 1); return; }
    nextReading();
  }

  function nextReading() {
    var link = document.querySelector('a.rdr-next');
    if (link) {
      try { localStorage.setItem(POS + new URL(link.href).pathname, '0'); } catch (e) {}
      location.href = link.href;
    }
  }

  function back() {
    if (turn(-1)) return;
    if (step > 1) { step--; paintReveal(); return; }
    if (at > 0) show(at - 1, true);
  }

  function paraAvailable() { buildUnits(); return units.length >= (flowing() ? 1 : 3); }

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

  /* The slideshow's progress bar can stand on the right too. Then only its buttons
     are left at the foot, out of the way of the text, and take no height. */
  function onSide() { return para && S.slidebar === 'side' && S.track && sections.length > 0; }
  function barHeight() { return onSide() ? 0 : bar.offsetHeight; }
  function settleBar() {
    document.body.classList.toggle('rdr-side', onSide());
    document.body.classList.toggle('rdr-railed', sections.length > 0 && S.track && (!para || onSide()));
    measureBar();
  }
  function measureBar() { root.style.setProperty('--rdr-bar-h', barHeight() + 'px'); }

  function setPara(on) {
    if (on && !paraAvailable()) on = false;
    para = on;
    document.body.classList.toggle('rdr-para', on);
    openRail(false);
    settleBar();
    layRail();
    var b = document.querySelector('.rdr-showbtn');
    if (b) {
      b.title = on ? 'Leave the slideshow' : 'Slideshow';
      b.setAttribute('aria-label', on ? 'Leave the slideshow' : 'Start the slideshow');
    }
    if (on) {
      var start = 0;
      try { start = parseInt(localStorage.getItem(POS + location.pathname) || '0', 10) || 0; } catch (e) {}
      show(start);
    } else {
      var keep = units.length ? units[at][0] : null;
      article().querySelectorAll('.rdr-unit-on').forEach(function (e) {
        e.classList.remove('rdr-unit-on', 'rdr-unit-first');
      });
      fitOpening();
      paintNotes();
      paintBefore();
      if (keep) keep.scrollIntoView({ block: 'center' });
      paintPlace();
    }
    return on;
  }

  /* The other way round, for a slideshow: where a chhand's Gurmukhi lines are
     long, break each into even pieces, after a । or a comma if one is near. The
     breaks are always in the page and only show on a slide (reading.css). */
  var wrapped = 0;

  function applyWrap() {
    if (wrapped === S.wrap) return;
    wrapped = S.wrap;
    var host = article(), by = {};
    host.querySelectorAll('br.rdr-wrap').forEach(function (b) { b.remove(); });
    host.classList.toggle('rdr-wraps', !!S.wrap);
    host.querySelectorAll('br.rdr-keep').forEach(function (b) { b.classList.remove('rdr-keep'); });
    if (!S.wrap) return;
    var all = [].slice.call(host.querySelectorAll('.rdr-verse:not(.rdr-prose)'));
    all.forEach(function (v) {
      var m = by[v.dataset.metre] = by[v.dataset.metre] || { g: 0, gl: 0 };
      m.g += +v.dataset.gw; m.gl += +v.dataset.gl;
    });
    all.forEach(function (v) {
      var avg = by[v.dataset.metre].g / by[v.dataset.metre].gl;
      /* Two short lines set as one must not come out longer than the limit. */
      if (avg * 2 > S.wrap) v.querySelectorAll('p.rdr-gm br.rdr-br').forEach(function (b) { b.classList.add('rdr-keep'); });
      if (avg <= S.wrap) return;
      v.querySelectorAll('p.rdr-gm').forEach(function (p) {
        var lines = [[]];
        p.querySelectorAll('.rdr-w, br').forEach(function (x) {
          if (x.tagName === 'BR') lines.push([]); else lines[lines.length - 1].push(x);
        });
        lines.forEach(function (w) { breakLine(w, Math.ceil(avg / S.wrap)); });
      });
    });
  }

  function breakLine(words, pieces) {
    var from = 1;
    for (var k = 1; k < pieces; k++) {
      var want = words.length * k / pieces, best = 0, score = 1e9;
      for (var i = from; i < words.length; i++) {
        var end = words[i - 1].textContent.trim().slice(-1);
        if (words[i - 1].querySelector('.rdr-akhar')) end = words[i - 1].querySelector('.rdr-akhar').getAttribute('data-gm').slice(-1);
        var s = Math.abs(i - want) - (/[\u0964\u0965]/.test(end) ? 1.6 : /[,;:]/.test(end) ? 1.1 : 0);
        if (s < score) { score = s; best = i; }
      }
      if (!best) return;
      var br = document.createElement('br');
      br.className = 'rdr-wrap';
      words[best].parentNode.insertBefore(br, words[best]);
      from = best + 1;
    }
  }

  /* --------------------------------------------------------------- places
     For bookmarks.js: which block of the page is being read, and going to one.
     A place is a verse, or in prose a paragraph. */

  function blocks() {
    return article() ? [].slice.call(article().children).filter(function (e) {
      return !/^(HR|H1|DIV|BUTTON|AUDIO|ASIDE)$/.test(e.tagName) && !e.matches('.rdr-metre, .rdr-gm, .rdr-next') || e.matches('.rdr-verse');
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
    if (!S.picked && document.querySelector('.rdr-prose')) S.layout = 'para';
    markGurmukhi();
    markGurbani();
    markOpening();
    findSections();                          /* before any setting rewrites the text */
    if (article()) {
      article().querySelectorAll('p.rdr-gm, .rdr-gml').forEach(G.markWords);
      marked = true;
      apply();
    }

    /* floating buttons */
    var fab = el('<div class="rdr-fab"></div>');
    var navBtn = el('<button type="button" class="rdr-navbtn" title="Sidebars" aria-label="Toggle sidebars">' +
      '<svg viewBox="0 0 24 24"><path d="M3 5h18v2H3V5m0 6h18v2H3v-2m0 6h18v2H3v-2Z"/></svg></button>');
    var showBtn = el('<button type="button" class="rdr-showbtn" title="Slideshow" aria-label="Start the slideshow">' +
      '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M3 3.5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-8V20h3v1.6H8V20h3v-2.5H3a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1Zm1 2v10h16v-10H4Zm6 2.2 5.2 2.8-5.2 2.8V7.7Z"/></svg></button>');
    var setBtn = el('<button type="button" class="rdr-setbtn" title="Settings" aria-label="Settings" aria-expanded="false">' +
      '<svg viewBox="0 0 24 24"><path d="M12 15.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97s-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1s.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z"/></svg></button>');
    var hasGm = !!document.querySelector('.rdr-gm, .rdr-gml, .rdr-gmw');
    fab.appendChild(navBtn);
    /* A slideshow is offered where there is something to page through. */
    var canShow = !document.querySelector('.idx') && paraAvailable();
    if (canShow) fab.appendChild(showBtn);
    fab.appendChild(setBtn);
    document.body.appendChild(fab);

    /* the bar at the foot: the sections, and the slideshow's buttons */
    bar = el('<div class="rdr-bar"></div>');
    track = el('<div class="rdr-track"></div>');
    tip = el('<div class="rdr-tip" hidden></div>');
    var ctl = el('<div class="rdr-ctl"></div>');
    prevBtn = el('<button type="button" aria-label="Previous slide">&#8592;</button>');
    count = el('<span class="rdr-count"></span>');
    nextBtn = el('<button type="button" aria-label="Next slide">&#8594;</button>');
    ctl.appendChild(prevBtn); ctl.appendChild(count); ctl.appendChild(nextBtn);
    var place = el('<nav class="rdr-place" aria-label="Sections of this reading"></nav>');
    prevName = el('<button type="button" class="rdr-was"><span></span></button>');
    nowName = el('<span class="rdr-now" aria-current="true"><span></span></span>');
    nextName = el('<button type="button" class="rdr-then"><span></span></button>');
    place.appendChild(prevName); place.appendChild(nowName); place.appendChild(nextName);
    var exit = el('<button type="button" class="rdr-exit">Exit</button>');
    [track, tip, ctl, place, exit].forEach(function (x) { bar.appendChild(x); });
    bar.hidden = !sections.length;
    document.body.appendChild(bar);
    buildTrack();
    [[prevName, -1], [nextName, 1]].forEach(function (x) {
      x[0].addEventListener('click', function (e) {
        goSection(current + x[1]);
        if (e.detail) x[0].blur();           /* a mouse click: give space and the arrows back to the slides */
      });
    });
    /* Everything that floats above the bar needs to know how tall it is. */
    if (window.ResizeObserver) new ResizeObserver(measureBar).observe(bar);
    measureBar();
    if (sections.length) buildRail();
    settleBar();
    layRail();
    var soon = 0;
    function onScroll() {
      if (soon || (para && !running())) return;
      soon = requestAnimationFrame(function () { soon = 0; paintPlace(); if (para) paintBar(); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    /* the panel: a few short tabs, one open at a time */
    var panel = el('<div class="rdr-panel" hidden role="dialog" aria-label="Settings"></div>');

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

    function showPanel(on) {
      panel.hidden = !on;
      setBtn.setAttribute('aria-expanded', String(on));
      /* On a phone the slide moves into the room above the panel (reading.css). */
      document.body.classList.toggle('rdr-set-open', on);
      if (para) refit();
      if (on) syncMargins();
    }

    /* On a phone the page shows above the panel. A setting that makes it longer
       or shorter must not carry off the verse being read. */
    var phone = window.matchMedia('(max-width: 44.9375em)');
    function holdPlace() {
      if (!phone.matches || para || window.scrollY < 200 || !hasBlocks()) return;
      var line = window.innerHeight * 0.22, e = window.SIKHLIT_READER.here();
      if (!e) return;
      var b = e.getBoundingClientRect();
      var part = Math.max(0, line - b.top) / Math.max(1, b.height), gap = Math.max(0, b.top - line);
      requestAnimationFrame(function () {
        if (para || !e.isConnected) return;
        var n = e.getBoundingClientRect();
        if (n.height) window.scrollBy(0, n.top + part * n.height - gap - line);
      });
    }
    ['input', 'change', 'click'].forEach(function (type) {
      panel.addEventListener(type, function (e) {
        if (e.target.closest('.rdr-group') && !e.target.closest('.rdr-goto')) holdPlace();
      }, true);
    });

    /* Tabs. One with nothing in it for this page is left out. */
    var TAB = 'sikhlit.reader.tab', tabs = [];
    var tabRow = el('<div class="rdr-tabs" role="tablist"></div>');
    var head = el('<div class="rdr-head"></div>');
    var closeBtn = el('<button type="button" class="rdr-close-set" aria-label="Close settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg></button>');
    closeBtn.addEventListener('click', function () { showPanel(false); setBtn.focus(); });
    head.appendChild(tabRow);
    head.appendChild(closeBtn);
    panel.appendChild(head);
    /* Settings that go together, under a heading. */
    function group(title, items, kind) {
      items = items.filter(Boolean);
      if (!items.length) return null;
      var g = el('<section class="rdr-group' + (kind ? ' ' + kind : '') + '"><h3>' + title + '</h3></section>');
      items.forEach(function (i) { g.appendChild(i); });
      return g;
    }
    function tab(title, items) {
      items = items.filter(Boolean);
      if (!items.length) return;
      var id = 'rdr-tab-' + title.toLowerCase();
      var b = el('<button type="button" role="tab" id="' + id + '" aria-controls="' + id + '-in">' + title + '</button>');
      var box = el('<div class="rdr-tab" role="tabpanel" id="' + id + '-in" aria-labelledby="' + id + '"></div>');
      items.forEach(function (i) { box.appendChild(i); });
      b.addEventListener('click', function () { openTab(title); });
      tabs.push({ title: title, b: b, box: box });
      tabRow.appendChild(b);
      panel.appendChild(box);
    }
    function openTab(title) {
      var on = tabs.filter(function (t) { return t.title === title; })[0] || tabs[0];
      tabs.forEach(function (t) {
        t.box.hidden = t !== on;
        t.b.setAttribute('aria-selected', String(t === on));
        t.b.tabIndex = t === on ? 0 : -1;
      });
      /* the row of tabs slides sideways where the letters are large */
      tabRow.scrollLeft = on.b.offsetLeft - (tabRow.clientWidth - on.b.offsetWidth) / 2;
      panel.scrollTop = 0;
      try { localStorage.setItem(TAB, on.title); } catch (e) {}
    }
    tabRow.addEventListener('keydown', function (e) {
      var by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!by) return;
      e.preventDefault(); e.stopPropagation();
      var i = tabs.findIndex(function (t) { return !t.box.hidden; });
      var t = tabs[(i + by + tabs.length) % tabs.length];
      openTab(t.title); t.b.focus();
    });

    /* slideshow */
    var hasVerses = !!document.querySelector('.rdr-verse');
    var hasQuotes = !!document.querySelector('.rdr-gurbani');
    function slideshow(v) {
      S.para = setPara(v); save();
      if (S.para) { stopScroll(); showPanel(false); }
    }
    showBtn.addEventListener('click', function () {
      showBtn.blur();                        /* or the space bar would press it again */
      slideshow(!para);                      /* in a slideshow it shows only while the footer is off */
    });
    var wheelSw = sw('Mouse wheel changes slide', function () { return S.wheel; },
      function (v) { S.wheel = v; save(); });
    wheelSw.classList.add('rdr-desktop');
    var note = el('<p class="rdr-note">Move with &#8592; &#8594;, space, a presenter clicker or a swipe. Esc leaves; with the progress bar off or on the right, so does the screen button above the gear.</p>');
    var beforeRow = row('The verse before, above this one', '', seg('before', [['off', 'Off'], ['en', 'English'], ['both', 'With Gurmukhi']],
      function () { return S.before; }, function (v) { S.before = v; save(); if (para) show(at); }));

    /* where you are */
    var hasPlace = sections.length > 0;
    var aheadSw = plainSw('Name the sections ahead too', 'ahead');
    aheadSw.classList.add('rdr-sub');
    /* Settings that mean nothing while the progress bar is off. */
    function footPart(n) { n.classList.add('rdr-footpart'); return n; }

    /* Go to verse: in the panel, and by itself with the V key. */
    function goBox(title, done) {
      var f = el('<form class="rdr-goto"><label><span>' + title + '</span>' +
        '<input type="text" inputmode="numeric" maxlength="4" autocomplete="off"></label>' +
        '<button type="submit">Go</button><p role="status"></p></form>');
      var box = f.querySelector('input'), says = f.querySelector('p');
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var n = parseInt(box.value, 10);
        if (goVerse(n)) { says.textContent = ''; box.value = ''; box.blur(); if (done) done(); else showPanel(false); }
        else { says.textContent = box.value.trim() ? 'There is no verse ' + box.value.trim() + ' here.' : ''; box.select(); }
      });
      return f;
    }
    var quick = null;
    function closeQuick() { if (quick) { quick.remove(); quick = null; } }
    function openQuick() {
      closeQuick();
      quick = goBox('Go to verse', closeQuick);
      quick.classList.add('rdr-quick');
      quick.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeQuick(); } });
      document.body.appendChild(quick);
      quick.querySelector('input').focus();
    }
    document.addEventListener('mousedown', function (e) { if (quick && !quick.contains(e.target)) closeQuick(); });

    /* A row of colour circles, and a box for any other colour. */
    function circles(list, get, set, start) {
      var box = el('<div class="rdr-accents"></div>');
      var any = el('<input type="color" aria-label="Any other colour" title="Any other colour">');
      box.repaint = function () {
        box.querySelectorAll('button').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.dataset.c === get()));
        });
        any.value = get() || start();
      };
      list.forEach(function (c) {
        var b = el('<button type="button" title="' + c[1] + '" aria-label="' + c[1] + '"></button>');
        b.dataset.c = c[0];
        b.style.background = c[2] || c[0];
        b.addEventListener('click', function () { set(c[0]); box.repaint(); });
        box.appendChild(b);
      });
      any.addEventListener('input', function () { set(any.value); box.repaint(); });
      box.appendChild(any);
      box.repaint();
      return box;
    }
    var OWN = 'linear-gradient(135deg, #ff6e42 50%, #a12a1c 50%)';   /* readings, main page */
    function accentPicker() {
      return circles([['', 'The theme\u2019s own', OWN], ['#ff6e42', 'Orange'], ['#d99000', 'Basanti'], ['#2f6fde', 'Blue'], ['#3f51b5', 'Indigo'],
        ['#1f8a5b', 'Green'], ['#a12a1c', 'Madder'], ['#8a5a2b', 'Brown']],
        function () { return S.accent; }, function (c) { S.accent = c; apply(); save(); },
        function () { return '#ff6e42'; });
    }
    /* The plain themes, then the pairings, then any page colour at all: the text
       turns light on a dark one. */
    function setTheme(v) {
      S.theme = v;
      if (themeById(v)) S.accent = '';       /* a pairing brings its own */
      apply(); save();
      [themeSeg, themeBox, accentBox].forEach(function (n) { n.repaint(); });
      ownBg.value = S.bg;
    }
    var themeSeg = seg('theme', [
      ['auto', 'Auto'], ['day', 'Day'], ['sepia', 'Sepia'], ['night', 'Night']
    ], function () { return S.theme; }, setTheme);
    var themeBox = el('<div class="rdr-themes"></div>');
    THEMES.forEach(function (t) {
      var b = el('<button type="button">' + t.name + '</button>');
      b.dataset.v = t.id;
      b.style.cssText = 'background:' + t.bg + ';color:' + t.accent;
      b.addEventListener('click', function () { setTheme(t.id); });
      themeBox.appendChild(b);
    });
    themeBox.repaint = function () {
      themeBox.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === S.theme)); });
    };
    var accentBox = accentPicker(), paintAccents = accentBox.repaint;
    accentBox.repaint = function () {
      var t = themeById(S.theme);
      paintAccents();
      accentBox.firstChild.style.background = t ? t.accent : OWN;
      if (t && !S.accent) accentBox.lastChild.value = t.accent;
    };
    accentBox.repaint();
    var ownBg = el('<input type="color">');
    ownBg.value = S.bg;
    ownBg.addEventListener('input', function () { S.bg = ownBg.value; setTheme('custom'); });
    var ownRow = el('<label class="rdr-ownbg"><span>A page colour of your own</span></label>');
    ownRow.appendChild(ownBg);
    themeBox.repaint();

    /* Gurmukhi and English. One of the two always stays on. */
    function setGurmukhi(v) {
      S.gurmukhi = v;
      if (!v) S.english = true;
      if (!v && flowing()) { setLayout('split'); return; }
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

    var enSw = sw('Show English', function () { return S.english && !flowing(); }, function (v) {
      S.english = v;
      if (v && flowing()) { setLayout('para'); return; }
      if (!v && !S.gurmukhi) S.gurmukhi = true;
      apply(); save();
      gmSw.sync(); enSw.sync();
      reslide();
    });

    /* verses and quotes */
    function setLayout(v) {
      /* The page changes length: keep the same verse in view. */
      var keep = !para && window.scrollY > 200 && hasBlocks() && window.SIKHLIT_READER.here();
      S.layout = v;
      S.picked = true;
      if (v === 'flow') S.gurmukhi = true;
      apply(); save();
      paintLayout();
      gmSw.sync(); enSw.sync();
      reslide();
      if (keep) window.SIKHLIT_READER.go(keep);
    }
    var layoutSeg = seg('layout', [['split', 'Split view'], ['lines', 'Line by line'], ['para', 'Paragraph'], ['flow', 'Continuous']],
      function () { return S.layout; }, setLayout);
    layoutSeg.classList.add('rdr-seg4');
    var layoutNote = el('<p class="rdr-note"></p>');
    var SAYS = {
      split: 'The Gurmukhi line by line, then its English.',
      lines: 'Each Gurmukhi line with its English under it.',
      para: 'Each verse or passage as a paragraph, then its English.',
      flow: 'Gurmukhi only, with no breaks, as in a puratan manuscript.'
    };
    var joinRow = slideRow('Join short lines', 'join', 0, 10, 1,
      function (v) { return v ? 'up to ' + v + ' words' : 'off'; });
    joinRow.appendChild(el('<p class="rdr-note">A chhand whose lines average this many words or fewer is set two lines to a line.</p>'));
    var perRow = row('Each slide shows', '', seg('perslide', [['verse', 'One verse'], ['line', 'One line']],
      function () { return S.perslide; }, function (v) {
        S.perslide = v; apply(); save();
        paintLayout();
        reslide();
      }));
    var buildSw = sw('Reveal lines one at a time', function () { return S.build; },
      function (v) { S.build = v; save(); reslide(); });
    buildSw.classList.add('rdr-sub');
    perRow.appendChild(buildSw);
    var gapRow = slideRow('Gurmukhi to English', 'gap', 0, 400, 10, pct);
    var wrapRow = slideRow('Wrap long Gurmukhi lines', 'wrap', 0, 16, 1,
      function (v) { return v ? 'over ' + v + ' words' : 'off'; });
    wrapRow.appendChild(el('<p class="rdr-note">A chhand whose lines average more words than this has each line broken into even parts.</p>'));
    var perNote = el('<p class="rdr-note">To show or reveal one line at a time, choose Line by line under Layout.</p>');
    function paintLayout() {
      layoutSeg.repaint();
      layoutNote.textContent = SAYS[S.layout];
      gapRow.style.display = S.layout === 'flow' ? 'none' : '';
      wrapRow.style.display = S.layout === 'split' || S.layout === 'lines' ? '' : 'none';
      joinRow.style.display = S.layout === 'split' ? '' : 'none';
      perRow.style.display = S.layout === 'lines' ? '' : 'none';
      perNote.style.display = S.layout === 'lines' ? 'none' : '';
      buildSw.style.display = S.perslide === 'verse' ? '' : 'none';
    }
    paintLayout();
    /* screen */
    var navSw = plainSw('Navigation sidebar', 'nav'), tocSw = plainSw('Contents sidebar', 'toc');
    navSw.classList.add('rdr-desktop');
    tocSw.classList.add('rdr-desktop', 'rdr-tocsw');
    var scrollSw = sw('Scroll the page by itself', function () { return !!scrolling; }, function (v) {
      if (!v) { stopScroll(); return; }
      if (para) slideshow(false);
      showPanel(false);
      startScroll();
    });
    var speedRow = slideRow('Speed', 'speed', 5, 150, 5, function (v) { return String(v); });
    speedRow.appendChild(el('<p class="rdr-note">A click, a key or the mouse wheel stops it.</p>'));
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

    /* Under every tab, so it asks before it does anything. */
    var reset = el('<button type="button" class="rdr-reset">Reset all settings</button>'), sure = false;
    reset.addEventListener('blur', function () { sure = false; reset.textContent = 'Reset all settings'; });
    reset.addEventListener('click', function () {
      if (!sure) { sure = true; reset.focus(); reset.textContent = 'Press again to reset every setting'; return; }
      for (var k in DEFAULTS) S[k] = DEFAULTS[k];
      save();
      location.reload();
    });

    var marks = window.SIKHLIT_BOOKMARKS;
    marks = marks && hasBlocks() ? marks : null;
    var markRow = marks && row('Bookmarks', '', marks.panel());
    if (markRow) markRow.classList.add('rdr-marks');

    /* Page width and margins. The width centres the text; the margins say how far
       it stays from each edge. Moving a side margin takes over from the width, and
       moving the width gives the sides back to it. */
    var MARGINS = ['ml', 'mr', 'mt', 'mb'];
    var widthRow = row('Page width', '', document.createComment('')), widthVal = widthRow.querySelector('.rdr-val');
    function widthText() { return S.ml >= 0 ? 'set by margins' : S.measure >= 99 ? 'full' : S.measure + 'rem'; }
    var widthSl = slider(28, 99, 1, function () { return S.measure; }, function (v) {
      S.measure = v; S.ml = S.mr = -1;
      apply(); save(); syncMargins();
    }, widthText, widthVal);
    widthRow.appendChild(widthSl);

    /* The margin a side has now, whoever set it. */
    function marginNow(k) {
      if (S[k] >= 0) return S[k];
      var a = article(), c = getComputedStyle(a), r = a.getBoundingClientRect();
      var m = a.closest('.md-content').getBoundingClientRect();
      return Math.round(k === 'ml' ? (r.left - m.left + parseFloat(c.paddingLeft)) / window.innerWidth * 100
        : k === 'mr' ? (m.right - r.right + parseFloat(c.paddingRight)) / window.innerWidth * 100
        : k === 'mt' ? parseFloat(c.paddingTop) / window.innerHeight * 100
        : Math.max(0, parseFloat(c.paddingBottom) - (para ? barHeight() : 0)) / window.innerHeight * 100);
    }
    function setMargins(list) {
      list.forEach(function (x) { S[x[0]] = x[1]; });
      apply(); save(); syncMargins();
    }
    var fillSeg = seg('margins', [['normal', 'Normal'], ['fill', 'Fill the screen']], function () {
      return MARGINS.every(function (k) { return S[k] === -1; }) ? 'normal'
        : MARGINS.every(function (k) { return S[k] === 1; }) ? 'fill' : 'own';
    }, function (v) { setMargins(MARGINS.map(function (k) { return [k, v === 'fill' ? 1 : -1]; })); });
    var marginRow = row('Margins', '', fillSeg);
    var each = el('<details class="rdr-more"><summary>Set each margin</summary></details>');
    var marginSl = [['ml', 'Left', 40], ['mr', 'Right', 40], ['mt', 'Top', 30], ['mb', 'Bottom', 30]].map(function (m) {
      var k = m[0], r = row(m[1], '', document.createComment(''));
      var s = slider(0, m[2], 1, function () { return marginNow(k); }, function (v) {
        var other = k === 'ml' ? 'mr' : k === 'mr' ? 'ml' : null;
        /* the other side stays where it is */
        setMargins(other ? [[other, marginNow(other)], [k, v]] : [[k, v]]);
      }, pct, r.querySelector('.rdr-val'));
      r.appendChild(s);
      each.appendChild(r);
      return s;
    });
    each.appendChild(el('<p class="rdr-note">Per cent of the screen. A verse shorter than the screen still sits in the middle.</p>'));
    marginRow.appendChild(each);
    function syncMargins() {
      fillSeg.repaint();
      widthSl.sync();
      marginSl.forEach(function (s) { s.sync(); });
    }

    var hasNotes = !!document.querySelector('a.footnote-ref');
    var noteSize = slideRow('Footnote size', 'notesize', 40, 120, 4, pct);
    noteSize.style.display = S.slidenotes ? '' : 'none';
    var barRow = footPart(row('In the slideshow', '', seg('slidebar', [['foot', 'At the foot'], ['side', 'On the right']],
      function () { return S.slidebar; }, function (v) { S.slidebar = v; apply(); save(); if (para) show(at); })));
    var home = document.querySelector('.idx-home');
    var notes = window.SIKHLIT_NOTES, noteList = notes.panel(function () { showPanel(false); });

    /* A setting goes in the tab, and under the heading, that says what it changes:
       colours, the letters, their arrangement on the page, slides only, finding
       one's way, or the reader's own marks. The commonest come first. */
    tab('Colour', [
      group('Theme', [themeSeg, themeBox, ownRow]),
      group('Accent colour', [accentBox]),
      group('Quotes', [document.querySelector('article blockquote') && plainSw('Light tint behind quotes', 'tint')])
    ]);
    tab('Text', [
      group('Size and typeface', [
        slideRow('Text size', 'scale', 80, 300, 5, pct),
        picker('Typeface', FONTS, 'font', fontById(S.font).id),
        hasGm && slideRow('Gurmukhi size', 'gmscale', 70, 220, 5, pct),
        hasGm && picker('Gurmukhi typeface', GM_FONTS, 'gmfont', gmFontById(S.gmfont).id)
      ]),
      group('Show', [
        hasGm && gmSw, hasGm && enSw,
        hasQuotes && plainSw('Transliteration in Gurbani quotes', 'translit'),
        plainSw('Accent marks (s\u0101kh\u012b, not sakhi)', 'marks'),
        hasGm && lariSw, hasGm && assistSw
      ])
    ]);
    tab('Layout', [
      group('Verse layout', [hasVerses && layoutSeg, hasVerses && layoutNote, hasVerses && joinRow]),
      group('Spacing', [
        slideRow('Between lines', 'leading', 130, 260, 5, function (v) { return (v / 100).toFixed(2); }),
        hasVerses && gapRow,
        slideRow(hasVerses ? 'Between verses and paragraphs' : 'Between paragraphs', 'pspace', 0, 400, 10, pct)
      ]),
      group('Page', [
        widthRow, marginRow,
        row('Right edge', '', seg('align', [['left', 'Ragged'], ['justify', 'Justified']],
          function () { return S.align; }, function (v) { S.align = v; apply(); save(); })),
        hasQuotes && plainSw('Centre Gurbani quotes', 'center')
      ])
    ]);
    tab('Slides', canShow ? [
      group('On each slide', [
        hasVerses && perRow, hasVerses && perNote,
        hasVerses && beforeRow,
        hasVerses && wrapRow,
        hasNotes && sw('Footnotes at the foot of the slide', function () { return S.slidenotes; }, function (v) {
          S.slidenotes = v; save();
          noteSize.style.display = v ? '' : 'none';
          if (para) show(at);
        }),
        hasNotes && noteSize
      ]),
      group('Turning slides', [footPart(plainSw('Arrow buttons', 'arrows')), wheelSw, note])
    ] : []);
    tab('Navigate', [
      verses.length > 1 && goBox('Go to verse <kbd>V</kbd>'),
      group('Progress bar', [
        (hasPlace || canShow) && plainSw('Show the progress bar', 'track'),
        (hasPlace || canShow) && footPart(slideRow('Size', 'footsize', 60, 200, 10, pct)),
        hasPlace && canShow && barRow,
        hasPlace && footPart(plainSw('Always show the section names', 'place')), hasPlace && footPart(aheadSw)
      ]),
      group('Sidebars', [!home && navSw, !home && tocSw], 'rdr-desktop'),
      group('Auto-scroll', [scrollSw, speedRow])
    ]);
    tab('Notes', [
      noteList && notes.can && sw('Show highlights', notes.shown, notes.show),
      noteList, markRow
    ]);
    panel.appendChild(reset);
    var lastTab = null;
    try { lastTab = localStorage.getItem(TAB); } catch (e) {}
    openTab(lastTab);

    document.body.appendChild(panel);

    setBtn.addEventListener('click', function () { showPanel(panel.hidden); });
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
      showPanel(false);
    });

    /* slideshow wiring */
    prevBtn.addEventListener('click', function () { back(); });
    nextBtn.addEventListener('click', forward);
    exit.addEventListener('click', function () { slideshow(false); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('rdr-list-open')) { openRail(false); listBtn.focus(); return; }
      if (e.key === 'Escape' && !panel.hidden) { showPanel(false); setBtn.focus(); return; }
      if (e.target.matches('input, select, textarea, [contenteditable]')) return;
      if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey && !e.altKey &&
          hasGm) {
        e.preventDefault(); setGurmukhi(!S.gurmukhi); return;
      }
      if ((e.key === 'l' || e.key === 'L') && !e.ctrlKey && !e.metaKey && !e.altKey && hasGm) {
        e.preventDefault(); setLarivaar(!S.larivaar); return;
      }
      if ((e.key === 'v' || e.key === 'V') && !e.ctrlKey && !e.metaKey && !e.altKey && verses.length > 1) {
        e.preventDefault(); openQuick(); return;
      }
      if (!para) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault(); forward();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault(); back();
      } else if (e.key === 'Home') { e.preventDefault(); show(0); }
      else if (e.key === 'End') { e.preventDefault(); show(units.length - 1); }
      else if (e.key === 'Escape') slideshow(false);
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

    var tx = 0, ty = 0, swipe = false;
    document.addEventListener('touchstart', function (e) {
      swipe = para && e.touches.length === 1 && !e.target.closest('.rdr-panel');   /* a slider is not a swipe */
      if (!swipe) return;
      tx = e.touches[0].clientX; ty = e.touches[0].clientY;
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (!para || !swipe || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - tx;
      var dy = e.changedTouches[0].clientY - ty;
      if (!getSelection().isCollapsed) return;       /* choosing words, not turning the slide */
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) forward(); else back(); }
    }, { passive: true });

    /* The opening slide is measured, so measure again when the window changes,
       or when its words change size because a typeface has just arrived. */
    function refit() { fitOpening(); paintNotes(); paintBefore(); paintReveal(); }
    window.addEventListener('resize', function () { if (para) refit(); });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        if (document.body.classList.contains('rdr-opening')) fitOpening();
      });
      article().querySelectorAll(':scope > h1, :scope > h2, :scope > h3, :scope > blockquote, .rdr-open-main > *, .rdr-open-side > *')
        .forEach(function (e) { ro.observe(e); });
    }

    if (canShow && S.para) setPara(true);

    paintPlace();
    if (marks) marks.start();
    if (marks) notes.start();

    /* Keep our tint in step if the theme's own day/night toggle is used. */
    new MutationObserver(function () {
      if (S.theme === 'auto') return;
      var now = document.body.getAttribute('data-md-color-scheme');
      var want = scheme();
      if (now !== want) {
        S.theme = now === 'slate' ? 'night' : 'day';
        applyTheme(); save();
        panel.querySelectorAll('.rdr-seg, .rdr-accents, .rdr-themes').forEach(function (n) { if (n.repaint) n.repaint(); });
      }
    }).observe(document.body, { attributes: true, attributeFilter: ['data-md-color-scheme'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
