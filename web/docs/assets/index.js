/* Index pages (the main page, each text, each division): a zoom that makes the
   titles larger or smaller and, on the pages of a text or division, a choice of
   list or columns. Both are remembered in the browser and shared by every index page. */
(function () {
  'use strict';

  var idx = document.querySelector('.idx');
  if (!idx) return;

  var KEY = 'sikhlit.index.v1', STEPS = [30, 40, 50, 60, 70, 80, 90, 100, 115, 130, 150, 175, 200];
  var S = { view: 'list', zoom: 100 };
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (raw.view === 'cards') S.view = 'cards';
    if (STEPS.indexOf(raw.zoom) >= 0) S.zoom = raw.zoom;
  } catch (e) {}

  var bar = document.createElement('div');
  bar.className = 'idx-tools';
  var views = idx.matches('.idx-text');
  bar.innerHTML =
    (!views ? '' : '<div role="group" aria-label="View">' +
      '<button type="button" data-view="list">List</button>' +
      '<button type="button" data-view="cards">Columns</button></div>') +
    '<div role="group" aria-label="Zoom">' +
      '<button type="button" data-zoom="-1" aria-label="Zoom out">&minus;</button>' +
      '<output></output>' +
      '<button type="button" data-zoom="1" aria-label="Zoom in">+</button></div>';
  idx.parentNode.insertBefore(bar, idx);

  function paint() {
    document.documentElement.classList.toggle('idx-cards', views && S.view === 'cards');
    document.documentElement.style.setProperty('--idx-zoom', S.zoom / 100);
    bar.querySelectorAll('[data-view]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.view === S.view));
    });
    bar.querySelector('output').textContent = S.zoom + '%';
    bar.querySelector('[data-zoom="-1"]').disabled = S.zoom === STEPS[0];
    bar.querySelector('[data-zoom="1"]').disabled = S.zoom === STEPS[STEPS.length - 1];
  }

  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.view) S.view = b.dataset.view;
    else S.zoom = STEPS[STEPS.indexOf(S.zoom) + Number(b.dataset.zoom)] || S.zoom;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (err) {}
    paint();
  });

  paint();

  /* The main page always opens with its sidebars closed (reading.css). There the
     sidebar button opens them for this visit only, and leaves alone what the
     reader has chosen for the readings. */
  if (document.querySelector('.idx-home')) {
    var mark = function () {        // reader.js makes the button, maybe after this runs
      var b = document.querySelector('.rdr-navbtn');
      if (b) b.setAttribute('aria-pressed', String(document.body.classList.contains('idx-side')));
    };
    window.addEventListener('load', mark);
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.rdr-navbtn')) return;
      e.stopPropagation();
      document.body.classList.toggle('idx-side');
      mark();
    }, true);
  }
})();
