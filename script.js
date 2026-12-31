/* ============================================================
   Nourhan Ashraf — portfolio interactions
   Small and dependency-free: reveal on scroll, stat count-up,
   sticky nav state, mobile menu, copy-email toast.
   Nothing here plays media or moves content the visitor is reading.
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the Arabic pages write their own words for the two labels this file sets */
  var AR = (document.documentElement.lang || '').slice(0, 2) === 'ar';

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
    var srcs = ['assets/work-khazana.jpg', 'assets/work-photographer.jpg', 'assets/work-cafe.jpg'];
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
  var counters = [].slice.call(document.querySelectorAll('[data-count]')).filter(function (el) {
    return !el.closest('.panelseq');   /* the panel figures are driven by scroll */
  });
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

  /* ── section cards rise from below ─────────────────────────
     every section after the numbers panel enters the way the reference's
     cream card does: it travels up from the bottom edge with a rounded top
     and settles. The transform only exists while the section's top edge is
     between the bottom of the screen and a quarter down, so once a section
     is in place it is at identity and sticky children are untouched. */
  (function () {
    if (reduced) return;
    var secs = [].slice.call(document.querySelectorAll('main > section')).filter(function (s) {
      return !s.classList.contains('hero') && !s.classList.contains('panelseq') && !s.classList.contains('deck');
    });
    if (!secs.length) return;
    secs.forEach(function (s) { s.classList.add('rise-sec'); });
    var ticking = false;
    function paint() {
      ticking = false;
      var vh = window.innerHeight || 1;
      for (var i = 0; i < secs.length; i++) {
        var r = secs[i].getBoundingClientRect();
        /* the transform moves the box it is measured from, so read the
           untransformed top (scale has its origin on the top edge and does
           not move it) — otherwise the entry feeds on itself and snaps */
        var baseTop = r.top - (secs[i]._ty || 0);
        /* 0 while the section is still below the fold, 1 once its top edge
           has travelled a little under a third of the way up the screen */
        var prog = (vh - baseTop) / (vh * 0.62);
        prog = prog < 0 ? 0 : prog > 1 ? 1 : prog;
        if (prog >= 1) {
          secs[i].style.transform = '';
          secs[i].style.setProperty('--rise', '0');
          secs[i].style.setProperty('--deck', '0');
          secs[i]._ty = 0;
          continue;
        }
        var e = prog * prog * (3 - 2 * prog);
        /* the reference's closing beat: the cream card arrives diagonally
           from the lower right, tipped a couple of degrees, with a second
           card behind it offset to the right, then straightens and settles
           centred. k runs 1 -> 0 across the entry. */
        var k = 1 - e;
        var vw = window.innerWidth || 1;
        var ty = k * Math.min(vh * 0.26, 250);
        var dx = k * Math.min(vw * 0.10, 150);
        var rot = k * -6.5;
        /* the card lies flat and far away, then stands up toward the viewer:
           the vertical squash unwinds faster than the width, so the card
           lifts off the floor instead of just sliding up */
        var sx = 0.62 + 0.38 * e;
        var sy = 0.26 + 0.74 * (e * e * (3 - 2 * e));
        secs[i]._ty = ty;
        secs[i].style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
        secs[i].style.setProperty('--deck', k.toFixed(3));
      }
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req, { passive: true });
    paint();
  })();

  /* ── nav jumps ──────────────────────────────────────────────
     an anchor click should land the section head below the sticky bar; the
     CSS scroll-margin alone lands short because the sections above settle
     after the jump, so the position is set here and corrected once. */
  (function () {
    var links = [].slice.call(document.querySelectorAll('a[href^="#"]'));
    /* a section's layout position, read from offsetTop. getBoundingClientRect
       would be the obvious way, but every section below the numbers panel is
       still travelling on its rise-in transform when a jump lands, so the rect
       measures the section part-way up the screen and the jump overshoots by
       that distance. That is what left the About heading sitting under the bar
       after a tap. offsetTop ignores transforms, so the landing is the same
       every time, and it is applied again after the rise settles in case the
       page above it reflows. */
    function docTop(el) {
      var y = 0, n = el;
      while (n) { y += n.offsetTop || 0; n = n.offsetParent; }
      return y;
    }
    function land(t, smooth) {
      window.scrollTo({ top: Math.max(0, docTop(t) - 88), behavior: smooth ? 'smooth' : 'auto' });
      [420, 950].forEach(function (ms) {
        setTimeout(function () {
          var y2 = Math.max(0, docTop(t) - 88);
          if (Math.abs(y2 - window.scrollY) > 4) window.scrollTo({ top: y2, behavior: 'auto' });
        }, ms);
      });
    }
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id === '#') return;
        var t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        land(t, !reduced);
        if (history.replaceState) history.replaceState(null, '', id);
      });
    });
  })();

  /* ── sticky nav ─────────────────────────────────────────── */
  var nav = document.getElementById('nav');
  var hero = document.getElementById('hero');
  var navLastY = 0;
  function onScroll() {
    if (!nav) return;
    var y = window.scrollY;
    if (y > 24) nav.classList.add('is-stuck');
    else nav.classList.remove('is-stuck');
    /* the hero is warm: the nav reads dark on it and light after it */
    var inHero = !!(hero && hero.getBoundingClientRect().bottom > 74);
    if (inHero) nav.classList.add('is-warm');
    else nav.classList.remove('is-warm');
    /* over the hero the bar has no background of its own, so its blur only
       smears whatever slides under it, her face included. it steps out of the
       way while the page moves down and returns on the way up. */
    var burger = document.getElementById('burger');
    var menuOpen = !!(burger && burger.getAttribute('aria-expanded') === 'true');
    if (inHero && !menuOpen && y > 120 && y > navLastY + 4) nav.classList.add('is-hidden');
    else if (!inHero || menuOpen || y <= 120 || y < navLastY - 4) nav.classList.remove('is-hidden');
    navLastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── she introduces herself ────────────────────────────────
     The clip starts on its own when the page opens, muted (every browser
     blocks sound until the reader touches the page). The button is then the
     unmute: one tap brings the sound in, a second one mutes it again, and the
     line she speaks is not written on the page. Nothing starts on its own for
     a reader who asked for less motion, and the clip is never restarted by
     scrolling. */
  (function () {
    var video = document.getElementById('hero-video');
    var btn = document.getElementById('hero-play');
    var label = document.getElementById('hero-play-text');
    if (!video || !btn) return;

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var L_PLAY = AR ? 'شغّل الصوت' : 'Play with sound';
    var L_SOUND = AR ? 'شغّل الصوت' : 'Turn the sound on';
    var L_MUTE = AR ? 'اقفل الصوت' : 'Mute the sound';
    var started = false;

    /* the clip is the heaviest thing this page paints, and it is not the
       first paint: the poster (43 KB) holds the hero until the document has
       loaded and the browser is idle, then the clip is asked for. a visitor
       never sees a gap: the poster is the frame the clip opens on. */
    var HERO_SRC = video.getAttribute('data-src');
    function loadHero() {
      if (!HERO_SRC || video.getAttribute('src')) return;
      video.setAttribute('src', HERO_SRC);
      video.load();
    }
    function whenIdle(fn) {
      if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 1500 });
      else setTimeout(fn, 300);
    }

    /* she asked why the visitor has to find the button: the first touch,
       scroll, click or key anywhere on the page brings the sound in by
       itself. the button still works and still owns its own toggle, so a tap
       on it is never fought by this. nothing here runs for a reader who asked
       for less motion: the clip does not start for them at all. */
    var interacted = false;
    /* a scroll can also come from the page itself (a restored position, a
       jump), so only a real touch, click, wheel or key may turn the clip's
       sound on at the start. a scroll still brings the sound in afterwards. */
    var touchedByHand = false;
    var GESTURES = ['pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'];

    function detachGestures() {
      GESTURES.forEach(function (n) {
        window.removeEventListener(n, onGesture, true);
        document.removeEventListener(n, onGesture, true);
      });
    }

    function onGesture(e) {
      if (e.target && btn.contains(e.target)) return; /* the button toggles itself */
      interacted = true;
      if (e.type !== 'scroll') touchedByHand = true;
      detachGestures();
      if (reduce) return;
      if (!video.paused && video.muted) { video.muted = false; paint(); }
    }

    GESTURES.forEach(function (n) {
      window.addEventListener(n, onGesture, { capture: true, passive: true });
    });

    function paint() {
      var playing = !video.paused && !video.ended;
      var silent = video.muted || video.volume === 0;
      /* pressed means the sound is on, which is what this button toggles */
      btn.setAttribute('aria-pressed', String(!silent));
      if (!playing) label.textContent = L_PLAY;
      else label.textContent = silent ? L_SOUND : L_MUTE;
      btn.classList.toggle('is-sound', playing && silent);
      btn.setAttribute('aria-label', playing && silent ? L_SOUND : label.textContent);
    }

    btn.addEventListener('click', function () {
      if (video.paused) {
        /* the click is the gesture that allows sound, so start with it on */
        video.muted = false;
        loadHero();
        var p = video.play();
        if (p && p.catch) p.catch(function () {
          video.muted = true;
          var q = video.play();
          if (q && q.catch) q.catch(function () { paint(); });
        });
      } else if (video.muted) {
        video.muted = false;
      } else {
        video.muted = true;
      }
      paint();
    });

    video.addEventListener('play', paint);
    video.addEventListener('pause', paint);
    video.addEventListener('ended', paint);
    video.addEventListener('volumechange', paint);

    /* one muted start per page load, and only for a reader who did not ask
       for less motion. if the browser refuses, the poster and the button stay */
    function autoStart(allowSound) {
      if (reduce || started) return;
      started = true;
      /* a visitor who had already touched the page before the clip was
         scheduled gave the browser its gesture, so the clip may come in with
         the sound on. everyone else still gets the quiet start the browsers
         require. the answer is taken when the start is scheduled, not when it
         runs, so scrolling during the first second never turns the sound on. */
      video.muted = !allowSound;
      loadHero();
      var p = video.play();
      if (p && p.catch) p.catch(function () {
        if (!video.muted) {
          video.muted = true;
          var q = video.play();
          if (q && q.catch) q.catch(function () { paint(); });
        } else {
          paint();
        }
      });
    }
    function scheduleStart() {
      var allowSound = touchedByHand;
      whenIdle(function () { autoStart(allowSound); });
    }
    if (document.readyState === 'complete') scheduleStart();
    else window.addEventListener('load', scheduleStart, { once: true });

    /* a full-screen video is the most expensive thing on the page to keep
       decoding, so it stops when the hero scrolls away and picks up where it
       stopped when the visitor comes back. it never starts on its own here. */
    if ('IntersectionObserver' in window) {
      var wasPlaying = false;
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            if (wasPlaying && video.paused && !video.ended) {
              var r = video.play();
              if (r && r.catch) r.catch(function () {});
            }
          } else if (!video.paused) {
            wasPlaying = true;
            video.pause();
          }
        });
      }, { threshold: 0.12 }).observe(video);
    }

    paint();
  })();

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
          showToast(AR ? 'تم نسخ الإيميل' : 'Email copied');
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

  var SVGNS = 'http://www.w3.org/2000/svg';
  /* one hairline per figure: it leaves the number, elbows once, and lands on the
     card edge, so it stays attached to both ends through the whole transition */
  /* where each leader meets the card, as a fraction of its height */
  var LEAD_ANCHORS = [0.58, 0.15, 0.78, 0.36];

  function buildLeaders(seq) {
    var stage = seq.querySelector('.panelseq__stage');
    if (!stage || stage.querySelector('.leaders')) return null;
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'leaders');
    svg.setAttribute('aria-hidden', 'true');
    var stats = seq.querySelectorAll('.stat');
    var items = [];
    for (var i = 0; i < stats.length; i++) {
      var line = document.createElementNS(SVGNS, 'path');
      line.setAttribute('class', 'leader');
      var a = document.createElementNS(SVGNS, 'circle');
      a.setAttribute('class', 'leader__dot');
      var b = document.createElementNS(SVGNS, 'circle');
      b.setAttribute('class', 'leader__dot leader__dot--accent');
      svg.appendChild(line);
      svg.appendChild(a);
      svg.appendChild(b);
      items.push({ line: line, a: a, b: b, stat: stats[i] });
    }
    stage.insertBefore(svg, stage.firstChild);
    return items;
  }

  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

  function paintPanels(vh) {
    if (!seqs.length) return;
    var needFrame = false;
    var vw = window.innerWidth;
    var phone = vw <= 900;
    var cardW = Math.min(Math.max(vw * (phone ? 0.34 : 0.29), phone ? 128 : 200), phone ? 190 : 520);
    var cardH = Math.min(cardW * 1.8, vh * (phone ? 0.36 : 0.84));
    var capFull = phone ? vw * 0.22 : Math.min(vw * 0.5, 260);

    for (var i = 0; i < seqs.length; i++) {
      var seq = seqs[i];
      var stage = seq.querySelector('.panelseq__stage');
      var panel = seq.querySelector('.panel');
      if (!stage || !panel) continue;
      if (!seq._leaders) seq._leaders = buildLeaders(seq);

      seq.style.setProperty('--cardw', cardW.toFixed(0) + 'px');
      var p = progressOf(seq, vh);

      /* the reference order: open full-bleed, shrink to the card, flip,
         open the photo face, then shrink away for the next section */
      var shrink1 = smooth(0.06, 0.30, p);
      var grow2 = smooth(0.60, 0.86, p);
      var endOut = smooth(0.90, 1.00, p);
      var g = Math.min(1, Math.max(0, 1 - shrink1 + grow2 - endOut));

      var w = lerp(cardW, vw, g);
      var h = lerp(cardH, vh, g);
      var cap = lerp(cardW * 0.5, capFull, g);
      var t = Math.min(1, Math.max(0, (w - cardW) / Math.max(1, vw - cardW)));

      panel.style.setProperty('--pw', w.toFixed(1) + 'px');
      panel.style.setProperty('--ph', h.toFixed(1) + 'px');
      panel.style.setProperty('--cap', cap.toFixed(1) + 'px');
      panel.style.setProperty('--pbr', (16 * (1 - g)).toFixed(1) + 'px');
      panel.style.setProperty('--pdy', (phone ? -vh * 0.06 * (1 - g) : 0).toFixed(1) + 'px');
      panel.style.setProperty('--flip', (180 * smooth(0.545, 0.615, p)).toFixed(2) + 'deg');

      /* card-scale composition cross-fades into the full-bleed one, so the
         words are never re-wrapped mid-transition */
      panel.style.setProperty('--smop', (1 - smooth(0.30, 0.62, t)).toFixed(3));
      panel.style.setProperty('--lgop', smooth(0.44, 0.80, t).toFixed(3));

      /* the photo face opens: portrait pops, then the quote line by line */
      var pop = smooth(0.55, 0.85, t);
      panel.style.setProperty('--pop', pop.toFixed(3));
      panel.style.setProperty('--py', (16 * (1 - pop)).toFixed(1) + 'px');
      panel.style.setProperty('--wipe1', (100 - smooth(0.62, 0.86, t) * 100).toFixed(1) + '%');
      panel.style.setProperty('--wipe2', (100 - smooth(0.70, 0.94, t) * 100).toFixed(1) + '%');
      panel.style.setProperty('--metafop', smooth(0.80, 0.97, t).toFixed(3));

      /* the figures arrive during the shrink, count, and leave before the flip */
      var nums = seq.querySelector('.numbers');
      /* the figures arrive when the card is close to its rest size, so they
         never land on top of a card that is still wide on a narrow screen */
      var nIn = 1 - smooth(cardW * 1.06, cardW * 1.45, w);
      var nOut = smooth(0.500, 0.560, p);
      var nOp = nIn * (1 - nOut);
      if (nums) {
        nums.style.opacity = nOp.toFixed(3);
        nums.style.transform = 'translate3d(0,' + (-14 * (1 - nIn)).toFixed(1) + 'px,0)';
      }
      /* the figures count themselves: once they are on screen the count runs on
         its own clock, so it finishes whether or not she keeps scrolling */
      var want = nIn > 0.5;
      if (want && !seq._counting) { seq._counting = true; seq._countAt = now(); }
      if (!seq._counting) seq._countT = 0;
      if (seq._counting) {
        var el2 = (now() - seq._countAt) / 1700;
        seq._countT = el2 >= 1 ? 1 : 1 - Math.pow(1 - el2, 3);
        if (el2 < 1) seq._needFrame = true;
      }
      var count = seq._counting ? seq._countT : 0;
      var numEls = seq.querySelectorAll('.stat__num');
      for (var k = 0; k < numEls.length; k++) {
        var target = numEls[k].getAttribute('data-count');
        if (target !== null) numEls[k].textContent = String(Math.round(parseFloat(target) * count));
      }
      /* once they land they stay landed until the panel is left again */
      if (seq._counting && count >= 1) seq.classList.add('is-counted');
      else if (!seq._counting) seq.classList.remove('is-counted');

      if (seq._needFrame) { seq._needFrame = false; needFrame = true; }

      if (seq._leaders) {
        var svgEl = stage.querySelector('.leaders');
        if (svgEl) svgEl.style.opacity = nOp.toFixed(3);
        var pr = panel.getBoundingClientRect();
        var pcx = pr.left + pr.width / 2;
        for (var m = 0; m < seq._leaders.length; m++) {
          var it = seq._leaders[m];
          var r = it.stat.querySelector('.stat__num').getBoundingClientRect();
          var left = (r.left + r.width / 2) < pcx;
          var ax = left ? r.right + 3 : r.left - 3;
          var ay = r.top + r.height * 0.52;
          var tx = left ? pr.left : pr.right;
          /* each figure lands on its own point down the card edge, so the four
             leaders fan in rather than stacking on one spot */
          var ty = pr.top + pr.height * (LEAD_ANCHORS[m] || 0.5);
          ty = Math.min(Math.max(ty, pr.top + 10), pr.bottom - 10);
          /* a long, gentle sweep: out of the number, then round into the card */
          var reach = Math.max(26, Math.abs(tx - ax) * 0.55);
          var c1x = ax + (left ? reach : -reach);
          var c2x = tx - (left ? reach * 0.55 : -reach * 0.55);
          it.line.setAttribute('d',
            'M' + ax.toFixed(1) + ',' + ay.toFixed(1) +
            ' C' + c1x.toFixed(1) + ',' + ay.toFixed(1) +
            ' ' + c2x.toFixed(1) + ',' + ty.toFixed(1) +
            ' ' + tx.toFixed(1) + ',' + ty.toFixed(1));
          it.a.setAttribute('cx', ax.toFixed(1));
          it.a.setAttribute('cy', ay.toFixed(1));
          it.b.setAttribute('cx', tx.toFixed(1));
          it.b.setAttribute('cy', ty.toFixed(1));
        }
      }
    }

    if (needFrame && typeof requestPaint === 'function') requestPaint();
  }

  if (seqs.length && !reduced) {
    seqs.forEach(function (s) { s.classList.add('is-live'); });
  }

  /* ── the deck ─────────────────────────────────────────────────
     The projects lie in one perspective plane. The active card comes
     forward and flattens; the ones behind it stay tilted, sit up and to
     the left, and dim. A card that has had its turn keeps travelling
     toward the viewer and fades, so the deck reads as one continuous
     movement rather than a swap. */
  var deck = document.getElementById('deck');
  var deckCards = deck ? [].slice.call(deck.querySelectorAll('.deck__card')) : [];
  var deckMetas = deckCards.map(function (c) { return c.querySelector('.deck__meta'); });
  /* a mirror image of every card, laid on the floor under it: a duplicated,
     flipped copy, dimmed and masked so it fades away as it recedes. */
  var deckMirrors = deckCards.map(function (c) {
    var m = c.cloneNode(true);
    m.className = 'deck__mirror';
    m.setAttribute('aria-hidden', 'true');
    m.removeAttribute('href');
    m.removeAttribute('target');
    m.removeAttribute('rel');
    var meta = m.querySelector('.deck__meta');
    if (meta) meta.parentNode.removeChild(meta);
    c.parentNode.insertBefore(m, c.nextSibling);
    return m;
  });
  var deckH = 0;
  /* card sizes are measured once per layout change, never inside the frame
     loop: reading offsetHeight every frame would force a layout on a phone */
  var deckSizes = [];
  function paintDeck(vh) {
    if (!deck || !deckCards.length) return;
    var narrow = window.innerWidth < 760;
    var need = Math.round(vh + (deckCards.length - 1) * vh * (narrow ? 0.62 : 0.8));
    if (deckH !== need || deckSizes.length !== deckCards.length) {
      deck.style.height = need + 'px'; deckH = need;
      deckSizes = deckCards.map(function (c) {
        var shot = c.querySelector('.deck__shot');
        return { h: c.offsetHeight || 260, shot: shot ? shot.offsetHeight : 200 };
      });
    }
    var p = progressOf(deck, vh);
    var f = p * (deckCards.length - 1);
    var ops = [], absos = [], pasts = [];
    var stepX = narrow ? 168 : 430;
    var stepY = narrow ? 110 : 240;
    var depth = narrow ? 420 : 520;
    for (var i = 0; i < deckCards.length; i++) {
      var c = deckCards[i];
      var o = i - f;
      var ahead = o > 0 ? o : 0;
      var past = o < 0 ? -o : 0;
      if (ahead > 3.3 || past > 1.9) { c.style.opacity = '0'; c.style.pointerEvents = 'none'; ops[i] = 0; absos[i] = 99; if (deckMirrors[i]) deckMirrors[i].style.opacity = '0'; continue; }
      /* the deck runs right to left, the way the reference does: a card waits
         to the right and further back, comes forward and flattens into the
         centre, and once its turn is over it slides out to the left and dims
         fast. Its caption travels inside the card, so it is gone before the
         next card's caption can be read over it. */
      /* projects three and four travel along the floor: they come in from the
         right side of the frame, low and far, cross to the front, and leave to
         the left, rather than climbing the diagonal the first two use. */
      var tx, ty, tz, rx, ry, sc, op;
      if (narrow) {
        /* the phone camera stands on the floor of a receding row of cards: the
           nearest card fills most of the width, the ones behind it step up and
           right toward the horizon, each smaller and dimmer, so several cards
           are in frame at once and the row runs away from her. */
        var vw = window.innerWidth;
        var sz = deckSizes[i] || { h: 260, shot: 200 };
        var cardH0 = sz.h;
        var frontBottom = vh * 0.86;
        var horizonY = vh * 0.28;
        var hh, bottom;
        if (o >= 0) {
          var d = o;
          sc = Math.pow(0.74, d);
          hh = cardH0 * sc;
          bottom = frontBottom - (frontBottom - horizonY) * (1 - Math.pow(0.72, d));
          ty = bottom - hh * 0.5 - vh * 0.5;
          tx = -vw * 0.06 + d * 50;
          tz = -d * 150;
          rx = 8 + d * 3;
          ry = -10 - d * 6;
          op = Math.max(0.55, 1 - d * 0.15);
          /* the first two rise up out of the floor: while one of them is still
             on its way in it waits below the bottom edge and lifts into place */
          if (i < 2) ty += d * vh * 0.62;
        } else {
          var p = -o;
          sc = 1 - p * 0.25;
          hh = cardH0 * sc;
          ty = (frontBottom - hh * 0.5 - vh * 0.5) + p * 26;
          tx = -vw * 0.06 - p * 300;
          tz = -p * 200;
          rx = 8 + p * 14;
          ry = -10 + p * 14;
          op = Math.max(0, 0.75 - p * 0.8);
        }
      } else {
        tx = -120 + ahead * stepX * (i >= 2 ? 1.2 : 1) - past * 640;
        ty = -ahead * stepY * (i >= 2 ? 0.45 : 1) + past * 260;
        if (i < 2 && o >= 0) ty += ahead * vh * 0.85;
        tz = -ahead * depth - past * depth * 1.15;
        rx = Math.min(52, ahead * 26 + past * 22);
        ry = ahead * 9 - past * 10;
        sc = 1 - ahead * 0.2 - past * 0.5;
        op = o >= 0 ? Math.max(0.3, 1 - ahead * 0.6) : Math.max(0, 0.5 - past * 1.15);
      }
      c.style.transform = 'translate(-50%,-50%) translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) +
        'px,' + tz.toFixed(1) + 'px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) +
        'deg) scale(' + sc.toFixed(3) + ')';
      c.style.opacity = op.toFixed(2);
      /* a leaving card takes its caption with it: the moment the card is past
         the front its caption is off outright, so it can never be read beside
         the next one. A card still coming in keeps its caption and brightens it
         as it lands. */
      
      /* every card you can actually see is tappable, not only the one at the
         front: a finger on a visible card must open it. */
      c.style.pointerEvents = op > 0.08 ? 'auto' : 'none';
      c.style.zIndex = String(40 - Math.round(Math.abs(o) * 6));
      if (deckMirrors[i]) {
        var szm = deckSizes[i] || { h: 260, shot: 200 };
        var cardH = szm.h * sc;
        var shotH = szm.shot * sc;
        var m = deckMirrors[i];
        var mh = szm.shot * sc;
        /* the reflection starts at the bottom edge of the screenshot, not at
           the middle of the card: the caption below it must stay clear */
        var mY = (ty - cardH * 0.5 + shotH) + mh * 0.5 + 4;
        m.style.transform = 'translate(-50%,-50%) translate3d(' + tx.toFixed(1) + 'px,' +
          mY.toFixed(1) + 'px,' + tz.toFixed(1) + 'px) rotateX(' + (-rx).toFixed(2) +
          'deg) rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ',-' + sc.toFixed(3) + ')';
        m.style.opacity = (op * 0.42).toFixed(2);
        m.style.pointerEvents = 'none';
      }
      ops[i] = op; absos[i] = Math.abs(o); pasts[i] = past;
    }
    /* one caption, always: it belongs to the card that is brightest, which is
       the one at the front, and it hands over the moment the next card takes
       the light. No frame is left without a label. */
    var best = -1;
    for (var k = 0; k < deckCards.length; k++) {
      if (!(ops[k] > 0.02)) continue;
      if (pasts[k] > 0.12) continue;
      if (best < 0 || ops[k] > ops[best] + 0.001 || (Math.abs(ops[k] - ops[best]) <= 0.001 && absos[k] < absos[best])) best = k;
    }
    for (var m = 0; m < deckMetas.length; m++) {
      if (deckMetas[m]) deckMetas[m].style.opacity = m === best ? '1' : '0';
    }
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
    paintDeck(vh);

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
  /* the deck paints even when the phone asks for reduced motion: without
     this the cards never lay themselves out and the section reads as dead. */
  if (seqs.length || row || document.getElementById('deck')) {
    window.addEventListener('scroll', requestPaint, { passive: true });
    window.addEventListener('resize', function () { arcSized = false; requestPaint(); });
    window.addEventListener('load', function () { arcSized = false; requestPaint(); });
    paint();
  }


  /* ── an idea: the line opens her mail app, ready to send ───── */
  var ideaForm = document.querySelector('.idea__form');
  if (ideaForm) {
    ideaForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var field = ideaForm.querySelector('.idea__input');
      var text = (field && field.value ? field.value : '').trim();
      var subject = 'A project idea from your site';
      var body = text ? text : '';
      window.location.href = 'mailto:nourhanagag392003@gmail.com?subject=' +
        encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body) : '');
    });
  }

  /* ── the work clips ──────────────────────────────────────
     a short silent scroll-through of each live site plays over its still
     when the card is on screen. The still stays underneath, so nothing
     jumps while the clip loads, and it is what shows if the clip cannot
     play or the visitor asked for reduced motion. */
  (function () {
    var clips = [].slice.call(document.querySelectorAll('.proj__loop'));
    if (!clips.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          if (!v.getAttribute('src')) {
            var src = v.getAttribute('data-src');
            if (src) v.setAttribute('src', src);
          }
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: '200px', threshold: 0.15 });
    clips.forEach(function (v) {
      v.addEventListener('playing', function () { v.classList.add('is-playing'); });
      v.addEventListener('error', function () { v.classList.remove('is-playing'); });
      io.observe(v);
    });
  })();


  /* ── the site / panel switch ───────────────────────────
     The cards that have a panel behind them carry two views: the site a
     visitor sees, and the panel its owner runs. The buttons sit in the
     browser bar and swap the view and the address next to them, so the
     frame never moves. Without this script the site view simply stays,
     which is the honest fallback. */
  (function () {
    var devices = [].slice.call(document.querySelectorAll('.proj__device[data-view]'));
    if (!devices.length) return;
    devices.forEach(function (dev) {
      var btns = [].slice.call(dev.querySelectorAll('.proj__toggle-btn'));
      var views = [].slice.call(dev.querySelectorAll('.proj__view'));
      var path = dev.querySelector('.proj__url-path');
      var loop = dev.querySelector('.proj__loop');
      var state = dev.querySelector('.proj__switch-state');
      if (btns.length < 2 || !views.length) return;
      function show(view) {
        dev.setAttribute('data-view', view);
        btns.forEach(function (b) {
          var on = b.getAttribute('data-view-to') === view;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        views.forEach(function (v) {
          v.classList.toggle('is-on', v.getAttribute('data-view') === view);
        });
        if (path) {
          path.textContent = (view === 'admin' && path.getAttribute('data-admin')) || '';
        }
        if (state) {
          state.textContent = state.getAttribute(view === 'admin' ? 'data-state-admin' : 'data-state-site') || '';
        }
        if (view === 'admin' && loop && !loop.paused) loop.pause();
      }
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          show(b.getAttribute('data-view-to'));
        });
      });
    });
  })();


  /* ── the skill bubbles drop onto the dome ─────────────────
     They fall into place when the field first comes into view, once.
     With reduced motion (or no observer) they are simply already there. */
  (function () {
    var field = document.querySelector('.bubfield');
    if (!field) return;
    if (reduced || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        field.classList.add('is-dropping');
        io.disconnect();
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });
    io.observe(field);
  })();


  /* ── the journey dial ─────────────────────────────────────
     The ring turns with the scroll: its angle is the section's progress
     through the screen, so the ticks, the dot and the year labels travel all
     the way round instead of snapping between two positions. The face shows
     the year and caption of whichever entry is nearest the middle of the
     screen. Decoration only: the list beside it carries the content, and with
     reduced motion the ring stays still. */
  (function () {
    var sec = document.querySelector('.journey');
    if (!sec) return;
    var dial = sec.querySelector('.dial');
    var entries = [].slice.call(sec.querySelectorAll('.jentry'));
    if (!dial || !entries.length) return;
    var yearEl = dial.querySelector('.dial__year');
    var capEl = dial.querySelector('.dial__cap');
    var current = -1;
    var TURN = 300;          /* degrees of travel across the whole section */
    var lastTurn = null;

    function show(i) {
      if (i === current) return;
      current = i;
      entries.forEach(function (e, j) { e.classList.toggle('is-active', j === i); });
      var y = entries[i].getAttribute('data-year');
      var cap = entries[i].getAttribute('data-cap');
      if (y && yearEl.textContent !== y) yearEl.textContent = y;
      if (cap && capEl.textContent !== cap) capEl.textContent = cap;
    }

    function measure() {
      var r = sec.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      /* 0 when the section's top reaches the middle of the screen, 1 when its
         bottom leaves it: the ring turns the whole way as you read past it */
      var p = (vh * 0.5 - r.top) / Math.max(1, r.height);
      p = Math.max(0, Math.min(1, p));
      if (!reduced) {
        var turn = (-TURN * p).toFixed(1) + 'deg';
        if (turn !== lastTurn) { dial.style.setProperty('--turn', turn); lastTurn = turn; }
      }
      var mid = vh * 0.5, best = 0, bestGap = Infinity;
      entries.forEach(function (e, i) {
        var b = e.getBoundingClientRect();
        var d = Math.abs((b.top + b.bottom) / 2 - mid);
        if (d < bestGap) { bestGap = d; best = i; }
      });
      show(best);
    }

    var queued = false;
    function onScroll() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; measure(); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    show(0);
    measure();
  })();


  /* ── the cord ─────────────────────────────────────────────
     Tap it, click it or pull it down, and the page turns over from the bead
     out: a disc grows out of the bead, the theme swaps while the disc covers
     the screen, the cord springs back. The choice is remembered.

     It has to work on a phone in Safari, so: the whole 56px-wide column is
     the hit area, not the 15px bead; pointer events are used where they
     exist, touch events where they do not; and a plain click is kept as a
     last resort for keyboards and assistive tech. One toggle per gesture. */
  (function () {
    var btn = document.getElementById('cord');
    var wipe = document.getElementById('theme-wipe');
    if (!btn) return;
    var root = document.documentElement;
    var line = btn.querySelector('.cord__line');
    var bead = btn.querySelector('.cord__bead');
    var THRESHOLD = 26;          /* a deliberate pull, not a wobble */
    var TAP_SLOP = 10;           /* a finger never holds still */
    var dragging = false, startY = 0, pull = 0, pointerId = null;
    var lastGesture = 0;         /* when the last gesture finished */

    function current() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }

    function apply(theme) {
      if (theme === 'light') root.setAttribute('data-theme', 'light');
      else root.removeAttribute('data-theme');
      try { localStorage.setItem('theme', theme); } catch (e) {}
      btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      btn.setAttribute('aria-label', theme === 'light' ? 'Switch to the night theme' : 'Switch to the cream theme');
    }

    function setPull(px) {
      pull = Math.max(0, Math.min(120, px));
      var stretch = 1 + pull / Math.max(1, line.offsetHeight);
      btn.style.setProperty('--pull', pull.toFixed(1) + 'px');
      btn.style.setProperty('--stretch', stretch.toFixed(3));
    }

    function toggle() {
      lastGesture = Date.now();
      var next = current() === 'light' ? 'dark' : 'light';
      var r = bead.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 60;
      if (!wipe) { apply(next); return; }
      wipe.style.left = x + 'px';
      wipe.style.top = y + 'px';
      wipe.style.setProperty('--wipe-s', (far * 2 / 12).toFixed(1));
      wipe.style.setProperty('--wipe-bg', next === 'light' ? '#f3efe6' : '#05070f');
      wipe.style.setProperty('--wipe-ring', next === 'light' ? 'rgba(20, 22, 31, 0.28)' : 'rgba(233, 234, 243, 0.45)');
      wipe.classList.remove('is-on');
      void wipe.offsetWidth;
      wipe.classList.add('is-on');
      window.setTimeout(function () { apply(next); }, 380);
      window.setTimeout(function () { wipe.classList.remove('is-on'); }, 620);
    }

    function start(y) { dragging = true; startY = y; setPull(0); btn.classList.add('is-pulling'); }
    function move(y) { if (dragging) setPull(y - startY); }
    function finish(y) {
      if (!dragging) return;
      dragging = false;
      btn.classList.remove('is-pulling');
      var travelled = Math.max(pull, Math.abs((y || startY) - startY));
      setPull(0);
      if (travelled < TAP_SLOP || pull >= THRESHOLD || travelled >= THRESHOLD) toggle();
    }

    if (window.PointerEvent) {
      btn.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button > 0) return;
        pointerId = e.pointerId;
        start(e.clientY);
        if (btn.setPointerCapture) { try { btn.setPointerCapture(e.pointerId); } catch (err) {} }
        e.preventDefault();
      });
      btn.addEventListener('pointermove', function (e) {
        if (!dragging || (pointerId !== null && e.pointerId !== pointerId)) return;
        move(e.clientY);
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
      btn.addEventListener('pointerup', function (e) {
        if (!dragging) return;
        finish(e.clientY);
        e.preventDefault();
      });
      btn.addEventListener('pointercancel', function () { if (dragging) finish(null); });
    } else {
      /* older WebKit without pointer events: touch directly */
      btn.addEventListener('touchstart', function (e) {
        var t = e.changedTouches[0];
        start(t.clientY);
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
      btn.addEventListener('touchmove', function (e) {
        var t = e.changedTouches[0];
        move(t.clientY);
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
      btn.addEventListener('touchend', function (e) {
        var t = e.changedTouches[0];
        finish(t ? t.clientY : null);
      });
      btn.addEventListener('touchcancel', function () { if (dragging) finish(null); });
    }

    /* keyboard, assistive tech, and anything that only sends a click. A click
       that follows a pointer or touch gesture within half a second is the same
       gesture, so it is ignored. */
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (Date.now() - lastGesture < 500) return;
      toggle();
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });

    /* where it hangs: at the right edge of the screen, at every width. It never
       slides toward the middle. If the nav's own controls sit under it, it
       starts below them instead, so the two never touch. */
    function place() {
      var w = btn.offsetWidth || 56;
      var vw = window.innerWidth || 390;
      var x = vw - w - 6;
      var top = 0;
      var nav = document.querySelector('header.nav') || document.querySelector('.nav');
      var ctrls = [document.querySelector('.nav__cv'), document.getElementById('burger')];
      for (var i = 0; i < ctrls.length; i++) {
        var c = ctrls[i];
        if (!c || c.offsetParent === null) continue;
        var cr = c.getBoundingClientRect();
        if (!cr.width || !cr.height) continue;   /* not laid out yet */
        /* does the control sit over the cord's column at the right edge? then
           the cord starts below the whole nav, never beside the control */
        if (cr.right > x - 8 && cr.left < x + w + 8) {
          var nb = nav ? nav.getBoundingClientRect().bottom : cr.bottom;
          top = Math.max(top, Math.round(Math.max(nb, cr.bottom)) + 2);
        }
      }
      btn.style.left = Math.round(x) + 'px';
      btn.style.right = 'auto';
      btn.style.top = Math.round(top) + 'px';
      btn.classList.add('is-placed');
    }
    place();
    window.addEventListener('resize', place, { passive: true });
    window.addEventListener('orientationchange', place, { passive: true });
    var hv = document.getElementById('hero-video');
    if (hv) { hv.addEventListener('loadedmetadata', place); window.addEventListener('load', place); }
    window.setTimeout(place, 500);
    window.setTimeout(place, 1600);

    btn.setAttribute('aria-pressed', current() === 'light' ? 'true' : 'false');
  })();

  /* ── the room tone ──────────────────────────────────────────
     Nothing plays when the page opens. The music comes in on the reader's
     first scroll, and if the browser still wants a real gesture it comes in
     on the first tap or key after that. The small round button is the mute:
     it appears once the music has actually started and remembers the choice
     for the next visit. While she is talking (the hero clip playing with its
     sound on) the music drops to almost nothing and comes back when she
     stops, so the two never fight.
     Track: "Meditation Impromptu 01" by Kevin MacLeod (incompetech.com),
     licensed under Creative Commons Attribution 4.0 (CC BY 4.0),
     http://creativecommons.org/licenses/by/4.0/ . The credit is repeated in
     README.md, which is what the licence asks for.
     Source: https://incompetech.com/music/royalty-free/mp3-royaltyfree/Meditation%20Impromptu%2001.mp3 */
  (function () {
    var music = document.getElementById('ambient');
    var btn = document.getElementById('music-toggle');
    if (!music || !btn) return;

    var KEY = 'nourhan:music';
    var LEVEL = 0.42;   /* quiet: she asked for a bed, not a soundtrack */
    var DUCK = 0.05;    /* under her voice */
    var video = document.getElementById('hero-video');

    function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

    var wanted = read() !== 'off';
    var shown = false;

    function reveal() {
      if (shown) return;
      shown = true;
      btn.hidden = false;
      requestAnimationFrame(function () { btn.classList.add('is-on'); });
    }

    function paint() {
      /* the button says what the reader chose, not what the browser is
         doing this second */
      var on = wanted;
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? 'Turn the music off' : 'Turn the music on');
      btn.title = btn.getAttribute('aria-label');
    }

    var level = 0;
    var raf = 0;
    function goal() {
      if (music.paused || !wanted) return 0;
      var talking = video && !video.paused && !video.muted;
      return talking ? DUCK : LEVEL;
    }
    function step() {
      var g = goal();
      level += (g - level) * 0.09;
      if (Math.abs(g - level) < 0.004) { level = g; music.volume = level; raf = 0; return; }
      music.volume = level;
      raf = requestAnimationFrame(step);
    }
    function ramp() { if (!raf) raf = requestAnimationFrame(step); }

    music.volume = 0;

    function start() {
      if (!wanted || !music.paused) return;
      var p = music.play();
      if (p && p.then) {
        p.then(function () { reveal(); ramp(); paint(); })
         .catch(function () { arm(); });
      } else {
        reveal(); ramp(); paint();
      }
    }

    /* the first scroll is the invitation */
    var scrolled = false;
    function onScroll() {
      if (window.pageYOffset < 24) return;
      scrolled = true;
      window.removeEventListener('scroll', onScroll, true);
      start();
    }
    window.addEventListener('scroll', onScroll, true);

    /* most browsers do not take a scroll as the gesture that allows sound,
       so the first touch, click or key after the scroll is the one that
       starts it. These are armed from the start, not only after a refusal,
       because on a phone the touch that scrolls comes before the scroll */
    function arm() {
      ['pointerdown', 'touchstart', 'keydown'].forEach(function (n) {
        window.addEventListener(n, function () {
          if (scrolled && music.paused) start();
        }, { once: true, capture: true, passive: true });
      });
    }
    arm();

    btn.addEventListener('click', function () {
      wanted = !wanted;
      save(wanted ? 'on' : 'off');
      if (wanted) start();
      ramp();
      paint();
    });

    if (video) {
      ['play', 'pause', 'ended', 'volumechange', 'playing'].forEach(function (n) {
        video.addEventListener(n, ramp);
      });
    }

    /* a reader who already answered the question keeps the button, so the
       answer can be changed without hunting for it */
    if (read()) {
      if (document.readyState === 'complete') reveal();
      else window.addEventListener('load', reveal, { once: true });
    }
    paint();
  })();

  /* ── year ───────────────────────────────────────────────── */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();

/* ── the theme switch, on a phone ─────────────────────────────
   Below 760px the chain is hidden (style.css): the burger owns the top
   right corner and the cord had nowhere of its own to hang. The same
   switch is a row in the menu instead, with the same saved choice and
   the same wipe, opened out from the row the reader tapped. */
(function () {
  var menu = document.getElementById('mobile-menu');
  if (!menu) return;
  var root = document.documentElement;
  var wipe = document.getElementById('theme-wipe');
  var arabic = (root.getAttribute('lang') || 'en').slice(0, 2) === 'ar';
  var WORDS = {
    en: { label: 'Theme', night: 'Night', cream: 'Cream' },
    ar: { label: 'المظهر', night: 'ليلي', cream: 'نهاري' }
  };
  var w = arabic ? WORDS.ar : WORDS.en;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'menu-theme';
  var key = document.createElement('span');
  key.textContent = w.label;
  var val = document.createElement('span');
  val.className = 'menu-theme__value';
  btn.appendChild(key);
  btn.appendChild(val);
  if (menu.lastElementChild) menu.insertBefore(btn, menu.lastElementChild);
  else menu.appendChild(btn);

  function current() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function paint() { val.textContent = current() === 'light' ? w.cream : w.night; }
  function apply(theme) {
    if (theme === 'light') root.setAttribute('data-theme', 'light');
    else root.removeAttribute('data-theme');
    try { localStorage.setItem('theme', theme); } catch (e) {}
    paint();
  }

  btn.addEventListener('click', function () {
    var next = current() === 'light' ? 'dark' : 'light';
    if (!wipe) { apply(next); return; }
    var r = btn.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 60;
    wipe.style.left = x + 'px';
    wipe.style.top = y + 'px';
    wipe.style.setProperty('--wipe-s', (far * 2 / 12).toFixed(1));
    wipe.style.setProperty('--wipe-bg', next === 'light' ? '#f3efe6' : '#05070f');
    wipe.style.setProperty('--wipe-ring', next === 'light' ? 'rgba(20, 22, 31, 0.28)' : 'rgba(233, 234, 243, 0.45)');
    wipe.classList.remove('is-on');
    void wipe.offsetWidth;
    wipe.classList.add('is-on');
    window.setTimeout(function () { apply(next); }, 380);
    window.setTimeout(function () { wipe.classList.remove('is-on'); }, 620);
  });

  paint();
})();
