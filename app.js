(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ?fps=1 Performance Meter (creative-motion-architecture)
  if (new URLSearchParams(location.search).has('fps')) {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;top:8px;left:8px;z-index:9999;padding:4px 8px;font:12px monospace;background:#000c;color:#0f0;border-radius:4px;pointer-events:none';
    document.body.append(el);
    let last = 0, frames = [];
    const tick = (now) => {
      if (last) frames.push(now - last);
      last = now;
      if (frames.length === 60) {
        const avg = frames.reduce((a, b) => a + b, 0) / 60;
        el.textContent = `${Math.round(1000 / avg)} FPS · slow ${frames.filter(f => f > 18).length}/60`;
        frames = [];
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ==================== LANE A: INTERSECTION OBSERVER CHOREOGRAPHY (ONCE: TRUE) ====================
  let revealObserver = null;
  function checkAboveFoldReveals() {
    const vh = window.innerHeight || 900;
    document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && rect.top < vh * 0.96 && rect.bottom > 0) {
        el.classList.add('is-visible');
        if (revealObserver) revealObserver.unobserve(el);
      }
    });
  }

  function initScrollReveals() {
    // Assign bounded stagger indices (< 450ms total) to sibling cards inside stagger groups
    document.querySelectorAll('[data-stagger-group]').forEach(group => {
      const items = group.querySelectorAll('[data-reveal]');
      items.forEach((item, idx) => {
        item.style.setProperty('--stagger-index', String(Math.min(idx, 6)));
      });
    });

    const revealEls = document.querySelectorAll('[data-reveal]');
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(el => el.classList.add('is-visible'));
      return;
    }

    revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.05,
      rootMargin: '0px 0px -12px 0px'
    });

    revealEls.forEach(el => revealObserver.observe(el));
    // Trigger initial above-the-fold hero reveals cleanly on the next frame
    requestAnimationFrame(checkAboveFoldReveals);
  }
  initScrollReveals();

  // ==================== TOAST & DEMO ACTIONS ====================
  const toastEl = document.getElementById('demoToast');
  let toastTimer = null;
  function showDemoToast(msg) {
    toastEl.textContent = msg || 'Modo Preview UI · Sin backend conectado';
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 2400);
  }

  document.querySelectorAll('.demo-action').forEach(btn => {
    btn.addEventListener('click', () => showDemoToast(btn.dataset.demo));
  });

  // ==================== VIEW SWITCHER & QUICK PILLS ====================
  const switchBtns = document.querySelectorAll('.switch-btn');
  const viewPanels = document.querySelectorAll('.view-panel');
  function activateView(viewKey) {
    switchBtns.forEach(b => b.classList.toggle('active', b.dataset.view === viewKey));
    viewPanels.forEach(p => p.classList.toggle('active', p.id === `view-${viewKey}`));
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    if (viewKey === 'listener') resizeCanvas();
    if (viewKey === 'landing') requestAnimationFrame(checkAboveFoldReveals);
  }
  switchBtns.forEach(btn => btn.addEventListener('click', () => activateView(btn.dataset.view)));
  document.querySelectorAll('[data-jump]').forEach(btn => {
    btn.addEventListener('click', () => activateView(btn.dataset.jump));
  });

  const pillScrollBtns = document.querySelectorAll('.pill-btn[data-scroll]');
  pillScrollBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pill-btn').forEach(p => p.classList.remove('is-active'));
      btn.classList.add('is-active');
      const target = document.querySelector(btn.dataset.scroll);
      if (target) {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  // ==================== LISTENER SUBTABS ====================
  const subtabs = document.querySelectorAll('.subtab');
  const subtabContents = document.querySelectorAll('.subtab-content');
  subtabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.subtab;
      subtabs.forEach(t => t.classList.toggle('active', t === tab));
      subtabContents.forEach(c => c.classList.toggle('active', c.id === `tab-${target}`));
    });
  });

  // ==================== SIMULATED TRACKS & PLAYBACK ====================
  const simulatedTracks = [
    { title: 'luther', artist: 'Kendrick Lamar & SZA', initials: 'KL', kicker: 'GNX · SESSION', program: 'Tarde de Estudio · Host: Jesús López', gradient: 'linear-gradient(135deg, #FF551A 0%, #7A1C00 100%)' },
    { title: 'Annihilate', artist: 'Metro Boomin, Swae Lee, Lil Wayne', initials: 'AV', kicker: 'SPIDER-VERSE', program: 'Frecuencia Local · Host: César Lamper', gradient: 'linear-gradient(135deg, #2563EB 0%, #1E1B4B 100%)' },
    { title: 'KOKO', artist: 'Omar Courtz', initials: 'KK', kicker: 'PRIMERA MUSA', program: 'Cinta Abierta · Z-FM Live', gradient: 'linear-gradient(135deg, #D97706 0%, #451A03 100%)' }
  ];
  let currentTrackIdx = 0;
  let isPlaying = true;

  const btnPlayToggle = document.getElementById('btnPlayToggle');
  const playIcon = document.getElementById('playIcon');
  const playLabel = document.getElementById('playLabel');
  const vinylDisc = document.getElementById('vinylDisc');

  btnPlayToggle.addEventListener('click', () => {
    isPlaying = !isPlaying;
    btnPlayToggle.setAttribute('aria-pressed', String(isPlaying));
    playIcon.textContent = isPlaying ? '❚❚' : '▶';
    playLabel.textContent = isPlaying ? 'EN VIVO · ESCUCHANDO' : 'PAUSADO · TOCA PARA OÍR';
    vinylDisc.classList.toggle('paused', !isPlaying);
  });

  document.getElementById('btnSimNext').addEventListener('click', () => {
    currentTrackIdx = (currentTrackIdx + 1) % simulatedTracks.length;
    const t = simulatedTracks[currentTrackIdx];
    document.getElementById('trackTitle').textContent = t.title;
    document.getElementById('trackArtist').textContent = t.artist;
    document.getElementById('trackProgram').textContent = t.program;
    document.querySelector('.cover-initials').textContent = t.initials;
    document.querySelector('.cover-kicker').textContent = t.kicker;
    document.getElementById('coverArt').style.background = t.gradient;
    document.getElementById('djNowTitle').textContent = `${t.title} — ${t.artist}`;
    showDemoToast(`Simulando cambio a: ${t.title}`);
  });

  // ==================== VOLUME SLIDER ====================
  const volumeTrack = document.getElementById('volumeTrack');
  const volumeFill = document.getElementById('volumeFill');
  const volReadout = document.getElementById('volReadout');
  const btnMute = document.getElementById('btnMute');
  let volume = 82, prevVolume = 82, draggingVol = false;

  function setVolume(val) {
    volume = Math.max(0, Math.min(100, Math.round(val)));
    volumeFill.style.width = `${volume}%`;
    volReadout.textContent = `${volume}%`;
    volumeTrack.setAttribute('aria-valuenow', String(volume));
  }
  function updateVolFromPointer(e) {
    const rect = volumeTrack.getBoundingClientRect();
    setVolume(((e.clientX - rect.left) / rect.width) * 100);
  }
  volumeTrack.addEventListener('pointerdown', (e) => { draggingVol = true; volumeTrack.setPointerCapture(e.pointerId); updateVolFromPointer(e); });
  volumeTrack.addEventListener('pointermove', (e) => { if (draggingVol) updateVolFromPointer(e); });
  volumeTrack.addEventListener('pointerup', () => { draggingVol = false; });
  volumeTrack.addEventListener('pointercancel', () => { draggingVol = false; });
  btnMute.addEventListener('click', () => {
    if (volume > 0) { prevVolume = volume; setVolume(0); } else { setVolume(prevVolume || 80); }
  });

  // ==================== LOCAL DEMO CHAT ====================
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatFeed = document.getElementById('chatFeed');
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    const msg = document.createElement('div');
    msg.className = 'chat-msg';
    const user = document.createElement('span');
    user.className = 'chat-user font-mono';
    user.textContent = 'oyente_demo (local)';
    const p = document.createElement('p');
    p.textContent = text;
    msg.append(user, p);
    chatFeed.appendChild(msg);
    chatFeed.scrollTop = chatFeed.scrollHeight;
    chatInput.value = '';
  });

  // ==================== CANVAS 2D SPECTRUM (DPR <= 1.5 + VISIBILITY PAUSE) ====================
  const canvas = document.getElementById('spectrumCanvas');
  const ctx = canvas.getContext('2d');
  let canvasW = 0, canvasH = 0, rafId = null, pausedByTab = false;
  const barsCount = 32;
  const barHeights = new Float32Array(barsCount);

  function resizeCanvas() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvasW = Math.max(1, rect.width);
    canvasH = Math.max(1, rect.height);
    canvas.width = Math.floor(canvasW * dpr);
    canvas.height = Math.floor(canvasH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  let lastTime = performance.now();
  function renderSpectrum(now) {
    if (pausedByTab) { rafId = null; return; }
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    ctx.clearRect(0, 0, canvasW, canvasH);
    const gap = 4;
    const barW = Math.max(2, (canvasW - gap * (barsCount - 1)) / barsCount);
    const t = now * 0.004;
    for (let i = 0; i < barsCount; i++) {
      let target = 0.14;
      if (isPlaying && !prefersReduced) {
        const wave1 = Math.sin(t + i * 0.35) * 0.32;
        const wave2 = Math.cos(t * 1.7 - i * 0.22) * 0.24;
        const centerBoost = 1 - Math.abs(i - barsCount * 0.38) / barsCount;
        target = Math.max(0.12, Math.min(0.96, (0.38 + wave1 + wave2) * (0.65 + centerBoost * 0.55)));
      }
      barHeights[i] += (target - barHeights[i]) * (1 - Math.exp(-10 * dt));
      const h = barHeights[i] * canvasH;
      ctx.fillStyle = (i >= 10 && i <= 14) ? '#FF551A' : 'rgba(244, 243, 239, 0.78)';
      ctx.beginPath();
      ctx.roundRect(i * (barW + gap), canvasH - h, barW, h, 2);
      ctx.fill();
    }
    rafId = requestAnimationFrame(renderSpectrum);
  }
  rafId = requestAnimationFrame(renderSpectrum);

  // ==================== LANE B: DAMPED POINTER (DESKTOP FINE POINTER ONLY) ====================
  const cursor = document.getElementById('customCursor');
  let cursorRaf = null;
  if (cursor && window.matchMedia('(pointer: fine)').matches && !prefersReduced) {
    let targetX = -100, targetY = -100, curX = -100, curY = -100;
    let targetScale = 1, curScale = 1;
    let prev = performance.now();

    const tickCursor = (now) => {
      if (pausedByTab) { cursorRaf = null; return; }
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      const alpha = 1 - Math.exp(-7.7 * dt);
      curX += (targetX - curX) * alpha;
      curY += (targetY - curY) * alpha;
      curScale += (targetScale - curScale) * alpha;

      cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) scale(${curScale.toFixed(3)})`;

      if (
        Math.abs(targetX - curX) > 0.05 ||
        Math.abs(targetY - curY) > 0.05 ||
        Math.abs(targetScale - curScale) > 0.005
      ) {
        cursorRaf = requestAnimationFrame(tickCursor);
      } else {
        cursorRaf = null;
      }
    };

    const kickCursor = () => {
      if (!cursorRaf && !pausedByTab) {
        prev = performance.now();
        cursorRaf = requestAnimationFrame(tickCursor);
      }
    };

    window.addEventListener('pointermove', (e) => {
      targetX = e.clientX - 7;
      targetY = e.clientY - 7;
      const overInteractive = Boolean(e.target.closest('a, button, [role="slider"], .pill-btn, .schedule-card, .archive-card'));
      targetScale = overInteractive ? 0.55 : 1;
      kickCursor();
    }, { passive: true });
  }

  // Tab Visibility Pause & Deterministic Resume
  document.addEventListener('visibilitychange', () => {
    pausedByTab = document.hidden;
    if (!pausedByTab && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(renderSpectrum);
    }
  });
})();
