'use client';

import { useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useHomepageMotion } from '../homepage-motion';

gsap.registerPlugin(useGSAP);

export function StorefrontMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useHomepageMotion(root);
  useGSAP(() => {
    const element = root.current;
    if (!element || reduced !== false || location.hash || window.scrollY > 40) return;
    const intro = element.querySelector('[data-store-intro]');
    const photo = element.querySelector('[data-store-media] img');
    const copy = gsap.from(intro?.children ?? [], {
      opacity: 0, y: 24, duration: .8, stagger: .09,
      ease: 'power3.out', clearProps: 'opacity,transform',
    });
    const media = photo ? gsap.from(photo, {
      scale: 1.06, opacity: .3, duration: 1.2,
      ease: 'power2.out', clearProps: 'opacity,transform',
    }) : null;
    const finishForFocus = () => { copy.totalProgress(1); media?.totalProgress(1); };
    element.addEventListener('focusin', finishForFocus);
    return () => element.removeEventListener('focusin', finishForFocus);
  }, { scope: root, dependencies: [reduced], revertOnUpdate: true });
  return <div ref={root}>{children}</div>;
}
