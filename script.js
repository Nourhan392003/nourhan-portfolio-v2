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


  /* ── scroll-driven motion ───────────────────────────────────
     Two pinned sequences, both driven by scroll progress and both
     disabled for reduced motion:
       .stage  the arch card grows from a card to a full-bleed panel
       .gallery  the work row travels horizontally while the band is pinned
     Everything is rAF-throttled and reads layout once per frame. */
  var arch = document.getElementById('arch');
  var stage = document.getElementById('stage');
  var gallery = document.getElementById('gallery');
  var row = document.getElementById('work-row');
  var sticky = gallery ? gallery.querySelector('.gallery__sticky') : null;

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

    if (arch && stage && !reduced) {
      var p = progressOf(stage, vh);
      /* 0 → small arch card, 1 → full-bleed panel */
      var scale = 0.66 + p * 1.85;
      var topR = 220 * (1 - p);
      var botR = 26 * (1 - p);
      arch.style.transform = 'scale(' + scale.toFixed(4) + ')';
      arch.style.borderRadius = topR.toFixed(1) + 'px ' + topR.toFixed(1) + 'px ' +
        botR.toFixed(1) + 'px ' + botR.toFixed(1) + 'px';
      arch.style.opacity = String(Math.max(0, 1 - Math.max(0, p - 0.82) / 0.18));
    }

    if (row && gallery && !reduced) {
      var travel = Math.max(0, row.scrollWidth - window.innerWidth + 80);
      /* the band must be tall enough to hold the horizontal travel while
         it is pinned, otherwise there is no scroll distance to drive it */
      var need = Math.round(vh + travel);
      if (gallery.style.height !== need + 'px') gallery.style.height = need + 'px';
      /* centre the pinned row in the viewport instead of letting it cling to
         the top edge and leave dead space under the cards */
      if (sticky) {
        var off = Math.max(0, Math.round((vh - sticky.offsetHeight) / 2)) + 'px';
        if (sticky.style.top !== off) sticky.style.top = off;
      }
      var gp = progressOf(gallery, vh);
      row.style.transform = 'translate3d(' + (-gp * travel).toFixed(1) + 'px,0,0)';
    }
  }
  function requestPaint() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(paint);
  }
  if (!reduced && (arch || row)) {
    window.addEventListener('scroll', requestPaint, { passive: true });
    window.addEventListener('resize', requestPaint);
    paint();
  }

  /* ── year ───────────────────────────────────────────────── */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
