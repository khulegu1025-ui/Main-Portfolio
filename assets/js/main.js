/* =====================================================================
   Khulegu Tumennast — Portfolio interactions
   ---------------------------------------------------------------------
   Plain JavaScript, no libraries. Every feature is a small init
   function below; delete a call in boot() to switch a feature off.

   All motion respects "prefers-reduced-motion", and anything that
   needs a mouse (cursor effects, magnetic buttons) only runs on
   devices with a fine pointer.

   CONTENTS
     Helpers
     1.  Intro (wait for fonts, then play the hero animation)
     2.  Theme toggle (with circular View Transition)
     3.  Header (frosted on scroll, hides on scroll down)
     4.  Mobile menu
     5.  Nav: scrollspy + sliding indicator
     6.  Scroll reveal
     7.  Count-up numbers
     8.  Word-by-word statement reveal
     9.  Timeline progress rail
     10. Ridgeline landscape (hero canvas)
     11. Hero name: variable-weight letters near the cursor
     12. Magnetic buttons
     13. Cursor badge over project cards
     14. Local clock (Taichung)
     15. Copy email + toast
     16. Credential lightbox
     17. Seat map (project illustration)
     18. Skills stack (plate highlight)
     Boot
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- Helpers ---------- */
  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const motionOK = () => !reducedMotion.matches;

  // One shared, rAF-throttled scroll/resize loop. Features push handlers here.
  const scrollHandlers = [];
  let scrollQueued = false;
  function queueScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      const y = window.scrollY;
      for (const fn of scrollHandlers) fn(y);
    });
  }

  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, val) { try { localStorage.setItem(key, val); } catch (e) { /* private mode */ } },
  };

  let menuOpen = false; // shared between header + menu


  /* =====================================================================
     1. INTRO
     The hero animation is paused (CSS) until html.is-ready is set, so it
     always plays in the real fonts. A 1.5s timeout guarantees it starts.
     ===================================================================== */
  function initIntro() {
    const ready = () => root.classList.add('is-ready');
    if (!document.fonts || !document.fonts.load) return ready();
    const fonts = Promise.all([
      document.fonts.load('800 1em "Bricolage Grotesque"'),
      document.fonts.load('italic 400 1em "Instrument Serif"'),
    ]);
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(ready, ready);
  }


  /* =====================================================================
     2. THEME TOGGLE
     Saves the choice in localStorage. Where supported, the new theme is
     revealed as a circle growing from the button (View Transitions API).
     ===================================================================== */
  function initTheme() {
    const btn = $('[data-theme-toggle]');
    const metas = $$('meta[name="theme-color"]');
    if (!btn) return;

    const bgFor = (theme) => (theme === 'light' ? '#F2EFE8' : '#0C0C0B');

    function apply(theme, save = true) {
      root.setAttribute('data-theme', theme);
      if (save) storage.set('theme', theme);
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      metas.forEach((m) => m.setAttribute('content', bgFor(theme)));
      window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
    }

    apply(root.getAttribute('data-theme') || 'dark', false);

    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (!document.startViewTransition || !motionOK()) return apply(next);

      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

      const transition = document.startViewTransition(() => apply(next));
      transition.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    });

    // Follow the OS setting live, unless the visitor picked a theme themselves
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      if (!storage.get('theme')) apply(e.matches ? 'light' : 'dark', false);
    });
  }


  /* =====================================================================
     3. HEADER
     ===================================================================== */
  function initHeader() {
    const header = $('[data-header]');
    if (!header) return;
    let lastY = window.scrollY;

    scrollHandlers.push((y) => {
      header.classList.toggle('is-scrolled', y > 24);
      if (y > lastY + 6 && y > innerHeight * 0.5 && !menuOpen) header.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 80) header.classList.remove('is-hidden');
      lastY = y;
    });

    // Fallback for the CSS scroll-driven progress bar (older browsers)
    if (!(window.CSS && CSS.supports('animation-timeline: scroll()'))) {
      const bar = $('.scroll-progress');
      scrollHandlers.push((y) => {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.setProperty('--scroll', max > 0 ? (y / max).toFixed(4) : 0);
      });
    }
  }


  /* =====================================================================
     4. MOBILE MENU
     ===================================================================== */
  function initMenu() {
    const btn = $('[data-menu-toggle]');
    const menu = $('[data-mobile-menu]');
    if (!btn || !menu) return;
    const label = $('.sr-only', btn);
    const behind = [$('main'), $('.site-footer')];

    function set(open) {
      menuOpen = open;
      btn.setAttribute('aria-expanded', String(open));
      label.textContent = open ? 'Close menu' : 'Open menu';
      menu.classList.toggle('is-open', open);
      menu.inert = !open;
      behind.forEach((el) => el && (el.inert = open));
      root.classList.toggle('menu-open', open);
      if (open) $('[data-header]').classList.remove('is-hidden');
    }

    set(false);
    btn.addEventListener('click', () => set(!menuOpen));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) { set(false); btn.focus(); }
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) set(false); });
  }


  /* =====================================================================
     5. NAV: SCROLLSPY + SLIDING INDICATOR
     ===================================================================== */
  function initNav() {
    const links = $$('.nav-link');
    const indicator = $('.nav-indicator');
    const nav = $('.nav');
    if (!links.length) return;

    function moveIndicator(target) {
      const el = target || $('.nav-link.is-active');
      if (!indicator) return;
      if (!el) { indicator.style.opacity = '0'; return; }
      indicator.style.opacity = '1';
      indicator.style.width = `${el.offsetWidth}px`;
      indicator.style.transform = `translateX(${el.offsetLeft}px)`;
    }

    links.forEach((l) => l.addEventListener('mouseenter', () => moveIndicator(l)));
    nav.addEventListener('mouseleave', () => moveIndicator());
    window.addEventListener('resize', () => moveIndicator());

    // A section is "active" when it crosses a thin band in the middle of the screen
    const ids = ['home', ...links.map((l) => l.hash.slice(1))];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => {
          const active = l.hash === `#${entry.target.id}`;
          l.classList.toggle('is-active', active);
          if (active) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
        });
        if (!nav.matches(':hover')) moveIndicator();
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    ids.forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }


  /* =====================================================================
     6. SCROLL REVEAL
     ===================================================================== */
  function initReveal() {
    const els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || !motionOK()) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    els.forEach((el) => io.observe(el));
  }


  /* =====================================================================
     7. COUNT-UP NUMBERS  (<span data-count="91.7" data-decimals="1">)
     The HTML holds the final value, so no-JS / reduced-motion is correct.
     ===================================================================== */
  function initCounters() {
    const els = $$('[data-count]');
    if (!els.length || !motionOK() || !('IntersectionObserver' in window)) return;

    const format = (el, v) => v.toFixed(Number(el.dataset.decimals || 0));
    els.forEach((el) => { el.textContent = format(el, 0); });

    const run = (el) => {
      const end = parseFloat(el.dataset.count);
      const start = performance.now();
      const duration = 1800;
      const tick = (now) => {
        const p = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - p, 4); // ease-out quart
        el.textContent = format(el, end * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
  }


  /* =====================================================================
     8. WORD-BY-WORD STATEMENT REVEAL
     Wraps each word in <span class="w" style="--i:n">, keeping <em>
     tags intact. CSS turns scroll progress (--p) into word opacity.
     ===================================================================== */
  function initWordReveal() {
    const el = $('[data-words]');
    if (!el || !motionOK()) return;

    let i = 0;
    (function wrap(node) {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const span = document.createElement('span');
            span.className = 'w';
            span.style.setProperty('--i', i++);
            span.textContent = part;
            frag.append(span);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          wrap(child);
        }
      });
    })(el);

    el.style.setProperty('--n', i);
    el.classList.add('is-split');

    scrollHandlers.push(() => {
      const r = el.getBoundingClientRect();
      const vh = innerHeight;
      // 0 when the top of the paragraph is at 85% of the screen, 1 when it reaches ~30%
      const p = clamp((vh * 0.85 - r.top) / (vh * 0.55 + r.height * 0.5), 0, 1);
      el.style.setProperty('--p', p.toFixed(3));
    });
  }


  /* =====================================================================
     9. TIMELINE PROGRESS RAIL
     ===================================================================== */
  function initTimeline() {
    const tl = $('[data-timeline]');
    if (!tl) return;
    const items = $$('.tl-item', tl);

    if (!motionOK()) { items.forEach((it) => it.classList.add('is-lit')); return; }

    scrollHandlers.push(() => {
      const r = tl.getBoundingClientRect();
      const p = clamp((innerHeight * 0.6 - r.top) / r.height, 0, 1);
      tl.style.setProperty('--progress', p.toFixed(4));
      const reached = p * r.height;
      items.forEach((it) => it.classList.toggle('is-lit', reached >= it.offsetTop + 8));
    });
  }


  /* =====================================================================
     10. RIDGELINE LANDSCAPE (hero canvas)
     Layered noise lines, drawn back-to-front; each one is filled with the
     background colour so nearer hills hide the ones behind (like the
     hills around Ulaanbaatar). Hills rise under the cursor and an accent
     glow follows it. Pauses when off-screen or the tab is hidden.

     Tweak: LINES / SPEED / HEIGHT below.
     ===================================================================== */
  function initRidges() {
    const canvas = $('[data-ridges]');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');

    const SPEED = 0.00006;    // drift speed of the terrain
    const HEIGHT = 1;         // overall hill height multiplier

    // — Tiny seeded 2D value noise (smooth random terrain) —
    const perm = new Uint8Array(512);
    (() => {
      const p = Array.from({ length: 256 }, (_, i) => i);
      let seed = 1025;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
      for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
    })();
    const fade = (t) => t * t * (3 - 2 * t);
    const hash = (x, y) => perm[perm[x & 255] + (y & 255)] / 255;
    function noise(x, y) {
      const xi = Math.floor(x), yi = Math.floor(y);
      const u = fade(x - xi), v = fade(y - yi);
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }

    let w = 0, h = 0, lines = 28, points = 120;
    let colors = {};
    let t = Math.random() * 100;
    let last = performance.now();
    let running = false, visible = true;
    const pointer = { x: 0.62, tx: 0.62, lift: 0, tlift: 0, idle: true };
    let ys = new Float32Array(0);

    function readColors() {
      const cs = getComputedStyle(root);
      colors = {
        bg: cs.getPropertyValue('--bg').trim(),
        fg: cs.getPropertyValue('--fg').trim(),
        accent: cs.getPropertyValue('--accent').trim(),
      };
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lines = w < 640 ? 18 : w < 1100 ? 24 : 30;
      points = Math.max(48, Math.round(w / (w < 640 ? 9 : 11)));
      ys = new Float32Array(points + 1);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const gap = h / (lines + 3);
      const mx = pointer.x;

      // Horizontal gradient: accent near the cursor, foreground elsewhere
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      const g0 = clamp(mx - 0.22, 0, 1), g1 = clamp(mx, 0, 1), g2 = clamp(mx + 0.22, 0, 1);
      grad.addColorStop(0, colors.fg);
      grad.addColorStop(g0, colors.fg);
      grad.addColorStop(g1, colors.accent);
      grad.addColorStop(g2, colors.fg);
      grad.addColorStop(1, colors.fg);

      for (let i = 0; i < lines; i++) {
        const depth = i / (lines - 1);               // 0 = far, 1 = near
        const baseY = gap * (i + 3);
        const amp = gap * (2.4 + depth * 3.2) * HEIGHT;

        for (let j = 0; j <= points; j++) {
          const px = j / points;
          // Mountain envelope: higher towards the right-centre, low at the edges
          const env = Math.pow(Math.sin(Math.PI * clamp(px * 1.05 - 0.02, 0, 1)), 1.4);
          const n = noise(px * 3.4 + i * 0.17, i * 0.23 + t) * 0.8 + noise(px * 11 + 40, i * 0.5 + t * 1.7) * 0.2;
          const d = px - mx;
          const bump = Math.exp(-(d * d) / 0.010) * pointer.lift;  // hill under the cursor
          ys[j] = baseY - (n * env * amp) - bump * gap * 2.6 * (0.4 + depth * 0.6);
        }

        // Fill below the line with the background → hides hills behind it
        ctx.beginPath();
        ctx.moveTo(0, ys[0]);
        for (let j = 1; j <= points; j++) ctx.lineTo((j / points) * w, ys[j]);
        ctx.lineTo(w, h + 2);
        ctx.lineTo(0, h + 2);
        ctx.closePath();
        ctx.fillStyle = colors.bg;
        ctx.fill();

        // Stroke the ridge itself
        ctx.beginPath();
        ctx.moveTo(0, ys[0]);
        for (let j = 1; j <= points; j++) ctx.lineTo((j / points) * w, ys[j]);
        ctx.globalAlpha = 0.1 + Math.pow(depth, 1.4) * 0.55;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    function frame(now) {
      if (!running) return;
      const dt = Math.min(now - last, 50);
      last = now;
      t += dt * SPEED;
      // With no mouse (touch / idle), the glow drifts slowly by itself
      if (pointer.idle) pointer.tx = 0.5 + Math.sin(t * 6) * 0.3;
      pointer.x = lerp(pointer.x, pointer.tx, 0.06);
      pointer.lift = lerp(pointer.lift, pointer.tlift, 0.05);
      draw();
      requestAnimationFrame(frame);
    }

    function start() {
      if (running || !visible || document.hidden || !motionOK()) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
    function stop() { running = false; }

    readColors();
    resize();
    draw();

    if (!motionOK()) {
      // Reduced motion: one static frame, redrawn on resize/theme change
      window.addEventListener('resize', () => { resize(); draw(); });
      window.addEventListener('themechange', () => { readColors(); draw(); });
      return;
    }

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? start() : stop();
    }).observe(canvas);

    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    window.addEventListener('resize', () => { resize(); if (!running) draw(); });
    window.addEventListener('themechange', () => { readColors(); if (!running) draw(); });

    const hero = canvas.parentElement;
    if (finePointer.matches) {
      hero.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        pointer.idle = false;
        pointer.tx = clamp((e.clientX - r.left) / r.width, 0, 1);
        pointer.tlift = 1;
      });
      hero.addEventListener('pointerleave', () => { pointer.idle = true; pointer.tlift = 0; });
    }

    start();
  }


  /* =====================================================================
     11. HERO NAME — letters get thinner as the cursor approaches
     (uses the variable font's weight axis, 200–800)
     ===================================================================== */
  function splitLetters() {
    $$('[data-split]').forEach((el) => {
      const text = el.textContent;
      el.textContent = '';
      for (const ch of text) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = ch;
        el.append(span);
      }
    });
  }

  function initNameWeight() {
    if (!finePointer.matches || !motionOK()) return;
    const hero = $('.hero');
    const chars = $$('.hero-title .char');
    if (!hero || !chars.length) return;

    const MAX = 800, MIN = 260, RADIUS = 340;
    let centers = [];
    const current = chars.map(() => MAX);
    let target = chars.map(() => MAX);
    let raf = null;

    function measure() {
      centers = chars.map((c) => {
        const r = c.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 + window.scrollY };
      });
    }

    function loop() {
      let moving = false;
      chars.forEach((c, i) => {
        current[i] = lerp(current[i], target[i], 0.16);
        if (Math.abs(current[i] - target[i]) > 0.5) moving = true;
        c.style.fontWeight = Math.round(current[i]);
      });
      raf = moving ? requestAnimationFrame(loop) : null;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    hero.addEventListener('pointermove', (e) => {
      if (!centers.length) measure();
      const py = e.clientY + window.scrollY;
      target = centers.map(({ x, y }) => {
        const dist = Math.hypot(e.clientX - x, py - y);
        const f = clamp(1 - dist / RADIUS, 0, 1);
        return MAX - (MAX - MIN) * (f * f * (3 - 2 * f));
      });
      kick();
    });
    hero.addEventListener('pointerleave', () => { target = chars.map(() => MAX); kick(); });
    window.addEventListener('resize', () => { centers = []; });
    // Re-measure once the intro animation has settled
    setTimeout(measure, 1800);
  }


  /* =====================================================================
     12. MAGNETIC BUTTONS  ([data-magnetic])
     ===================================================================== */
  function initMagnetic() {
    if (!finePointer.matches || !motionOK()) return;
    $$('[data-magnetic]').forEach((el) => {
      const strength = 0.28;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength * 1.4;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }


  /* =====================================================================
     13. CURSOR BADGE over elements with [data-cursor="Label"]
     ===================================================================== */
  function initCursorBadge() {
    if (!finePointer.matches || !motionOK()) return;
    const badge = $('.cursor-badge');
    const inner = $('.cursor-badge-inner');
    if (!badge) return;

    let x = 0, y = 0, cx = 0, cy = 0, raf = null;

    const loop = () => {
      cx = lerp(cx, x, 0.22);
      cy = lerp(cy, y, 0.22);
      badge.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = (Math.abs(cx - x) > 0.2 || Math.abs(cy - y) > 0.2) ? requestAnimationFrame(loop) : null;
    };

    window.addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });

    $$('[data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', (e) => {
        inner.textContent = el.dataset.cursor;
        cx = x = e.clientX; cy = y = e.clientY; // start where the mouse is (no fly-in)
        badge.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        badge.classList.add('is-active');
      });
      el.addEventListener('pointerleave', () => badge.classList.remove('is-active'));
    });
  }


  /* =====================================================================
     14. LOCAL CLOCK — Taichung (Asia/Taipei, GMT+8)
     ===================================================================== */
  function initClock() {
    const els = $$('[data-clock]');
    if (!els.length) return;
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', hour12: false });
    const tick = () => {
      const now = new Date();
      const text = fmt.format(now);
      els.forEach((el) => { el.textContent = text; el.setAttribute('datetime', now.toISOString()); });
    };
    tick();
    setInterval(tick, 10000);
  }


  /* =====================================================================
     15. COPY EMAIL + TOAST
     ===================================================================== */
  const toastEl = $('[data-toast]');
  let toastTimer;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  }

  function initCopy() {
    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.dataset.copy;
        try {
          await navigator.clipboard.writeText(text);
        } catch (e) {
          // Fallback for older browsers / insecure contexts
          const ta = Object.assign(document.createElement('textarea'), { value: text });
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;opacity:0';
          document.body.append(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        toast('Email copied — talk soon ✦');
      });
    });
  }


  /* =====================================================================
     16. CREDENTIAL LIGHTBOX (native <dialog>)
     ===================================================================== */
  function initLightbox() {
    const dialog = $('[data-lightbox-dialog]');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    const img = $('.lightbox-img', dialog);
    const caption = $('.lightbox-caption', dialog);

    $$('[data-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        img.src = btn.dataset.src;
        img.alt = btn.dataset.alt || '';
        caption.textContent = btn.dataset.caption || '';
        dialog.showModal();
      });
    });

    // Click on the dark backdrop closes it
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  }


  /* =====================================================================
     17. SEAT MAP — builds the cinema seats for project 02's illustration
     ===================================================================== */
  function initSeatMap() {
    const group = $('[data-seats]');
    if (!group) return;
    const NS = 'http://www.w3.org/2000/svg';
    const ROWS = 7, COLS = 14, W = 22, H = 18, GAP = 8, AISLE = 14;
    const totalW = COLS * W + (COLS - 1) * GAP + AISLE * 2;
    const startX = (640 - totalW) / 2;
    const startY = 128;
    const picked = new Set(['4-6', '4-7']);

    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

    for (let r = 0; r < ROWS; r++) {
      const label = document.createElementNS(NS, 'text');
      label.setAttribute('class', 'il-rowlabel');
      label.setAttribute('x', startX - 18);
      label.setAttribute('y', startY + r * (H + GAP) + H - 5);
      label.textContent = String.fromCharCode(65 + r);
      group.append(label);

      for (let c = 0; c < COLS; c++) {
        const x = startX + c * (W + GAP) + (c >= 3 ? AISLE : 0) + (c >= 11 ? AISLE : 0);
        const y = startY + r * (H + GAP);
        const seat = document.createElementNS(NS, 'rect');
        const key = `${r}-${c}`;
        let cls = 'seat';
        if (picked.has(key)) cls += ' seat--picked';
        else if (rnd() < 0.34) cls += ' seat--taken';
        seat.setAttribute('class', cls);
        seat.setAttribute('x', x);
        seat.setAttribute('y', y);
        seat.setAttribute('width', W);
        seat.setAttribute('height', H);
        seat.setAttribute('rx', 5);
        seat.style.setProperty('--i', r + c);
        group.append(seat);
      }
    }
  }


  /* =====================================================================
     18. SKILLS STACK — hovering/focusing a layer lifts its plate.
     When idle and visible, it slowly cycles through the layers.
     ===================================================================== */
  function initStack() {
    const stack = $('[data-stack]');
    if (!stack) return;
    const layers = $$('[data-layer]', stack);
    let hovering = false, timer = null, idx = 0;
    const order = ['4', '3', '2', '1'];

    const set = (n) => { stack.dataset.active = n || ''; };

    layers.forEach((layer) => {
      const n = layer.dataset.layer;
      layer.addEventListener('pointerenter', () => { hovering = true; set(n); });
      layer.addEventListener('pointerleave', () => { hovering = false; });
      layer.addEventListener('focus', () => { hovering = true; set(n); });
      layer.addEventListener('blur', () => { hovering = false; });
    });

    if (!motionOK()) return;
    const cycle = () => { if (!hovering) { set(order[idx % order.length]); idx++; } };
    new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) { cycle(); timer = setInterval(cycle, 2200); }
    }, { threshold: 0.25 }).observe(stack);
  }


  /* =====================================================================
     BOOT
     ===================================================================== */
  function boot() {
    splitLetters();      // before intro so the letters animate together
    initIntro();
    initTheme();
    initHeader();
    initMenu();
    initNav();
    initReveal();
    initCounters();
    initWordReveal();
    initTimeline();
    initRidges();
    initNameWeight();
    initMagnetic();
    initCursorBadge();
    initClock();
    initCopy();
    initLightbox();
    initSeatMap();
    initStack();

    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

    // A hello for curious developers who open DevTools 👋
    console.log(
      '%c✦ Hey, fellow developer.%c\nThis site is hand-written HTML, CSS and vanilla JS — no framework.\nLike what you see? khulegu.tumennast@gmail.com',
      'font: 600 14px/1.6 system-ui; color: #FF5533;',
      'font: 12px/1.6 ui-monospace, monospace;'
    );

    window.addEventListener('scroll', queueScroll, { passive: true });
    window.addEventListener('resize', queueScroll);
    queueScroll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
