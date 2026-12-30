/*
 * CHAZI Flagship V3 — Full-Bleed Motion Engine
 * 7 selected animations (custom cursor disabled by spec):
 * 1. curtain-transition (#curtainTransition with curtainTl.kill())
 * 2. split-text (SplitType + GSAP with splitRevealEntries + checkSplitVisibility())
 * 3. clip-parallax (clip-path + ScrollTrigger scrubbed parallax)
 * 4. horizontal-gallery (Swiper 100vw, slidesPerView: 1.35 desktop)
 * 5. before-after-silk (gsap.quickTo)
 * 6. sticky-stack (100vw x 100vh position: sticky + scale/dim)
 * 7. atelier-drawer (contract with atelier.js)
 *
 * Exports: window.ChaziV3Motion = { playCurtainTransition(onMidpoint), replayWelcome() }
 */
(function (global) {
  'use strict';

  var lenisInstance = null;
  var welcomeTl = null;
  var curtainTl = null;
  var splitRevealEntries = [];
  var heroRevealed = false;

  var compareItems = [
    {
      title: 'ЖК Buona Fortuna · Гостиная',
      img3d: 'assets/renders/render_01.jpg',
      imgReal: 'assets/renders/render_01.jpg',
      slot3d: 'assets/cases/buona-fortuna-3d.jpg',
      slotReal: 'assets/cases/buona-fortuna-real.jpg',
      caption: 'ЖК Buona Fortuna · Гостиная — демо-сравнение тоновой подачи с инерцией. Слоты data-slot-3d / data-slot-real готовы для парных фото с объекта.'
    },
    {
      title: 'Дом Бетал и Наташа · Столовая',
      img3d: 'assets/renders/render_02.jpg',
      imgReal: 'assets/renders/render_02.jpg',
      slot3d: 'assets/cases/betal-dining-3d.jpg',
      slotReal: 'assets/cases/betal-dining-real.jpg',
      caption: 'Дом Бетал и Наташа · Столовая — демо-сравнение вечернего света и фактур. Слоты data-slot-3d / data-slot-real подготовлены для замены на реальные фото.'
    },
    {
      title: 'Резиденция Гаунова Ф. · Гостиная',
      img3d: 'assets/renders/render_03.jpg',
      imgReal: 'assets/renders/render_03.jpg',
      slot3d: 'assets/cases/gaunova-living-3d.jpg',
      slotReal: 'assets/cases/gaunova-living-real.jpg',
      caption: 'Резиденция Гаунова Ф. · Гостиная — демо-сравнение тёплой палитры. Слоты data-slot-3d / data-slot-real готовы к загрузке финальной фотосъёмки.'
    }
  ];

  function hasGsap() {
    return typeof global.gsap !== 'undefined';
  }

  function hasScrollTrigger() {
    return typeof global.ScrollTrigger !== 'undefined';
  }

  /* Lenis smooth scroll synced with ScrollTrigger */
  function initLenis() {
    if (typeof global.Lenis === 'undefined') return;
    lenisInstance = new global.Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      touchMultiplier: 1.4
    });

    if (hasScrollTrigger()) {
      lenisInstance.on('scroll', global.ScrollTrigger.update);
    }

    if (hasGsap()) {
      global.gsap.ticker.add(function (time) {
        lenisInstance.raf(time * 1000);
      });
      global.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  function initHeaderScroll() {
    var header = document.getElementById('siteHeader');
    if (!header) return;
    function update() {
      header.classList.toggle('is-scrolled', global.scrollY > 36);
    }
    update();
    global.addEventListener('scroll', update, { passive: true });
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
    }

    toggle.addEventListener('click', function () {
      setOpen(!drawer.classList.contains('is-open'));
    });

    drawer.querySelectorAll('a, button').forEach(function (el) {
      el.addEventListener('click', function () {
        setOpen(false);
      });
    });
  }

  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (lenisInstance) {
          lenisInstance.scrollTo(target, { offset: 0 });
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* Hero lighting switch: Вечер / День */
  function initHeroMoodSwitch() {
    var buttons = document.querySelectorAll('[data-set-mood]');
    var imgs = document.querySelectorAll('[data-hero-scene]');
    if (!buttons.length || !imgs.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mood = btn.getAttribute('data-set-mood');
        buttons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        imgs.forEach(function (img) {
          img.classList.toggle('is-active', img.getAttribute('data-hero-scene') === mood);
        });
        document.body.classList.toggle('is-day', mood === 'day');
        document.body.classList.toggle('is-evening', mood !== 'day');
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

    if (!curtain || !hasGsap()) {
      if (curtain) curtain.classList.add('is-done');
      revealHeroInstant();
      return;
    }

    if (welcomeTl) {
      welcomeTl.kill();
    }

    curtain.classList.remove('is-done');
    curtain.style.visibility = 'visible';
    curtain.style.pointerEvents = 'all';

    var countObj = { val: 0 };
    if (counter) counter.textContent = '00';

    global.gsap.set(left, { clipPath: 'inset(0 0% 0 0)' });
    global.gsap.set(right, { clipPath: 'inset(0 0 0 0%)' });
    global.gsap.set(core, { opacity: 1, y: 0, scale: 1 });

    welcomeTl = global.gsap.timeline({
      onComplete: function () {
        curtain.classList.add('is-done');
        curtain.style.visibility = 'hidden';
        revealHeroInstant();
      }
    });

    welcomeTl
      .to(countObj, {
        val: 100,
        duration: 0.68,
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
        duration: 0.26,
        ease: 'power2.in'
      }, 0.68)
      .to(left, {
        clipPath: 'inset(0 100% 0 0)',
        duration: 0.64,
        ease: 'power4.inOut'
      }, 0.8)
      .to(right, {
        clipPath: 'inset(0 0 0 100%)',
        duration: 0.64,
        ease: 'power4.inOut'
      }, 0.8)
      .add(function () {
        if (!heroRevealed) animateHeroIn();
      }, 0.9);

    global.setTimeout(function () {
      revealHeroInstant();
    }, 1700);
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

    if (curtainTl) {
      curtainTl.kill();
      curtainTl = null;
    }
    global.gsap.killTweensOf([topSlab, bottomSlab, emblem]);
    global.gsap.set(topSlab, { y: '-102%' });
    global.gsap.set(bottomSlab, { y: '102%' });
    if (emblem) global.gsap.set(emblem, { opacity: 0, scale: 0.9 });

    root.classList.add('is-active');
    curtainTl = global.gsap.timeline({
      onComplete: function () {
        root.classList.remove('is-active');
        curtainTl = null;
      }
    });

    curtainTl
      .to([topSlab, bottomSlab], {
        y: '0%',
        duration: 0.4,
        ease: 'power4.inOut'
      }, 0)
      .to(emblem, {
        opacity: 1,
        scale: 1,
        duration: 0.22,
        ease: 'power2.out'
      }, 0.18)
      .add(function () {
        if (typeof onMidpoint === 'function') {
          try {
            onMidpoint();
          } catch (err) {
            console.error('ChaziV3Motion midpoint error:', err);
          }
        }
      })
      .to(emblem, {
        opacity: 0,
        scale: 0.92,
        duration: 0.2,
        ease: 'power2.in'
      }, '+=0.06')
      .to(topSlab, {
        y: '-102%',
        duration: 0.42,
        ease: 'power4.inOut'
      }, '<')
      .to(bottomSlab, {
        y: '102%',
        duration: 0.42,
        ease: 'power4.inOut'
      }, '<');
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

  /* 4. Full-Bleed Sticky Stack (100vw x 100vh) scale + dim */
  function initStickyStack() {
    if (!hasGsap() || !hasScrollTrigger()) return;

    var mm = global.gsap.matchMedia();
    mm.add('(min-width: 981px)', function () {
      var cards = global.gsap.utils.toArray('[data-stack-card]');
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
    box.addEventListener('pointerdown', function (e) {
      if (e.target && e.target.closest && e.target.closest('.compare__tabs')) return;
      dragging = true;
      moveToClientX(e.clientX);
    });
    global.addEventListener('pointerup', function () {
      dragging = false;
    });
    box.addEventListener('pointermove', function (e) {
      if (e.target && e.target.closest && e.target.closest('.compare__tabs')) return;
      if (e.pointerType === 'mouse' || dragging) {
        moveToClientX(e.clientX);
      }
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        if (quickPct) quickPct(currentPct - 6); else applyPct(currentPct - 6);
      } else if (e.key === 'ArrowRight') {
        if (quickPct) quickPct(currentPct + 6); else applyPct(currentPct + 6);
      }
    });

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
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
          caption.textContent = item.caption;
        }
        if (quickPct) quickPct(50); else applyPct(50);
      });
    });

    applyPct(50);
  }

  /* 6. Horizontal Gallery (100vw Swiper, slidesPerView: 1.35 on desktop) */
  function initHorizontalGallery() {
    if (typeof global.Swiper === 'undefined') return;
    var el = document.getElementById('gallerySwiper');
    if (!el) return;

    var counterEl = document.getElementById('galleryCurrent');
    var prevBtn = document.getElementById('galleryPrev');
    var nextBtn = document.getElementById('galleryNext');

    var swiper = new global.Swiper(el, {
      slidesPerView: 1.08,
      spaceBetween: 0,
      speed: 780,
      parallax: true,
      grabCursor: true,
      keyboard: { enabled: true },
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
        }
      }
    });
  }

  function init() {
    if (hasGsap() && hasScrollTrigger()) {
      global.gsap.registerPlugin(global.ScrollTrigger);
    }

    initLenis();
    initHeaderScroll();
    initMobileMenu();
    initSmoothAnchors();
    initHeroMoodSwitch();
    initSplitText();
    initClipParallax();
    initStickyStack();
    initBeforeAfterSilk();
    initHorizontalGallery();

    var replayBtn = document.getElementById('replayWelcomeBtn');
    if (replayBtn) {
      replayBtn.addEventListener('click', replayWelcome);
    }

    runWelcomeCurtain();
  }

  global.ChaziV3Motion = {
    playCurtainTransition: playCurtainTransition,
    replayWelcome: replayWelcome
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
