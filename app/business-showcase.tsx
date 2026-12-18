'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { assetPath } from './assets';
import type { PublicBusiness } from './businesses';
import { memberProfiles } from './member-profiles';
import styles from './business-showcase.module.css';

export const featuredBusinessIds = ['momentum', 'ilava', 'bdavis', 'bunnyland', 'exquisite-catering'];

type ShowcaseProps = {
  businesses: PublicBusiness[];
  returnBusiness: string | null;
  renderImage: (business: PublicBusiness) => ReactNode;
  onExplore: (business: PublicBusiness, source: HTMLAnchorElement, featuredId: string) => void;
};

export function BusinessShowcase({businesses, returnBusiness, renderImage, onExplore}: ShowcaseProps) {
  const featured = featuredBusinessIds.flatMap(id => businesses.find(b => b.id === id) ?? []);
  const count = featured.length;
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reduced, setReduced] = useState(true);
  const [mode, setMode] = useState<'auto' | 'step' | 'jump'>('auto');
  const root = useRef<HTMLDivElement>(null);
  const pointer = useRef<{x:number; y:number} | null>(null);
  const focusFirst = useRef(false);
  const swiped = useRef(false);
  const current = active % Math.max(1, count);
  const returnIndex = featured.findIndex(item => item.id === returnBusiness);
  const autoplay = mode === 'auto' && !reduced && !hovered && !focused && inView && pageVisible && count > 1;

  useLayoutEffect(() => {
    if (returnIndex >= 0) {
      setMode('jump');
      setActive(returnIndex);
    }
  }, [returnIndex]);

  useLayoutEffect(() => {
    if (focusFirst.current) root.current?.querySelector<HTMLAnchorElement>('[data-offset="0"]')?.focus({preventScroll:true});
    focusFirst.current = false;
  }, [current]);

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    const visibility = () => setPageVisible(!document.hidden);
    update();
    visibility();
    query.addEventListener('change', update);
    document.addEventListener('visibilitychange', visibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= .5), {threshold:.5});
    if (root.current) observer.observe(root.current);
    return () => {
      query.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', visibility);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    const timer = setTimeout(() => setActive((current + 1) % count), 6000);
    return () => clearTimeout(timer);
  }, [autoplay, current, count]);

  if (!count) return null;
  const select = (index: number) => {
    const next = (index + count) % count;
    const distance = Math.abs(next - current);
    // Only neighbors slide. Jumping across the list would move cards through each other.
    setMode(distance === 1 || distance === count - 1 ? 'step' : 'jump');
    setActive(next);
  };

  // The previous card sits to the left, peeking into view on phones.
  const cards = featured.slice(current).concat(featured.slice(0, current));

  return <div id="business-showcase" ref={root} className={styles.showcase} role="region" aria-roledescription="carousel" aria-label="Featured businesses"
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }}
    onPointerLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)}
    onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
    <div className={styles.stage} data-count={count} data-mode={mode}
      onClickCapture={event => {
        if (swiped.current && event.detail > 0) {
          event.preventDefault();
          event.stopPropagation();
        }
        swiped.current = false;
      }}
      onKeyDown={event => {
        if (count < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        event.preventDefault();
        focusFirst.current = true;
        select(current + (event.key === 'ArrowRight' ? 1 : -1));
      }}
      onPointerDown={event => {
        swiped.current = false;
        if (!event.isPrimary || event.button !== 0) return;
        if (event.pointerType === 'mouse' && !matchMedia('(max-width: 760px)').matches) return;
        pointer.current = {x:event.clientX, y:event.clientY};
        (event.target as Element).setPointerCapture(event.pointerId);
      }}
      onDragStart={event => { if (pointer.current) event.preventDefault(); }}
      onPointerCancel={() => { pointer.current = null; }}
      onPointerUp={event => {
        const start = pointer.current;
        pointer.current = null;
        if (!start || count < 2) return;
        const dx = event.clientX - start.x;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
          event.preventDefault();
          // A swipe can also dispatch a click on the link under the finger.
          swiped.current = true;
          select(current + (dx < 0 ? 1 : -1));
        }
      }}>
      {cards.map((business, index) => {
        const member = memberProfiles.find(person => person.name === business.profile);
        const offset = count >= 5 && index === count - 1 ? -1 : index;
        return <Link id={`showcase-business-${business.id}`} key={business.id} className={styles.card}
          href={`/businesses/${business.id}/`} data-offset={offset} data-business={business.id}
          aria-label={`Explore ${business.name}, ${business.sector}, ${business.location}${member ? ', ' + member.name : ''}`}
          onClick={event => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
              onExplore(business, event.currentTarget, featured[current].id);
            }
          }}>
          <span className={styles.picture} data-business-image>{renderImage(business)}</span>
          <span className={styles.caption}>
            {member && <span className={styles.avatar}>
              <img src={assetPath(member.image+'-studio-320.webp')} alt={member.name} width="52" height="52" loading="lazy"/>
            </span>}
            <span className={styles.identity}>
              <strong>{business.id === 'bunnyland' ? 'Bunnyland' : business.name}</strong>
              <span>{business.sector}</span>
            </span>
          </span>
        </Link>;
      })}
    </div>
    {count > 1 && <div className={styles.picker} role="group" aria-label="Choose a featured business">
      {featured.map((business,index) => <button key={business.id} type="button" aria-label={business.name} title={business.name}
        aria-pressed={index === current} onClick={() => select(index)}/>)}
      <span className="sr-only" aria-live={autoplay ? 'off' : 'polite'}>{featured[current].name}, {current + 1} of {count}</span>
    </div>}
  </div>;
}
