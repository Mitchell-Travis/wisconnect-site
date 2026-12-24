'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { assetPath } from '../assets';
import Icon from '../site-icon';
import type { MarketplaceCollection } from './marketplace-collections';
import market from './page.module.css';
import styles from './marketplace-hero.module.css';

const photographs: Record<string, { file: string; mobile?: string; position: string; mobilePosition: string; width: number; height: number }> = {
  ilava: { file: 'ilava-chicago-fashion-week-cover-1400.webp', mobile: 'ig-rahel-studio-1280.webp', position: '50% 42%', mobilePosition: '50% 0%', width: 1400, height: 603 },
  momentum: { file: 'ig-momentum-latte-1280.webp', position: '50% 55%', mobilePosition: '50% 50%', width: 1280, height: 1701 },
  'exquisite-catering': { file: 'ig-tiffany-kitchen-1280.webp', position: '50% 18%', mobilePosition: '50% 18%', width: 1280, height: 1280 },
  bdavis: { file: 'bdavis-group-1400.webp', position: '50% 50%', mobilePosition: '52% 40%', width: 1400, height: 665 },
};

export function MarketplaceHero({ collections }: { collections: MarketplaceCollection[] }) {
  const [slide, setSlide] = useState(0);
  const [reduced, setReduced] = useState(true);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const selectionRequest = useRef(0);
  const store = collections[slide];

  const selectBusiness = async (index: number) => {
    const request = ++selectionRequest.current;
    const image = root.current?.querySelectorAll<HTMLImageElement>('picture img')[index];
    if (!image) return;
    setPending(index);
    try {
      if (!image.complete || !image.naturalWidth) await image.decode();
      if (request === selectionRequest.current && image.naturalWidth) setSlide(index);
    } catch { /* Keep the current photograph visible if the next image fails. */ }
    finally { if (request === selectionRequest.current) setPending(null); }
  };

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener('change', update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .2), { threshold: .2 });
    if (root.current) observer.observe(root.current);
    return () => { preference.removeEventListener('change', update); observer.disconnect(); selectionRequest.current += 1; };
  }, []);

  useEffect(() => {
    if (reduced || focused || hovered || !visible) return;
    const timer = window.setInterval(() => {
      if (document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('dialog[open]')) return;
      const next = (slide + 1) % collections.length;
      const image = root.current?.querySelectorAll<HTMLImageElement>('picture img')[next];
      // Keep a fully loaded business in view while the next photograph loads.
      if (image?.complete && image.naturalWidth) setSlide(next);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [collections.length, focused, hovered, reduced, slide, visible]);

  return <div ref={root} className={`${market.spotlight} ${styles.carousel}`} role="region" aria-label="Featured marketplace businesses" aria-roledescription="carousel" data-active-business={store.id}
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)}
    onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
    <a className={styles.feature} href={store.path} data-store={store.id} aria-label={`View ${store.name} storefront`}>
      {collections.map((business, index) => {
        const photo = photographs[business.id];
        return <picture key={business.id} className={styles.photo} data-active={slide === index} aria-hidden="true" style={{ '--photo-position': photo.position, '--mobile-photo-position': photo.mobilePosition } as CSSProperties}>
          {photo.mobile && <source media="(max-width: 640px)" srcSet={assetPath(photo.mobile)}/>}
          <img src={assetPath(photo.file)} alt="" width={photo.width} height={photo.height} fetchPriority={index === 0 ? 'high' : 'low'} decoding="async"/>
        </picture>;
      })}
      <span className={`${market.caption} ${styles.caption}`} data-hero-fade>
        <span className={styles.identity}><strong className={styles.name}>{store.name}</strong><span>{store.label} · {store.founder}</span></span>
        <span className={market.visit}>View storefront <Icon kind="arrow" size={18}/></span>
      </span>
    </a>
    <div className={styles.controls}>
      <div className={styles.businesses} role="group" aria-label="Choose a featured business">{collections.map((business, index) => <button key={business.id} type="button" aria-label={`Show ${business.name}`} aria-pressed={slide === index} aria-busy={pending === index} onClick={() => void selectBusiness(index)}>{business.id === 'exquisite-catering' ? 'Exquisite Catering' : business.name}</button>)}</div>
    </div>
  </div>;
}
