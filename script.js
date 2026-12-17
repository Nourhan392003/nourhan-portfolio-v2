/* ============================================================
   Nourhan Ashraf — portfolio interactions
   Small and dependency-free: reveal on scroll, stat count-up,
   sticky nav state, mobile menu, copy-email toast.
   Nothing here plays media or moves content the visitor is reading.
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── reveal on scroll ───────────────────────────────────── */
  var revealables = [].slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }


  /* ── project ribbon ────────────────────────────────────────
     one arc, one centre, one radius: every card's place, tilt, size and
     dimness is derived from its angle on that arc, so the band reads as a
     single curve that wraps behind her and recedes on both sides. */
  (function () {
    var arc = document.querySelector('.hero__arc');
    if (!arc) return;
    var srcs = ['assets/work-khazana.jpg', 'assets/work-photographer.jpg', 'assets/work-cafe.jpg', 'assets/work-portfolio.jpg'];
    var N = 22, cards = [], i;
    for (i = 0; i < N; i++) {
      var fig = document.createElement('figure');
      var im = document.createElement('img');
      im.src = srcs[i % srcs.length];
      im.alt = '';
      fig.appendChild(im);
      arc.appendChild(fig);
      cards.push(fig);
    }
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var phase = 0, last = 0, cw = 0, ch = 0;

    function layout() {
      var W = arc.clientWidth || 1, H = arc.clientHeight || 1;
      var cx = W * 0.5, cy = H * 1.32, R = Math.max(H * 1.06, W * 0.52);
      cw = Math.max(132, Math.min(300, W * 0.21));
      ch = Math.round(cw * 0.57);
      for (var i = 0; i < N; i++) {
        var th = ((i / N) * 360 + phase) % 360;
        var t = th > 180 ? th - 360 : th;              /* -180..180 */
        var rad = t * Math.PI / 180;
        var a = Math.min(Math.abs(t) / 90, 1);
        var x = cx + R * Math.sin(rad);
        var y = cy - R * Math.cos(rad);
        var s = 1 - 0.42 * Math.pow(a, 1.15);
        var card = cards[i];
        card.style.width = cw + 'px';
        card.style.height = ch + 'px';
        card.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%) rotate(' + (t * 0.5).toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
        card.style.opacity = Math.max(0, 0.66 - 0.46 * Math.pow(a, 1.1)).toFixed(3);
        card.style.zIndex = String(100 - Math.round(Math.abs(t)));
      }
    }

    function tick(now) {
      if (!last) last = now;
      phase = (phase + (now - last) * 0.0045) % 360;     /* degrees per ms */
      last = now;
      layout();
      requestAnimationFrame(tick);
    }

    layout();
    if (reduced) {
      window.addEventListener('resize', layout);
    } else {
      requestAnimationFrame(tick);
    }
  })();

  /* ── stat count-up ──────────────────────────────────────── */
  var counters = [].slice.call(document.querySelectorAll('[data-count]'));
  function runCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    if (reduced) { el.textContent = String(target); return; }
    var start = null;
    var dur = 1100;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCount(entry.target);
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(runCount);
  }

  /* ── sticky nav ─────────────────────────────────────────── */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 24) nav.classList.add('is-stuck');
    else nav.classList.remove('is-stuck');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── mobile menu ────────────────────────────────────────── */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobile-menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      burger.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      menu.hidden = open;
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName !== 'A') return;
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Open menu');
      menu.hidden = true;
    });
  }

  /* ── copy email ─────────────────────────────────────────── */
  var toast = document.getElementById('toast');
  var toastMsg = document.getElementById('toast-msg');
  var toastTimer = null;
  function showToast(text) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 2400);
  }
  var copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var value = copyBtn.getAttribute('data-copy') || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () {
          showToast('Email copied');
        }, function () {
          showToast(value);
        });
      } else {
        showToast(value);
      }
    });
  }


  /* ── arch panel sequence ────────────────────────────────────
     Every .panelseq is one panel: it sits as a small arch card in its own
     row, grows to full-bleed as the section is scrolled, wipes its content
     in top to bottom, then shrinks back so the next panel can rise.
     The panel's size and cap radius are set in px each frame; the content
     is sized off the viewport, not the panel, so it never re-wraps while
     the panel is growing. Reduced motion and no-JS keep the static layout. */
  var seqs = [].slice.call(document.querySelectorAll('.panelseq'));

  function smooth(a, b, x) {
    if (x <= a) return 0;
    if (x >= b) return 1;
    var t = (x - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function paintPanels(vh) {
    if (!seqs.length) return;
    var vw = window.innerWidth;
    var phone = vw <= 900;
    var cardW = Math.min(Math.max(vw * (phone ? 0.40 : 0.16), phone ? 132 : 108), phone ? 184 : 250);
    var cardH = Math.min(cardW * (phone ? 1.5 : 1.62), vh * (phone ? 0.34 : 0.50));
    var capFull = phone ? vw * 0.22 : Math.min(vw * 0.5, 260);

    for (var i = 0; i < seqs.length; i++) {
      var seq = seqs[i];
      var stage = seq.querySelector('.panelseq__stage');
      var panel = seq.querySelector('.panel');
      if (!stage || !panel) continue;

      seq.style.setProperty('--cardw', cardW.toFixed(0) + 'px');
      var p = progressOf(seq, vh);
      /* grow, hold, then shrink back to the card */
      var grow = smooth(0.10, 0.50, p);
      var shrink = smooth(0.90, 1.0, p);
      var g = grow * (1 - shrink);

      var w = lerp(cardW, vw, g);
      var h = lerp(cardH, vh, g);
      var cap = lerp(cardW * 0.5, capFull, g);
      panel.style.setProperty('--pw', w.toFixed(1) + 'px');
      panel.style.setProperty('--ph', h.toFixed(1) + 'px');
      panel.style.setProperty('--cap', cap.toFixed(1) + 'px');
      panel.style.setProperty('--pbr', (16 * (1 - g)).toFixed(1) + 'px');
      /* on a phone the card sits a little above centre so the figures have room;
         the offset is gone by the time the panel is full-bleed */
      panel.style.setProperty('--pdy', (phone ? -vh * 0.06 * (1 - g) : 0).toFixed(1) + 'px');

      var cardOut = smooth(0.20, 0.34, p);
      var cardBack = smooth(0.905, 0.99, p);
      panel.style.setProperty('--cardop', Math.max(0, Math.min(1, 1 - cardOut + cardBack)).toFixed(3));

      var hold = 1 - smooth(0.88, 0.94, p);
      var l1 = smooth(0.44, 0.58, p) * hold;
      var l2 = smooth(0.52, 0.66, p) * hold;
      var meta = smooth(0.60, 0.72, p) * hold;
      panel.style.setProperty('--fullop', Math.min(1, smooth(0.32, 0.46, p) * hold * 1.5).toFixed(3));
      panel.style.setProperty('--wipe1', (100 - l1 * 100).toFixed(1) + '%');
      panel.style.setProperty('--wipe2', (100 - l2 * 100).toFixed(1) + '%');
      panel.style.setProperty('--metafop', meta.toFixed(3));
      var pop = smooth(0.32, 0.50, p) * hold;
      panel.style.setProperty('--pop', pop.toFixed(3));
      panel.style.setProperty('--py', (16 * (1 - pop)).toFixed(1) + 'px');

      var nums = seq.querySelector('.numbers');
      if (nums) {
        var fade = 1 - smooth(0.06, 0.30, p);
        nums.style.opacity = fade.toFixed(3);
        nums.style.transform = 'translate3d(0,' + (-16 * (1 - fade)).toFixed(1) + 'px,0)';
      }
    }
  }

  if (seqs.length && !reduced) {
    seqs.forEach(function (s) { s.classList.add('is-live'); });
  }

  /* ── scroll-driven motion ───────────────────────────────────
     Two pinned sequences, both driven by scroll progress and both
     disabled for reduced motion:
       .stage  the arch card grows from a card to a full-bleed panel
       .gallery  the work row travels horizontally while the band is pinned
     Everything is rAF-throttled and reads layout once per frame. */
  var gallery = document.getElementById('gallery');
  var row = document.getElementById('work-row');
  var sticky = gallery ? gallery.querySelector('.gallery__sticky') : null;
  var cards = row ? [].slice.call(row.children) : [];
  var arcOn = !!(gallery && cards.length && !reduced);
  if (arcOn) gallery.classList.add('gallery--arc');
  var arcSized = false;

  function progressOf(el, vh) {
    var r = el.getBoundingClientRect();
    var total = r.height - vh;
    if (total <= 0) return 0;
    return Math.min(1, Math.max(0, -r.top / total));
  }

  var ticking = false;
  function paint() {
    ticking = false;
    var vh = window.innerHeight;

    paintPanels(vh);

    if (arcOn) {
      var narrow = window.innerWidth < 760;
      /* the stage has to hold the tallest card, because the cards are
         positioned on the arc and no longer size the row themselves */
      if (!arcSized) {
        var maxH = 0;
        for (var i = 0; i < cards.length; i++) {
          maxH = Math.max(maxH, cards[i].offsetHeight);
        }
        if (maxH) {
          row.style.height = (maxH + (narrow ? 20 : 40)) + 'px';
          arcSized = true;
        }
      }
      /* the band's scroll length is what drives the swing between cards */
      var need = Math.round(vh + (cards.length - 1) * Math.round(vh * 0.5));
      if (gallery.style.height !== need + 'px') gallery.style.height = need + 'px';
      if (sticky) {
        var off = Math.max(0, Math.round((vh - sticky.offsetHeight) / 2)) + 'px';
        if (sticky.style.top !== off) sticky.style.top = off;
      }
      var gp = progressOf(gallery, vh);
      var floatPos = gp * (cards.length - 1);
      var step = narrow
        ? Math.round(Math.min(window.innerWidth * 0.52, 210))
        : Math.min(330, Math.round(window.innerWidth * 0.23));
      var depth = narrow ? 80 : 150;
      var ryMax = narrow ? 16 : 24;
      for (var k = 0; k < cards.length; k++) {
        var card = cards[k];
        var o = k - floatPos;
        var a = Math.abs(o);
        if (a > 2.6) {
          card.style.opacity = '0';
          card.style.pointerEvents = 'none';
          continue;
        }
        var tx = o * step;
        var tz = -140 + Math.pow(a, 1.2) * depth;
        var ry = o * -ryMax;
        var sc = 1 - Math.min(0.16, a * 0.05);
        var op = a < 0.5 ? 1 : Math.max(narrow ? 0.2 : 0.32, 1 - (a - 0.5) * 0.42);
        card.style.transform = 'translate(-50%,-50%) translate3d(' + tx.toFixed(1) + 'px,0,' +
          tz.toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
        card.style.opacity = op.toFixed(2);
        card.style.pointerEvents = a < 0.5 ? 'auto' : 'none';
        card.style.zIndex = String(Math.round(40 - a * 6));
        if (!card.classList.contains('is-in')) card.classList.add('is-in');
      }
    }
  }
  function requestPaint() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(paint);
  }
  if (!reduced && (seqs.length || row)) {
    window.addEventListener('scroll', requestPaint, { passive: true });
    window.addEventListener('resize', function () { arcSized = false; requestPaint(); });
    window.addEventListener('load', function () { arcSized = false; requestPaint(); });
    paint();
  }

  /* ── year ───────────────────────────────────────────────── */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
