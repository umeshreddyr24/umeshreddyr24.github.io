(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     NAV: scroll shadow + mobile toggle
  --------------------------------------------------------------------- */
  const topnav = document.getElementById('topnav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const onScrollNav = () => {
    topnav.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------------------------------------------------------------------
     ROUTE PROGRESS BAR (top of page)
  --------------------------------------------------------------------- */
  const routeFill = document.getElementById('routeFill');
  const updateProgress = () => {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - doc.clientHeight;
    const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    routeFill.style.width = pct + '%';
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);

  /* ---------------------------------------------------------------------
     JOURNEY ROUTE LINE FILL (fills as waypoints scroll into view)
  --------------------------------------------------------------------- */
  const routeEl = document.getElementById('route');
  const routeLineFill = document.getElementById('routeLineFill');
  const updateRouteLine = () => {
    if (!routeEl || !routeLineFill) return;
    const rect = routeEl.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.85;
    const total = rect.height + vh * 0.3;
    const traveled = Math.min(Math.max(start - rect.top, 0), total);
    const pct = total > 0 ? (traveled / total) * 100 : 0;
    routeLineFill.style.height = pct + '%';
  };
  updateRouteLine();
  window.addEventListener('scroll', updateRouteLine, { passive: true });
  window.addEventListener('resize', updateRouteLine);

  /* ---------------------------------------------------------------------
     SCROLL REVEAL (IntersectionObserver)
  --------------------------------------------------------------------- */
  const revealTargets = document.querySelectorAll('.reveal, .waypoint');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    revealTargets.forEach(el => io.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------------------------------------------------------------------
     COUNT-UP STATS
  --------------------------------------------------------------------- */
  const counters = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1100;
    const startTime = performance.now();
    const decimals = (el.getAttribute('data-count').split('.')[1] || '').length;

    const step = (now) => {
      const t = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = val.toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals) + suffix;
    };
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
    } else {
      requestAnimationFrame(step);
    }
  };

  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(el => cio.observe(el));
  } else {
    counters.forEach(animateCount);
  }

  /* ---------------------------------------------------------------------
     TURTLEBOT3 SCROLL COMPANION
     Desktop: travels down a fixed side rail in step with scroll progress.
     Mobile: a floating badge with a circular progress ring instead.
  --------------------------------------------------------------------- */
  const tb3Rail = document.getElementById('tb3Rail');
  const tb3Bot = document.getElementById('tb3Bot');
  const tb3Badge = document.getElementById('tb3Badge');
  const tb3BadgeProgress = document.getElementById('tb3BadgeProgress');
  const BADGE_CIRC = 2 * Math.PI * 46; // matches r=46 in the SVG ring

  let lastScrollY = window.scrollY;
  let tb3MoveTimer = null;

  const updateCompanion = () => {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - doc.clientHeight;
    const pct = scrollable > 0 ? Math.min(Math.max(window.scrollY / scrollable, 0), 1) : 0;

    // desktop rail bot
    if (tb3Bot) {
      tb3Bot.style.top = (pct * 100) + '%';
      const delta = window.scrollY - lastScrollY;
      const tilt = Math.max(Math.min(delta * 1.4, 14), -14);
      tb3Bot.style.transform = `translate(-50%,-50%) rotate(${tilt}deg)`;
    }

    // mobile badge ring
    if (tb3BadgeProgress) {
      tb3BadgeProgress.style.strokeDasharray = String(BADGE_CIRC);
      tb3BadgeProgress.style.strokeDashoffset = String(BADGE_CIRC * (1 - pct));
    }

    lastScrollY = window.scrollY;

    // toggle "moving" state so wheels only spin while actively scrolling
    if (tb3Rail) tb3Rail.classList.add('is-moving');
    if (tb3Badge) tb3Badge.classList.add('is-moving');
    clearTimeout(tb3MoveTimer);
    tb3MoveTimer = setTimeout(() => {
      if (tb3Rail) tb3Rail.classList.remove('is-moving');
      if (tb3Badge) tb3Badge.classList.remove('is-moving');
    }, 220);
  };

  updateCompanion();
  window.addEventListener('scroll', updateCompanion, { passive: true });
  window.addEventListener('resize', updateCompanion);

  /* ---------------------------------------------------------------------
     AMBIENT COSTMAP / NAV GRID CANVAS
     A quiet occupancy-grid field with a slow-moving "robot" waypoint and
     an expanding LiDAR-style sweep — a nod to SHAN's own semantic grid.
  --------------------------------------------------------------------- */
  const canvas = document.getElementById('gridCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, DPR;
  let cells = [];
  const CELL = 46;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildCells();
  }

  function buildCells() {
    cells = [];
    const cols = Math.ceil(W / CELL) + 1;
    const rows = Math.ceil(H / CELL) + 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // sparse random "hazard" cells, deterministic-ish
        if (Math.random() < 0.018) {
          cells.push({
            x: c * CELL,
            y: r * CELL,
            phase: Math.random() * Math.PI * 2,
            speed: 0.6 + Math.random() * 0.8,
            hue: Math.random() < 0.35 ? 'amber' : 'cyan'
          });
        }
      }
    }
  }

  let t = 0;
  let sweepAngle = 0;
  const originX = () => W * 0.82;
  const originY = () => H * 0.28;

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // base grid lines
    ctx.strokeStyle = 'rgba(34,211,238,0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += CELL) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
    }
    for (let y = 0; y <= H; y += CELL) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
    }
    ctx.stroke();

    // LiDAR sweep from origin
    const sweepLen = Math.max(W, H) * 0.9;
    const grad = ctx.createLinearGradient(
      originX(), originY(),
      originX() + Math.cos(sweepAngle) * sweepLen,
      originY() + Math.sin(sweepAngle) * sweepLen
    );
    grad.addColorStop(0, 'rgba(34,211,238,0.085)');
    grad.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(originX(), originY());
    ctx.arc(originX(), originY(), sweepLen, sweepAngle - 0.5, sweepAngle + 0.02);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    // pulsing hazard/semantic cells
    cells.forEach(cell => {
      const pulse = (Math.sin(t * cell.speed + cell.phase) + 1) / 2; // 0..1
      const alpha = 0.035 + pulse * 0.09;
      ctx.fillStyle = cell.hue === 'amber'
        ? `rgba(245,158,11,${alpha})`
        : `rgba(34,211,238,${alpha})`;
      ctx.fillRect(cell.x, cell.y, CELL - 2, CELL - 2);
    });

    // origin node
    ctx.beginPath();
    ctx.arc(originX(), originY(), 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(34,211,238,0.78)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(originX(), originY(), 9 + Math.sin(t * 1.5) * 3, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(34,211,238,0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    t += 0.016;
    sweepAngle += 0.0026;
  }

  function loop() {
    draw();
    if (!reduceMotion) requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', resize);
  if (reduceMotion) {
    draw(); // single static frame
  } else {
    requestAnimationFrame(loop);
  }


  /* ---------------------------------------------------------------------
     IMAGE LIGHTBOX
     Click any SHAN gallery image to inspect it full screen.  This keeps the
     portfolio visual without forcing every research figure to render huge.
  --------------------------------------------------------------------- */
  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Project image preview');
  lightbox.innerHTML = '<button class="lightbox__close" aria-label="Close image">×</button><img class="lightbox__img" alt="Expanded project visual">';
  document.body.appendChild(lightbox);

  const lightboxImg = lightbox.querySelector('.lightbox__img');
  const lightboxClose = lightbox.querySelector('.lightbox__close');
  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.shan__gallery img').forEach(img => {
    img.setAttribute('tabindex', '0');
    const open = () => {
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt || 'Expanded project visual';
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      lightboxClose.focus();
    };
    img.addEventListener('click', open);
    img.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox(); });

})();
