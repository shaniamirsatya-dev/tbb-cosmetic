/* ============================================================
   TBB Cosmetic — Main JavaScript
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Navbar: transparent → scrolled ---------- */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const isSolid = navbar.classList.contains('solid');
    if (!isSolid) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 60) {
          navbar.classList.remove('transparent');
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
          navbar.classList.add('transparent');
        }
      }, { passive: true });
    }
  }

  /* ---------- Hamburger menu ---------- */
  const hamburger = document.querySelector('.navbar__hamburger');
  const mobileMenu = document.querySelector('.navbar__mobile');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', e => {
      if (!navbar.contains(e.target) && !mobileMenu.contains(e.target)) {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---------- Active nav link ---------- */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar__links a, .navbar__mobile a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ---------- Scroll Reveal (Intersection Observer) ---------- */
  const revealClasses = ['.reveal', '.reveal-left', '.reveal-right'];
  const revealEls = document.querySelectorAll(revealClasses.join(','));

  if (revealEls.length) {
    const revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(el => revealObserver.observe(el));
  }

  /* ---------- Back to Top ---------- */
  const btt = document.querySelector('.back-to-top');
  if (btt) {
    window.addEventListener('scroll', () => {
      btt.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- Gallery filter tabs ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item[data-category]');

  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const cat = btn.dataset.filter;
        galleryItems.forEach(item => {
          const show = cat === 'all' || item.dataset.category === cat;
          item.style.display = show ? '' : 'none';
          if (show) {
            item.style.animation = 'fadeInScale .35s ease both';
          }
        });
      });
    });
  }

  /* ---------- Smooth anchor scroll ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement)
          .getPropertyValue('--navbar-h')) || 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ---------- Contact form (Formspree) ---------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = contactForm.querySelector('.btn-submit');
      const originalText = btn.textContent;
      btn.textContent = 'שולחת...';
      btn.disabled = true;

      try {
        const data = new FormData(contactForm);
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: data,
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          showFormSuccess();
          contactForm.reset();
        } else {
          alert('אירעה שגיאה. אנא נסי שוב.');
        }
      } catch {
        alert('אירעה שגיאה. אנא נסי שוב.');
      } finally {
        btn.textContent = originalText;
        btn.disabled = false;
      }
    });
  }

  function showFormSuccess() {
    const msg = document.getElementById('formSuccess');
    if (msg) {
      msg.style.display = 'flex';
      setTimeout(() => { msg.style.display = 'none'; }, 5000);
    }
  }

  /* ---------- Snipcart cart count update ---------- */
  document.addEventListener('snipcart.ready', () => {
    Snipcart.events.on('item.added', updateCartCount);
    Snipcart.events.on('item.removed', updateCartCount);
    updateCartCount();
  });

  function updateCartCount() {
    const countEl = document.querySelector('.cart-count');
    if (!countEl) return;
    if (typeof Snipcart !== 'undefined') {
      const count = Snipcart.store.getState().cart.items.count;
      countEl.textContent = count;
      countEl.style.display = count > 0 ? 'flex' : 'none';
    }
  }

  /* ---------- Number counter animation ---------- */
  function animateCounters() {
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count);
      const duration = 1500;
      const step = target / (duration / 16);
      let current = 0;
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.round(current).toLocaleString('he-IL');
        if (current >= target) clearInterval(timer);
      }, 16);
    });
  }

  const statsSection = document.querySelector('.stats-section');
  if (statsSection) {
    const statsObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        animateCounters();
        statsObserver.disconnect();
      }
    }, { threshold: 0.4 });
    statsObserver.observe(statsSection);
  }

  /* ---------- Navbar cart icon show on shop page ---------- */
  if (currentPath === 'shop.html') {
    const cartIcon = document.querySelector('.navbar__cart');
    if (cartIcon) cartIcon.style.display = 'flex';
  }

})();
