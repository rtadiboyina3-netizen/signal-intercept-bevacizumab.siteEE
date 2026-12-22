(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ============================================================
  // 1. Sticky header scroll state & active nav link highlight
  // ============================================================
  const siteHeader = document.getElementById('siteHeader');
  const navAnchors = Array.from(document.querySelectorAll('.desktop-nav a'));

  function updateHeaderOnScroll() {
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
    }
  }
  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  if ('IntersectionObserver' in window && navAnchors.length) {
    const sections = navAnchors
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navAnchors.forEach((a) => {
              a.classList.toggle('is-current', a.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );
    sections.forEach((s) => navObserver.observe(s));
  }

  // ============================================================
  // 2. Full-screen Mobile Navigation Overlay
  // ============================================================
  const openBtn = document.getElementById('openMenuBtn');
  const closeBtn = document.getElementById('closeMenuBtn');
  const overlay = document.getElementById('navOverlay');
  const overlayLinks = overlay ? overlay.querySelectorAll('a') : [];

  function setMenuOpen(isOpen, restoreFocus = true) {
    if (!overlay || !openBtn) return;
    overlay.classList.toggle('open', isOpen);
    overlay.setAttribute('aria-hidden', String(!isOpen));
    overlay.toggleAttribute('inert', !isOpen);
    openBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (isOpen && closeBtn) {
      closeBtn.focus();
    } else if (restoreFocus) {
      openBtn.focus();
    }
  }

  if (openBtn) openBtn.addEventListener('click', () => setMenuOpen(true));
  if (closeBtn) closeBtn.addEventListener('click', () => setMenuOpen(false, true));
  overlayLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false, false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay && overlay.classList.contains('open')) {
      setMenuOpen(false, true);
    }
  });

  // ============================================================
  // 3. Hero Ambient Floating Particles & Subtle 3D Tilt
  // ============================================================
  const heroSection = document.getElementById('hero');
  const heroCanvas = document.getElementById('heroParticles');
  const heroStage = document.getElementById('heroStage');
  const heroWrap = document.getElementById('heroAntibodyWrap');
  const heroMotionBtn = document.getElementById('heroMotionToggle');
  const heroMotionLabel = document.getElementById('heroMotionLabel');

  let heroMotionEnabled = !prefersReducedMotion;
  let heroInView = true;
  let heroRaf = null;

  if (heroCanvas && heroCanvas.getContext) {
    const ctx = heroCanvas.getContext('2d');
    const dots = [];
    const COUNT = 38;
    // Pre-render 3 soft glow sprites once (10× faster than per-frame createRadialGradient)
    const palette = ['46,228,245', '139,110,255', '255,186,69'];
    const sprites = palette.map((rgb) => {
      const c = document.createElement('canvas');
      c.width = 48; c.height = 48;
      const gctx = c.getContext('2d');
      const g = gctx.createRadialGradient(24, 24, 0, 24, 24, 24);
      g.addColorStop(0, `rgba(${rgb},1)`);
      g.addColorStop(0.35, `rgba(${rgb},0.35)`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      gctx.fillStyle = g;
      gctx.fillRect(0, 0, 48, 48);
      return c;
    });

    function resizeHeroCanvas() {
      if (!heroSection) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = heroSection.clientWidth;
      const h = heroSection.clientHeight;
      heroCanvas.width = w * dpr;
      heroCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!dots.length) {
        for (let i = 0; i < COUNT; i++) {
          dots.push({
            x: Math.random() * w,
            y: Math.random() * h,
            s: 8 + Math.random() * 18,
            vx: (Math.random() - 0.5) * 0.22,
            vy: (Math.random() - 0.5) * 0.2,
            sp: i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
            a: 0.16 + Math.random() * 0.3
          });
        }
      }
    }

    function drawHeroParticles() {
      heroRaf = null;
      const w = heroSection.clientWidth;
      const h = heroSection.clientHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (heroMotionEnabled) {
          d.x += d.vx;
          d.y += d.vy;
          if (d.x < -20) d.x = w + 20;
          if (d.x > w + 20) d.x = -20;
          if (d.y < -20) d.y = h + 20;
          if (d.y > h + 20) d.y = -20;
        }
        ctx.globalAlpha = d.a;
        ctx.drawImage(sprites[d.sp], d.x - d.s * 0.5, d.y - d.s * 0.5, d.s, d.s);
      }
      ctx.globalAlpha = 1;

      if (heroMotionEnabled && heroInView) {
        heroRaf = requestAnimationFrame(drawHeroParticles);
      }
    }

    resizeHeroCanvas();
    drawHeroParticles();
    window.addEventListener('resize', () => {
      resizeHeroCanvas();
      if (!heroRaf) drawHeroParticles();
    });

    if ('IntersectionObserver' in window && heroSection) {
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          heroInView = entry.isIntersecting;
          if (heroInView && heroMotionEnabled && !heroRaf) {
            heroRaf = requestAnimationFrame(drawHeroParticles);
          } else if (!heroInView && heroRaf) {
            cancelAnimationFrame(heroRaf);
            heroRaf = null;
          }
        });
      }).observe(heroSection);
    }

    // Subtle pointer tilt on desktop
    if (heroStage && heroWrap) {
      heroStage.addEventListener('pointermove', (e) => {
        if (!heroMotionEnabled || e.pointerType !== 'mouse') return;
        const rect = heroStage.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        heroWrap.style.transform = `rotateY(${(nx * 10).toFixed(2)}deg) rotateX(${(-ny * 10).toFixed(2)}deg)`;
      });
      heroStage.addEventListener('pointerleave', () => {
        heroWrap.style.transform = '';
      });
    }

    function syncHeroMotionUI() {
      document.body.classList.toggle('motion-paused', !heroMotionEnabled);
      if (heroMotionBtn && heroMotionLabel) {
        heroMotionBtn.setAttribute(
          'aria-label',
          heroMotionEnabled ? 'Pause ambient hero animation' : 'Play ambient hero animation'
        );
        heroMotionLabel.textContent = heroMotionEnabled ? 'Pause motion' : 'Play motion';
        const icon = heroMotionBtn.querySelector('.motion-icon');
        if (icon) icon.innerHTML = heroMotionEnabled ? '&#10074;&#10074;' : '&#9654;';
      }
      if (!heroMotionEnabled && heroWrap) heroWrap.style.transform = '';
    }

    syncHeroMotionUI();
    if (heroMotionBtn) {
      heroMotionBtn.addEventListener('click', () => {
        heroMotionEnabled = !heroMotionEnabled;
        syncHeroMotionUI();
        if (heroMotionEnabled && heroInView && !heroRaf) {
          heroRaf = requestAnimationFrame(drawHeroParticles);
        }
      });
    }
  }

  // ============================================================
  // 4. Section 01 — Interactive Tumour Angiogenesis Hotspots
  // ============================================================
  const hotspots = document.querySelectorAll('#problemStage .hotspot');
  const calloutTitle = document.getElementById('problemCalloutTitle');
  const calloutText = document.getElementById('problemCalloutText');

  const PROBLEM_INFO = {
    vessel: {
      title: 'Existing blood vessel (endothelial lining)',
      text: 'A normal blood vessel lined with pink-red endothelial cells carrying red blood cells, oxygen, and nutrients nearby.'
    },
    sprout: {
      title: 'New blood-vessel sprouting',
      text: 'Triggered by VEGF-A signals, endothelial cells divide and migrate outward to form branching capillary sprouts toward the tumour.'
    },
    vegf: {
      title: 'VEGF-A signalling proteins',
      text: 'Orange-gold dimeric protein signals released into the extracellular space. They act as chemical messengers inviting blood vessels closer.'
    },
    tumour: {
      title: 'Tumour cell cluster',
      text: 'A growing cluster of warm coral-red tumour cells. Like other growing tissues, tumours release VEGF-A to encourage a supportive blood supply.'
    }
  };

  function selectHotspot(targetKey) {
    hotspots.forEach((btn) => {
      const active = btn.dataset.target === targetKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-expanded', String(active));
    });
    const info = PROBLEM_INFO[targetKey];
    if (info && calloutTitle && calloutText) {
      calloutTitle.textContent = info.title;
      calloutText.textContent = info.text;
    }
  }

  hotspots.forEach((btn) => {
    btn.addEventListener('click', () => selectHotspot(btn.dataset.target));
    btn.addEventListener('mouseenter', () => selectHotspot(btn.dataset.target));
    btn.addEventListener('focus', () => selectHotspot(btn.dataset.target));
  });

  // ============================================================
  // 5. Section 02 — Interactive Bevacizumab 3D Anatomy Highlight
  // ============================================================
  const molKeys = document.querySelectorAll('.mol-key');
  const molStage = document.getElementById('molStage');
  const molRings = document.querySelectorAll('#molStage .mol-ring');
  let lockedMolPart = null;

  function highlightMolPart(part) {
    if (molStage) molStage.classList.toggle('has-focus', Boolean(part));
    molRings.forEach((ring) => {
      ring.classList.toggle('is-highlighted', ring.dataset.part === part);
    });
    molKeys.forEach((btn) => {
      const active = btn.dataset.part === part;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(lockedMolPart === btn.dataset.part));
    });
  }

  molKeys.forEach((btn) => {
    const part = btn.dataset.part;
    btn.addEventListener('mouseenter', () => highlightMolPart(part));
    btn.addEventListener('mouseleave', () => highlightMolPart(lockedMolPart));
    btn.addEventListener('focus', () => highlightMolPart(part));
    btn.addEventListener('blur', () => highlightMolPart(lockedMolPart));
    btn.addEventListener('click', () => {
      lockedMolPart = lockedMolPart === part ? null : part;
      highlightMolPart(lockedMolPart);
    });
  });

  // ============================================================
  // 6. Section 03 — Mechanism Toggle + Real-Time 3D Controls
  // ============================================================
  const btnWithout = document.getElementById('btnWithout');
  const btnWith = document.getElementById('btnWith');
  const mechTabs = [btnWithout, btnWith].filter(Boolean);
  const mechCard = document.getElementById('mechCard');
  const summaryCopy = document.getElementById('mechSummaryCopy');
  const statusText = document.getElementById('mechStatusText');
  const captionText = document.getElementById('mechCaptionText');
  const camButtons = document.querySelectorAll('[data-cam]');
  const mechPlayBtn = document.getElementById('mechPlayBtn');
  const mechLabelsBtn = document.getElementById('mechLabelsBtn');

  const MECH_STATES = {
    without: {
      summary:
        'VEGF-A binds VEGFR-1 and VEGFR-2 on endothelial cells. VEGFR-2 is the primary pro-angiogenic signalling receptor, while VEGFR-1 plays regulatory roles.',
      status: 'Growth Signal · Active',
      caption:
        'Scene A — Without Bevacizumab: VEGF-A dimers move toward and bind VEGFR-1 and VEGFR-2 on endothelial cells. VEGFR-2 is the primary receptor driving pro-angiogenic signalling, supporting endothelial proliferation, migration, and new vessel sprouting.'
    },
    with: {
      summary:
        'Bevacizumab intercepts and binds soluble VEGF-A in extracellular spaces before it can engage VEGFR-1 or VEGFR-2. The antibody does not bind the receptors themselves.',
      status: 'Angiogenesis Inhibited',
      caption:
        'Scene B — With Bevacizumab: humanised IgG1 antibodies physically bind VEGF-A dimers via their Fab tips, preventing those ligands from docking with VEGFR-1 or VEGFR-2. VEGF-driven receptor signalling drops, inhibiting tumour-supporting angiogenesis.'
    }
  };

  function setMechState(mode, focusTab = false) {
    const isWith = mode === 'with';
    if (btnWithout && btnWith) {
      btnWithout.setAttribute('aria-selected', String(!isWith));
      btnWith.setAttribute('aria-selected', String(isWith));
      btnWithout.setAttribute('tabindex', isWith ? '-1' : '0');
      btnWith.setAttribute('tabindex', isWith ? '0' : '-1');
      if (focusTab) (isWith ? btnWith : btnWithout).focus();
    }
    if (mechCard) {
      mechCard.classList.toggle('state-active', !isWith);
      mechCard.classList.toggle('state-blocked', isWith);
    }
    if (summaryCopy) summaryCopy.textContent = MECH_STATES[mode].summary;
    if (statusText) statusText.textContent = MECH_STATES[mode].status;
    if (captionText) captionText.textContent = MECH_STATES[mode].caption;

    if (window.SignalIntercept3D) {
      window.SignalIntercept3D.setMode(mode);
    }
  }

  if (btnWithout) btnWithout.addEventListener('click', () => setMechState('without'));
  if (btnWith) btnWith.addEventListener('click', () => setMechState('with'));

  // WAI-ARIA tablist keyboard navigation (ArrowLeft / ArrowRight / Home / End)
  mechTabs.forEach((tab, idx) => {
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + mechTabs.length) % mechTabs.length;
        setMechState(nextIdx === 1 ? 'with' : 'without', true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setMechState('without', true);
      } else if (e.key === 'End') {
        e.preventDefault();
        setMechState('with', true);
      }
    });
  });

  // Camera presets
  camButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.cam;
      camButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (window.SignalIntercept3D) {
        window.SignalIntercept3D.setCameraPreset(preset);
      }
    });
  });

  // Play / Pause control synced to reduced-motion default
  if (mechPlayBtn) {
    if (prefersReducedMotion) mechPlayBtn.textContent = 'Play';
    mechPlayBtn.addEventListener('click', () => {
      if (!window.SignalIntercept3D) return;
      const next = !window.SignalIntercept3D.isPlaying();
      window.SignalIntercept3D.setPlaying(next);
      mechPlayBtn.textContent = next ? 'Pause' : 'Play';
    });
  }

  // Labels toggle
  if (mechLabelsBtn) {
    let labelsOn = true;
    mechLabelsBtn.addEventListener('click', () => {
      labelsOn = !labelsOn;
      mechLabelsBtn.setAttribute('aria-pressed', String(labelsOn));
      mechLabelsBtn.textContent = labelsOn ? 'Labels On' : 'Labels Off';
      if (window.SignalIntercept3D) {
        window.SignalIntercept3D.setLabelsVisible(labelsOn);
      }
    });
  }

  // ============================================================
  // 7. Section 04 — Clickable step highlight jumps 3D infusion chapter
  const adminSteps = document.querySelectorAll('#treatment .info-item');
  const stepChapters = [0.04, 0.25, 0.78];
  adminSteps.forEach((item, idx) => {
    item.style.cursor = 'pointer';
    item.addEventListener('click', () => {
      if (window.__bootInfusion3D) window.__bootInfusion3D();
      if (window.SignalInterceptInfusion3D) {
        window.SignalInterceptInfusion3D.setTimeline(stepChapters[idx] || 0);
      }
    });
  });

  // ============================================================
  // 8. Smooth Scroll Reveal (respects reduced motion & jumps)
  // ============================================================
  const revealEls = document.querySelectorAll('.reveal');
  function revealVisibleInViewport() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains('visible')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh + 140 && r.bottom > -140) el.classList.add('visible');
    });
  }
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '120px 0px 120px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
    window.addEventListener('scroll', revealVisibleInViewport, { passive: true });
    revealVisibleInViewport();
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }
})();
