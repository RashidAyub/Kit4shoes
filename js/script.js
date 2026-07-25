/* ============================================================
   KIT4 SHOES — MAIN SCRIPT
   ============================================================ */

'use strict';

/* ---- LOADER ---- */
(function () {
  const loader = document.getElementById('loader');
  const percentEl = loader ? loader.querySelector('.loader-percent') : null;
  let pct = 0;

  if (percentEl) {
    const interval = setInterval(() => {
      pct = Math.min(pct + Math.random() * 18, 99);
      percentEl.textContent = Math.floor(pct) + '%';
    }, 250);

    window.addEventListener('load', () => {
      clearInterval(interval);
      percentEl.textContent = '100%';
      setTimeout(() => {
        if (loader) loader.classList.add('hide');
        document.body.style.overflow = '';
      }, 600);
    });
  } else {
    window.addEventListener('load', () => {
      setTimeout(() => {
        if (loader) loader.classList.add('hide');
      }, 2800);
    });
  }

  // Prevent scroll while loading
  document.body.style.overflow = 'hidden';
})();

/* ---- AOS INIT ---- */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
    });
  }

  initNavbar();
  initSearch();
  initFAQ();
  initTestimonials();
  initQuickView();
  initBackToTop();
  initSizeBtns();
  initWishlistToggle();
  initNavOverlay();
});

/* ---- NAVBAR ---- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const links = navLinks ? navLinks.querySelectorAll('.nav-link') : [];

  // Sticky scroll effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveLink();
  }, { passive: true });

  // Hamburger toggle
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('active');
      // Show overlay
      const overlay = document.querySelector('.nav-overlay');
      if (overlay) overlay.classList.toggle('show', isOpen);
      // Prevent body scroll when menu is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  // Close menu on nav link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger && hamburger.classList.remove('active');
      const overlay = document.querySelector('.nav-overlay');
      if (overlay) overlay.classList.remove('show');
      document.body.style.overflow = '';
    });
  });

  // Active link on scroll
  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.scrollY + 100;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (link) {
        if (scrollY >= top && scrollY < top + height) {
          links.forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      }
    });
  }
}

function initNavOverlay() {
  // Create overlay element for mobile menu
  const overlay = document.createElement('div');
  overlay.classList.add('nav-overlay');
  document.body.appendChild(overlay);

  overlay.addEventListener('click', () => {
    const navLinks = document.getElementById('navLinks');
    const hamburger = document.getElementById('hamburger');
    if (navLinks) navLinks.classList.remove('open');
    if (hamburger) hamburger.classList.remove('active');
    overlay.classList.remove('show');
    document.body.style.overflow = '';
  });

  // Inject close button inside nav drawer
  const navLinks = document.getElementById('navLinks');
  if (navLinks) {
    const closeBtn = document.createElement('button');
    closeBtn.setAttribute('aria-label', 'Close menu');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.cssText = `
      position: absolute; top: 20px; right: 20px;
      width: 36px; height: 36px; border-radius: 50%;
      background: #f5f5f5; border: none; font-size: 1.4rem;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; color: #222; line-height: 1;
      transition: background 0.2s;
    `;
    closeBtn.addEventListener('mouseenter', () => closeBtn.style.background = '#D4AF37');
    closeBtn.addEventListener('mouseleave', () => closeBtn.style.background = '#f5f5f5');
    closeBtn.addEventListener('click', () => {
      navLinks.classList.remove('open');
      const hamburger = document.getElementById('hamburger');
      if (hamburger) hamburger.classList.remove('active');
      overlay.classList.remove('show');
      document.body.style.overflow = '';
    });
    navLinks.style.position = 'fixed';
    navLinks.appendChild(closeBtn);
  }
}

/* ---- SEARCH ---- */
function initSearch() {
  const toggle = document.getElementById('searchToggle');
  const bar = document.getElementById('searchBar');
  const close = document.getElementById('searchClose');
  const input = bar ? bar.querySelector('.search-input') : null;

  if (toggle && bar) {
    toggle.addEventListener('click', () => {
      bar.classList.toggle('open');
      if (bar.classList.contains('open') && input) {
        setTimeout(() => input.focus(), 300);
      }
    });
  }
  if (close && bar) {
    close.addEventListener('click', () => bar.classList.remove('open'));
  }
  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bar) bar.classList.remove('open');
  });
}

/* ---- FAQ ACCORDION ---- */
function initFAQ() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach(item => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      items.forEach(i => i.classList.remove('open'));
      // Open clicked if was closed
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ---- TESTIMONIALS SLIDER ---- */
function initTestimonials() {
  const track = document.getElementById('testiTrack');
  const dotsContainer = document.getElementById('testiDots');
  const prevBtn = document.getElementById('testiPrev');
  const nextBtn = document.getElementById('testiNext');
  if (!track) return;

  const cards = track.querySelectorAll('.testi-card');
  const total = cards.length;
  let current = 0;
  let autoTimer = null;

  // Determine visible count
  function getVisible() {
    return window.innerWidth <= 767 ? 1 : window.innerWidth <= 1024 ? 2 : 3;
  }

  // Create dots
  function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    const visible = getVisible();
    const pages = Math.ceil(total / visible);
    for (let i = 0; i < pages; i++) {
      const dot = document.createElement('button');
      dot.classList.add('testi-dot');
      dot.setAttribute('aria-label', `Page ${i + 1}`);
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateDots() {
    const dots = dotsContainer ? dotsContainer.querySelectorAll('.testi-dot') : [];
    const visible = getVisible();
    const page = Math.floor(current / visible);
    dots.forEach((d, i) => d.classList.toggle('active', i === page));
  }

  function goTo(page) {
    const visible = getVisible();
    current = page * visible;
    current = Math.min(current, Math.max(0, total - visible));
    const cardWidth = track.querySelector('.testi-card').offsetWidth + 24;
    track.style.transform = `translateX(-${current * cardWidth}px)`;
    updateDots();
  }

  function goNext() {
    const visible = getVisible();
    current = (current + 1) % (total - visible + 1);
    goTo(Math.floor(current / visible));
  }

  function goPrev() {
    const visible = getVisible();
    const pages = Math.ceil(total / visible);
    const page = Math.floor(current / visible);
    goTo(page === 0 ? pages - 1 : page - 1);
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { goPrev(); resetAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goNext(); resetAuto(); });

  function startAuto() {
    autoTimer = setInterval(() => goNext(), 4500);
  }
  function resetAuto() {
    clearInterval(autoTimer);
    startAuto();
  }

  // Touch swipe
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.changedTouches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) { diff > 0 ? goNext() : goPrev(); resetAuto(); }
  }, { passive: true });

  buildDots();
  startAuto();

  window.addEventListener('resize', () => {
    buildDots();
    goTo(0);
  });
}

/* ---- QUICK VIEW MODAL ---- */
function initQuickView() {
  const modal = document.getElementById('quickViewModal');
  const closeBtn = document.getElementById('modalClose');
  if (!modal) return;

  if (closeBtn) {
    closeBtn.addEventListener('click', () => modal.classList.remove('open'));
  }
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') modal.classList.remove('open');
  });
}

function openQuickView(name, price, rating, imgIndex) {
  const modal = document.getElementById('quickViewModal');
  if (!modal) return;

  const modalName = document.getElementById('modalName');
  const modalPrice = document.getElementById('modalPrice');
  const modalRating = document.getElementById('modalRating');
  const modalImg = document.getElementById('modalImg');

  if (modalName) modalName.textContent = name;
  if (modalPrice) modalPrice.textContent = price;
  if (modalRating) modalRating.textContent = rating;
  if (modalImg) {
    // Remove old image classes and add new one
    modalImg.className = 'modal-img p-img-' + imgIndex;
  }

  modal.classList.add('open');
}

/* ---- BACK TO TOP ---- */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---- SIZE BUTTONS ---- */
function initSizeBtns() {
  document.querySelectorAll('.size-btns').forEach(group => {
    group.querySelectorAll('.size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  });
}

/* ---- WISHLIST TOGGLE ---- */
function initWishlistToggle() {
  document.querySelectorAll('.pac-btn').forEach(btn => {
    if (btn.querySelector('.fa-heart')) {
      btn.addEventListener('click', () => {
        const icon = btn.querySelector('i');
        if (icon.classList.contains('far')) {
          icon.classList.replace('far', 'fas');
          btn.style.background = '#fee2e2';
          btn.style.color = '#e53e3e';
        } else {
          icon.classList.replace('fas', 'far');
          btn.style.background = '';
          btn.style.color = '';
        }
      });
    }
  });
}

/* ---- ADD TO CART BUTTON FEEDBACK ---- */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.btn-cart').forEach(btn => {
    btn.addEventListener('click', function () {
      const original = this.textContent;
      this.textContent = '✓ Added!';
      this.style.background = '#22c55e';
      this.style.color = '#fff';
      setTimeout(() => {
        this.textContent = original;
        this.style.background = '';
        this.style.color = '';
      }, 1800);

      // Update badge count
      const cartBadge = document.querySelector('#cartToggle .nav-badge');
      if (cartBadge) {
        const count = parseInt(cartBadge.textContent) || 0;
        cartBadge.textContent = count + 1;
      }
    });
  });
});

/* ---- NEWSLETTER HANDLER ---- */
function handleNewsletter(e) {
  e.preventDefault();
  const form = e.target;
  const input = form.querySelector('input');
  const btn = form.querySelector('button');
  if (!input || !btn) return false;

  const originalText = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-check"></i> Subscribed!';
  btn.style.background = '#22c55e';
  btn.style.color = '#fff';
  input.value = '';

  setTimeout(() => {
    btn.innerHTML = originalText;
    btn.style.background = '';
    btn.style.color = '';
  }, 3000);
  return false;
}

/* ---- CONTACT FORM HANDLER ---- */
function handleContactForm(e) {
  e.preventDefault();
  const form = document.getElementById('contactForm');
  const success = document.getElementById('pfSuccess');
  const submitBtn = form ? form.querySelector('.pf-submit') : null;
  if (!form) return false;

  // Simple validation
  const name = form.querySelector('#pf-name');
  const email = form.querySelector('#pf-email');
  const msg = form.querySelector('#pf-msg');

  if (!name.value.trim() || !email.value.trim() || !msg.value.trim()) {
    alert('Please fill in all required fields.');
    return false;
  }

  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;
  }

  setTimeout(() => {
    if (submitBtn) {
      submitBtn.innerHTML = '<span>Send Message</span><i class="fas fa-paper-plane"></i>';
      submitBtn.disabled = false;
    }
    if (success) success.classList.add('show');
    form.reset();
    // Reset floating labels
    form.querySelectorAll('input, textarea, select').forEach(el => {
      el.value = '';
    });
    setTimeout(() => {
      if (success) success.classList.remove('show');
    }, 5000);
  }, 1500);

  return false;
}

/* ---- SMOOTH SCROLL for anchor links ---- */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const navH = document.getElementById('navbar')?.offsetHeight || 80;
        const top = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
});

/* ---- PARALLAX on Hero shapes (subtle) ---- */
window.addEventListener('scroll', () => {
  const shapes = document.querySelectorAll('.h-shape');
  const scrollY = window.scrollY;
  shapes.forEach((shape, i) => {
    const speed = (i + 1) * 0.08;
    shape.style.transform = `translateY(${scrollY * speed}px)`;
  });
}, { passive: true });
