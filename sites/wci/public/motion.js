(() => {
  'use strict';
  const hero = document.querySelector('.hero');
  const header = document.querySelector('.site-header');
  const gallery = document.querySelector('.gallery');
  const track = document.querySelector('.gallery-track');
  const cards = [...track.querySelectorAll('.gallery-card')];
  const previous = document.querySelector('.gallery-prev');
  const next = document.querySelector('.gallery-next');
  const count = document.querySelector('.gallery-count');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menuToggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.site-menu');
  const main = document.querySelector('main');
  const footer = document.querySelector('footer');
  const desktop = window.matchMedia('(min-width: 960px)');
  let menuOpen = false;
  let previousOverflow = '';
  let navFrame = 0;
  header.dataset.enhanced = 'true';
  const updateNavigation = () => {
    navFrame = 0;
    header.dataset.scrolled = String(window.scrollY > (desktop.matches ? 96 : 32));
  };
  const closeMenu = (restoreFocus = false) => {
    if (!menuOpen) return;
    menuOpen = false;
    header.dataset.menuOpen = 'false';
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    menu.hidden = true; menu.inert = true;
    main.inert = false; footer.inert = false;
    document.documentElement.style.overflow = previousOverflow;
    if (restoreFocus) {
      (menuToggle.getClientRects().length ? menuToggle : header.querySelector('.brand')).focus({ preventScroll: true });
    }
  };
  menuToggle.addEventListener('click', () => {
    if (menuOpen) return closeMenu(true);
    menuOpen = true;
    previousOverflow = document.documentElement.style.overflow;
    header.dataset.menuOpen = 'true';
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close navigation');
    menu.hidden = false; menu.inert = false;
    main.inert = true; footer.inert = true;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => menu.querySelector('a').focus({ preventScroll: true }));
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  header.addEventListener('keydown', event => {
    if (!menuOpen) return;
    if (event.key === 'Escape') { event.preventDefault(); closeMenu(true); }
    if (event.key === 'Tab') {
      const items = [...header.querySelectorAll('a[href],button:not(:disabled)')].filter(element => element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden' && !element.closest('[inert]'));
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('scroll', () => { if (!navFrame) navFrame = requestAnimationFrame(updateNavigation); }, { passive: true });
  desktop.addEventListener('change', () => { closeMenu(true); updateNavigation(); });
  updateNavigation();

  const currentCard = () => {
    const maximum = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft <= 2) return 0;
    if (maximum - track.scrollLeft <= 2) return cards.length - 1;
    const center = track.getBoundingClientRect().left + track.clientWidth / 2;
    return cards.reduce((best, card, index) => {
      const box = card.getBoundingClientRect();
      const current = Math.abs(box.left + box.width / 2 - center);
      const bestBox = cards[best].getBoundingClientRect();
      return current < Math.abs(bestBox.left + bestBox.width / 2 - center) ? index : best;
    }, 0);
  };
  const updateGallery = () => {
    const index = currentCard();
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    previous.disabled = index === 0;
    next.disabled = index === cards.length - 1;
  };
  const moveGallery = direction => {
    const index = Math.max(0, Math.min(cards.length - 1, currentCard() + direction));
    const box = cards[index].getBoundingClientRect();
    const left = track.scrollLeft + box.left - track.getBoundingClientRect().left - (track.clientWidth - box.width) / 2;
    track.scrollTo({ left, behavior: reduced.matches ? 'instant' : 'smooth' });
  };
  gallery.dataset.enhanced = 'true';
  previous.addEventListener('click', () => moveGallery(-1));
  next.addEventListener('click', () => moveGallery(1));
  track.addEventListener('scroll', updateGallery, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    moveGallery(event.key === 'ArrowLeft' ? -1 : 1);
  });
  window.addEventListener('resize', updateGallery);
  updateGallery();

  const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-20% 0px -55% 0px', threshold: 0 });
    navLinks.forEach(link => observer.observe(document.querySelector(link.hash)));
  }

  if (!window.gsap || !window.ScrollTrigger) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const split = element => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const words = [];
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) fragment.append(document.createTextNode(part));
        else {
          const mask = document.createElement('span');
          const word = document.createElement('span');
          mask.className = 'word-mask'; word.className = 'word-inner'; word.textContent = part;
          mask.append(word); fragment.append(mask); words.push(word);
        }
      });
      node.replaceWith(fragment);
    });
    return words;
  };
  const headings = new Map();
  document.querySelectorAll('h1,h2').forEach(heading => headings.set(heading, split(heading)));
  const mm = gsap.matchMedia();
  const ready = document.fonts?.ready || Promise.resolve();
  ready.then(() => {
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 1101px)' }, context => {
      if (!context.conditions.motion) return;
      const entrances = new Map();
      const headline = hero.querySelector('h1');
      let entrance;
      if (!location.hash && scrollY < 60 && performance.now() < 2500) {
        entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });
        entrance.from(headings.get(headline), { yPercent: 112, duration: 1.2, stagger: .065, clearProps: 'transform' }, 0)
          .from('.hero-kicker, .hero-description, .hero-actions, .hero-location, .hero-photo', { y: 18, opacity: 0, duration: .9, stagger: .1, clearProps: 'transform,opacity' }, .35);
      }
      gsap.fromTo('.hero-photo img', { scale: 1.025 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .7 },
      });
      const upcoming = element => element.getBoundingClientRect().top > innerHeight * .9;
      const trigger = element => ({ trigger: element, start: 'clamp(top 88%)', once: true });
      headings.forEach((words, heading) => {
        if (heading === headline || !upcoming(heading)) return;
        entrances.set(heading, gsap.from(words, { yPercent: 110, duration: 1, stagger: .055,
          ease: 'power3.out', scrollTrigger: trigger(heading), clearProps: 'transform' }));
      });
      document.querySelectorAll('.intro-copy, .land-copy > p, .vision-copy > p, .project-scale, .capital-copy > p, .capital-copy > a, .capital-footnote, .communities-heading > p, .plans-heading > p, .project-list > div, .contact-copy, .contact-cta, .pillar-links a').forEach(element => {
        if (!upcoming(element)) return;
        entrances.set(element, gsap.from(element, { y: 26, opacity: 0, duration: .85, ease: 'power2.out',
          scrollTrigger: trigger(element), clearProps: 'transform,opacity' }));
      });
      document.querySelectorAll('.media-enter').forEach(figure => {
        if (!upcoming(figure)) return;
        const image = figure.querySelector('img');
        const reveal = gsap.timeline({ scrollTrigger: trigger(figure) });
        reveal.from(figure, { y: 48, opacity: 0, duration: 1.15, ease: 'power3.out', clearProps: 'transform,opacity' }, 0)
          .from(image, { scale: 1.06, duration: 1.5, ease: 'power2.out', clearProps: 'transform' }, 0);
        entrances.set(figure, reveal);
      });
      const finishIntro = () => entrance?.progress(1);
      const onFocus = event => {
        finishIntro();
        entrances.forEach((animation, element) => { if (element.contains(event.target)) animation.progress(1); });
      };
      const onAnchor = event => {
        const anchor = event.target.closest('a[href^="#"]');
        if (!anchor) return;
        finishIntro();
        const target = document.getElementById(anchor.hash.slice(1));
        entrances.forEach((animation, element) => { if (target?.contains(element)) animation.progress(1); });
      };
      document.addEventListener('focusin', onFocus);
      document.addEventListener('click', onAnchor);
      window.addEventListener('scroll', finishIntro, { once: true, passive: true });
      ScrollTrigger.refresh();
      return () => {
        document.removeEventListener('focusin', onFocus);
        document.removeEventListener('click', onAnchor);
        window.removeEventListener('scroll', finishIntro);
      };
    });
    // Intrinsic image dimensions reserve layout. Lazy-load refreshes must not interrupt native anchor scrolling.
    if (location.hash) {
      const destination = document.getElementById(location.hash.slice(1));
      if (destination) requestAnimationFrame(() => requestAnimationFrame(() => destination.scrollIntoView({ behavior: 'instant', block: 'start' })));
    }
  });
})();
