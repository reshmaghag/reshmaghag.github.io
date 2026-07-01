// Reshma Ghag Portfolio — navigation, gallery, lightbox, contact form, image protection.
// Consumes window.SITE_DATA (set by data/projects.js) — no fetch() needed, so the page
// works when opened directly via file:// as well as from a server.
(function () {
  'use strict';

  var DATA = window.SITE_DATA || { categories: [], projects: [], process: [] };

  /* ---------------- Navbar: frosted background on scroll + mobile menu ---------------- */
  var navbar = document.getElementById('navbar');
  function onScroll() {
    if (window.scrollY > 24) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var navToggle = document.getElementById('nav-toggle');
  var navMenuMobile = document.getElementById('nav-menu-mobile');
  navToggle.addEventListener('click', function () {
    var isOpen = navMenuMobile.classList.contains('flex');
    navMenuMobile.classList.toggle('hidden', isOpen);
    navMenuMobile.classList.toggle('flex', !isOpen);
    navToggle.setAttribute('aria-expanded', String(!isOpen));
  });
  navMenuMobile.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      navMenuMobile.classList.add('hidden');
      navMenuMobile.classList.remove('flex');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------------- Featured Works: build filter chips + gallery from data ---------------- */
  var filterBar = document.getElementById('filter-bar');
  var gallery = document.getElementById('gallery');
  var galleryEmpty = document.getElementById('gallery-empty');

  DATA.categories.forEach(function (cat) {
    var chip = document.createElement('button');
    chip.className = 'filter-chip rounded-full px-5 py-2 text-sm font-medium';
    chip.dataset.filter = cat.key;
    chip.setAttribute('aria-pressed', 'false');
    chip.textContent = cat.label;
    filterBar.appendChild(chip);
  });

  function projectCardHTML(p, index) {
    return (
      '<article class="masonry-item" data-category="' + p.category + '">' +
        '<button type="button" class="masonry-item-btn" data-index="' + index + '" aria-haspopup="dialog">' +
          '<div class="protected-img" style="background-image:url(\'' + p.image + '\')" role="img" aria-label="' + p.alt.replace(/"/g, '&quot;') + '"></div>' +
        '</button>' +
        '<div class="masonry-overlay" aria-hidden="true">' +
          '<span class="text-xs uppercase tracking-wide text-gold font-semibold mb-1">' + p.categoryLabel + '</span>' +
          '<span class="font-display text-lg font-semibold text-cineink">' + p.title + '</span>' +
        '</div>' +
      '</article>'
    );
  }

  var currentFilteredIndices = [];

  function renderGallery(filter) {
    var items = DATA.projects.filter(function (p) { return filter === 'all' || p.category === filter; });
    currentFilteredIndices = items.map(function (p) { return DATA.projects.indexOf(p); });
    gallery.innerHTML = items.map(function (p) {
      var globalIndex = DATA.projects.indexOf(p);
      return projectCardHTML(p, globalIndex);
    }).join('');
    galleryEmpty.classList.toggle('hidden', items.length > 0);
    bindCardClicks();
  }

  function bindCardClicks() {
    gallery.querySelectorAll('.masonry-item-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLightbox(parseInt(btn.dataset.index, 10));
      });
    });
  }

  filterBar.addEventListener('click', function (e) {
    var chip = e.target.closest('.filter-chip');
    if (!chip) return;
    filterBar.querySelectorAll('.filter-chip').forEach(function (c) {
      c.setAttribute('aria-pressed', String(c === chip));
    });
    renderGallery(chip.dataset.filter);
  });

  renderGallery('all');

  /* ---------------- Lightbox / case-study modal ---------------- */
  var lightbox = document.getElementById('lightbox');
  var lbImage = document.getElementById('lb-image');
  var lbCategory = document.getElementById('lb-category');
  var lbDraft = document.getElementById('lb-draft');
  var lbTitle = document.getElementById('lb-title');
  var lbObjective = document.getElementById('lb-objective');
  var lbApproach = document.getElementById('lb-approach');
  var lbMaterials = document.getElementById('lb-materials');
  var lbOutcome = document.getElementById('lb-outcome');
  var lbSoftware = document.getElementById('lb-software');
  var lbClose = document.getElementById('lb-close');
  var lbPrev = document.getElementById('lb-prev');
  var lbNext = document.getElementById('lb-next');
  var currentIndex = 0;
  var lastFocusedEl = null;

  function fillLightbox(index) {
    var p = DATA.projects[index];
    if (!p) return;
    currentIndex = index;
    lbImage.style.backgroundImage = "url('" + p.image + "')";
    lbImage.setAttribute('role', 'img');
    lbImage.setAttribute('aria-label', p.alt);
    lbCategory.textContent = p.categoryLabel;
    lbDraft.classList.toggle('hidden', !p.draft);
    lbTitle.textContent = p.title;
    lbObjective.textContent = p.objective;
    lbApproach.textContent = p.approach;
    lbMaterials.textContent = p.materials;
    lbOutcome.textContent = p.outcome;
    lbSoftware.textContent = p.software.join(', ');
  }

  function openLightbox(index) {
    lastFocusedEl = document.activeElement;
    fillLightbox(index);
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
    document.addEventListener('keydown', onLightboxKeydown);
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onLightboxKeydown);
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  function step(delta) {
    var pos = currentFilteredIndices.indexOf(currentIndex);
    if (pos === -1) pos = 0;
    var nextPos = (pos + delta + currentFilteredIndices.length) % currentFilteredIndices.length;
    fillLightbox(currentFilteredIndices[nextPos]);
  }

  function onLightboxKeydown(e) {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Tab') {
      // Simple focus trap within the lightbox panel.
      var focusables = lightbox.querySelectorAll('button');
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', function () { step(-1); });
  lbNext.addEventListener('click', function () { step(1); });
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  /* ---------------- Stat counters (triggered by animations.js on scroll-into-view) ---------------- */
  window.animateStatCounters = function () {
    document.querySelectorAll('.stat-number').forEach(function (el) {
      var target = parseInt(el.dataset.count, 10) || 0;
      var current = 0;
      var duration = 1100;
      var startTime = null;
      function tick(ts) {
        if (!startTime) startTime = ts;
        var progress = Math.min((ts - startTime) / duration, 1);
        current = Math.round(progress * target);
        el.textContent = current;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.style.transform = 'scale(1.14)';
          setTimeout(function () { el.style.transform = 'scale(1)'; }, 180);
        }
      }
      requestAnimationFrame(tick);
    });
  };

  /* ---------------- Contact form (Web3Forms) ---------------- */
  var form = document.getElementById('contact-form');
  var formStatus = document.getElementById('form-status');

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Honeypot: if filled, silently drop (likely a bot) without alarming a real user.
    if (form.company.value) {
      formStatus.textContent = 'Thank you — your message has been sent.';
      formStatus.style.color = '#1A7A4C';
      form.reset();
      return;
    }

    var accessKey = form.access_key.value;
    if (!accessKey) {
      formStatus.textContent = 'Form is not yet activated — a Web3Forms access key is needed before this can send.';
      formStatus.style.color = '#A07C2C';
      return;
    }

    var submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    formStatus.textContent = '';

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    })
      .then(function (res) { return res.json(); })
      .then(function (json) {
        if (json.success) {
          formStatus.textContent = 'Thank you — your message has been sent. Reshma will be in touch soon.';
          formStatus.style.color = '#1A7A4C';
          form.reset();
        } else {
          formStatus.textContent = 'Something went wrong sending your message. Please try WhatsApp or email instead.';
          formStatus.style.color = '#B3261E';
        }
      })
      .catch(function () {
        formStatus.textContent = 'Something went wrong sending your message. Please try WhatsApp or email instead.';
        formStatus.style.color = '#B3261E';
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      });
  });

  /* ---------------- Image protection friction (defense-in-depth, not true DRM) ---------------- */
  document.addEventListener('contextmenu', function (e) {
    if (e.target.closest('.protected-img')) e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    if (e.target.closest('.protected-img')) e.preventDefault();
  });
})();
