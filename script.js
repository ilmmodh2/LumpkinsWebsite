/* ==========================================
   LUMPKIN'S INSURANCE AGENCY
   script.js — Animations & Interactions
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Navbar scroll state ── */
  const navbar = document.getElementById('navbar');
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  /* ── Mobile hamburger ── */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });


  /* ── Scroll reveal (IntersectionObserver) ── */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right')
    .forEach(el => revealObserver.observe(el));


  /* ── Stats counter ── */
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        runCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-n').forEach(el => counterObserver.observe(el));

  function runCounter(el) {
    const target   = +el.dataset.target;
    const duration = 1800;
    const start    = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);   // ease-out cubic
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(tick);
  }


  /* ── About card 3-D tilt on mouse ── */
  const aboutVisual = document.getElementById('aboutVisual');
  const aboutCard   = document.getElementById('aboutCard');

  if (aboutVisual && aboutCard) {
    aboutVisual.addEventListener('mousemove', e => {
      const r = aboutVisual.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width  - 0.5);
      const y = ((e.clientY - r.top)  / r.height - 0.5);
      aboutCard.style.transform =
        `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 9}deg) translateZ(12px)`;
    });

    aboutVisual.addEventListener('mouseleave', () => {
      aboutCard.style.transform =
        'perspective(900px) rotateY(0deg) rotateX(0deg) translateZ(0)';
    });
  }


  /* ── Service cards: subtle parallax depth on hover ── */
  document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      // Only apply when NOT flipped (desktop)
      if (window.innerWidth <= 500) return;
      const r  = card.getBoundingClientRect();
      const x  = (e.clientX - r.left) / r.width  - 0.5;
      const y  = (e.clientY - r.top)  / r.height - 0.5;
      // Keep the flip transform intact; add slight skew to perspective
      card.querySelector('.flip-inner').style.setProperty(
        '--tilt',
        `rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`
      );
    });
    card.addEventListener('mouseleave', () => {
      card.querySelector('.flip-inner').style.removeProperty('--tilt');
    });
  });


  /* ── Hero parallax & float card scroll explosion ── */
  const heroBg      = document.querySelector('.hero-bg');
  const heroContent = document.querySelector('.hero-content');
  const floatEls    = document.querySelectorAll('.float-card');
  const heroEl      = document.querySelector('.hero');

  // Extra scroll distance (px) reserved for the tag explosion before page moves on
  const exScroll = () => window.innerHeight * 0.75;

  /* ── Float card explosion ── */
  let explVecs = null;

  function initFloatExplosion() {
    // Only run on viewports where the cards are visible
    if (!heroEl || !floatEls.length || window.innerWidth <= 1024) return;

    const hr  = heroEl.getBoundingClientRect();
    const hcx = hr.left + hr.width  / 2;
    const hcy = hr.top  + hr.height / 2;

    explVecs = Array.from(floatEls).map(card => {
      const cr = card.getBoundingClientRect();
      return {
        x: (cr.left + cr.width  / 2) - hcx,
        y: (cr.top  + cr.height / 2) - hcy
      };
    });

    // Start all cards clustered at hero center, invisible
    floatEls.forEach((card, i) => {
      const v = explVecs[i];
      card.style.translate = `${-v.x}px ${-v.y}px`;
      card.style.opacity   = '0';
      card.style.scale     = '0.25';
    });
  }

  function updateFloatExplosion(s) {
    if (!explVecs) return;
    const ex      = exScroll();
    // Per-card stagger: fraction of exScroll before this card starts moving.
    // Each card is normalised so it completes at exactly s = ex.
    // Order matches DOM order: fc-1 … fc-8
    const stagger = [0, 0.10, 0.18, 0.06, 0.08, 0.16, 0.04, 0.13];

    floatEls.forEach((card, i) => {
      const v     = explVecs[i];
      const start = stagger[i];
      // Map s from [start*ex, ex] → [0,1]
      const raw   = Math.max(0, Math.min((s / ex - start) / (1 - start), 1));
      const ease  = 1 - Math.pow(1 - raw, 3); // ease-out cubic

      card.style.translate = `${-v.x * (1 - ease)}px ${-v.y * (1 - ease)}px`;
      card.style.opacity   = String(Math.min(ease * 1.8, 1));
      card.style.scale     = String(0.25 + 0.75 * ease);
    });
  }

  // Shake the hero title until scrolling starts (signals tension before explosion)
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) heroTitle.classList.add('is-shaking');

  // Double rAF: ensures layout is fully painted before measuring card positions
  requestAnimationFrame(() => requestAnimationFrame(() => {
    initFloatExplosion();
    updateFloatExplosion(window.scrollY);
  }));

  // Re-init on resize (vectors become stale after layout reflow)
  window.addEventListener('resize', () => {
    explVecs = null;
    initFloatExplosion();
    updateFloatExplosion(window.scrollY);
  }, { passive: true });


  window.addEventListener('scroll', () => {
    const s  = window.scrollY;
    const ex = exScroll();

    // Kill the shake as soon as user scrolls
    if (s > 2 && heroTitle) heroTitle.classList.remove('is-shaking');
    const vh = window.innerHeight;

    // Stop processing once the hero has fully scrolled away
    if (s > ex + vh) return;

    // Parallax only kicks in AFTER the explosion zone (when hero starts scrolling away)
    const heroAway = Math.max(0, s - ex);

    if (heroBg)      heroBg.style.transform      = `translateY(${heroAway * 0.38}px)`;
    if (heroContent) {
      heroContent.style.transform = `translateY(${heroAway * 0.18}px)`;
      heroContent.style.opacity   = String(Math.max(0, 1 - heroAway / (vh * 0.65)));
    }

    updateFloatExplosion(s);
  }, { passive: true });


  /* ── Active nav link tracking ── */
  const sections    = document.querySelectorAll('section[id]');
  const navAnchors  = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => sectionObserver.observe(s));


  /* ── Contact form ── */
  const form       = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();

      const name = form.querySelector('#name').value.trim();
      if (!name) {
        showStatus('Please enter your name.', 'error');
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled    = true;

      // Simulate submission (replace with real endpoint / Formspree / etc.)
      setTimeout(() => {
        showStatus("Message sent! We'll be in touch soon.", 'success');
        form.reset();
        submitBtn.textContent = 'Send Message';
        submitBtn.disabled    = false;
      }, 1400);
    });
  }

  function showStatus(msg, type) {
    formStatus.textContent = msg;
    formStatus.className   = `form-status ${type}`;
    setTimeout(() => { formStatus.className = 'form-status'; }, 5500);
  }


  /* ── Smooth scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = navbar.offsetHeight + 16;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

});
