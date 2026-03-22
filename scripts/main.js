
/* ============================================================
   NILGIRI HOUSE — MAIN JAVASCRIPT
   Handles: header scroll, hamburger/drawer toggling,
            active nav highlighting, logo fallback
   ============================================================ */

(function () {
  'use strict';

  /* ── Selectors ──────────────────────────────────────── */
  const header       = document.getElementById('siteHeader');
  const hamburger    = document.getElementById('hamburger');
  const drawer       = document.getElementById('drawer');
  const overlay      = document.getElementById('drawerOverlay');
  const drawerClose  = document.getElementById('drawerClose');

  /* ── Logo Fallback (until real logo asset is placed) ── */
  const logos = document.querySelectorAll('#headerLogo, #heroLogo, #footerLogo');
  logos.forEach(img => {
    img.addEventListener('error', function () {
      // Replace with an inline SVG bull / placeholder if image not found
      const size = this.id === 'heroLogo' ? '80' : this.id === 'footerLogo' ? '52' : '40';
      const span = document.createElement('div');
      span.style.cssText = `
        width:${size}px;height:${size}px;
        background:linear-gradient(135deg,#1A4A6E,#2A7FAF);
        border-radius:50%;display:flex;align-items:center;
        justify-content:center;font-size:${Math.round(size*0.45)}px;
        color:#fff;flex-shrink:0;
        box-shadow:0 4px 16px rgba(26,74,110,0.35);
      `;
      span.setAttribute('aria-hidden', 'true');
      span.textContent = '🐂';
      this.parentNode.replaceChild(span, this);
    });
  });

  /* ── Header Scroll Behaviour ────────────────────────── */
  let lastScroll = 0;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', y > 16);
    }
    lastScroll = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  /* ── Drawer (mobile nav) ────────────────────────────── */
  function openDrawer() {
    drawer && drawer.classList.add('open');
    overlay && overlay.classList.add('open');
    hamburger && hamburger.classList.add('open');
    hamburger && hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawer && drawer.classList.remove('open');
    overlay && overlay.classList.remove('open');
    hamburger && hamburger.classList.remove('open');
    hamburger && hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger  && hamburger.addEventListener('click', openDrawer);
  drawerClose && drawerClose.addEventListener('click', closeDrawer);
  overlay    && overlay.addEventListener('click', closeDrawer);

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDrawer();
  });

  /* ── Active Nav Highlighting ────────────────────────── */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';

  // Desktop nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href').split('/').pop();
    link.classList.toggle('active', href === currentPath || (currentPath === '' && href === 'index.html'));
  });

  // Drawer nav links
  document.querySelectorAll('.drawer-nav-link').forEach(link => {
    const href = link.getAttribute('href').split('/').pop();
    link.classList.toggle('active', href === currentPath || (currentPath === '' && href === 'index.html'));
  });

  /* ── Intersection Observer: Animate-in on scroll ─────── */
  if ('IntersectionObserver' in window) {
    const animatables = document.querySelectorAll(
      '.card, .action-tile, .contact-card, .event-card, .inventory-row, .stat-card, .glass-card'
    );

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.style.animationDelay = `${i * 40}ms`;
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

    animatables.forEach(el => {
      el.style.opacity = '0';
      observer.observe(el);
    });
  }

  /* ── Smooth scroll for anchor links ────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ── Contacts Page Filtering ───────────────────────── */
  const filterChips = document.querySelectorAll('.section--surface .chip');
  const pocCards = document.querySelectorAll('.poc-card');

  if (filterChips.length > 0 && pocCards.length > 0) {
    filterChips.forEach(chip => {
      // Only attach to buttons, not the static label chips inside cards
      if (chip.tagName.toLowerCase() === 'button') {
        chip.addEventListener('click', () => {
          // 1. Reset all filter chips
          filterChips.forEach(c => {
            if (c.tagName.toLowerCase() === 'button') {
              c.className = 'chip chip-neutral';
              c.removeAttribute('aria-pressed');
            }
          });
          
          // 2. Set active state on clicked chip
          chip.className = 'chip chip-navy';
          chip.setAttribute('aria-pressed', 'true');
          
          // 3. Filter cards
          const filterValue = chip.textContent.trim().toLowerCase();
          
          pocCards.forEach(card => {
            if (filterValue === 'all' || card.dataset.category.toLowerCase() === filterValue) {
              card.style.display = 'flex';
              // Re-trigger animation
              card.style.animation = 'none';
              card.offsetHeight; /* trigger reflow */
              card.style.animation = null;
              card.style.opacity = '1';
            } else {
              card.style.display = 'none';
            }
          });
        });
      }
    });
  }

  console.log('🐂 Nilgiri House — Portal JS loaded.');
})();
