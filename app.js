(() => {
  'use strict';
  document.documentElement.classList.add('js');
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  const header = document.querySelector('.site-header');
  if (header) {
    const updateHeaderHeight = () => document.documentElement.style.setProperty('--site-header-height', `${header.getBoundingClientRect().height}px`);
    updateHeaderHeight();
    if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(header);
  }
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  if (toggle && nav) {
    const mobile = window.matchMedia('(max-width:800px), (max-width:960px) and (max-height:540px) and (pointer:coarse)');
    const dialog = document.createElement('dialog');
    // Row-top coordinates in CSS pixels, measured from the visible viewport.
    const rowPositions = [[667, 60], [750, 99], [812, 140], [844, 163], [932, 230]];
    function alignFirstMenuRow() {
      if (!dialog.open) return;
      const area = dialog.querySelector('.mobile-menu-content');
      const height = dialog.getBoundingClientRect().height;
      let top = rowPositions[0][1];
      for (let i = 1; i < rowPositions.length; i++) {
        const [low, start] = rowPositions[i - 1];
        const [high, end] = rowPositions[i];
        const fraction = Math.max(0, Math.min(1, (height - low) / (high - low)));
        top += fraction * (end - start);
      }
      const space = Math.max(0, top - area.getBoundingClientRect().top);
      area.style.setProperty('--menu-leading-space', space + 'px');
    }
    const rowObserver = new ResizeObserver(alignFirstMenuRow);
    rowObserver.observe(dialog);
    dialog.className = 'mobile-menu';
    dialog.id = 'mobile-menu';
    dialog.setAttribute('aria-label', 'Site menu');
    const bar = document.createElement('div');
    bar.className = 'mobile-menu-bar';
    const logo = document.querySelector('.brand-logo').cloneNode(true);
    const dismiss = document.createElement('button');
    dismiss.className = 'menu-dismiss';
    dismiss.type = 'button';
    dismiss.setAttribute('aria-label', 'Close menu');
    bar.append(logo, dismiss);
    const content = document.createElement('div');
    content.className = 'mobile-menu-content';
    const links = document.createElement('nav');
    links.setAttribute('aria-label', 'Main navigation');
    for (const link of nav.querySelectorAll(':scope > a')) links.append(link.cloneNode(true));
    const booking = header.querySelector('.header-call').cloneNode(true);
    booking.className = 'menu-booking';
    links.append(booking);
    content.append(links);
    const social = header.querySelector('.social-icons');
    if (social) content.append(social.cloneNode(true));
    dialog.append(bar, content);
    dialog.insertAdjacentHTML('beforeend', '<p class="menu-credit"><span>POWERED BY</span> <a href="https://reimagebs.com" target="_blank" rel="noopener noreferrer">REIMAGE</a></p>');
    document.body.append(dialog);

    let scrollPosition = 0;
    function closeMenu() {
      const wasOpen = dialog.open;
      if (dialog.open) dialog.close();
      document.documentElement.classList.remove('menu-open');
      if (wasOpen) {
        toggle.focus({preventScroll:true});
        window.scrollTo({top:scrollPosition,behavior:'instant'});
      }
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }
    function syncMenu() {
      closeMenu();
      toggle.hidden = !mobile.matches && !toggle.hasAttribute('data-menu-always');
      toggle.setAttribute('aria-controls', mobile.matches ? dialog.id : nav.id);
    }
    syncMenu();
    mobile.addEventListener('change', syncMenu);
    toggle.addEventListener('click', event => {
      if (mobile.matches) {
        dialog.classList.toggle('pointer-open', event.detail > 0);
        const rect = toggle.getBoundingClientRect();
        const mark = header.querySelector('.brand-logo').getBoundingClientRect();
        dialog.style.setProperty('--logo-left', mark.left + 'px');
        dialog.style.setProperty('--logo-top', mark.top + 'px');
        dialog.style.setProperty('--logo-width', mark.width + 'px');
        scrollPosition = scrollY;
        dialog.style.setProperty('--close-x', (rect.left + rect.width / 2) + 'px');
        dialog.style.setProperty('--close-y', (rect.top + rect.height / 2) + 'px');
        document.documentElement.classList.add('menu-open');
        dialog.showModal();
        alignFirstMenuRow();
        rowObserver.observe(dialog.querySelector('.mobile-menu-content'), {box: 'border-box'});
        dialog.querySelector('.mobile-menu-content').scrollTop = 0;
        dismiss.focus({preventScroll:true});
        toggle.setAttribute('aria-expanded', 'true');
      } else {
        const open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      }
    });
    dismiss.addEventListener('click', closeMenu);
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeMenu(); });
    dialog.addEventListener('keydown', event => {
      dialog.classList.remove('pointer-open');
      if (event.key !== 'Tab') return;
      const items = dialog.querySelectorAll('a[href], button');
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    });
    dialog.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
    nav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) { closeMenu(); toggle.focus(); }
    });
    document.addEventListener('click', event => {
      if (nav.classList.contains('is-open') && !nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    window.addEventListener('pagehide', closeMenu);
  }
  const config = window.TUFF_CUTS || {};
  document.querySelectorAll('[data-barber]').forEach(link => {
    const barber = config.barbers?.[link.dataset.barber];
    if (!barber?.phone) return;
    const phone = barber.phone.replace(/[^+\d]/g, '');
    if (!/^\+1\d{10}$/.test(phone)) return;
    link.href = `tel:${phone}`;
    link.textContent = `Call ${barber.name} directly`;
    const note = document.querySelector(`[data-contact-note="${link.dataset.barber}"]`);
    if (note) note.textContent = barber.phone;
  });
})();

// Match Amanah’s once-only 18px fade-up and 90ms stagger.
(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const candidates = new Set(document.querySelectorAll([
    '.hero-copy > *', '.hero-equipment', '.cuts-heading', '.cuts-carousel',
    '.visit-grid > div', '.section-heading', '.price-group', '.price-list > p',
    '.price-list > a', '.services-photo', '.owner-visual', '.owner-copy', '.barber-row',
    '.reviews-heading', '.review', '.call-layout > div',
    '.shop-gallery > figure', '.payment-strip', '.payment-heading', '.payment-method',
    '.payment-instructions', '.payment-contact', '.legal-content > *',
    '.landing-intro', '.landing-actions > a', '.landing-details'
  ].join(', ')));
  [
    '.hero-copy', '.visit-grid', '.owner-profile', '.barber-list', '.reviews-list',
    '.call-layout', '.shop-gallery', '.payment-methods', '.landing-actions'
  ].forEach(selector => {
    document.querySelectorAll(selector).forEach(group => {
      [...group.children].forEach((block, index) => {
        if (candidates.has(block)) block.style.setProperty('--reveal-delay', `${(index % 3) * 0.09}s`);
      });
    });
  });
  // Animate each block once, without doubling movement on nested elements.
  const blocks = [...candidates].filter(block => {
    for (let parent = block.parentElement; parent; parent = parent.parentElement) {
      if (candidates.has(parent)) return false;
    }
    return true;
  });
  const reveal = block => {
    block.classList.add('is-revealed');
    observer.unobserve(block);
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target); });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  blocks.forEach(block => {
    // Keep content above restored scroll positions and direct anchors visible.
    if (block.getBoundingClientRect().bottom < 0) return;
    block.classList.add('scroll-reveal');
    observer.observe(block);
  });
  document.addEventListener('focusin', event => {
    const block = event.target.closest('.scroll-reveal');
    if (block) reveal(block);
  });
  reducedMotion.addEventListener('change', event => {
    if (event.matches) { blocks.forEach(reveal); observer.disconnect(); }
  });
})();

(() => {
  const carousel = document.querySelector('.cuts-carousel');
  if (!carousel) return;
  const stage = carousel.querySelector('.cuts-stage');
  const originals = [...stage.querySelectorAll('.cut-slide')];
  const credit = carousel.querySelector('.cut-credit');
  const count = originals.length;
  // Identical copies on both sides allow seamless native scrolling in either direction.
  const copy = slide => {
    const clone = slide.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    return clone;
  };
  const prev = carousel.querySelector('[data-cut-prev]');
  const next = carousel.querySelector('[data-cut-next]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 3, drag, initialized = false;
  const slides = count === 1 ? originals : [...originals.map(copy), ...originals, ...originals.map(copy)];
  stage.replaceChildren(...slides);
  carousel.querySelector('.cut-dots').replaceChildren();
  const dots = originals.map((slide, i) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${i + 1} of ${count}: ${slide.dataset.title}`);
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Show haircut ${i + 1}: ${slide.dataset.title}`);
    button.addEventListener('click', () => goTo(i));
    carousel.querySelector('.cut-dots').append(button);
    return button;
  });
  function cycleWidth() { return slides[count].offsetLeft - slides[0].offsetLeft; }
  function recenter() {
    if (!initialized || count === 1) return;
    const cycle = cycleWidth();
    if (!cycle) return;
    const shift = stage.scrollLeft < cycle ? cycle : stage.scrollLeft >= cycle * 2 ? -cycle : 0;
    if (shift) {
      stage.scrollLeft += shift;
      if (drag) drag.left += shift;
    }
  }
  function update() {
    recenter();
    const center = stage.getBoundingClientRect().left + stage.clientWidth / 2;
    let nearest = Infinity;
    const rectangles = slides.map(slide => slide.getBoundingClientRect());
    slides.forEach((slide, i) => {
      // Measure the untransformed slide, then scale only its portrait.
      const rect = rectangles[i];
      const distance = Math.abs(rect.left + rect.width / 2 - center);
      const emphasis = Math.max(0, 1 - distance / (rect.width + 24));
      slide.style.setProperty('--cut-scale', (.82 + .18 * emphasis).toFixed(4));
      slide.style.setProperty('--cut-opacity', (.7 + .3 * emphasis).toFixed(4));
      if (distance < nearest) { nearest = distance; current = i % count; }
    });
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
    carousel.querySelector('.cut-count').textContent = `${String(current + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
    const barber = originals[current].dataset.barber;
    credit.href = '#' + barber;
    credit.textContent = 'Cut by ' + window.TUFF_CUTS.barbers[barber].name;
    carousel.querySelector('.cut-title').textContent = originals[current].dataset.title;
  }
  function goTo(index, instant = false) {
    if (count === 1) { update(); return; }
    const logical = (index + count) % count;
    const viewport = stage.getBoundingClientRect();
    const screenCenter = viewport.left + stage.clientWidth / 2;
    const candidates = [logical, logical + count, logical + count * 2];
    const target = instant ? slides[logical + count] : candidates.map(i => slides[i]).reduce((best, slide) => {
      const distance = el => Math.abs(el.getBoundingClientRect().left + el.offsetWidth / 2 - screenCenter);
      return distance(slide) < distance(best) ? slide : best;
    });
    const rect = target.getBoundingClientRect();
    const left = stage.scrollLeft + rect.left + rect.width / 2 - screenCenter;
    stage.scrollTo({left, behavior: instant || reduced.matches ? 'instant' : 'smooth'});
    if (!instant) carousel.querySelector('.cut-announcement').textContent = `Haircut ${logical + 1} of ${count}: ${originals[logical].dataset.title}`;
    update();
  }
  carousel.classList.add('is-ready');
  carousel.querySelector('.cuts-controls').hidden = false;
  // Use the same photos and barber assignments in the shop gallery and the profiles.
  for (const profile of document.querySelectorAll('[data-profile-gallery]')) {
    const name = window.TUFF_CUTS.barbers[profile.id].name;
    const gallery = document.createElement('section');
    gallery.className = 'profile-gallery';
    gallery.setAttribute('aria-label', 'Cuts by ' + name);
    const strip = document.createElement('div');
    strip.className = 'profile-cuts';
    strip.id = profile.id + '-photos';
    for (const slide of originals.filter(slide => slide.dataset.barber === profile.id)) {
      const figure = document.createElement('figure');
      const image = slide.querySelector('img').cloneNode();
      image.sizes = '(max-width:700px) 44vw, 148px';
      const caption = document.createElement('figcaption');
      caption.textContent = slide.dataset.title;
      figure.append(image, caption);
      strip.append(figure);
    }
    const controls = document.createElement('div');
    controls.className = 'profile-scroll-controls';
    const hint = document.createElement('span');
    hint.textContent = 'Swipe to see more';
    controls.append(hint);
    const buttons = [prev, next].map((source, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', (i ? 'Next' : 'Previous') + ' photo by ' + name);
      button.setAttribute('aria-controls', strip.id);
      button.append(source.querySelector('svg').cloneNode(true));
      button.addEventListener('click', () => {
        const step = strip.firstElementChild.offsetWidth + parseFloat(getComputedStyle(strip).columnGap);
        strip.scrollBy({left: i ? step : -step, behavior: reduced.matches ? 'instant' : 'smooth'});
      });
      controls.append(button);
      return button;
    });
    function updateControls() {
      const end = strip.scrollWidth - strip.clientWidth;
      controls.hidden = end < 2;
      buttons[0].disabled = strip.scrollLeft <= 1;
      buttons[1].disabled = strip.scrollLeft >= end - 1;
    }
    gallery.append(strip, controls);
    profile.append(gallery);
    strip.addEventListener('scroll', updateControls, {passive:true});
    new ResizeObserver(updateControls).observe(strip);
    updateControls();
  }
  goTo(current, true);
  initialized = true;
  stage.addEventListener('scroll', update, {passive:true});
  stage.addEventListener('scrollend', update);
  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  carousel.addEventListener('keydown', event => {
    const targets = {ArrowRight:current+1, ArrowLeft:current-1, Home:0, End:count-1};
    if (!(event.key in targets)) return;
    event.preventDefault(); goTo(targets[event.key]);
  });
  // Native touch and trackpad scrolling; mouse users can also drag the strip.
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = {x:event.clientX, left:stage.scrollLeft};
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', event => {
    if (drag) stage.scrollLeft = drag.left - (event.clientX - drag.x);
  });
  function endDrag() { drag = null; stage.classList.remove('is-dragging'); }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', endDrag);
  stage.addEventListener('wheel', event => {
    if (event.ctrlKey || count === 1) return;
    if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientWidth : 1);
    event.preventDefault(); stage.scrollLeft += delta; update();
  }, {passive:false});
  new ResizeObserver(() => goTo(current, true)).observe(stage);
})();

// Compact shop shortcuts follow the visitor's vertical scroll direction.
(() => {
  const shopPhone = document.querySelector('a[href^="tel:"]');
  if (!shopPhone) return;

  const call = document.createElement('a');
  call.className = 'floating-call';
  call.href = shopPhone.getAttribute('href');
  call.setAttribute('aria-label', 'Book your cut');
  call.title = 'Book your cut';
  call.hidden = true;
  call.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.79a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.89.34 1.83.57 2.79.69A2 2 0 0 1 22 16.92z"/></svg>';
  document.body.append(call);

  const cashApp = document.createElement('a');
  cashApp.className = 'floating-call floating-cashapp';
  // Exact owner-confirmed destination used by payment.html and landing-page.html.
  cashApp.href = 'https://cash.app/$TuffCutBarbers1?qr=1';
  cashApp.target = '_blank';
  cashApp.rel = 'noopener noreferrer';
  cashApp.setAttribute('aria-label', 'Pay Tuffcuts Barbershop LLC on Cash App, $TuffCutBarbers1 (opens in a new tab)');
  cashApp.title = 'Cash App · $TuffCutBarbers1';
  cashApp.hidden = true;
  cashApp.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 2v20M17 6.5c-1-1-2.6-1.5-5-1.5-3 0-5 1.4-5 3.5s2 3 5 3.5 5 1.4 5 3.5-2 3.5-5 3.5c-2.4 0-4-.5-5-1.5"/></svg>';
  document.body.append(cashApp);
  function setHidden(hidden) {
    call.hidden = hidden;
    cashApp.hidden = hidden;
  }

  // Clamp elastic overscroll so bouncing at either edge does not reverse the button.
  const scrollPosition = () => Math.max(0, Math.min(window.scrollY,
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight)));
  let previousY = scrollPosition();
  let scheduled = false;
  function update() {
    scheduled = false;
    const y = scrollPosition();
    const change = y - previousY;
    if (y <= 80) {
      setHidden(true);
      previousY = y;
    } else if (Math.abs(change) >= 4) {
      setHidden(change < 0);
      previousY = y;
    }
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  window.addEventListener('pageshow', () => {
    previousY = scrollPosition();
    setHidden(true);
  });
})();
