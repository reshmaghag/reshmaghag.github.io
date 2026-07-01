// Reshma Ghag Portfolio — GSAP/ScrollTrigger entrance reveals, hero parallax,
// process-line draw, and skill-bar fills. Fully skipped under prefers-reduced-motion.
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- Hero headline: split into words for a rise-in reveal ---------------- */
  var heroTitle = document.querySelector('.hero-split');
  if (heroTitle) {
    var words = heroTitle.textContent.trim().split(/\s+/);
    heroTitle.innerHTML = words
      .map(function (w) {
        return '<span class="split-word"><span class="split-word-inner">' + w + '</span></span>&nbsp;';
      })
      .join('');
  }

  if (reduceMotion) {
    // Make every reveal target immediately visible with no motion.
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    document.querySelectorAll('.split-word-inner').forEach(function (el) {
      el.style.transform = 'none';
    });
    document.querySelectorAll('.skill-bar-fill').forEach(function (el) {
      el.style.width = el.dataset.level + '%';
    });
    var lineFill = document.getElementById('process-line-fill');
    if (lineFill) lineFill.style.width = '100%';
    document.querySelectorAll('.divider-line-fill').forEach(function (el) {
      el.style.width = '100%';
    });
    if (window.animateStatCounters) window.animateStatCounters();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- Hero headline reveal: words rise up into place ---------------- */
  gsap.to('.split-word-inner', {
    y: 0,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.06,
    delay: 0.1,
  });

  /* ---------------- Hero frames: calm, precise fade-in on load ---------------- */
  gsap.from('.hero-frame', {
    opacity: 0,
    y: 16,
    duration: 1,
    ease: 'power2.out',
    stagger: 0.12,
    delay: 0.2,
  });

  /* ---------------- Hero frames: glossy sheen sweep on first paint ---------------- */
  document.querySelectorAll('.hero-frame').forEach(function (frame, i) {
    setTimeout(function () {
      frame.classList.add('sheen-play');
    }, 900 + i * 220);
  });

  /* ---------------- Pointer-tracked tilt on service + gallery cards (desktop only) ---------------- */
  function applyTilt(card, e, maxTilt) {
    var rect = card.getBoundingClientRect();
    var px = (e.clientX - rect.left) / rect.width;
    var py = (e.clientY - rect.top) / rect.height;
    var rotateX = (0.5 - py) * maxTilt;
    var rotateY = (px - 0.5) * maxTilt;
    card.style.transform = 'perspective(900px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-4px)';
  }

  if (finePointer) {
    // Service cards are static (never re-rendered), so bind directly.
    document.querySelectorAll('.service-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) { applyTilt(card, e, 7); });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    });

    // Gallery cards get replaced on every filter click, so use delegation on the container.
    var galleryEl = document.getElementById('gallery');
    if (galleryEl) {
      var activeTiltCard = null;
      galleryEl.addEventListener('mousemove', function (e) {
        var card = e.target.closest('.masonry-item');
        if (card) {
          if (activeTiltCard && activeTiltCard !== card) activeTiltCard.style.transform = '';
          applyTilt(card, e, 5);
          activeTiltCard = card;
        } else if (activeTiltCard) {
          activeTiltCard.style.transform = '';
          activeTiltCard = null;
        }
      });
      galleryEl.addEventListener('mouseleave', function () {
        if (activeTiltCard) {
          activeTiltCard.style.transform = '';
          activeTiltCard = null;
        }
      });
    }
  }

  /* ---------------- Section reveal-on-scroll (staggered within each section) ---------------- */
  document.querySelectorAll('section, header, footer').forEach(function (section) {
    var targets = section.querySelectorAll('.reveal');
    if (!targets.length) return;
    gsap.to(targets, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.08,
      scrollTrigger: {
        trigger: section,
        start: 'top 78%',
        once: true,
      },
    });
  });

  /* ---------------- Hero entrance (plays immediately, not scroll-gated) ---------------- */
  gsap.to('#hero .reveal', {
    opacity: 1,
    y: 0,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.1,
    delay: 0.15,
  });

  /* ---------------- Hero parallax frames ---------------- */
  document.querySelectorAll('.hero-frame').forEach(function (frame) {
    var depth = parseFloat(frame.dataset.depth || '0.2');
    gsap.to(frame, {
      yPercent: depth * 100,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  });

  /* ---------------- Stat counters: trigger once About enters view ---------------- */
  var aboutStats = document.querySelector('#about .grid');
  if (aboutStats && window.animateStatCounters) {
    ScrollTrigger.create({
      trigger: aboutStats,
      start: 'top 80%',
      once: true,
      onEnter: window.animateStatCounters,
    });
  }

  /* ---------------- Process timeline: draw the connecting line ---------------- */
  var processLineFill = document.getElementById('process-line-fill');
  if (processLineFill) {
    ScrollTrigger.create({
      trigger: '.process-track',
      start: 'top 75%',
      once: true,
      onEnter: function () {
        gsap.to(processLineFill, { width: '100%', duration: 1.4, ease: 'power2.inOut' });
      },
    });
  }

  /* ---------------- Skill bars: fill to their data-level on scroll-into-view ---------------- */
  document.querySelectorAll('.skill-bar-fill').forEach(function (bar) {
    ScrollTrigger.create({
      trigger: bar,
      start: 'top 90%',
      once: true,
      onEnter: function () {
        gsap.to(bar, { width: bar.dataset.level + '%', duration: 1.1, ease: 'power2.out' });
      },
    });
  });

  /* ---------------- Section dividers: thin rule draws in on scroll ---------------- */
  document.querySelectorAll('.divider-line').forEach(function (line) {
    var fill = line.querySelector('.divider-line-fill');
    if (!fill) return;
    ScrollTrigger.create({
      trigger: line,
      start: 'top 90%',
      once: true,
      onEnter: function () {
        gsap.to(fill, { width: '100%', duration: 1.3, ease: 'power2.inOut' });
      },
    });
  });
})();
