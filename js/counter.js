/* ============================================================
   KIT4 SHOES — ANIMATED COUNTER
   ============================================================ */

'use strict';

(function () {
  /**
   * Eases the counter with a smooth deceleration curve
   */
  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  /**
   * Animates a single counter element from 0 to its target value
   */
  function animateCounter(el) {
    const target = parseFloat(el.getAttribute('data-target'));
    const isDecimal = el.hasAttribute('data-decimal');
    const duration = 2200;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuart(progress);
      const current = eased * target;

      if (isDecimal) {
        // For 4.9 rating: data-target="49" → display as "4.9"
        el.textContent = (current / 10).toFixed(1);
      } else if (target >= 1000) {
        // Format thousands: 25000 → 25,000
        el.textContent = Math.floor(current).toLocaleString('en-PK');
      } else {
        el.textContent = Math.floor(current);
      }

      // Add pop class at end
      if (progress === 1) {
        el.closest('.stat-item')?.querySelector('.stat-num')?.classList.add('counting');
        setTimeout(() => {
          el.closest('.stat-item')?.querySelector('.stat-num')?.classList.remove('counting');
        }, 300);
        return;
      }

      requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  /**
   * Observe counters and trigger animation when in viewport
   */
  function initCounters() {
    const counters = document.querySelectorAll('.counter');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.4,
      rootMargin: '0px 0px -60px 0px'
    });

    counters.forEach(counter => observer.observe(counter));
  }

  // Init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCounters);
  } else {
    initCounters();
  }

})();
