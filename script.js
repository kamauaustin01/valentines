/**
 * ============================================================
 * VALENTINE'S DAY WEBSITE — script.js
 * Features:
 *  - Custom heart cursor
 *  - Floating hearts canvas (click / scroll / idle)
 *  - Scroll-reveal animations
 *  - Parallax on hero
 *  - Gallery tilt effect (mouse tracking)
 *  - Carousel with auto-play, dots, keyboard nav
 *  - "Will you be my Valentine?" interactive button
 *  - Background music toggle
 * ============================================================
 */

/* ---- Utility ---- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
(function initCursor() {
  document.addEventListener('mousemove', (e) => {
    document.body.style.setProperty('--cx', e.clientX + 'px');
    document.body.style.setProperty('--cy', e.clientY + 'px');
  });
})();

/* ============================================================
   FLOATING HEARTS — CANVAS
   ============================================================ */
(function initHearts() {
  const canvas = $('#heartsCanvas');
  const ctx    = canvas.getContext('2d');
  let W, H;
  const hearts = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* Heart shape path (centred on 0,0) */
  function heartPath(ctx, size) {
    ctx.save();
    ctx.scale(size, size);
    ctx.beginPath();
    ctx.moveTo(0, -0.3);
    ctx.bezierCurveTo( 0.5, -0.9,  1.0,  0,    0,  0.6);
    ctx.bezierCurveTo(-1.0,  0,   -0.5, -0.9,  0, -0.3);
    ctx.restore();
  }

  /** Spawn a heart at (x, y) */
  function spawnHeart(x, y, count = 1) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.2;
      const speed = 1.5 + Math.random() * 2.5;
      const colors = ['#c0394b', '#e8637a', '#f7d6dc', '#c9a96e', '#ffd6e0'];
      hearts.push({
        x:     x + (Math.random() - 0.5) * 30,
        y:     y,
        vx:    Math.cos(angle) * speed * 0.5,
        vy:    Math.sin(angle) * speed,
        alpha: 1,
        size:  8 + Math.random() * 18,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: (Math.random() - 0.5) * 0.5,
        rotSpeed: (Math.random() - 0.5) * 0.06,
        decay: 0.008 + Math.random() * 0.008,
      });
    }
  }

  /* Idle ambient hearts */
  setInterval(() => {
    if (hearts.length < 30) {
      spawnHeart(Math.random() * W, H + 20, 1);
      // make idle hearts float upward
      const h = hearts[hearts.length - 1];
      h.vy = -(1 + Math.random() * 1.5);
      h.vx = (Math.random() - 0.5) * 0.8;
      h.decay = 0.004;
    }
  }, 800);

  /* Click / tap to spawn hearts */
  document.addEventListener('click', (e) => spawnHeart(e.clientX, e.clientY, 6));
  document.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    spawnHeart(t.clientX, t.clientY, 6);
  }, { passive: true });

  /* Scroll hearts */
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (Math.abs(y - lastScroll) > 60) {
      spawnHeart(Math.random() * W, Math.random() * H, 3);
      lastScroll = y;
    }
  }, { passive: true });

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.x += h.vx;
      h.y += h.vy;
      h.vy -= 0.03; // slight upward acceleration
      h.rotation += h.rotSpeed;
      h.alpha -= h.decay;
      if (h.alpha <= 0) { hearts.splice(i, 1); continue; }

      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rotation);
      ctx.globalAlpha = h.alpha;
      ctx.fillStyle = h.color;
      heartPath(ctx, h.size);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ============================================================
   SCROLL-REVEAL
   ============================================================ */
(function initReveal() {
  const items = $$('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = el.dataset.delay ? parseInt(el.dataset.delay) : 0;
        setTimeout(() => el.classList.add('visible'), delay);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  items.forEach((el) => observer.observe(el));
})();

/* ============================================================
   PARALLAX HERO
   ============================================================ */
(function initParallax() {
  const hero    = $('.hero');
  const content = $('.hero-content');
  const glow    = $('.hero-heart-glow');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > window.innerHeight) return;
    const factor = y * 0.4;
    if (content) content.style.transform = `translateY(${factor * 0.5}px)`;
    if (glow)    glow.style.transform    = `translateY(${factor * 0.3}px)`;
  }, { passive: true });
})();

/* ============================================================
   GALLERY — 3-D TILT ON MOUSE MOVE
   ============================================================ */
(function initTilt() {
  $$('[data-tilt]').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2);
      const dy   = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `perspective(600px) rotateX(${-dy * 6}deg) rotateY(${dx * 6}deg) scale(1.03)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(600px) rotateX(0) rotateY(0) scale(1)';
      card.style.transition = 'transform 0.5s ease';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });
})();

/* ============================================================
   CAROUSEL
   ============================================================ */
(function initCarousel() {
  const track  = $('#carouselTrack');
  if (!track) return;

  const slides    = $$('.slide', track);
  const dotsWrap  = $('#carouselDots');
  const prevBtn   = $('#prevBtn');
  const nextBtn   = $('#nextBtn');
  let current     = 0;
  let autoTimer   = null;
  const INTERVAL  = 4000;

  /* Build dots */
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function updateDots() {
    $$('.dot', dotsWrap).forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function goTo(idx) {
    slides[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    updateDots();
    resetAuto();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAuto() { autoTimer = setInterval(next, INTERVAL); }
  function resetAuto()  { clearInterval(autoTimer); startAuto(); }

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  /* Keyboard navigation */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  prev();
    if (e.key === 'ArrowRight') next();
  });

  /* Touch swipe */
  let touchX = 0;
  track.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   (e) => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
  });

  startAuto();
})();

/* ============================================================
   VALENTINE CTA BUTTON
   ============================================================ */
(function initValentineCTA() {
  const btnYes  = $('#btnYes');
  const btnNo   = $('#btnNo');
  const response = $('#ctaResponse');

  const yesMessages = [
    '🌹 I knew it — you\'ve made me the happiest! 💕',
    '💌 My heart is dancing right now! ♥',
    '✨ Together forever, my love! 🌸',
  ];

  const noEscapes = [
    { top: '15%', left: '5%' }, { top: '75%', left: '80%' },
    { top: '20%', left: '70%' }, { top: '60%', left: '10%' },
    { top: '85%', left: '45%' }, { top: '10%', left: '40%' },
  ];
  let noCount = 0;

  btnYes.addEventListener('click', () => {
    const msg = yesMessages[Math.floor(Math.random() * yesMessages.length)];
    response.textContent = msg;
    response.classList.add('show');
    btnYes.style.transform = 'scale(1.15)';
    btnNo.style.opacity    = '0';
    btnNo.style.pointerEvents = 'none';

    /* Burst of hearts at button location */
    const rect = btnYes.getBoundingClientRect();
    for (let i = 0; i < 20; i++) {
      document.dispatchEvent(new MouseEvent('click', {
        clientX: rect.left + rect.width / 2 + (Math.random() - 0.5) * 60,
        clientY: rect.top  + rect.height / 2,
        bubbles: false,
      }));
    }
  });

  /* "No" button runs away */
  btnNo.addEventListener('mouseover', escapeNo);
  btnNo.addEventListener('click',     escapeNo);

  function escapeNo() {
    const pos = noEscapes[noCount % noEscapes.length];
    noCount++;
    btnNo.style.position = 'fixed';
    btnNo.style.top      = pos.top;
    btnNo.style.left     = pos.left;
    btnNo.style.transition = 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)';
    btnNo.style.zIndex   = '800';
    /* Make 'Yes' grow slightly each time */
    const currentScale = parseFloat(btnYes.dataset.scale || 1);
    const newScale     = Math.min(currentScale + 0.08, 1.6);
    btnYes.dataset.scale = newScale;
    btnYes.style.transform = `scale(${newScale})`;
  }
})();

/* ============================================================
   BACKGROUND MUSIC TOGGLE
   ============================================================ */
(function initMusic() {
  const btn   = $('#musicBtn');
  const audio = $('#bgMusic');
  let playing = false;

  /* Lower volume */
  audio.volume = 0.3;

  btn.addEventListener('click', async () => {
    if (!playing) {
      try {
        await audio.play();
        playing = true;
        btn.classList.add('active');
        btn.querySelector('.music-label').textContent = 'Pause';
      } catch (e) {
        console.warn('Audio play blocked:', e);
      }
    } else {
      audio.pause();
      playing = false;
      btn.classList.remove('active');
      btn.querySelector('.music-label').textContent = 'Music';
    }
  });
})();

/* ============================================================
   SUBTLE SCROLL PROGRESS — colour-shift body bg
   ============================================================ */
(function initScrollProgress() {
  window.addEventListener('scroll', () => {
    const progress = window.scrollY / (document.body.scrollHeight - window.innerHeight);
    // Gentle hue rotation on the root — imperceptible but alive
    document.documentElement.style.setProperty('--scroll', progress.toFixed(3));
  }, { passive: true });
})();

/* ============================================================
   AMBIENT ROSE PETALS — random slow-fall SVG elements
   ============================================================ */
(function initPetals() {
  const section = $('.hero');
  if (!section) return;

  const svgPetal = `<svg viewBox="0 0 20 28" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="10" cy="14" rx="8" ry="13" fill="currentColor" opacity="0.6" transform="rotate(-15 10 14)"/>
  </svg>`;

  for (let i = 0; i < 18; i++) {
    const petal = document.createElement('div');
    petal.innerHTML = svgPetal;
    petal.style.cssText = `
      position: absolute;
      width: ${10 + Math.random() * 16}px;
      color: ${['#c0394b','#e8637a','#f7d6dc','#9e2a47'][Math.floor(Math.random()*4)]};
      left: ${Math.random() * 100}%;
      top: ${-10 - Math.random() * 20}%;
      opacity: ${0.3 + Math.random() * 0.5};
      animation: petalFall ${6 + Math.random() * 8}s linear ${Math.random() * 8}s infinite;
      pointer-events: none;
      z-index: 1;
    `;
    section.appendChild(petal);
  }

  /* Inject keyframes */
  const style = document.createElement('style');
  style.textContent = `
    @keyframes petalFall {
      0%   { transform: translateY(-60px) rotate(0deg) translateX(0); opacity: 0; }
      10%  { opacity: 1; }
      90%  { opacity: 0.6; }
      100% { transform: translateY(110vh) rotate(720deg) translateX(${60}px); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();
