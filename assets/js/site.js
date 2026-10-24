(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);

  if (reduced) root.classList.add('reduced');
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Project galleries (photos from aetalleycms.com) ---------- */
  const img = (n) => `assets/img/${n}.webp`;
  const range = (prefix, from, to) => Array.from({ length: to - from + 1 }, (_, i) => img(`${prefix}${from + i}`));
  const PROJECTS = {
    'spring-garden': {
      title: 'Spring Garden Street',
      meta: '6-story luxury apartment building. Philadelphia, PA. General contractor.',
      photos: [img('sg-tower'), img('sg-crane'), img('sg-99'), img('sg-55'), img('sg-77')],
    },
    girard: {
      title: 'Girard II Luxury Living',
      meta: '8-unit luxury apartment building with 2 additions and roof decks. General contractor and construction manager.',
      photos: range('girard-', 1, 9),
    },
    temple: {
      title: 'Temple Student Housing',
      meta: '40-unit new construction student housing. Owner\'s representative and general contractor.',
      photos: range('temple-', 1, 8),
    },
    sydenham: {
      title: 'Sydenham Street I & II',
      meta: 'Two 3-story apartment buildings. General contractor and construction manager.',
      photos: [...range('syd2-', 1, 5), ...range('syd-', 1, 11)],
    },
    'west-chester': {
      title: 'West Chester Office',
      meta: '100,000+ SF office fit-out. West Chester, PA. General contractor.',
      photos: range('wc-', 1, 6),
    },
    kitchen: {
      title: 'Commercial Kitchen',
      meta: 'Commercial kitchen build-out. General contractor.',
      photos: range('ck-', 1, 5),
    },
  };

  /* ---------- Smooth scroll (desktop pointer only) ---------- */
  let lenis = null;
  const fine = window.matchMedia('(pointer: fine)').matches;
  if (window.Lenis && hasGsap && !reduced && fine) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.2 });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };
  const lockScroll = (on) => {
    if (lenis) on ? lenis.stop() : lenis.start();
    document.body.style.overflow = on ? 'hidden' : '';
  };

  /* ---------- Nav ---------- */
  const nav = $('[data-nav]');
  new IntersectionObserver(([e]) => nav.classList.toggle('is-solid', !e.isIntersecting)).observe($('.nav-sentinel'));

  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-menu]');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    nav.classList.toggle('is-solid', open || window.scrollY > 80);
    lockScroll(open);
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#top' ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    if (!menu.hidden) setMenu(false);
    scrollTo(target);
  });

  /* ---------- Hero: scrub through the Girard II drone pull-back ---------- */
  const hero = $('[data-hero]');
  const canvas = $('[data-hero-canvas]');
  const ctx = canvas.getContext('2d');
  const FRAMES = 120;
  const portrait = window.innerWidth / window.innerHeight < 0.8;
  const dir = portrait ? 'm' : 'd';
  const frames = new Array(FRAMES);
  let current = 0;

  const frameSrc = (i) => `assets/hero/${dir}/${String(i + 1).padStart(3, '0')}.webp`;
  const isLoaded = (i) => frames[i] && frames[i].complete && frames[i].naturalWidth > 0;

  const sizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = hero.firstElementChild.clientWidth;
    const h = hero.firstElementChild.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  };

  const draw = (i) => {
    let k = i;
    if (!isLoaded(k)) {
      // fall back to the nearest frame that has arrived
      for (let d = 1; d < FRAMES; d++) {
        if (isLoaded(i - d)) { k = i - d; break; }
        if (isLoaded(i + d)) { k = i + d; break; }
      }
    }
    const im = frames[k];
    if (!im || !isLoaded(k)) return;
    const cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
  };

  const loadFrame = (i) => new Promise((res) => {
    if (frames[i]) return res();
    const im = new Image();
    im.decoding = 'async';
    im.onload = im.onerror = () => { res(); if (Math.abs(i - current) < 3) draw(current); };
    im.src = frameSrc(i);
    frames[i] = im;
  });

  const loadAll = async () => {
    // coarse to fine, so scrubbing works early and sharpens as frames land
    for (const step of [12, 6, 3, 1]) {
      const batch = [];
      for (let i = 0; i < FRAMES; i += step) if (!frames[i]) batch.push(i);
      for (let j = 0; j < batch.length; j += 6) await Promise.all(batch.slice(j, j + 6).map(loadFrame));
    }
  };

  sizeCanvas();
  loadFrame(0).then(() => { draw(0); hero.classList.add('is-ready'); });
  window.addEventListener('resize', () => { sizeCanvas(); draw(current); });

  if (hasGsap && !reduced) {
    const state = { f: 0 };
    loadAll();

    gsap.to(state, {
      f: FRAMES - 1,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
      onUpdate: () => {
        const i = Math.round(state.f);
        if (i !== current) { current = i; draw(i); }
      },
    });

    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    });
    tl.to('[data-c1]', { autoAlpha: 0, y: -70, duration: 0.1, ease: 'power2.in' }, 0.2)
      .fromTo('[data-c2]', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.34)
      .to('[data-c2]', { autoAlpha: 0, y: -50, duration: 0.08, ease: 'power2.in' }, 0.58)
      .fromTo('[data-c3]', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.12 }, 0.72)
      .fromTo('[data-c3] .stats > div', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.06, stagger: 0.025 }, 0.78)
      .fromTo('[data-hero-scrim]', { opacity: 1 }, { opacity: 0.55, duration: 0.2, ease: 'none' }, 0.3)
      .to('[data-hero-scrim]', { opacity: 1, duration: 0.14, ease: 'none' }, 0.66)
      .to({}, { duration: 0.08 }, 0.92);
  }

  /* ---------- Statement: words fill in as you read ---------- */
  const statement = $('[data-words]');
  if (statement) {
    statement.innerHTML = statement.textContent.trim().split(/\s+/)
      .map((w) => `<span class="w">${w}</span>`).join(' ');
    if (hasGsap && !reduced) {
      gsap.to($$('.w', statement), {
        opacity: 1, ease: 'none', stagger: 0.08,
        scrollTrigger: { trigger: statement, start: 'top 82%', end: 'bottom 45%', scrub: 0.4 },
      });
    } else {
      statement.parentElement.classList.add('no-scrub');
    }
  }

  /* ---------- Work: pinned horizontal pan on desktop ---------- */
  if (hasGsap && !reduced) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1000px) and (min-height: 640px)', () => {
      root.classList.add('is-pinned-rail');
      const work = $('[data-work]');
      const track = $('[data-work-track]');
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: work, start: 'top top', end: () => `+=${distance()}`,
          pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
        },
      });
      return () => { root.classList.remove('is-pinned-rail'); tween.scrollTrigger.kill(); gsap.set(track, { clearProps: 'x' }); };
    });
  }

  /* ---------- Reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  $$('[data-reveal]').forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 80}ms`; io.observe(el); });

  /* ---------- Crew video plays only when visible ---------- */
  $$('video[data-autoplay]').forEach((v) => {
    if (reduced) return;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }, { threshold: 0.25 }).observe(v);
  });

  /* ---------- Gallery lightbox ---------- */
  const lb = $('[data-lb]');
  const lbImg = $('[data-lb-img]');
  let gallery = null, idx = 0, opener = null;
  const showPhoto = () => {
    lbImg.src = gallery.photos[idx];
    lbImg.alt = `${gallery.title}, photo ${idx + 1} of ${gallery.photos.length}`;
    $('[data-lb-count]').textContent = `${idx + 1} / ${gallery.photos.length}`;
    const next = gallery.photos[(idx + 1) % gallery.photos.length];
    new Image().src = next;
  };
  const step = (d) => { idx = (idx + d + gallery.photos.length) % gallery.photos.length; showPhoto(); };
  $$('[data-project]').forEach((btn) => btn.addEventListener('click', () => {
    gallery = PROJECTS[btn.dataset.project];
    if (!gallery) return;
    opener = btn; idx = 0;
    $('[data-lb-title]').textContent = gallery.title;
    $('[data-lb-meta]').textContent = gallery.meta;
    showPhoto();
    lb.showModal();
    lockScroll(true);
  }));
  $('[data-lb-prev]').addEventListener('click', () => step(-1));
  $('[data-lb-next]').addEventListener('click', () => step(1));
  $('[data-lb-close]').addEventListener('click', () => lb.close());
  lb.addEventListener('close', () => { lockScroll(false); opener && opener.focus(); });
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  let touchX = null;
  lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    touchX = null;
  });

  /* ---------- Before / after ---------- */
  const ba = $('[data-ba]');
  const baRange = $('[data-ba-range]');
  const setPos = (v) => ba.style.setProperty('--pos', `${v}%`);
  baRange.addEventListener('input', () => setPos(baRange.value));
  const tabs = $$('[data-ba-tabs] [role="tab"]');
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    if (tab.getAttribute('aria-selected') === 'true') return;
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    const section = ba.closest('.ba');
    section.classList.add('is-swapping');
    const pre = new Image();
    pre.src = tab.dataset.after;
    setTimeout(() => {
      $('[data-ba-before]').src = tab.dataset.before;
      $('[data-ba-after]').src = tab.dataset.after;
      $('[data-ba-caption]').textContent = tab.dataset.caption;
      baRange.value = 50; setPos(50);
      section.classList.remove('is-swapping');
    }, 300);
  }));
  // a short nudge the first time the slider scrolls into view, so people know it moves
  if (!reduced && hasGsap) {
    ScrollTrigger.create({
      trigger: ba, start: 'top 70%', once: true,
      onEnter: () => {
        const p = { v: 50 };
        gsap.timeline()
          .to(p, { v: 28, duration: 0.6, ease: 'power2.inOut', onUpdate: () => setPos(p.v) })
          .to(p, { v: 64, duration: 0.8, ease: 'power2.inOut', onUpdate: () => setPos(p.v) })
          .to(p, { v: 50, duration: 0.5, ease: 'power2.out', onUpdate: () => setPos(p.v) });
      },
    });
  }

  /* ---------- Marquee: duplicate the list for a seamless loop ---------- */
  const mq = $('[data-marquee]');
  if (mq && !reduced) {
    const clone = mq.firstElementChild.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    $$('img', clone).forEach((i) => { i.alt = ''; });
    mq.appendChild(clone);
  }

  /* ---------- Video modal ---------- */
  const vm = $('[data-vm]');
  const vmFrame = $('[data-vm-frame]');
  let vOpener = null;
  $$('[data-video]').forEach((btn) => btn.addEventListener('click', () => {
    vOpener = btn;
    const label = btn.querySelector('.vcard__label');
    vmFrame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(btn.dataset.video)}?autoplay=1&rel=0&modestbranding=1" title="${label ? label.textContent : 'Video'}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    vm.showModal();
    lockScroll(true);
  }));
  $('[data-vm-close]').addEventListener('click', () => vm.close());
  vm.addEventListener('click', (e) => { if (e.target === vm) vm.close(); });
  vm.addEventListener('close', () => { vmFrame.innerHTML = ''; lockScroll(false); vOpener && vOpener.focus(); });

  /* ---------- Contact form: validates, then opens an email draft ---------- */
  const form = $('[data-form]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach((el) => {
      const field = el.closest('.field');
      const bad = !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value));
      field.classList.toggle('has-error', bad);
      field.querySelector('.field__err').hidden = !bad;
      el.setAttribute('aria-invalid', String(bad));
      if (bad && ok) { el.focus(); ok = false; }
    });
    if (!ok) return;
    const d = Object.fromEntries(new FormData(form));
    const body = [
      `Name: ${d.name}`, `Email: ${d.email}`, d.phone ? `Phone: ${d.phone}` : null,
      `Project type: ${d.type}`, '', d.message,
    ].filter((l) => l !== null).join('\n');
    const subject = `New project inquiry: ${d.type}`;
    window.location.href = `mailto:info@aetalleycms.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('.form__ok', form).hidden = false;
  });

  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  if (hasGsap) window.addEventListener('load', () => ScrollTrigger.refresh());
})();
