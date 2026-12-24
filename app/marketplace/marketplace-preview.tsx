'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { assetPath } from '../assets';
import { clearBusinessReturn, getBusinessReturn, rememberBusinessReturn } from '../business-return';
import Icon from '../site-icon';
import styles from './page.module.css';

export function MarketplaceNavigation() {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return <nav aria-label="Marketplace" className={styles.navigation}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false); }}
    onKeyDown={event => {
      if (event.key === 'Escape' && expanded) {
        setExpanded(false);
        toggle.current?.focus();
      }
    }}>
    <a href="#marketplace" className={styles.brand}>Marketplace</a>
    <button ref={toggle} type="button" className={styles.menu} aria-expanded={expanded}
      aria-controls="marketplace-links" onClick={() => setExpanded(!expanded)}>
      Marketplace <Icon kind="chevronDown" size={17}/>
    </button>
    <div id="marketplace-links" className={styles.links} data-open={expanded} onClick={() => setExpanded(false)}>
      <a href="#storefronts">Storefronts</a>
      <a href="#preview">Preview</a>
      <a href="#member-subscriber">Member benefits</a>
      <a href="#marketplace-faq">FAQ</a>
    </div>
    <a className={styles.contact} href="#waitlist">Join the waitlist</a>
  </nav>;
}

type Collection = {
  id: string;
  name: string;
  path: string;
  portrait?: string;
  label: string;
  featured: string;
  items: { title: string; image: string; action: string; href: string }[];
};

export function MarketplacePreview({ collections }: { collections: Collection[] }) {
  const [active, setActive] = useState('Featured');
  useLayoutEffect(() => {
    const saved = getBusinessReturn();
    if (!saved?.source.startsWith('market-item-')) return;
    const collection = collections.find(store => store.id === saved.id);
    const category = saved.source.startsWith('market-item-Featured-') ? 'Featured' : collection?.label;
    if (category && category !== active) {
      setActive(category);
      return;
    }
    const restore = () => {
      window.scrollTo({ top: saved.y, behavior: 'instant' });
      document.getElementById(saved.source)?.focus({ preventScroll: true });
    };
    restore();
    const frame = requestAnimationFrame(() => { restore(); clearBusinessReturn(); });
    return () => cancelAnimationFrame(frame);
  }, [active, collections]);
  const selection = collections.flatMap(store => {
    const items = active === 'Featured'
      ? store.items.filter(item => item.image === store.featured)
      : store.label === active ? store.items : [];
    return items.map(item => ({ store, item }));
  });

  return <>
    <div data-motion-enter className={styles.filters} role="group" aria-label="Browse by category">
      {['Featured', ...collections.map(store => store.label)].map(label => (
        <button type="button" key={label} aria-pressed={active === label} onClick={() => setActive(label)}>{label}</button>
      ))}
    </div>
    <ul data-motion-stagger className={styles.products} aria-live="polite" aria-label={active + ' offerings'}>
      {selection.map(({ store, item }, index) => <li key={item.href}>
        <a className={styles.item} href={item.href} target="_blank" rel="noopener noreferrer">
          <div className={styles.image} data-category={store.label}>
            <img src={assetPath(item.image)} alt="" width="480" height="600" loading="lazy"/>
            <span>{item.action}{item.href.endsWith('.pdf') && ' (PDF)'} <Icon kind="external" size={16}/></span>
          </div>
          <h3>{item.title}</h3>
        </a>
        <Link className={styles.seller} href={store.path} id={`market-item-${active}-${index}`}
          onClick={event => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
              rememberBusinessReturn(store.id, event.currentTarget);
          }}>
          {store.portrait && <img src={assetPath(store.portrait)} width="28" height="28" alt="" loading="lazy"/>}
          {store.name}
        </Link>
      </li>)}
    </ul>
  </>;
}
