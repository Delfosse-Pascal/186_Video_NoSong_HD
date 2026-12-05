/* ============================================================
   app.js — comportements locaux
   Tout passe par délégation document (menu.js du CDN réécrit
   header.innerHTML et détruit les listeners directs).
   ============================================================ */
(function () {
  'use strict';

  // ---------- Polices cyclables ----------
  var FONTS = [
    '"Cinzel", "Cormorant Garamond", "Georgia", serif',      // calligraphique
    '"Inter", "Segoe UI", system-ui, sans-serif',
    '"Courier New", monospace',
    '"Palatino Linotype", "Book Antiqua", Palatino, serif',
    '"Trebuchet MS", "Lucida Sans Unicode", sans-serif'
  ];

  // ---------- Restauration localStorage (font/theme) ----------
  function restorePrefs() {
    try {
      var t = localStorage.getItem('bb_theme');
      if (t) document.documentElement.setAttribute('data-theme', t);
      var f = localStorage.getItem('bb_font');
      if (f !== null) {
        var idx = parseInt(f, 10);
        if (!isNaN(idx) && idx >= 0 && idx < FONTS.length) {
          document.documentElement.style.setProperty('--font-app', FONTS[idx]);
        }
      }
    } catch (e) {}
  }
  restorePrefs();

  // ---------- Calcul chemin Accueil (via meta bb-depth) ----------
  function computeHome() {
    var meta = document.querySelector('meta[name="bb-depth"]');
    var depth = meta ? parseInt(meta.getAttribute('content'), 10) || 0 : 0;
    return depth === 0 ? 'index.html' : new Array(depth + 1).join('../') + 'index.html';
  }

  // ---------- Thème ----------
  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    var nxt = cur === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', nxt);
    try { localStorage.setItem('bb_theme', nxt); } catch (e) {}
  }

  // ---------- Police ----------
  function cycleFont() {
    var idx = 1; // 1er clic sans pref => passe à la 2e police
    try {
      var f = localStorage.getItem('bb_font');
      if (f !== null) idx = (parseInt(f, 10) + 1) % FONTS.length;
    } catch (e) {}
    document.documentElement.style.setProperty('--font-app', FONTS[idx]);
    try { localStorage.setItem('bb_font', String(idx)); } catch (e) {}
  }

  // ---------- Musique popup ----------
  var musicWin = null;
  function openMusicWindow() {
    var meta = document.querySelector('meta[name="bb-depth"]');
    var depth = meta ? parseInt(meta.getAttribute('content'), 10) || 0 : 0;
    var prefix = depth === 0 ? '' : new Array(depth + 1).join('../');
    var url = prefix + 'musique/player.html';
    var features = 'width=520,height=720,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes';
    if (musicWin && !musicWin.closed) {
      try { musicWin.focus(); return; } catch (e) {}
    }
    musicWin = window.open(url, 'bb_music_player', features);
    if (musicWin) { try { musicWin.focus(); } catch (e) {} }
  }

  // ---------- Délégation toolbar (survit à menu.js) ----------
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var btn = t.closest('#btn-music, #btn-font, #btn-home, #btn-theme, .btn-music-hero');
    if (!btn) return;
    e.preventDefault();
    switch (btn.id) {
      case 'btn-music': openMusicWindow(); break;
      case 'btn-font':  cycleFont();        break;
      case 'btn-home':  window.location.href = computeHome(); break;
      case 'btn-theme': toggleTheme();      break;
    }
    if (btn.classList && btn.classList.contains('btn-music-hero')) {
      openMusicWindow();
    }
  });

  // ============================================================
  //  Lightbox + Fullscreen vidéo
  // ============================================================
  var lb = null, lbStage = null, lbImg = null, lbVideo = null, lbCap = null;
  var lbItems = [];  // [{full, name, info, kind}]
  var lbIndex = 0;

  function ensureLightbox() {
    if (lb) return;
    lb = document.createElement('div');
    lb.className = 'lb-overlay';
    lb.innerHTML =
      '<button type="button" class="lb-close" aria-label="Fermer">×</button>' +
      '<button type="button" class="lb-prev" aria-label="Précédent">‹</button>' +
      '<button type="button" class="lb-next" aria-label="Suivant">›</button>' +
      '<div class="lb-stage">' +
        '<img alt="" style="display:none">' +
        '<video controls style="display:none"></video>' +
        '<div class="lb-caption"></div>' +
      '</div>';
    document.body.appendChild(lb);
    lbStage = lb.querySelector('.lb-stage');
    lbImg = lb.querySelector('img');
    lbVideo = lb.querySelector('video');
    lbCap = lb.querySelector('.lb-caption');

    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLightbox();
    });
    lb.querySelector('.lb-close').addEventListener('click', closeLightbox);
    lb.querySelector('.lb-prev').addEventListener('click', function () { navigateLB(-1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { navigateLB(+1); });
  }

  function showLBItem() {
    var it = lbItems[lbIndex];
    if (!it) return;
    lbImg.style.display = 'none';
    lbVideo.style.display = 'none';
    try { lbVideo.pause(); lbVideo.removeAttribute('src'); lbVideo.load(); } catch (e) {}
    if (it.kind === 'video') {
      lbVideo.src = it.full;
      lbVideo.style.display = 'block';
      lbVideo.play().catch(function () {});
    } else {
      lbImg.src = it.full;
      lbImg.alt = it.name || '';
      lbImg.style.display = 'block';
    }
    lbCap.textContent = (it.name || '') + (it.info ? '  ·  ' + it.info : '');
  }

  function openLightbox(items, idx) {
    ensureLightbox();
    lbItems = items;
    lbIndex = idx;
    showLBItem();
    lb.classList.add('open');
  }
  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove('open');
    try { lbVideo.pause(); lbVideo.removeAttribute('src'); lbVideo.load(); } catch (e) {}
  }
  function navigateLB(delta) {
    if (!lbItems.length) return;
    lbIndex = (lbIndex + delta + lbItems.length) % lbItems.length;
    showLBItem();
  }

  // Touche Échap / flèches
  document.addEventListener('keydown', function (e) {
    if (!lb || !lb.classList.contains('open')) {
      // ESC en fullscreen vidéo natif → sortie automatique par le navigateur
      return;
    }
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') navigateLB(-1);
    else if (e.key === 'ArrowRight') navigateLB(+1);
  });

  // ---------- Délégation médias (cards, fullscreen, lightbox) ----------
  function collectItemsFromContainer(scope) {
    var cards = scope.querySelectorAll('[data-lb-full]');
    var arr = [];
    cards.forEach(function (el) {
      arr.push({
        full: el.getAttribute('data-lb-full'),
        name: el.getAttribute('data-lb-name') || '',
        info: el.getAttribute('data-lb-info') || '',
        kind: el.getAttribute('data-lb-kind') || 'image',
        el: el
      });
    });
    return arr;
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    // Fullscreen badge
    var fs = t.closest('.fs-badge');
    if (fs) {
      e.preventDefault();
      e.stopPropagation();
      var card = fs.closest('.media-card');
      if (!card) return;
      var vid = card.querySelector('video');
      if (vid) {
        if (vid.requestFullscreen) vid.requestFullscreen().catch(function(){});
        else if (vid.webkitRequestFullscreen) vid.webkitRequestFullscreen();
        else if (vid.msRequestFullscreen) vid.msRequestFullscreen();
        vid.play().catch(function(){});
      }
      return;
    }

    // Play badge → ouvre lightbox (lecture fiable plein cadre)
    var play = t.closest('.play-badge');
    if (play) {
      e.preventDefault();
      e.stopPropagation();
      var card2 = play.closest('.media-card[data-lb-full]');
      if (card2) {
        var scope2 = card2.closest('.media-grid') || document;
        var items2 = collectItemsFromContainer(scope2);
        var idx2 = items2.findIndex(function (x) { return x.el === card2; });
        if (idx2 < 0) idx2 = 0;
        openLightbox(items2, idx2);
      }
      return;
    }

    // Lightbox via clic sur conteneur taggé
    var node = t.closest('[data-lb-full]');
    if (node) {
      // Si on a cliqué dans les contrôles natifs vidéo : ignorer
      if (t.closest('video') || t.closest('audio')) return;
      e.preventDefault();
      var scope = node.closest('.media-grid') || document;
      var items = collectItemsFromContainer(scope);
      var idx = items.findIndex(function (x) { return x.el === node; });
      if (idx < 0) idx = 0;
      openLightbox(items, idx);
    }
  });

  // ESC global : sortir du fullscreen natif (le navigateur le fait, on s'assure
  // juste que la vidéo se met en pause si demandée)
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement) {
      document.querySelectorAll('video').forEach(function (v) {
        // ne pause que celles en lecture inline plein-écran
      });
    }
  });

  // ---------- Génération vignette dynamique pour vidéos sans poster ----------
  // Astuce : on capte 'loadeddata' → on dessine la frame 0 sur un canvas → on
  // l'utilise comme poster. Économise un round-trip si la balise a déjà
  // preload=metadata, certains navigateurs n'affichent rien sans cela.
  function attachVideoThumbnails() {
    document.querySelectorAll('video[data-thumb-auto]').forEach(function (v) {
      if (v.dataset.thumbDone) return;
      var handle = function () {
        try {
          var cnv = document.createElement('canvas');
          cnv.width = v.videoWidth || 480;
          cnv.height = v.videoHeight || 270;
          var ctx = cnv.getContext('2d');
          // se positionner à 1 sec si possible pour éviter écran noir
          if (v.duration && v.duration > 1.2 && v.currentTime < 0.5) {
            v.currentTime = Math.min(1, v.duration / 2);
            return;
          }
          ctx.drawImage(v, 0, 0, cnv.width, cnv.height);
          v.poster = cnv.toDataURL('image/jpeg', 0.7);
          v.dataset.thumbDone = '1';
        } catch (e) { /* CORS ou source non décodable */ }
      };
      v.addEventListener('loadeddata', handle);
      v.addEventListener('seeked', handle);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachVideoThumbnails);
  } else {
    attachVideoThumbnails();
  }

  // Expose minimal pour debug
  window.__bb = {
    openMusic: openMusicWindow,
    cycleFont: cycleFont,
    toggleTheme: toggleTheme,
    computeHome: computeHome,
    openLightbox: openLightbox
  };
})();
