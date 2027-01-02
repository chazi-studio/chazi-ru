/*
 * CHAZI Flagship V3.2 — Full-Bleed Motion Engine
 * 8 active animations:
 * 1. curtain-transition (#curtainTransition with curtainTl.kill())
 * 2. split-text (SplitType + GSAP with splitRevealEntries + checkSplitVisibility())
 * 3. clip-parallax (clip-path + ScrollTrigger scrubbed parallax)
 * 4. horizontal-gallery (Swiper 100vw, slidesPerView: 1.35 desktop, parallax + pagination)
 * 5. before-after-silk (gsap.quickTo + pointer capture)
 * 6. sticky-stack (100vw x 100vh position: sticky + scale/dim)
 * 7. atelier-drawer (contract with atelier.js)
 * 8. custom-cursor (#chaziCursor F2 ★ for hover:hover / pointer:fine)
 *
 * Exports: window.ChaziV3Motion = {
 *   playCurtainTransition(onMidpoint), replayWelcome(),
 *   stopScroll(), startScroll(), scrollTo(target, opts),
 *   setMood(mood), showToast(message)
 * }
 */
(function (global) {
  'use strict';

  var lenisInstance = null;
  var welcomeTl = null;
  var curtainTl = null;
  var curtainSafetyTimer = null;
  var splitRevealEntries = [];
  var heroRevealed = false;
  var toastTimer = null;
  var currentMood = 'day';
  var scrollbarUpdateFn = null;
  var scrollbarHideTimer = null;

  var compareItems = [
    {
      title: 'ЖК Buona Fortuna · Гостиная',
      img3d: 'assets/renders/render_01.jpg',
      imgReal: 'assets/renders/render_01.jpg',
      slot3d: 'assets/cases/buona-fortuna-3d.jpg',
      slotReal: 'assets/cases/buona-fortuna-real.jpg',
      caption: 'ЖК Buona Fortuna · Гостиная — демо-сравнение тоновой подачи с инерцией. Слоты data-slot-3d / data-slot-real готовы для парных фото с объекта.',
      captionHtml: 'ЖК Buona Fortuna · Гостиная — демо-сравнение тоновой подачи с инерцией. Слоты <code>data-slot-3d</code> / <code>data-slot-real</code> готовы для парных фото с объекта.'
    },
    {
      title: 'Дом Бетал и Наташа · Столовая',
      img3d: 'assets/renders/render_02.jpg',
      imgReal: 'assets/renders/render_02.jpg',
      slot3d: 'assets/cases/betal-dining-3d.jpg',
      slotReal: 'assets/cases/betal-dining-real.jpg',
      caption: 'Дом Бетал и Наташа · Столовая — демо-сравнение вечернего света и фактур. Слоты data-slot-3d / data-slot-real подготовлены для замены на реальные фото.',
      captionHtml: 'Дом Бетал и Наташа · Столовая — демо-сравнение вечернего света и фактур. Слоты <code>data-slot-3d</code> / <code>data-slot-real</code> подготовлены для замены на реальные фото.'
    },
    {
      title: 'Резиденция Гаунова Ф. · Гостиная',
      img3d: 'assets/renders/render_03.jpg',
      imgReal: 'assets/renders/render_03.jpg',
      slot3d: 'assets/cases/gaunova-living-3d.jpg',
      slotReal: 'assets/cases/gaunova-living-real.jpg',
      caption: 'Резиденция Гаунова Ф. · Гостиная — демо-сравнение тёплой палитры. Слоты data-slot-3d / data-slot-real готовы к загрузке финальной фотосъёмки.',
      captionHtml: 'Резиденция Гаунова Ф. · Гостиная — демо-сравнение тёплой палитры. Слоты <code>data-slot-3d</code> / <code>data-slot-real</code> готовы к загрузке финальной фотосъёмки.'
    }
  ];

  function hasGsap() {
    return typeof global.gsap !== 'undefined';
  }

  function hasScrollTrigger() {
    return typeof global.ScrollTrigger !== 'undefined';
  }

  function stopScroll() {
    if (lenisInstance && typeof lenisInstance.stop === 'function') {
      try { lenisInstance.stop(); } catch (_) {}
    }
  }

  function startScroll() {
    if (lenisInstance && typeof lenisInstance.start === 'function') {
      try { lenisInstance.start(); } catch (_) {}
    }
  }

  function scrollToTarget(target, opts) {
    startScroll();
    if (!target) return;
    if (lenisInstance && typeof lenisInstance.scrollTo === 'function') {
      try {
        lenisInstance.scrollTo(target, Object.assign({ offset: 0 }, opts || {}));
        return;
      } catch (_) {}
    }
    if (typeof target === 'number') {
      global.scrollTo({ top: target, behavior: opts && opts.immediate ? 'auto' : 'smooth' });
    } else if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: opts && opts.immediate ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function showToast(message) {
    var el = document.getElementById('chaziToast');
    if (!el || !message) return;
    el.textContent = String(message);
    el.classList.add('is-visible');
    if (toastTimer) global.clearTimeout(toastTimer);
    toastTimer = global.setTimeout(function () {
      el.classList.remove('is-visible');
    }, 3200);
  }

  function copyTextSafe(text) {
    var val = String(text || '');
    if (!val) return Promise.resolve(false);
    if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
      return global.navigator.clipboard.writeText(val).then(function () { return true; }, function () {
        return fallbackCopyText(val);
      });
    }
    return Promise.resolve(fallbackCopyText(val));
  }

  function fallbackCopyText(val) {
    try {
      var ta = document.createElement('textarea');
      ta.value = val;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  function initCopyLinks() {
    document.querySelectorAll('[data-copy-value]').forEach(function (el) {
      el.addEventListener('click', function () {
        var val = el.getAttribute('data-copy-value') || '';
        copyTextSafe(val).then(function (ok) {
          if (ok) {
            showToast('Скопировано: ' + val);
          }
        });
      });
    });
  }

  /* Lenis smooth scroll synced with ScrollTrigger */
  function initLenis() {
    if (typeof global.Lenis === 'undefined') return;
    try {
      lenisInstance = new global.Lenis({
        duration: 1.05,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        autoResize: true,
        touchMultiplier: 1.35,
        prevent: function (node) {
          if (document.documentElement.classList.contains('chazi-v3-atelier-lock')) return true;
          var el = node && node.nodeType === 1 ? node : (node && node.parentElement ? node.parentElement : null);
          if (!el || typeof el.closest !== 'function') return false;
          return Boolean(el.closest('[data-lenis-prevent], .at-overlay, .at-case-modal, .kw-lightbox, .mobile-nav-drawer'));
        }
      });
    } catch (_) {
      lenisInstance = null;
      return;
    }

    if (hasScrollTrigger()) {
      lenisInstance.on('scroll', global.ScrollTrigger.update);
    }
    lenisInstance.on('scroll', function () {
      if (scrollbarUpdateFn) scrollbarUpdateFn(true);
    });

    if (hasGsap()) {
      global.gsap.ticker.add(function (time) {
        if (lenisInstance) lenisInstance.raf(time * 1000);
      });
      global.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        if (lenisInstance) lenisInstance.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    global.addEventListener('load', function () {
      if (lenisInstance && typeof lenisInstance.resize === 'function') {
        try { lenisInstance.resize(); } catch (_) {}
      }
      if (hasScrollTrigger()) {
        try { global.ScrollTrigger.refresh(); } catch (_) {}
      }
    });
  }

  /* Interactive custom F2 ★ scrollbar (#chaziScrollbar) */
  function initCustomScrollbar() {
    var root = document.getElementById('chaziScrollbar');
    var track = root ? root.querySelector('.chazi-scrollbar__track') : null;
    var thumb = document.getElementById('chaziScrollbarThumb');
    if (!root || !track || !thumb) return;

    function getMetrics() {
      var viewH = global.innerHeight || document.documentElement.clientHeight || 1;
      var docH = Math.max(
        document.documentElement.scrollHeight || 0,
        document.body ? document.body.scrollHeight : 0,
        viewH
      );
      var maxScroll = Math.max(0, docH - viewH);
      var trackH = track.clientHeight || viewH;
      var thumbH = maxScroll <= 0 ? trackH : Math.max(46, Math.round((viewH / docH) * trackH));
      var maxThumbTop = Math.max(0, trackH - thumbH);
      var scrollY = global.scrollY || global.pageYOffset || document.documentElement.scrollTop || 0;
      var progress = maxScroll > 0 ? Math.max(0, Math.min(1, scrollY / maxScroll)) : 0;
      return { viewH: viewH, docH: docH, maxScroll: maxScroll, trackH: trackH, thumbH: thumbH, maxThumbTop: maxThumbTop, progress: progress };
    }

    function update(markScrolling) {
      var m = getMetrics();
      if (m.maxScroll <= 4) {
        root.style.opacity = '0';
        return;
      }
      root.style.opacity = '';
      thumb.style.height = m.thumbH + 'px';
      thumb.style.transform = 'translate3d(0, ' + Math.round(m.progress * m.maxThumbTop) + 'px, 0)';
      if (markScrolling) {
        root.classList.add('is-scrolling');
        if (scrollbarHideTimer) global.clearTimeout(scrollbarHideTimer);
        scrollbarHideTimer = global.setTimeout(function () {
          root.classList.remove('is-scrolling');
        }, 900);
      }
    }

    scrollbarUpdateFn = update;

    var dragging = false;
    var dragStartY = 0;
    var dragStartScroll = 0;

    thumb.addEventListener('pointerdown', function (e) {
      if (document.documentElement.classList.contains('chazi-v3-atelier-lock')) return;
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      dragStartY = e.clientY;
      dragStartScroll = global.scrollY || global.pageYOffset || 0;
      root.classList.add('is-dragging');
      if (thumb.setPointerCapture) {
        try { thumb.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    global.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var m = getMetrics();
      if (m.maxThumbTop <= 0) return;
      var dy = e.clientY - dragStartY;
      var targetY = dragStartScroll + (dy / m.maxThumbTop) * m.maxScroll;
      var clamped = Math.max(0, Math.min(m.maxScroll, targetY));
      if (lenisInstance && typeof lenisInstance.scrollTo === 'function') {
        lenisInstance.scrollTo(clamped, { immediate: true });
      } else {
        global.scrollTo(0, clamped);
      }
      update(true);
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      root.classList.remove('is-dragging');
    }

    global.addEventListener('pointerup', endDrag);
    global.addEventListener('pointercancel', endDrag);

    track.addEventListener('click', function (e) {
      if (e.target === thumb) return;
      var rect = track.getBoundingClientRect();
      var m = getMetrics();
      var clickPct = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
      scrollToTarget(clickPct * m.maxScroll);
    });

    global.addEventListener('scroll', function () { update(true); }, { passive: true });
    global.addEventListener('resize', function () { update(false); }, { passive: true });

    if (typeof global.ResizeObserver === 'function' && document.body) {
      try {
        var ro = new global.ResizeObserver(function () { update(false); });
        ro.observe(document.body);
      } catch (_) {}
    }

    update(false);
  }

  function initHeaderScroll() {
    var header = document.getElementById('siteHeader');
    var hero = document.getElementById('hero');
    if (!header) return;
    function update() {
      var scrollY = global.scrollY || global.pageYOffset || document.documentElement.scrollTop || 0;
      header.classList.toggle('is-scrolled', scrollY > 36);
      if (hero) {
        var headerHeight = header.offsetHeight || 76;
        var heroRect = hero.getBoundingClientRect();
        header.classList.toggle('show-header-cta', heroRect.bottom <= headerHeight);
      } else {
        header.classList.toggle('show-header-cta', scrollY > 420);
      }
    }
    update();
    global.addEventListener('scroll', update, { passive: true });
    global.addEventListener('resize', update, { passive: true });
    if (lenisInstance) {
      lenisInstance.on('scroll', update);
    }
  }

  function initMobileMenu() {
    var toggle = document.getElementById('mobileMenuToggle');
    var drawer = document.getElementById('mobileNavDrawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.classList.toggle('is-open', open);
      drawer.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        stopScroll();
      } else {
        startScroll();
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(!drawer.classList.contains('is-open'));
    });

    drawer.querySelectorAll('a, button').forEach(function (el) {
      el.addEventListener('click', function () {
        if (el.hasAttribute('data-toggle-mood')) return;
        setOpen(false);
      });
    });
  }

  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"], [data-scroll-to]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        var id = el.getAttribute('data-scroll-to') || el.getAttribute('href');
        if (!id || id === '#' || id.charAt(0) !== '#') return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (global.ChaziV3Atelier) {
          if (typeof global.ChaziV3Atelier.closeCase === 'function') global.ChaziV3Atelier.closeCase();
          if (typeof global.ChaziV3Atelier.close === 'function') global.ChaziV3Atelier.close();
        }
        scrollToTarget(target, { offset: 0 });
      });
    });
  }

  /* Hero & Header lighting/theme switch: Вечер (Ночь) / День */
  function applyMood(mood, persist) {
    var next = mood === 'day' ? 'day' : 'evening';
    currentMood = next;
    var isDay = next === 'day';

    document.body.classList.toggle('is-day', isDay);
    document.body.classList.toggle('is-evening', !isDay);
    document.documentElement.setAttribute('data-theme', next);

    document.querySelectorAll('[data-set-mood]').forEach(function (btn) {
      var active = btn.getAttribute('data-set-mood') === next;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    document.querySelectorAll('[data-hero-scene]').forEach(function (img) {
      img.classList.toggle('is-active', img.getAttribute('data-hero-scene') === next);
    });

    document.querySelectorAll('[data-toggle-mood]').forEach(function (btn) {
      btn.classList.toggle('is-day', isDay);
      btn.setAttribute('aria-pressed', isDay ? 'true' : 'false');
      var label = btn.querySelector('.mood-toggle-btn__label');
      if (label) {
        label.textContent = btn.classList.contains('mood-toggle-btn--mobile')
          ? (isDay ? 'Режим: День' : 'Режим: Ночь')
          : (isDay ? 'День' : 'Ночь');
      }
    });

    if (persist) {
      try {
        global.localStorage.setItem('chazi_v35_mood', next);
      } catch (_) {}
    }
    if (scrollbarUpdateFn) scrollbarUpdateFn(false);
  }

  function initHeroMoodSwitch() {
    var saved = 'day';
    try {
      var stored = global.localStorage.getItem('chazi_v35_mood');
      if (stored === 'day' || stored === 'evening') saved = stored;
    } catch (_) {}
    applyMood(saved, false);

    document.querySelectorAll('[data-set-mood]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mood = btn.getAttribute('data-set-mood') === 'day' ? 'day' : 'evening';
        applyMood(mood, true);
        showToast(mood === 'day' ? 'Включён дневной режим' : 'Включён вечерний (ночной) режим');
      });
    });

    document.querySelectorAll('[data-toggle-mood]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = currentMood === 'day' ? 'evening' : 'day';
        applyMood(next, true);
        showToast(next === 'day' ? 'Включён дневной режим' : 'Включён вечерний (ночной) режим');
      });
    });
  }

  function revealHeroInstant() {
    var items = document.querySelectorAll('.hero__title, [data-hero-reveal]');
    if (hasGsap()) {
      global.gsap.set(items, { opacity: 1, y: 0 });
    } else {
      items.forEach(function (el) {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    }
    heroRevealed = true;
  }

  function animateHeroIn() {
    if (!hasGsap()) {
      revealHeroInstant();
      return;
    }
    var heroTitle = document.querySelector('.hero__title');
    var reveals = document.querySelectorAll('[data-hero-reveal]');
    var tl = global.gsap.timeline({
      onComplete: function () {
        revealHeroInstant();
      }
    });

    if (heroTitle) {
      tl.fromTo(heroTitle,
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
        0
      );
    }

    if (reveals.length) {
      tl.fromTo(reveals,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power2.out' },
        0.12
      );
    }
  }

  /* 0. Welcome Curtain F2 ★ (clip-path reveal <= 1.7s) */
  function runWelcomeCurtain() {
    var curtain = document.getElementById('welcomeCurtain');
    var left = curtain ? curtain.querySelector('.welcome-panel--left') : null;
    var right = curtain ? curtain.querySelector('.welcome-panel--right') : null;
    var core = curtain ? curtain.querySelector('.welcome-core') : null;
    var counter = document.getElementById('welcomeCounter');

    function finishWelcome() {
      if (welcomeTl) {
        welcomeTl.kill();
        welcomeTl = null;
      }
      if (curtain) {
        curtain.classList.add('is-done');
        curtain.style.visibility = 'hidden';
        curtain.style.pointerEvents = 'none';
        curtain.style.display = 'none';
      }
      revealHeroInstant();
    }

    if (!curtain || !hasGsap()) {
      finishWelcome();
      return;
    }

    if (welcomeTl) {
      welcomeTl.kill();
    }

    curtain.style.display = '';
    curtain.classList.remove('is-done');
    curtain.style.visibility = 'visible';
    curtain.style.pointerEvents = 'all';
    curtain.onclick = finishWelcome;

    var countObj = { val: 0 };
    if (counter) counter.textContent = '00';

    global.gsap.set(left, { clipPath: 'inset(0 0% 0 0)' });
    global.gsap.set(right, { clipPath: 'inset(0 0 0 0%)' });
    global.gsap.set(core, { opacity: 1, y: 0, scale: 1 });

    welcomeTl = global.gsap.timeline({
      onComplete: finishWelcome
    });

    welcomeTl
      .to(countObj, {
        val: 100,
        duration: 0.62,
        ease: 'power2.inOut',
        onUpdate: function () {
          if (counter) {
            var n = Math.round(countObj.val);
            counter.textContent = n < 10 ? '0' + n : String(n);
          }
        }
      }, 0)
      .to(core, {
        opacity: 0,
        y: -18,
        duration: 0.24,
        ease: 'power2.in'
      }, 0.62)
      .to(left, {
        clipPath: 'inset(0 100% 0 0)',
        duration: 0.56,
        ease: 'power4.inOut'
      }, 0.74)
      .to(right, {
        clipPath: 'inset(0 0 0 100%)',
        duration: 0.56,
        ease: 'power4.inOut'
      }, 0.74)
      .add(function () {
        if (!heroRevealed) animateHeroIn();
      }, 0.84);

    global.setTimeout(function () {
      if (!curtain.classList.contains('is-done')) {
        finishWelcome();
      }
    }, 1750);
  }

  function replayWelcome() {
    heroRevealed = false;
    if (lenisInstance) {
      lenisInstance.scrollTo(0, { immediate: true });
    } else {
      global.scrollTo(0, 0);
    }
    runWelcomeCurtain();
  }

  /* 1. Curtain Transition (#curtainTransition) — kills previous timeline before replay */
  function playCurtainTransition(onMidpoint) {
    var root = document.getElementById('curtainTransition');
    var topSlab = root ? root.querySelector('.curtain-slab--top') : null;
    var bottomSlab = root ? root.querySelector('.curtain-slab--bottom') : null;
    var emblem = root ? root.querySelector('.curtain-emblem') : null;

    if (!root || !topSlab || !bottomSlab || !hasGsap()) {
      if (typeof onMidpoint === 'function') onMidpoint();
      return;
    }

    if (curtainSafetyTimer) {
      global.clearTimeout(curtainSafetyTimer);
      curtainSafetyTimer = null;
    }
    if (curtainTl) {
      curtainTl.kill();
      curtainTl = null;
    }
    global.gsap.killTweensOf([topSlab, bottomSlab, emblem]);
    global.gsap.set(topSlab, { y: '-102%' });
    global.gsap.set(bottomSlab, { y: '102%' });
    if (emblem) global.gsap.set(emblem, { opacity: 0, scale: 0.9 });

    root.classList.add('is-active');
    root.style.visibility = 'visible';
    root.style.pointerEvents = 'all';

    function endCurtain() {
      root.classList.remove('is-active');
      root.style.visibility = 'hidden';
      root.style.pointerEvents = 'none';
      curtainTl = null;
      if (curtainSafetyTimer) {
        global.clearTimeout(curtainSafetyTimer);
        curtainSafetyTimer = null;
      }
    }

    curtainTl = global.gsap.timeline({
      onComplete: endCurtain
    });

    curtainTl
      .to([topSlab, bottomSlab], {
        y: '0%',
        duration: 0.26,
        ease: 'power3.inOut'
      }, 0)
      .to(emblem, {
        opacity: 1,
        scale: 1,
        duration: 0.16,
        ease: 'power2.out'
      }, 0.1)
      .add(function () {
        if (typeof onMidpoint === 'function') {
          try {
            onMidpoint();
          } catch (err) {
            console.error('ChaziV3Motion midpoint error:', err);
          }
        }
        root.style.pointerEvents = 'none';
      })
      .to(emblem, {
        opacity: 0,
        scale: 0.92,
        duration: 0.16,
        ease: 'power2.in'
      }, '+=0.03')
      .to(topSlab, {
        y: '-102%',
        duration: 0.28,
        ease: 'power3.inOut'
      }, '<')
      .to(bottomSlab, {
        y: '102%',
        duration: 0.28,
        ease: 'power3.inOut'
      }, '<');

    curtainSafetyTimer = global.setTimeout(endCurtain, 950);
  }

  /* 2. SplitType + GSAP with guaranteed visibility registry */
  function revealSplitEntry(entry) {
    if (!entry || entry.revealed) return;
    entry.revealed = true;
    global.gsap.killTweensOf(entry.lines);
    global.gsap.to(entry.lines, {
      yPercent: 0,
      opacity: 1,
      duration: 0.68,
      stagger: 0.055,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
  }

  function checkSplitVisibility() {
    var threshold = (global.innerHeight || 900) * 0.98;
    for (var i = 0; i < splitRevealEntries.length; i++) {
      var entry = splitRevealEntries[i];
      if (entry.revealed) continue;
      var rect = entry.node.getBoundingClientRect();
      if (rect.top <= threshold) {
        revealSplitEntry(entry);
      }
    }
  }

  function initSplitText() {
    if (typeof global.SplitType === 'undefined' || !hasGsap()) return;

    var nodes = document.querySelectorAll('[data-split="lines"]');
    nodes.forEach(function (node) {
      if (node.classList.contains('hero__title')) return;
      try {
        var split = new global.SplitType(node, { types: 'lines' });
        if (!split.lines || !split.lines.length) return;
        split.lines.forEach(function (line) {
          var mask = document.createElement('span');
          mask.className = 'split-line-mask';
          line.parentNode.insertBefore(mask, line);
          mask.appendChild(line);
        });

        var entry = { node: node, lines: split.lines, revealed: false };
        splitRevealEntries.push(entry);

        global.gsap.set(split.lines, { yPercent: 108, opacity: 0 });

        if (hasScrollTrigger()) {
          global.ScrollTrigger.create({
            trigger: node,
            start: 'top 95%',
            once: true,
            onEnter: function () { revealSplitEntry(entry); },
            onEnterBack: function () { revealSplitEntry(entry); }
          });
        }
      } catch (e) {
        // Fallback: keep original text visible
      }
    });

    global.addEventListener('scroll', checkSplitVisibility, { passive: true });
    if (lenisInstance) {
      lenisInstance.on('scroll', checkSplitVisibility);
    }
    checkSplitVisibility();
  }

  /* 3. clip-path + ScrollTrigger scrubbed parallax */
  function initClipParallax() {
    if (!hasGsap() || !hasScrollTrigger()) return;

    document.querySelectorAll('[data-clip-parallax]').forEach(function (spread) {
      var media = spread.querySelector('.spread__media');
      var img = media ? media.querySelector('img') : null;
      if (!media || !img) return;

      global.gsap.fromTo(media,
        { clipPath: 'inset(6% 0% 6% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: spread,
            start: 'top 88%',
            once: true
          }
        }
      );

      global.gsap.fromTo(img,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: spread,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    });
  }

  /* 4. Full-Bleed Sticky Stack (100vw x 100vh) scale + dim — desktop AND mobile */
  function initStickyStack() {
    if (!hasGsap() || !hasScrollTrigger()) return;

    var cards = global.gsap.utils.toArray('[data-stack-card]');
    if (!cards.length) return;

    var mm = global.gsap.matchMedia();
    mm.add('(min-width: 981px)', function () {
      cards.forEach(function (card, idx) {
        if (idx === cards.length - 1) return;
        var nextCard = cards[idx + 1];
        var dimLayer = card.querySelector('.stack-card__dim');

        global.gsap.to(card, {
          scale: 0.94,
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top bottom',
            end: 'top top',
            scrub: true
          }
        });

        if (dimLayer) {
          global.gsap.to(dimLayer, {
            opacity: 0.42,
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top bottom',
              end: 'top top',
              scrub: true
            }
          });
        }
      });
    });

    mm.add('(max-width: 980px)', function () {
      cards.forEach(function (card, idx) {
        if (idx === cards.length - 1) return;
        var nextCard = cards[idx + 1];
        var dimLayer = card.querySelector('.stack-card__dim');

        global.gsap.to(card, {
          scale: 0.95,
          yPercent: -2,
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top bottom',
            end: 'top top',
            scrub: true
          }
        });

        if (dimLayer) {
          global.gsap.to(dimLayer, {
            opacity: 0.45,
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top bottom',
              end: 'top top',
              scrub: true
            }
          });
        }
      });
    });
  }

  /* 5. Before / After Silk Curtain (gsap.quickTo) */
  function initBeforeAfterSilk() {
    var box = document.getElementById('silkCompare');
    var beforeLayer = document.getElementById('silkBeforeLayer');
    var handle = document.getElementById('silkHandle');
    var img3d = document.getElementById('compareImg3d');
    var imgReal = document.getElementById('compareImgReal');
    var caption = document.getElementById('compareCaption');
    var tabs = document.querySelectorAll('[data-compare-index]');

    if (!box || !beforeLayer || !handle) return;

    var currentPct = 50;
    var quickPct = null;

    function applyPct(pct) {
      var clamped = Math.max(2, Math.min(98, pct));
      currentPct = clamped;
      beforeLayer.style.clipPath = 'inset(0 ' + (100 - clamped).toFixed(2) + '% 0 0)';
      handle.style.left = clamped.toFixed(2) + '%';
    }

    if (hasGsap() && typeof global.gsap.quickTo === 'function') {
      var proxy = { pct: 50 };
      quickPct = global.gsap.quickTo(proxy, 'pct', {
        duration: 0.42,
        ease: 'power3.out',
        onUpdate: function () {
          applyPct(proxy.pct);
        }
      });
    }

    function moveToClientX(clientX) {
      var rect = box.getBoundingClientRect();
      if (!rect.width) return;
      var pct = ((clientX - rect.left) / rect.width) * 100;
      if (quickPct) {
        quickPct(pct);
      } else {
        applyPct(pct);
      }
    }

    var dragging = false;
    var activePointerId = null;
    var touchState = null; // { pointerId, startX, startY, mode: 'pending'|'horizontal'|'vertical' }

    function capturePointer(target, pointerId) {
      if (target && target.setPointerCapture && pointerId !== undefined && pointerId !== null) {
        try { target.setPointerCapture(pointerId); } catch (_) {}
      }
    }

    function releaseDrag() {
      if (box.releasePointerCapture && activePointerId !== null) {
        try { box.releasePointerCapture(activePointerId); } catch (_) {}
      }
      if (handle.releasePointerCapture && activePointerId !== null) {
        try { handle.releasePointerCapture(activePointerId); } catch (_) {}
      }
      dragging = false;
      activePointerId = null;
      touchState = null;
    }

    box.addEventListener('pointerdown', function (e) {
      if (e.target && e.target.closest && e.target.closest('.compare__tabs')) return;
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        // On touch devices, do NOT hijack vertical page scrolling!
        touchState = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          mode: 'pending'
        };
        dragging = false;
        return;
      }
      dragging = true;
      activePointerId = e.pointerId;
      capturePointer(box, e.pointerId);
      moveToClientX(e.clientX);
    });

    global.addEventListener('pointerup', releaseDrag);
    global.addEventListener('pointercancel', releaseDrag);
    box.addEventListener('pointerup', releaseDrag);
    box.addEventListener('pointercancel', releaseDrag);
    handle.addEventListener('pointerup', releaseDrag);
    handle.addEventListener('pointercancel', releaseDrag);

    box.addEventListener('pointermove', function (e) {
      if (e.target && e.target.closest && e.target.closest('.compare__tabs')) return;
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        if (dragging && activePointerId === e.pointerId) {
          if (e.cancelable) e.preventDefault();
          moveToClientX(e.clientX);
          return;
        }
        if (!touchState || touchState.pointerId !== e.pointerId) return;
        if (touchState.mode === 'vertical') return;
        if (touchState.mode === 'pending') {
          var dx = e.clientX - touchState.startX;
          var dy = e.clientY - touchState.startY;
          if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
          if (Math.abs(dx) > Math.abs(dy) * 1.35) {
            touchState.mode = 'horizontal';
            dragging = true;
            activePointerId = e.pointerId;
            capturePointer(box, e.pointerId);
            if (e.cancelable) e.preventDefault();
            moveToClientX(e.clientX);
          } else {
            touchState.mode = 'vertical';
          }
        }
        return;
      }
      if (dragging || e.pointerType === 'mouse') {
        moveToClientX(e.clientX);
      }
    });

    handle.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      dragging = true;
      touchState = null;
      activePointerId = e.pointerId;
      capturePointer(handle, e.pointerId);
      if (e.cancelable) e.preventDefault();
      moveToClientX(e.clientX);
    });

    handle.addEventListener('pointermove', function (e) {
      if (!dragging || activePointerId !== e.pointerId) return;
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      moveToClientX(e.clientX);
    });

    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        if (quickPct) quickPct(currentPct - 6); else applyPct(currentPct - 6);
      } else if (e.key === 'ArrowRight') {
        if (quickPct) quickPct(currentPct + 6); else applyPct(currentPct + 6);
      }
    });

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function (e) {
        e.stopPropagation();
        var idx = Number(tab.getAttribute('data-compare-index')) || 0;
        var item = compareItems[idx];
        if (!item) return;

        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        if (img3d) {
          img3d.src = item.img3d;
          img3d.setAttribute('data-slot-3d', item.slot3d);
        }
        if (imgReal) {
          imgReal.src = item.imgReal;
          imgReal.setAttribute('data-slot-real', item.slotReal);
        }
        if (caption) {
          caption.innerHTML = item.captionHtml || item.caption;
        }
        if (quickPct) quickPct(50); else applyPct(50);
      });
    });

    applyPct(50);
  }

  /* 6. Horizontal Gallery (100vw Swiper, slidesPerView: 1.35 on desktop, parallax + pagination) */
  function initHorizontalGallery() {
    if (typeof global.Swiper === 'undefined') return;
    var el = document.getElementById('gallerySwiper');
    if (!el) return;

    var counterEl = document.getElementById('galleryCurrent');
    var prevBtn = document.getElementById('galleryPrev');
    var nextBtn = document.getElementById('galleryNext');
    var paginationEl = el.querySelector('.gallery-pagination');
    var didDrag = false;
    var downX = 0;
    var downY = 0;

    var swiper = new global.Swiper(el, {
      slidesPerView: 1.08,
      spaceBetween: 0,
      speed: 850,
      parallax: true,
      grabCursor: true,
      keyboard: { enabled: true },
      pagination: paginationEl ? {
        el: paginationEl,
        clickable: true
      } : false,
      breakpoints: {
        768: {
          slidesPerView: 1.2,
          spaceBetween: 0
        },
        1024: {
          slidesPerView: 1.35,
          spaceBetween: 0
        }
      },
      navigation: {
        prevEl: prevBtn,
        nextEl: nextBtn
      },
      on: {
        slideChange: function () {
          if (counterEl) {
            var n = swiper.realIndex + 1;
            counterEl.textContent = n < 10 ? '0' + n : String(n);
          }
        },
        sliderMove: function () {
          didDrag = true;
        },
        touchStart: function (_sw, e) {
          didDrag = false;
          if (e) {
            var pt = e.touches && e.touches[0] ? e.touches[0] : e;
            downX = pt.clientX || 0;
            downY = pt.clientY || 0;
          }
        },
        touchMove: function (_sw, e) {
          if (!e) return;
          var pt = e.touches && e.touches[0] ? e.touches[0] : e;
          if (Math.hypot((pt.clientX || 0) - downX, (pt.clientY || 0) - downY) > 10) {
            didDrag = true;
          }
        }
      }
    });

    /* Click on gallery slide opens matching case (ignoring drags) */
    el.querySelectorAll('.gallery-slide[data-gallery-case]').forEach(function (slide) {
      slide.addEventListener('pointerdown', function (e) {
        didDrag = false;
        downX = e.clientX;
        downY = e.clientY;
      });
      slide.addEventListener('click', function (e) {
        if (e.target && e.target.closest && e.target.closest('.gallery-pagination')) return;
        var moved = Math.hypot(e.clientX - downX, e.clientY - downY);
        var isCta = Boolean(e.target && e.target.closest && e.target.closest('.gallery-slide__cta'));
        if (!isCta && e.detail > 0 && (didDrag || moved > 10)) return;
        var caseId = slide.getAttribute('data-gallery-case');
        if (caseId && global.ChaziV3Atelier && typeof global.ChaziV3Atelier.openCase === 'function') {
          global.ChaziV3Atelier.openCase(caseId);
        }
      });
      slide.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          var caseId = slide.getAttribute('data-gallery-case');
          if (caseId && global.ChaziV3Atelier && typeof global.ChaziV3Atelier.openCase === 'function') {
            global.ChaziV3Atelier.openCase(caseId);
          }
        }
      });
    });

    global.__chaziV3Swiper = swiper;
  }

  /* 7. Custom Cursor F2 ★ (#chaziCursor) for fine pointer devices */
  function initCustomCursor() {
    var cursor = document.getElementById('chaziCursor');
    if (!cursor) return;
    if (typeof global.matchMedia !== 'function') return;
    if (!global.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var dot = cursor.querySelector('.chazi-cursor__dot');
    var ring = cursor.querySelector('.chazi-cursor__ring');
    var label = cursor.querySelector('.chazi-cursor__label');
    if (!dot || !ring || !label) return;

    var setDotX = null;
    var setDotY = null;
    var setRingX = null;
    var setRingY = null;

    if (hasGsap() && typeof global.gsap.quickTo === 'function') {
      setDotX = global.gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' });
      setDotY = global.gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' });
      setRingX = global.gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
      setRingY = global.gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });
    }

    function setLabel(text) {
      if (text) {
        label.textContent = text;
        cursor.classList.add('has-label');
      } else {
        label.textContent = '';
        cursor.classList.remove('has-label');
      }
    }

    global.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      cursor.classList.add('is-visible');
      if (setDotX && setDotY && setRingX && setRingY) {
        setDotX(e.clientX);
        setDotY(e.clientY);
        setRingX(e.clientX);
        setRingY(e.clientY);
      } else {
        dot.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0) translate(-50%,-50%)';
        ring.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0) translate(-50%,-50%)';
      }

      var target = e.target;
      if (!target || typeof target.closest !== 'function') {
        cursor.classList.remove('is-hidden', 'is-hover');
        setLabel('');
        return;
      }

      if (target.closest('input, textarea, select')) {
        cursor.classList.add('is-hidden');
        cursor.classList.remove('is-hover');
        setLabel('');
        return;
      }
      cursor.classList.remove('is-hidden');

      var interactive = target.closest('a, button, [role="button"], .compare-tab, .filter-pill, .condition-row, .swiper-pagination-bullet');
      var silk = target.closest('#silkCompare');
      var gallery = target.closest('#gallerySwiper');
      var projectCard = target.closest('.stack-card');
      var gallerySlide = target.closest('.gallery-slide');

      if (silk && !target.closest('.compare__tabs')) {
        cursor.classList.remove('is-hover');
        setLabel('⇄ ТЯНИТЕ');
      } else if (gallerySlide && !target.closest('.gallery-pagination')) {
        cursor.classList.remove('is-hover');
        setLabel('СМОТРЕТЬ');
      } else if (gallery && !interactive) {
        cursor.classList.remove('is-hover');
        setLabel('ЛИСТАЙТЕ');
      } else if (projectCard && !interactive) {
        cursor.classList.remove('is-hover');
        setLabel('СМОТРЕТЬ');
      } else if (interactive) {
        setLabel('');
        cursor.classList.add('is-hover');
      } else {
        setLabel('');
        cursor.classList.remove('is-hover');
      }
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      cursor.classList.remove('is-visible');
    });
  }

  function init() {
    if (hasGsap() && hasScrollTrigger()) {
      global.gsap.registerPlugin(global.ScrollTrigger);
    }

    initLenis();
    initCustomScrollbar();
    initHeaderScroll();
    initMobileMenu();
    initSmoothAnchors();
    initHeroMoodSwitch();
    initCopyLinks();
    initSplitText();
    initClipParallax();
    initStickyStack();
    initBeforeAfterSilk();
    initHorizontalGallery();
    initCustomCursor();

    var replayBtn = document.getElementById('replayWelcomeBtn');
    if (replayBtn) {
      replayBtn.addEventListener('click', replayWelcome);
    }

    runWelcomeCurtain();

    if (hasScrollTrigger()) {
      global.setTimeout(function () {
        try { global.ScrollTrigger.refresh(); } catch (_) {}
      }, 250);
      if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
        document.fonts.ready.then(function () {
          try { global.ScrollTrigger.refresh(); } catch (_) {}
        });
      }
    }
  }

  global.ChaziV3Motion = {
    playCurtainTransition: playCurtainTransition,
    replayWelcome: replayWelcome,
    stopScroll: stopScroll,
    startScroll: startScroll,
    scrollTo: scrollToTarget,
    setMood: function (mood) { applyMood(mood, true); },
    showToast: showToast
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
