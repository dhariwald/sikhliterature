/* Gurmukhi helpers for reader.js.

   1. Older Gurmukhi fonts (Gurbani Akhar layout: Riyasti, Puratan Hathlikhat
      and the like) hold no Unicode Gurmukhi at all. Their letters sit on the
      English keys: "s" is drawn as ਸ. toAkhar() rewrites Unicode Gurmukhi into
      that layout, and showAkhar() swaps it in on the page while such a font is
      chosen. The page's own text comes back when another font is picked.
   2. markWords() wraps each word of a verse, so larivaar can close the gaps
      and larivaar assist can colour every other word. It wraps modern
      punctuation too, which larivaar leaves out. */
window.SIKHLIT_GURMUKHI = (function () {
  'use strict';

  var MAP = {
    'ੳ': 'a', 'ਅ': 'A', 'ੲ': 'e', 'ਸ': 's', 'ਹ': 'h', 'ਕ': 'k', 'ਖ': 'K', 'ਗ': 'g', 'ਘ': 'G', 'ਙ': '|',
    'ਚ': 'c', 'ਛ': 'C', 'ਜ': 'j', 'ਝ': 'J', 'ਞ': '\\', 'ਟ': 't', 'ਠ': 'T', 'ਡ': 'f', 'ਢ': 'F', 'ਣ': 'x',
    'ਤ': 'q', 'ਥ': 'Q', 'ਦ': 'd', 'ਧ': 'D', 'ਨ': 'n', 'ਪ': 'p', 'ਫ': 'P', 'ਬ': 'b', 'ਭ': 'B', 'ਮ': 'm',
    'ਯ': 'X', 'ਰ': 'r', 'ਲ': 'l', 'ਵ': 'v', 'ੜ': 'V',
    'ਆ': 'Aw', 'ਇ': 'ie', 'ਈ': 'eI', 'ਉ': 'au', 'ਊ': 'aU', 'ਏ': 'ey', 'ਐ': 'AY', 'ਓ': 'E', 'ਔ': 'AO',
    'ਾ': 'w', 'ਿ': 'i', 'ੀ': 'I', 'ੁ': 'u', 'ੂ': 'U', 'ੇ': 'y', 'ੈ': 'Y', 'ੋ': 'o', 'ੌ': 'O',
    'ੰ': 'M', 'ਂ': 'N', 'ੱ': '~', 'ਃ': 'Ú', '਼': 'æ', '੍': '@', 'ੑ': '@', 'ੵ': 'Ï', 'ੴ': '<',
    '।': '[', '॥': ']',
    '੦': '0', '੧': '1', '੨': '2', '੩': '3', '੪': '4', '੫': '5', '੬': '6', '੭': '7', '੮': '8', '੯': '9'
  };
  var DOTTED = { 'ਸ਼': 'S', 'ਖ਼': '^', 'ਗ਼': 'Z', 'ਜ਼': 'z', 'ਫ਼': '&', 'ਲ਼': 'L' };
  var UNDER = { 'ਰ': 'R', 'ਹ': 'H', 'ਵ': 'Í', 'ਯ': 'Î', 'ਚ': 'ç', 'ਟ': '†', 'ਤ': 'œ', 'ਨ': '˜' };

  var CLUSTER = /([\u0A05-\u0A39\u0A5C\u0A72\u0A73]\u0A3C?(?:\u0A4D[\u0A15-\u0A39]\u0A3C?)*)\u0A3F/g;

  function toAkhar(s) {
    return s.normalize('NFD')                      /* ਸ਼ always as ਸ + dot */
      .replace(/[\u200c\u200d]/g, '')
      .replace(CLUSTER, '\u0A3F$1')                /* sihari is typed before its letter */
      .replace(/\u0A3E\u0A02/g, 'W')               /* kanna and bindi share one shape */
      .replace(/\u0A4D([\u0A15-\u0A39])/g, function (m, c) { return UNDER[c] || m; })
      .replace(/[\u0A15-\u0A39]\u0A3C/g, function (m) { return DOTTED[m] || m; })
      .replace(/[\u0A00-\u0A7F\u0964\u0965]/g, function (c) { return MAP[c] || c; });
  }

  var RUN = /[\u0A00-\u0A7F\u0964\u0965\u200c\u200d]+/g;

  function textNodes(host, test) {
    var w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT), out = [], n;
    while ((n = w.nextNode())) if (test.test(n.nodeValue)) out.push(n);
    return out;
  }

  function hideAkhar(host) {
    host.querySelectorAll('.rdr-akhar').forEach(function (s) {
      var p = s.parentNode;
      p.replaceChild(document.createTextNode(s.getAttribute('data-gm')), s);
      p.normalize();
    });
  }

  function showAkhar(host) {
    textNodes(host, /[\u0A00-\u0A7F\u0964\u0965]/).forEach(function (n) {
      if (n.parentNode.classList.contains('rdr-akhar')) return;
      var t = n.nodeValue, f = document.createDocumentFragment(), last = 0, m;
      RUN.lastIndex = 0;
      while ((m = RUN.exec(t))) {
        if (m.index > last) f.appendChild(document.createTextNode(t.slice(last, m.index)));
        var s = document.createElement('span');
        s.className = 'rdr-akhar';
        s.setAttribute('data-gm', m[0]);
        s.textContent = toAkhar(m[0]);
        f.appendChild(s);
        last = m.index + m[0].length;
      }
      if (last < t.length) f.appendChild(document.createTextNode(t.slice(last)));
      n.parentNode.replaceChild(f, n);
    });
  }

  var LETTER = /[\u0A05-\u0A39\u0A59-\u0A5E\u0A72-\u0A74]/;

  /* Commas, quotation marks and the rest, which editors added. The dandis (। ॥)
     are the text's own and stay; so does a row of dots, which marks a gap in it. */
  var DOTS = '\\.{3,}|\u2026';
  var PUNCT = new RegExp('(' + DOTS + ')|[!-/:-@[-`{-~\u00a1-\u00bf\u2010-\u2027\u2030-\u205e]+', 'g');

  function addText(host, t) {
    var last = 0, m;
    PUNCT.lastIndex = 0;
    while ((m = PUNCT.exec(t))) {
      if (m[1]) continue;
      if (m.index > last) host.appendChild(document.createTextNode(t.slice(last, m.index)));
      var s = document.createElement('span');
      s.className = 'rdr-pn';
      s.textContent = m[0];
      host.appendChild(s);
      last = m.index + m[0].length;
    }
    if (last < t.length) host.appendChild(document.createTextNode(t.slice(last)));
  }

  function bare(t) { return t.replace(PUNCT, function (m, dots) { return dots || ''; }); }

  /* Wrap the words of one verse paragraph or line. A space is closed up in
     larivaar only when it stands between two words: the gap after । or ॥ and
     around verse numbers stays. */
  function markWords(host) {
    var n = 0, ended = true, gap = null;
    textNodes(host, /[\s\S]/).forEach(function (node) {
      if (node.parentNode.closest('sup, .rdr-w')) return;
      var f = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (t) {
        if (!t) return;
        if (/^\s+$/.test(t)) {
          gap = document.createElement('span');
          gap.className = ended ? '' : 'rdr-sp';
          gap.textContent = ' ';
          f.appendChild(gap);
          f.appendChild(document.createElement('wbr'));
          return;
        }
        var core = bare(t);
        if (!core) {                    /* "!" on its own: no word, and no break between words */
          addText(f, t);
          return;
        }
        if (!LETTER.test(t)) {
          if (gap) gap.className = '';
          addText(f, t);
          ended = true;
        } else {
          var w = document.createElement('span');
          w.className = 'rdr-w' + (n++ % 2 ? ' rdr-w2' : '');
          addText(w, t);
          f.appendChild(w);
          ended = /[\u0964\u0965]$/.test(core);
        }
        gap = null;
      });
      node.parentNode.replaceChild(f, node);
    });
  }

  function countWords(text) {
    return text.split(/\s+/).filter(function (t) { return LETTER.test(t); }).length;
  }

  return { toAkhar: toAkhar, showAkhar: showAkhar, hideAkhar: hideAkhar,
           markWords: markWords, countWords: countWords, textNodes: textNodes };
})();
