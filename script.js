/**
 * ================================================================
 * ALEX MERCER PORTFOLIO — SCRIPT.JS
 * Frontend JavaScript: Animations, Form, Nav, Canvas, Slider
 * ================================================================
 */

'use strict';

/* ----------------------------------------------------------------
   UTILITY: DOM helpers
---------------------------------------------------------------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

/* ================================================================
   1. PRELOADER
================================================================ */
(function initPreloader() {
  const preloader = $('#preloader');
  if (!preloader) return;

  // Hide preloader once window is fully loaded
  on(window, 'load', () => {
    setTimeout(() => {
      preloader.classList.add('loaded');
      document.body.style.overflow = 'auto';
      // Trigger hero entrance after preloader hides
      triggerHeroEntrance();
    }, 1600); // matches the CSS bar animation
  });

  // Fallback: hide after 3s regardless
  setTimeout(() => preloader.classList.add('loaded'), 3000);

  document.body.style.overflow = 'hidden';
})();

/* ================================================================
   2. CUSTOM CURSOR
================================================================ */
(function initCursor() {
  const dot     = $('#cursorDot');
  const outline = $('#cursorOutline');
  if (!dot || !outline) return;

  // Only activate on non-touch devices
  if (window.matchMedia('(pointer: coarse)').matches) return;

  let mouseX = 0, mouseY = 0;
  let outlineX = 0, outlineY = 0;
  let rafId;

  on(document, 'mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    // Dot follows instantly
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  // Outline lags behind dot with lerp
  function animateOutline() {
    outlineX += (mouseX - outlineX) * 0.12;
    outlineY += (mouseY - outlineY) * 0.12;
    outline.style.left = outlineX + 'px';
    outline.style.top  = outlineY + 'px';
    rafId = requestAnimationFrame(animateOutline);
  }
  animateOutline();

  // Hover effect on interactive elements
  const hoverTargets = 'a, button, [role="tab"], input, textarea, select, .project-card, .skill-card, .testimonial-card';
  on(document, 'mouseover', (e) => {
    if (e.target.closest(hoverTargets)) {
      outline.classList.add('cursor--hover');
    }
  });
  on(document, 'mouseout', (e) => {
    if (e.target.closest(hoverTargets)) {
      outline.classList.remove('cursor--hover');
    }
  });

  // Hide when leaving window
  on(document, 'mouseleave', () => {
    dot.style.opacity    = '0';
    outline.style.opacity = '0';
  });
  on(document, 'mouseenter', () => {
    dot.style.opacity    = '1';
    outline.style.opacity = '1';
  });
})();

/* ================================================================
   3. NAVIGATION — Scroll spy, sticky, mobile menu
================================================================ */
(function initNavbar() {
  const navbar    = $('#navbar');
  const toggle    = $('#navToggle');
  const menu      = $('#navMenu');
  const navLinks  = $$('.navbar__link');
  if (!navbar) return;

  // ── Sticky scroll ──
  const onScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveLink();
  };
  on(window, 'scroll', onScroll, { passive: true });

  // ── Mobile toggle ──
  on(toggle, 'click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  navLinks.forEach(link => {
    on(link, 'click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close on backdrop click
  on(document, 'click', (e) => {
    if (menu.classList.contains('open') && !navbar.contains(e.target)) {
      menu.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // ── Scroll spy ──
  function updateActiveLink() {
    const sections = $$('section[id]');
    let currentId = '';

    sections.forEach(section => {
      const top    = section.offsetTop - 100;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentId}`);
    });
  }
})();

/* ================================================================
   4. SMOOTH SCROLLING (for anchor links)
================================================================ */
(function initSmoothScroll() {
  on(document, 'click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const id = anchor.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-h')) || 72;
    const top  = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
})();

/* ================================================================
   5. HERO CANVAS — Particle field
================================================================ */
(function initHeroCanvas() {
  const canvas = $('#heroCanvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  const RED    = '#e63946';
  const WHITE  = 'rgba(255,255,255,0.4)';
  let   W, H, particles, connections;
  const PARTICLE_COUNT = window.innerWidth < 768 ? 40 : 80;
  const MAX_DIST       = 130;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(initial = false) {
      this.x    = Math.random() * W;
      this.y    = initial ? Math.random() * H : -10;
      this.size = Math.random() * 1.5 + 0.4;
      this.vx   = (Math.random() - 0.5) * 0.35;
      this.vy   = Math.random() * 0.3 + 0.1;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.isRed = Math.random() < 0.15;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y > H + 10) this.reset();
      if (this.x < -10 || this.x > W + 10) this.vx *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.isRed
        ? `rgba(230,57,70,${this.alpha})`
        : `rgba(255,255,255,${this.alpha})`;
      ctx.fill();
    }
  }

  function init() {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(230,57,70,${alpha})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  let animFrame;
  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    animFrame = requestAnimationFrame(animate);
  }

  init();
  animate();

  on(window, 'resize', () => { resize(); });

  // Pause when tab hidden (perf)
  on(document, 'visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animFrame);
    } else {
      animate();
    }
  });
})();

/* ================================================================
   6. SCROLL REVEAL ANIMATIONS
================================================================ */
(function initScrollReveal() {
  const items = $$('[data-reveal]');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger children if parent has multiple
        setTimeout(() => {
          entry.target.classList.add('revealed');
        }, i * 50);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  items.forEach(item => observer.observe(item));
})();

/* ================================================================
   7. HERO ENTRANCE (after preloader)
================================================================ */
function triggerHeroEntrance() {
  const heroElements = $$('.hero [data-reveal]');
  heroElements.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('revealed');
    }, 200 + i * 120);
  });
}

/* ================================================================
   8. ANIMATED COUNTERS
================================================================ */
(function initCounters() {
  const counters = $$('[data-counter]');
  if (!counters.length) return;

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function animateCounter(el) {
    const target   = parseInt(el.dataset.counter, 10);
    const duration = 1800;
    const start    = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.round(easeOut(progress) * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }

    requestAnimationFrame(step);
  }

  // Trigger when stats section enters viewport
  const statsSection = $('.hero__stats');
  if (!statsSection) return;

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      counters.forEach(animateCounter);
      observer.disconnect();
    }
  }, { threshold: 0.5 });

  observer.observe(statsSection);
})();

/* ================================================================
   9. SKILLS — Tab switching + progress bar animation
================================================================ */
(function initSkills() {
  const tabs   = $$('.skills__tab');
  const panels = $$('.skills__panel');
  if (!tabs.length) return;

  function activateTab(targetTab) {
    const target = targetTab.dataset.tab;

    tabs.forEach(t => {
      t.classList.toggle('skills__tab--active', t === targetTab);
      t.setAttribute('aria-selected', t === targetTab);
    });

    panels.forEach(panel => {
      const isActive = panel.id === `tab-${target}`;
      panel.classList.toggle('skills__panel--active', isActive);

      // Animate progress bars when panel becomes active
      if (isActive) {
        setTimeout(() => {
          $$('.skill-card', panel).forEach(card => card.classList.add('in-view'));
        }, 50);
      }
    });
  }

  // Keyboard navigation
  tabs.forEach(tab => {
    on(tab, 'click', () => activateTab(tab));
    on(tab, 'keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateTab(tab);
      }
    });
  });

  // Animate bars on scroll into view
  const skillsSection = $('#skills');
  if (skillsSection) {
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        $$('.skills__panel--active .skill-card').forEach(card => {
          card.classList.add('in-view');
        });
        obs.disconnect();
      }
    }, { threshold: 0.2 });
    obs.observe(skillsSection);
  }
})();

/* ================================================================
   10. PROJECT FILTER
================================================================ */
(function initProjectFilter() {
  const filterBtns = $$('.filter-btn');
  const cards      = $$('.project-card');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    on(btn, 'click', () => {
      // Update active state
      filterBtns.forEach(b => b.classList.remove('filter-btn--active'));
      btn.classList.add('filter-btn--active');

      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const cat     = card.dataset.category;
        const matches = filter === 'all' || cat === filter;

        if (matches) {
          card.classList.remove('hidden');
          // Re-trigger reveal
          card.style.animation = 'none';
          card.offsetHeight; // reflow
          card.style.animation = '';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
})();

/* ================================================================
   11. TESTIMONIALS SLIDER
================================================================ */
(function initTestimonialsSlider() {
  const track   = $('#testimonialsTrack');
  const prevBtn = $('#testimonialPrev');
  const nextBtn = $('#testimonialNext');
  const dots    = $$('.testimonials__dot');
  if (!track || !prevBtn) return;

  const cards    = $$('.testimonial-card', track);
  const total    = cards.length;
  let   current  = 0;
  let   autoPlay;

  function getVisibleCount() {
    return window.innerWidth <= 768 ? 1 : 2;
  }

  function goTo(index) {
    const visible   = getVisibleCount();
    const maxIndex  = total - visible;
    current = Math.max(0, Math.min(index, maxIndex));

    const cardWidth = track.parentElement.offsetWidth;
    const gap       = 16; // matches CSS gap
    const offset    = current * (cardWidth / visible + gap / visible);
    track.style.transform = `translateX(-${offset}px)`;

    // Update dots
    dots.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle('testimonials__dot--active', active);
      dot.setAttribute('aria-selected', active);
    });
  }

  on(prevBtn, 'click', () => { goTo(current - 1); resetAutoPlay(); });
  on(nextBtn, 'click', () => { goTo(current + 1); resetAutoPlay(); });

  dots.forEach(dot => {
    on(dot, 'click', () => { goTo(parseInt(dot.dataset.index)); resetAutoPlay(); });
  });

  // Touch/swipe support
  let touchStartX = 0;
  on(track, 'touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  on(track, 'touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
    resetAutoPlay();
  });

  // Auto-play
  function startAutoPlay() {
    autoPlay = setInterval(() => {
      const visible  = getVisibleCount();
      const maxIndex = total - visible;
      goTo(current >= maxIndex ? 0 : current + 1);
    }, 5000);
  }

  function resetAutoPlay() {
    clearInterval(autoPlay);
    startAutoPlay();
  }

  on(window, 'resize', () => { goTo(0); });

  startAutoPlay();
})();

/* ================================================================
   12. CONTACT FORM — Character counter only
   NOTE: Form submission is fully handled by firebase.js
         Do NOT add a submit handler here — it will conflict!
================================================================ */
(function initContactForm() {
  const messageArea = $('#message');
  const charCount   = $('#charCount');
  const MAX_CHARS   = 1000;

  // ── Character counter ──
  if (messageArea && charCount) {
    on(messageArea, 'input', () => {
      const len = messageArea.value.length;
      charCount.textContent = `${len} / ${MAX_CHARS}`;
      charCount.style.color = len > MAX_CHARS * 0.9
        ? 'var(--red-primary)'
        : 'var(--white-40)';
      // Hard cap at max characters
      if (len > MAX_CHARS) {
        messageArea.value = messageArea.value.slice(0, MAX_CHARS);
        charCount.textContent = `${MAX_CHARS} / ${MAX_CHARS}`;
      }
    });
  }

  // ── Live field validation on blur (UI feedback only) ──
  const validators = {
    name:    { regex: /^[a-zA-Z\s'-]{2,60}$/, msg: 'Please enter a valid full name (2–60 characters).' },
    email:   { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Please enter a valid email address.' },
    subject: { regex: /^.{3,100}$/, msg: 'Subject must be between 3 and 100 characters.' },
    message: { regex: /^[\s\S]{10,1000}$/, msg: 'Message must be between 10 and 1000 characters.' },
  };

  function capitalise(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function showFieldError(fieldName, msg) {
    const form  = $('#contactForm');
    if (!form) return;
    const input = form.elements[fieldName];
    const error = $(`#${fieldName}-error`);
    if (input) input.classList.add('error');
    if (error) error.textContent = msg;
  }

  function clearFieldError(fieldName) {
    const form  = $('#contactForm');
    if (!form) return;
    const input = form.elements[fieldName];
    const error = $(`#${fieldName}-error`);
    if (input) input.classList.remove('error');
    if (error) error.textContent = '';
  }

  function validateField(name, value) {
    const v = validators[name];
    if (!v) return true;
    if (!value.trim()) return `${capitalise(name)} is required.`;
    if (!v.regex.test(value.trim())) return v.msg;
    return true;
  }

  // Attach blur/input listeners for live UI feedback
  const form = $('#contactForm');
  if (!form) return;

  ['name', 'subject', 'message'].forEach(field => {
    const el = form.elements[field];
    if (!el) return;
    on(el, 'blur', () => {
      const result = validateField(field, el.value);
      if (result === true) clearFieldError(field);
      else showFieldError(field, result);
    });
    on(el, 'input', () => {
      if (el.classList.contains('error')) {
        const result = validateField(field, el.value);
        if (result === true) clearFieldError(field);
      }
    });
  });

  // Email field — may have id="contactEmail" in HTML
  const emailEl = $('#contactEmail') || form.elements['email'];
  if (emailEl) {
    on(emailEl, 'blur', () => {
      const result = validateField('email', emailEl.value);
      const fieldName = emailEl.id || 'email';
      if (result === true) clearFieldError(fieldName);
      else showFieldError(fieldName, result);
    });
  }
})();

/* ================================================================
   13. PARALLAX EFFECT — subtle on hero & sections
================================================================ */
(function initParallax() {
  // Reduced-motion: skip animations
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const heroTitle  = $('.hero__title');
  const heroBadges = $('.hero__badges');

  on(window, 'scroll', () => {
    const sy = window.scrollY;
    const vH = window.innerHeight;

    if (sy > vH) return; // only in hero viewport

    const progress = sy / vH;

    if (heroTitle) {
      heroTitle.style.transform  = `translateY(${sy * 0.2}px)`;
      heroTitle.style.opacity    = `${1 - progress * 1.5}`;
    }

    if (heroBadges) {
      heroBadges.style.transform = `translateY(${sy * 0.1}px)`;
    }
  }, { passive: true });
})();

/* ================================================================
   14. FOOTER YEAR
================================================================ */
(function initFooterYear() {
  const el = $('#currentYear');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ================================================================
   15. SECTION PROGRESS INDICATOR (subtle red line at top)
================================================================ */
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 2px;
    background: linear-gradient(90deg, #c1121f, #e63946);
    z-index: 9999;
    width: 0%;
    transition: width 0.1s linear;
    pointer-events: none;
  `;
  document.body.appendChild(bar);

  on(window, 'scroll', () => {
    const docH     = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    bar.style.width = `${progress}%`;
  }, { passive: true });
})();

/* ================================================================
   16. TILT EFFECT on Project Cards (subtle 3D)
================================================================ */
(function initCardTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = $$('.project-card, .testimonial-card, .timeline__card');

  cards.forEach(card => {
    on(card, 'mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const tiltX  = dy * -4;
      const tiltY  = dx *  4;
      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
    });

    on(card, 'mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.4s ease';
    });

    on(card, 'mouseenter', () => {
      card.style.transition = 'transform 0.1s linear';
    });
  });
})();

/* ================================================================
   17. KEYBOARD ACCESSIBILITY — ESC closes mobile menu
================================================================ */
on(document, 'keydown', (e) => {
  if (e.key === 'Escape') {
    const menu   = $('#navMenu');
    const toggle = $('#navToggle');
    if (menu && menu.classList.contains('open')) {
      menu.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      toggle.focus();
    }
  }
});

/* ================================================================
   18. PERFORMANCE: Lazy-load section backgrounds via IntersectionObserver
================================================================ */
(function initLazyBackgrounds() {
  const sections = $$('section');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('bg-loaded');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '200px' });

  sections.forEach(s => observer.observe(s));
})();

/* ================================================================
   19. CONSOLE EASTER EGG
================================================================ */
(function consoleEasterEgg() {
  const style1 = 'color:#e63946;font-size:2rem;font-weight:bold;';
  const style2 = 'color:#ffffff;font-size:0.85rem;';
  console.log('%c⚡ Alex Mercer Portfolio', style1);
  console.log('%cBuilt with precision. Interested in the code? Let\'s connect: alex@alexmercer.dev', style2);
})();