/* ============================================================
   Suraj Dhal — Portfolio Script
   Lenis 1.0.42 + GSAP 3.12.5 + ScrollTrigger + UI Interactions
   ============================================================ */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = () => window.innerWidth >= 1025;

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ============================================================
  // 1. Lenis + GSAP ScrollTrigger Setup
  // ============================================================
  let lenis = null;

  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
    });

    if (typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
    }

    if (typeof gsap !== 'undefined') {
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  // Smooth anchor navigation
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      closeMobileDrawer();

      if (lenis) {
        lenis.scrollTo(targetEl, { offset: -20 });
      } else {
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // ============================================================
  // 2. Fixed Header Shrink & Sliding Pill Indicator
  // ============================================================
  const header = document.getElementById('site-header');
  const pillNav = document.getElementById('pill-nav');
  const navIndicator = document.getElementById('nav-indicator');
  const navPills = Array.from(document.querySelectorAll('.nav-pill'));

  const moveIndicatorTo = (pill) => {
    if (!pillNav || !navIndicator || !pill) return;
    const navRect = pillNav.getBoundingClientRect();
    const pillRect = pill.getBoundingClientRect();
    const offsetX = pillRect.left - navRect.left - 4;

    navIndicator.style.width = `${pillRect.width}px`;
    navIndicator.style.transform = `translateX(${offsetX}px)`;
    navIndicator.style.opacity = '1';
  };

  const resetIndicatorToActive = () => {
    const activePill = pillNav?.querySelector('.nav-pill.active') || navPills[0];
    if (activePill) moveIndicatorTo(activePill);
  };

  navPills.forEach((pill) => {
    pill.addEventListener('mouseenter', () => moveIndicatorTo(pill));
    pill.addEventListener('focus', () => moveIndicatorTo(pill));
    pill.addEventListener('click', () => {
      navPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      moveIndicatorTo(pill);
    });
  });

  pillNav?.addEventListener('mouseleave', resetIndicatorToActive);
  window.addEventListener('resize', resetIndicatorToActive);
  requestAnimationFrame(resetIndicatorToActive);

  // Header scroll state
  const updateHeaderScroll = () => {
    if (!header) return;
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  // Active pill tracking via ScrollTrigger
  if (typeof ScrollTrigger !== 'undefined') {
    const sections = ['hero', 'about', 'skills', 'projects', 'interests', 'contact'];
    sections.forEach((id) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 45%',
        end: 'bottom 45%',
        onEnter: () => setActiveNav(id),
        onEnterBack: () => setActiveNav(id),
      });
    });
  }

  function setActiveNav(sectionId) {
    navPills.forEach((p) => {
      const match = p.dataset.section === sectionId;
      p.classList.toggle('active', match);
    });
    resetIndicatorToActive();
  }

  // Mobile Drawer
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function closeMobileDrawer() {
    if (!hamburgerBtn || !mobileDrawer) return;
    hamburgerBtn.classList.remove('open');
    mobileDrawer.classList.remove('open');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    mobileDrawer.setAttribute('aria-hidden', 'true');
  }

  hamburgerBtn?.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.toggle('open');
    hamburgerBtn.classList.toggle('open', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileDrawer();
  });

  // ============================================================
  // 3. Scroll Reveals, Post-Reveal Swap, Parallax & Count-Up
  // ============================================================
  const activateReveal = (el) => {
    el.classList.add('reveal-active');
    window.setTimeout(() => el.classList.add('revealed'), 920);
  };

  if (prefersReducedMotion || typeof ScrollTrigger === 'undefined') {
    document.querySelectorAll('.reveal').forEach((el) => {
      el.classList.add('reveal-active', 'revealed');
    });
  } else {
    gsap.utils.toArray('.reveal').forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => activateReveal(el),
      });
    });

    // Staggered identity words
    const identityWords = gsap.utils.toArray('.identity-word');
    if (identityWords.length) {
      gsap.from(identityWords, {
        y: 26,
        opacity: 0,
        filter: 'blur(8px)',
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'filter',
        scrollTrigger: {
          trigger: '.identity-stack',
          start: 'top 85%',
          once: true,
        },
      });
    }

    // Parallax words (Desktop >= 1025px only)
    if (isDesktop()) {
      gsap.utils.toArray('[data-parallax]').forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0.15');
        gsap.to(el, {
          y: () => speed * 260,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }

    // Stats count-up
    const statNumbers = document.querySelectorAll('.stat-number[data-count]');
    if (statNumbers.length) {
      ScrollTrigger.create({
        trigger: '.stats-row',
        start: 'top 85%',
        once: true,
        onEnter: () => {
          statNumbers.forEach((el) => {
            const target = parseInt(el.dataset.count || '0', 10);
            const suffix = el.dataset.suffix || '';
            const counter = { val: 0 };
            gsap.to(counter, {
              val: target,
              duration: 1.4,
              ease: 'power2.out',
              onUpdate: () => {
                el.textContent = `${Math.round(counter.val)}${suffix}`;
              },
            });
          });
        },
      });
    }
  }

  // ============================================================
  // 4. Horizontal / Vertical Accordions (Projects & Passions)
  // ============================================================
  document.querySelectorAll('.accordion').forEach((accordion) => {
    const panels = Array.from(accordion.querySelectorAll('.panel'));

    const setActivePanel = (targetPanel) => {
      panels.forEach((p) => p.classList.toggle('active', p === targetPanel));
    };

    panels.forEach((panel) => {
      // Tap / Click support for all devices
      panel.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        setActivePanel(panel);
      });

      // Hover activation on desktop mouse devices
      panel.addEventListener('mouseenter', () => {
        if (window.matchMedia('(hover: hover)').matches && window.innerWidth > 820) {
          setActivePanel(panel);
        }
      });

      // Keyboard accessibility
      panel.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setActivePanel(panel);
        }
      });
    });
  });

  // ============================================================
  // 5. Theme Switcher
  // ============================================================
  const themes = {
    orange: {
      accent: '#FF4D00',
      accentRgb: '255, 77, 0',
      accentDark: '#802600',
      accentGlow: '#C23A00',
      accentGlowRgb: '194, 58, 0',
    },
    blue: {
      accent: '#0056ff',
      accentRgb: '0, 86, 255',
      accentDark: '#002b80',
      accentGlow: '#4f3beb',
      accentGlowRgb: '79, 59, 235',
    },
    emerald: {
      accent: '#10b981',
      accentRgb: '16, 185, 129',
      accentDark: '#065f46',
      accentGlow: '#059669',
      accentGlowRgb: '5, 150, 105',
    },
    violet: {
      accent: '#8b5cf6',
      accentRgb: '139, 92, 246',
      accentDark: '#4c1d95',
      accentGlow: '#ec4899',
      accentGlowRgb: '236, 72, 153',
    },
    amber: {
      accent: '#f59e0b',
      accentRgb: '245, 158, 11',
      accentDark: '#78350f',
      accentGlow: '#ef4444',
      accentGlowRgb: '239, 68, 68',
    },
  };

  const themeSwitcher = document.getElementById('theme-switcher');
  const themeToggle = document.getElementById('theme-toggle');
  const themeSwatches = document.getElementById('theme-swatches');
  const swatchButtons = Array.from(document.querySelectorAll('.swatch'));

  const applyTheme = (key) => {
    const palette = themes[key];
    if (!palette) return;
    const root = document.documentElement;
    root.style.setProperty('--accent', palette.accent);
    root.style.setProperty('--accent-rgb', palette.accentRgb);
    root.style.setProperty('--accent-dark', palette.accentDark);
    root.style.setProperty('--accent-glow', palette.accentGlow);
    root.style.setProperty('--accent-glow-rgb', palette.accentGlowRgb);

    swatchButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === key);
    });

    try {
      localStorage.setItem('suraj_portfolio_theme', key);
    } catch (_) {
      // Ignore storage errors in restricted contexts
    }
  };

  themeToggle?.addEventListener('click', () => {
    const isOpen = themeSwitcher.classList.toggle('open');
    themeToggle.setAttribute('aria-expanded', String(isOpen));
    themeSwatches?.setAttribute('aria-hidden', String(!isOpen));
  });

  swatchButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.theme);
    });
  });

  try {
    const savedTheme = localStorage.getItem('suraj_portfolio_theme');
    if (savedTheme && themes[savedTheme]) {
      applyTheme(savedTheme);
    }
  } catch (_) {
    // Ignore storage errors
  }

  // ============================================================
  // 6. Contact Form Handler (Static GitHub Pages Friendly)
  // ============================================================
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name')?.value.trim() || '';
    const email = document.getElementById('email')?.value.trim() || '';
    const message = document.getElementById('message')?.value.trim() || '';

    if (!name || !email || !message) return;

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    window.location.href = `mailto:surajbbsr2007@gmail.com?subject=${subject}&body=${body}`;

    if (formStatus) {
      formStatus.textContent = 'Opening your email client to send the message to surajbbsr2007@gmail.com.';
    }
    contactForm.reset();
  });
})();
