'use client';

import { useState } from 'react';
import { assetPath } from '../assets';
import Icon from '../site-icon';
import styles from './page.module.css';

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
        <a className={styles.seller} href={store.path} id={`market-item-${active}-${index}`}>
          {store.portrait && <img src={assetPath(store.portrait)} width="28" height="28" alt="" loading="lazy"/>}
          {store.name}
        </a>
      </li>)}
    </ul>
  </>;
}
