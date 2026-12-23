'use client';

import { useEffect, useState, type RefObject } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Entrances own only static content. The hero, pinned chapters, portrait rail,
// dialogs and changing directory results keep their own animation controllers.
export function useHomepageMotion(ref: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useGSAP(() => {
    const root = ref.current;
    if (!root || reduced !== false) return;
    const entrances = new Map<HTMLElement, gsap.core.Animation>();
    const excluded = '#top, dialog, [hidden], #about, #member-stories, #what-we-do, #global-reach';
    const faq = root.querySelector<HTMLElement>('[data-home-closing] > #faq');
    const invitation = root.querySelector<HTMLElement>('[data-home-closing] > #join');
    const invitationSurface = invitation?.querySelector<HTMLElement>('[data-invitation-surface]');
    const closingDistance = () => Math.max(0, Math.min(window.innerHeight - 76, invitation?.offsetHeight ?? 0));
    const upcoming = (element: HTMLElement) => !element.closest(excluded)
      && element.getClientRects().length > 0
      && element.getBoundingClientRect().top > window.innerHeight * .9;
    const select = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(upcoming);
    const trigger = (element: HTMLElement) => {
      if (!faq || !invitation?.contains(element)) return { trigger: element, start: 'clamp(top 90%)', once: true };
      // The FAQ uncovers the invitation from the bottom up. Use its moving
      // edge for the entrances so the artwork isn't blank during the lift.
      return { trigger: faq, once: true, start: () => {
        let offset = 0;
        for (let node: HTMLElement | null = element; node && node !== invitation; node = node.offsetParent as HTMLElement | null) offset += node.offsetTop;
        const revealAt = window.innerHeight - closingDistance() + offset + Math.min(element.offsetHeight, 120);
        return `clamp(bottom ${Math.min(revealAt, window.innerHeight * .9 - Math.max(0, offset - closingDistance()))}px)`;
      } };
    };

    const reach = root.querySelector<HTMLElement>('#global-reach');
    const map = reach?.querySelector<HTMLElement>('#impact-map');
    if (reach && map && reach.getBoundingClientRect().top > window.innerHeight * .8) {
      const heading = reach.querySelector('header')!;
      const copy = gsap.timeline({ scrollTrigger: { trigger: heading, start: 'clamp(top 80%)', once: true } });
      copy.from(heading.querySelectorAll('p,h2'), {
        yPercent: 120, duration: .72, stagger: .16, ease: 'power3.out', clearProps: 'transform',
      }).from(heading.querySelector('a'), { opacity: 0, duration: .48, clearProps: 'opacity' }, .53);
      entrances.set(heading, copy);

      const reveal = gsap.timeline({ scrollTrigger: { trigger: map, start: 'clamp(top 86%)', once: true } });
      reveal.fromTo(map.querySelector('img'),
        { clipPath: 'circle(0% at center)' },
        { clipPath: 'circle(110% at center)', duration: 1.9, ease: 'power1.out', clearProps: 'clipPath' },
      ).fromTo(map.querySelectorAll('[data-place]'), { opacity: 0, '--pin-scale': .35 }, {
        opacity: 1, '--pin-scale': 1, duration: .48, stagger: { from: 'center', each: .09 },
        ease: 'back.out(1.5)', clearProps: '--pin-scale,opacity',
      }, .12);
      entrances.set(map, reveal);
    }

    for (const heading of select('h2[data-section-headline], h2[data-motion-headline]')) {
      const readable = heading.innerText.replace(/\s+/g, ' ').trim();
      const split = SplitText.create(heading, { type: 'words', mask: 'words', aria: 'auto' });
      heading.setAttribute('aria-label', readable);
      // Let italic edges and descenders breathe inside each word's reveal mask.
      split.masks.forEach(mask => {
        const style = (mask as HTMLElement).style;
        style.padding = '.12em .06em';
        style.margin = '-.12em -.06em';
      });
      entrances.set(heading, gsap.fromTo(split.words, { yPercent: 105, opacity: .2 }, {
        yPercent: 0, opacity: 1, duration: .65, stagger: .035, ease: 'power2.out',
        scrollTrigger: trigger(heading), clearProps: 'transform,opacity',
      }));
    }

    const copy = new Set(select('[data-section-description], [data-motion-enter], .footer-grid > div, .footer-bottom'));
    // Animate the supporting copy, not a second enclosing heading wrapper.
    for (const group of root.querySelectorAll<HTMLElement>('[data-home-reveal], .section-heading, [data-motion-heading]')) {
      if (group.matches('h2')) continue;
      if (group.querySelector('h2')) {
        group.querySelectorAll<HTMLElement>('p, a').forEach(element => { if (upcoming(element)) copy.add(element); });
      } else if (upcoming(group)) copy.add(group);
    }
    for (const element of copy) {
      // WordReveal already owns the purpose introduction; nested targets would
      // otherwise multiply opacity or hide inputs when focus moves quickly.
      if (element.querySelector('[aria-hidden="true"] [style*="--entrance-delay"]')
        || Array.from(copy).some(parent => parent !== element && parent.contains(element))) continue;
      entrances.set(element, gsap.fromTo(element, { opacity: 0, y: 18 }, {
        opacity: 1, y: 0, duration: .6, ease: 'power2.out',
        scrollTrigger: trigger(element), clearProps: 'opacity,transform',
      }));
    }

    for (const group of root.querySelectorAll<HTMLElement>('[data-motion-stagger]')) {
      const cards = Array.from(group.children).filter((child): child is HTMLElement => child instanceof HTMLElement && upcoming(child));
      // Each card gets a trigger, so stacked mobile rows enter when reached.
      cards.forEach((card, index) => {
        const sameRow = index > 0 && Math.abs(card.offsetTop - cards[index - 1].offsetTop) < 8;
        entrances.set(card, gsap.fromTo(card, { opacity: 0, y: 24 }, {
          opacity: 1, y: 0, duration: .7, delay: sameRow ? Math.min(index * .07, .21) : 0,
          ease: 'power2.out', scrollTrigger: trigger(card), clearProps: 'opacity,transform',
        }));
      });
    }

    for (const media of select('[data-reveal-media]')) {
      if (media.closest('[data-motion-stagger], [data-motion-enter], #business-directory')) continue;
      const timeline = gsap.timeline({ scrollTrigger: trigger(media) });
      timeline.fromTo(media, { clipPath: 'inset(12% 0 0 0)', opacity: 0 }, {
        clipPath: 'inset(0% 0 0 0)', opacity: 1, duration: .85, ease: 'power3.out', clearProps: 'clipPath,opacity',
      });
      const image = media.querySelector('img');
      if (image && !image.style.transform) timeline.fromTo(image, { scale: 1.06 }, {
        scale: 1, duration: 1, ease: 'power2.out', clearProps: 'transform',
      }, 0);
      entrances.set(media, timeline);
    }

    // Keep #join in normal flow so native deep links target its final position.
    // Its inner canvas keeps the reversible reveal behind the FAQ.
    if (faq && invitationSurface) {
      gsap.fromTo(invitationSurface, { y: () => -closingDistance() }, {
        y: 0, ease: 'none',
        scrollTrigger: {
          trigger: faq, start: 'bottom bottom', end: () => '+=' + closingDistance(),
          scrub: true, invalidateOnRefresh: true,
        },
      });
    }

    const revealFocused = (event: FocusEvent) => {
      if (!(event.target instanceof Node)) return;
      if (faq && event.target instanceof HTMLElement && invitation?.contains(event.target)
        && event.target.matches(':focus-visible') && faq.getBoundingClientRect().bottom > event.target.getBoundingClientRect().top) {
        window.scrollBy({ top: faq.getBoundingClientRect().bottom - 76, behavior: 'instant' });
      }
      for (const [element, animation] of entrances) {
        if (element.contains(event.target)) animation.totalProgress(1);
      }
    };
    root.addEventListener('focusin', revealFocused);
    // Card expansion, FAQ answers and directory filters move later sections.
    // Refresh geometry without restarting entrances or creating more tweens.
    let frame = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    resize.observe(root);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      root.removeEventListener('focusin', revealFocused);
    };
  }, { scope: ref, dependencies: [reduced], revertOnUpdate: true });
  return reduced;
}
