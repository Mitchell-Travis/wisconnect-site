'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { getBusinessReturn } from '../business-return';
import { useHomepageMotion } from '../homepage-motion';
import styles from './page.module.css';

export function MarketplaceMotion({ children }: { children: ReactNode }) {
  const market = useRef<HTMLDivElement>(null);
  const reduced = useHomepageMotion(market);

  useLayoutEffect(() => {
    const target = market.current?.querySelector<HTMLElement>('section:target');
    if (!target || getBusinessReturn()) return;
    // A cold load can start a smooth anchor scroll using fallback font metrics.
    // Align once with the final layout unless the visitor has already moved on.
    const controller = new AbortController();
    const cancel = () => controller.abort();
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(event, cancel, { once: true, passive: true, signal: controller.signal });
    }
    document.fonts.ready.then(() => {
      if (!controller.signal.aborted && target.matches(':target')) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
      cancel();
    });
    return cancel;
  }, []);

  useLayoutEffect(() => {
    const root = market.current;
    if (!root || reduced) return;
    // Skip only the timed intro on early interaction, deep links and storefront
    // returns. The spotlight's scroll timeline and product filters stay live.
    const finishIntro = () => {
      const header = root.closest('[data-home-system]')?.querySelector('header');
      const opening = root.querySelectorAll(':scope > img, :scope > nav, #marketplace');
      const animations = Array.from(opening).flatMap(element => element.getAnimations({ subtree: true }));
      if (header) animations.push(...header.getAnimations());
      for (const animation of animations) {
        if (animation instanceof CSSAnimation && animation.timeline === document.timeline) animation.finish();
      }
    };
    if (window.scrollY || location.hash || root.contains(document.activeElement)) {
      finishIntro();
      return;
    }
    window.addEventListener('scroll', finishIntro, { once: true, passive: true });
    root.addEventListener('focusin', finishIntro, { once: true });
    return () => {
      window.removeEventListener('scroll', finishIntro);
      root.removeEventListener('focusin', finishIntro);
    };
  }, [reduced]);

  return <div ref={market} className={styles.market} data-home-type>{children}</div>;
}
