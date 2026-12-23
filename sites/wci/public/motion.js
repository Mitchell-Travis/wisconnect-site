(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  let headerFrame = 0;
  const updateHeader = () => {
    headerFrame = 0;
    header.dataset.scrolled = String(window.scrollY > 40);
  };
  const scheduleHeader = () => {
    if (!headerFrame) headerFrame = requestAnimationFrame(updateHeader);
  };
  window.addEventListener('scroll', scheduleHeader, { passive: true });
  updateHeader();

  // Native anchors and document scrolling remain available without JavaScript.
  const navLinks = [...document.querySelectorAll('nav a')];
  const sections = navLinks.map(link => document.querySelector(link.hash));
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        navLinks.forEach(link => {
          if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
    }, { rootMargin: '-20% 0px -55% 0px', threshold: 0 });
    sections.forEach(section => navObserver.observe(section));
  }

  if (!window.gsap || !window.ScrollTrigger) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Split words in place once. Original whitespace and semantic heading text stay intact.
  const splitWords = element => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const words = [];
    for (const textNode of nodes) {
      const fragment = document.createDocumentFragment();
      for (const part of textNode.textContent.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) fragment.append(document.createTextNode(part));
        else {
          const mask = document.createElement('span');
          const word = document.createElement('span');
          mask.className = 'word-mask';
          word.className = 'word-inner';
          word.textContent = part;
          mask.append(word);
          fragment.append(mask);
          words.push(word);
        }
      }
      textNode.replaceWith(fragment);
    }
    return words;
  };

  const headingWords = new Map();
  document.querySelectorAll('h1 .hero-line, h2').forEach(heading => headingWords.set(heading, splitWords(heading)));
  const definition = document.querySelector('.definition');
  const definitionWords = splitWords(definition);
  const mm = gsap.matchMedia();
  let intro;

  const ready = document.fonts?.ready || Promise.resolve();
  ready.then(() => {
    mm.add({
      motion: '(prefers-reduced-motion: no-preference)',
      desktop: '(min-width: 1101px)',
    }, context => {
      if (!context.conditions.motion) return;
      const entrances = new Map();
      const hero = document.querySelector('.hero');
      const heroImage = hero.querySelector('.hero-image-mask');
      const heroPhoto = heroImage.querySelector('img');
      const heroWords = [...hero.querySelectorAll('.word-inner')];
      const supporting = hero.querySelectorAll('.hero-kicker, .hero-side-note, .hero-copy, .hero-image figcaption, .hero-bottom');
      const isAtTop = !window.location.hash && window.scrollY < 60;
      if (isAtTop) {
        intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
        intro.from(heroWords, { yPercent: 115, duration: 1.1, stagger: .055, clearProps: 'transform' }, 0)
          .from(heroImage, { scale: .93, autoAlpha: 0, duration: 1.15, clearProps: 'transform,opacity,visibility' }, .12)
          .from(supporting, { y: 16, autoAlpha: 0, duration: .75, stagger: .07, clearProps: 'transform,opacity,visibility' }, .38);
      }

      // The image drifts within its existing frame; no scroll interception or extra pin distance.
      gsap.fromTo(heroPhoto, { scale: 1.08, yPercent: 0 }, {
        scale: 1, yPercent: 3, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .65 },
      });

      const upcoming = element => element.getBoundingClientRect().top > window.innerHeight * .88;
      const trigger = element => ({ trigger: element, start: 'clamp(top 88%)', once: true });
      for (const [heading, words] of headingWords) {
        if (heading.closest('.hero') || !upcoming(heading)) continue;
        entrances.set(heading, gsap.from(words, {
          yPercent: 112, duration: .85, stagger: .045, ease: 'power3.out',
          scrollTrigger: trigger(heading), clearProps: 'transform',
        }));
      }

      // A quiet reading reveal, with a readable starting contrast throughout.
      if (upcoming(definition)) {
        gsap.fromTo(definitionWords, { color: '#8a8191' }, {
          color: '#29232e', stagger: .12, ease: 'none',
          scrollTrigger: { trigger: definition, start: 'clamp(top 82%)', end: 'bottom 42%', scrub: .6 },
        });
      }

      const copy = document.querySelectorAll('.introduction .eyebrow, .section-heading p, .capital-copy > p, .capital-copy .text-link, .land-note > p, .image-note, .community-endnote > p, .plans-heading p, .contact-inner p, .contact-inner .button, .project-list > div, .pillar-links a');
      copy.forEach(element => {
        if (!upcoming(element)) return;
        entrances.set(element, gsap.from(element, {
          // Opacity keeps offscreen links in the tab order. The focus handler
          // finishes their entrance synchronously before keyboard interaction.
          y: 24, opacity: 0, duration: .8, ease: 'power2.out',
          scrollTrigger: trigger(element), clearProps: 'transform,opacity,visibility',
        }));
      });

      document.querySelectorAll('.land-images figure, .capital-image, .community-gallery figure, .community-endnote figure').forEach(figure => {
        if (!upcoming(figure)) return;
        // The whole figure moves together so image captions stay paired with their source.
        entrances.set(figure, gsap.from(figure, {
          y: context.conditions.desktop ? 70 : 34, autoAlpha: 0, duration: 1.15,
          ease: 'power3.out', scrollTrigger: trigger(figure),
          clearProps: 'transform,opacity,visibility',
        }));
      });

      // Desktop has room for restrained counter-motion between the staggered photographs.
      if (context.conditions.desktop) {
        document.querySelectorAll('.land-images, .community-gallery').forEach(group => {
          const image = group.querySelector('figure:last-child img');
          gsap.fromTo(image, { scale: 1.025 }, {
            scale: 1, ease: 'none',
            scrollTrigger: { trigger: group, start: 'top bottom', end: 'bottom top', scrub: .8 },
          });
        });
      }

      const finishIntro = () => intro?.progress(1);
      const revealFocus = event => {
        finishIntro();
        for (const [element, animation] of entrances) {
          if (element.contains(event.target)) animation.progress(1);
        }
      };
      const finishForAnchor = event => {
        const anchor = event.target.closest('a[href^="#"]');
        if (!anchor) return;
        finishIntro();
        const destination = document.querySelector(anchor.hash);
        for (const [element, animation] of entrances) {
          if (destination?.contains(element)) animation.progress(1);
        }
      };
      document.addEventListener('focusin', revealFocus);
      document.addEventListener('click', finishForAnchor);
      window.addEventListener('scroll', finishIntro, { once: true, passive: true });
      ScrollTrigger.refresh();
      return () => {
        document.removeEventListener('focusin', revealFocus);
        document.removeEventListener('click', finishForAnchor);
        window.removeEventListener('scroll', finishIntro);
      };
    });
    // Images reserve their space with intrinsic dimensions. Refreshing on every
    // lazy image load would interrupt the browser's native smooth anchor scroll.
    // A direct link may arrive before fonts resolve, so align it once afterward.
    if (window.location.hash) {
      const destination = document.getElementById(window.location.hash.slice(1));
      if (destination) requestAnimationFrame(() => {
        requestAnimationFrame(() => destination.scrollIntoView({ behavior: 'instant', block: 'start' }));
      });
    }
  });
})();
