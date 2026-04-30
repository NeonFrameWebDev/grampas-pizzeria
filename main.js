/* ============================================================
   Grampa's Pizzeria -- main.js
   Vanilla JS, no dependencies.
   - Loader exit
   - Nav scroll state
   - Mobile menu
   - Hero parallax (rAF, 0.3x rate)
   - Scroll reveal (IntersectionObserver)
   - Heritage section staggered reveal
   - Menu tab switcher
   - Gallery lightbox
   ============================================================ */
(function () {
  'use strict';

  /* ----------------------------------------------------------
     Utilities
  ---------------------------------------------------------- */
  function $(sel, scope) { return (scope || document).querySelector(sel); }
  function $$(sel, scope) { return Array.from((scope || document).querySelectorAll(sel)); }

  /* ----------------------------------------------------------
     LOADER
     Logo fades in, progress bar sweeps, then loader fades out
     and body opacity transitions in.
  ---------------------------------------------------------- */
  var loader = $('#loader');

  function exitLoader() {
    if (!loader) return;
    loader.classList.add('fade-out');
    document.body.classList.add('page-ready');
    setTimeout(function () {
      loader.style.display = 'none';
    }, 450);
  }

  // Loader exits after bar animation: 0.2s delay + 0.9s bar = 1.1s, plus hold
  setTimeout(exitLoader, 1200);

  /* ----------------------------------------------------------
     NAV -- goes solid on scroll past hero
  ---------------------------------------------------------- */
  var nav = $('#nav');

  function updateNav() {
    if (!nav) return;
    var scrolled = (window.scrollY || window.pageYOffset) > 60;
    nav.classList.toggle('is-scrolled', scrolled);
  }
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  /* ----------------------------------------------------------
     MOBILE MENU
  ---------------------------------------------------------- */
  var mobileMenu = $('#mobileMenu');
  var menuBtn    = $('#menuBtn');
  var menuClose  = $('#menuClose');

  function openMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.add('is-open');
    mobileMenu.removeAttribute('inert');
    menuBtn && menuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('inert', '');
    menuBtn && menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  menuBtn   && menuBtn.addEventListener('click', openMenu);
  menuClose && menuClose.addEventListener('click', closeMenu);

  mobileMenu && $$('a', mobileMenu).forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('is-open')) {
      closeMenu();
    }
  });

  /* ----------------------------------------------------------
     HERO PARALLAX
     Photo scrolls at 0.3x the scroll rate (CSS transform only).
  ---------------------------------------------------------- */
  var heroPhoto = $('.hero-photo');
  var ticking   = false;

  function applyParallax() {
    if (!heroPhoto) return;
    var y = window.scrollY || window.pageYOffset;
    heroPhoto.style.transform = 'translateY(' + (y * 0.3) + 'px)';
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(applyParallax);
      ticking = true;
    }
  }, { passive: true });

  /* ----------------------------------------------------------
     SMOOTH ANCHOR SCROLL (offset for sticky nav)
  ---------------------------------------------------------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = this.getAttribute('href');
      if (!id || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = (window.scrollY || window.pageYOffset)
                 + target.getBoundingClientRect().top
                 - 72;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    });
  });

  /* ----------------------------------------------------------
     SCROLL REVEAL
     Standard text fade-up: .reveal -> .is-visible
     Heritage photos: .reveal-heritage -> .is-visible (staggered)
  ---------------------------------------------------------- */
  var revealItems    = $$('.reveal');
  var heritageItems  = $$('.reveal-heritage');

  if ('IntersectionObserver' in window) {
    /* Text reveals -- stagger siblings by index */
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          /* Stagger siblings in the same parent */
          var siblings = Array.from(el.parentElement.querySelectorAll('.reveal'));
          var idx = siblings.indexOf(el);
          el.style.transitionDelay = (idx * 0.15) + 's';
          el.classList.add('is-visible');
          revealObs.unobserve(el);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (el) { revealObs.observe(el); });

    /* Heritage photos -- stagger 200ms apart */
    var heritageObs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        heritageItems.forEach(function (el, i) {
          setTimeout(function () {
            el.classList.add('is-visible');
          }, i * 200);
        });
        heritageObs.disconnect();
      }
    }, { threshold: 0.1 });

    var heritageSection = $('#heritage');
    if (heritageSection) heritageObs.observe(heritageSection);

  } else {
    /* Fallback: show everything immediately */
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
    heritageItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ----------------------------------------------------------
     MENU TAB SWITCHER
  ---------------------------------------------------------- */
  var tabBtns   = $$('.tab-btn');
  var tabPanels = $$('.menu-panel');

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('aria-controls');
      if (!targetId) return;

      tabBtns.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach(function (p) { p.classList.add('hidden'); });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      var panel = document.getElementById(targetId);
      if (panel) panel.classList.remove('hidden');
    });
  });

  /* ----------------------------------------------------------
     GALLERY LIGHTBOX
  ---------------------------------------------------------- */
  var lightbox      = $('#lightbox');
  var lightboxImg   = $('#lightboxImg');
  var lightboxClose = $('#lightboxClose');
  var lightboxBack  = lightbox && lightbox.querySelector('.lightbox-backdrop');

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.setAttribute('hidden', '');
    document.body.style.overflow = '';
    if (lightboxImg) { lightboxImg.src = ''; }
  }

  $$('.gallery-item').forEach(function (item) {
    var full = item.getAttribute('data-full');
    var img  = item.querySelector('img');
    var alt  = img ? img.getAttribute('alt') : '';

    item.addEventListener('click', function () {
      openLightbox(full, alt);
    });

    /* Keyboard accessible */
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(full, alt);
      }
    });
  });

  lightboxClose && lightboxClose.addEventListener('click', closeLightbox);
  lightboxBack  && lightboxBack.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox && !lightbox.hasAttribute('hidden')) {
      closeLightbox();
    }
  });

})();
