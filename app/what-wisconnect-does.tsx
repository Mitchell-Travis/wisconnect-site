'use client';

import Icon from "./site-icon";

import { useRef, useState, type PointerEvent } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Link from 'next/link';
import { assetPath } from './assets';
import styles from './what-wisconnect-does.module.css';
import { supportAreas as areas } from './support-areas';
import { MARKETPLACE_ORIGIN } from './site-links';

gsap.registerPlugin(useGSAP);

function SupportVisual({ index }: { index: number }) {
  const areaId = areas[index].id;
  const image = <img
      src={assetPath(`wisconnect-${areaId}-mockup-960.avif`)}
      srcSet={`${assetPath(`wisconnect-${areaId}-mockup-480.avif`)} 480w, ${assetPath(`wisconnect-${areaId}-mockup-960.avif`)} 960w, ${assetPath(`wisconnect-${areaId}-mockup-1374.avif`)} 1374w`}
      sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 959px) calc(34.6vw - 16.608px), (max-width: 1400px) calc(34.6vw - 33.216px), 452px"
      alt="" width="1374" height="1145" loading="lazy" decoding="async"
    />;
  return areaId === 'marketplace'
    ? <Link href={areas[index].href} target="_blank" rel="noopener noreferrer" className={styles.composition} aria-label="Preview the marketplace">{image}</Link>
    : <div className={styles.composition}>{image}</div>;
}

export function WhatWisConnectDoes() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(0);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const section = root.current;
      if (!section) return;
      // IntersectionObserver follows accordion layout changes without cached
      // scroll positions. Each paused tween is owned by this GSAP context.
      const reveals = new Map<Element, gsap.core.Tween[]>();
      section.querySelectorAll<HTMLElement>('[data-support-entrance]').forEach(group => {
        const tweens: gsap.core.Tween[] = [];
        const titles = group.querySelectorAll('[data-support-rise]');
        const lines = group.querySelectorAll('[data-support-line]');
        const lifts = group.querySelectorAll('[data-support-lift]');
        if (titles.length) tweens.push(gsap.fromTo(titles,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: .8, stagger: .08, ease: 'power3.out', paused: true, clearProps: 'transform,opacity' }));
        if (lines.length) tweens.push(gsap.fromTo(lines,
          { scaleX: 0 },
          { scaleX: 1, duration: .85, ease: 'power3.inOut', paused: true, clearProps: 'transform' }));
        if (lifts.length) tweens.push(gsap.fromTo(lifts,
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: .7, stagger: .1, ease: 'power3.out', paused: true, clearProps: 'transform,opacity' }));
        reveals.set(group, tweens);
      });
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting || entry.intersectionRect.height <= 0) return;
          reveals.get(entry.target)?.forEach(tween => tween.play());
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
      reveals.forEach((_, group) => observer.observe(group));
      const showFocused = (event: FocusEvent) => {
        if (!(event.target instanceof Element)) return;
        // Finish all containing groups before exposing a keyboard focus ring.
        reveals.forEach((tweens, group) => {
          if (group.contains(event.target as Element)) {
            tweens.forEach(tween => tween.progress(1));
            observer.unobserve(group);
          }
        });
      };
      section.addEventListener('focusin', showFocused);
      return () => { observer.disconnect(); section.removeEventListener('focusin', showFocused); };
    });
    return () => media.revert();
  }, { scope: root });

  useGSAP(() => {
    if (active === null) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(`[data-support-copy="${active}"]`, { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out', clearProps: 'opacity,visibility,transform' });
    });
    return () => media.revert();
  }, { scope: root, dependencies: [active], revertOnUpdate: true });

  const preview = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)').matches) return;
    // Do not hide a link while someone is using it by keyboard.
    if (!root.current?.querySelector('[data-support-detail]:focus-within')) setActive(index);
  };

  return <section ref={root} id="what-we-do" data-divider="background" className={styles.section} aria-labelledby="what-we-do-title">
    <div className={styles.inner} data-content-rail>
      <header className={styles.heading} data-home-reveal>
        <div data-support-entrance><p data-support-lift data-type="eyebrow" className={styles.eyebrow}>What we make possible</p>
        <h2 id="what-we-do-title" data-section-headline><span className={styles.titleMask}><span data-support-rise>More possibility.</span></span><span className={styles.titleMask}><em data-support-rise>Less doing it alone.</em></span></h2></div>
        <div className={styles.intro} data-support-entrance><p data-support-lift data-section-description>Practical support for the business you’re building and the community you’re sustaining. A shared vision for what comes next.</p><div data-support-lift><Link data-ui="button" className={styles.cta} href="/contact">Let’s talk <Icon kind="arrow" size={16}/></Link></div></div>
      </header>
      <div className={styles.solutions}>
          {areas.map((area,index)=><article key={area.name} className={styles.item} data-active={active===index}>
            <div className={styles.visual} inert={active!==index}><SupportVisual index={index}/></div>
            <div className={styles.content}>
            <h3 className={styles.itemHeading} data-support-entrance><span className={styles.divider} data-support-line aria-hidden="true"/><button id={`support-trigger-${index}`} type="button" aria-expanded={active===index} aria-controls={`support-detail-${index}`}
              onPointerMove={event=>preview(event,index)}
              onClick={event=>{
                const mouseClick=event.detail>0&&window.matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)').matches;
                setActive(current=>mouseClick?index:current===index?null:index);
              }}>
              <span className={styles.titleMask}><span data-support-rise>{area.name}</span></span><span className={styles.titleMask} aria-hidden="true"><span data-support-rise><span className={styles.toggleIcon}><Icon kind="arrow" size={28}/></span></span></span>
            </button></h3>
            <div id={`support-detail-${index}`} data-support-detail className={styles.detail} role="region" aria-labelledby={`support-trigger-${index}`} aria-hidden={active!==index} inert={active!==index}>
              <div className={styles.detailClip}><div className={styles.detailBody}>
              <div className={styles.mobileVisual}><SupportVisual index={index}/></div>
              <div data-support-copy={index}>
              <p data-type="body" className={styles.description}>{area.description}</p>
              {area.points.length>0&&<ul>{area.points.map(point=><li key={point}>{point}</li>)}</ul>}
              <div data-support-entrance><div data-support-lift><Link data-ui="link" className={styles.detailLink} href={area.href} target={area.href.startsWith(MARKETPLACE_ORIGIN) ? "_blank" : undefined} rel={area.href.startsWith(MARKETPLACE_ORIGIN) ? "noopener noreferrer" : undefined}>{area.action} <Icon kind="arrow" size={18}/></Link></div></div>
              </div>
              </div></div>
            </div>
            </div>
          </article>)}
      </div>
    </div>
  </section>;
}
