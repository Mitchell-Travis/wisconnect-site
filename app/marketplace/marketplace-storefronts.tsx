'use client';

import { useEffect, useState } from 'react';
import type { MarketplaceCollection as Collection } from './marketplace-collections';
import { storefrontDesign } from './storefront-design';
import { assetPath } from '../assets';
import { MAIN_SITE_ORIGIN } from '../site-links';
import Icon from '../site-icon';
import styles from './marketplace-storefronts.module.css';

// A visual preview of each business, not a screenshot of its merchant website.
function StoreComposition({ store, phone = false }: { store: Collection; phone?: boolean }) {
  const story = storefrontDesign[store.id];
  return <div className={`${styles.mockStore} ${phone ? styles.phoneStore : ''}`} aria-hidden="true">
    <div className={styles.mockHeader}><strong>{store.name}</strong><span>{phone ? '☰' : story.navigation + ' / Our story'}</span></div>
    <div className={styles.mockHero}>
      <div><small>Independent spirit. Shared possibilities.</small><strong>{story.title}</strong><span className={styles.mockPill}>{store.heading}<Icon kind="arrow" size={14}/></span></div>
      <img src={assetPath(story.image)} alt="" width="640" height="720" loading="lazy"/>
    </div>
    <div className={styles.mockProducts}>{store.items.slice(0, 3).map(item => <div key={item.href}><img src={assetPath(item.image)} alt="" width="300" height="300" loading="lazy"/><span>{item.title}</span></div>)}</div>
  </div>;
}

export function MarketplaceStorefronts({ collections }: { collections: Collection[] }) {
  const [selected, setSelected] = useState(collections[0].id);
  useEffect(() => {
    const category = new URLSearchParams(window.location.search).get('category');
    if (category && collections.some(item => item.id === category)) setSelected(category);
  }, [collections]);
  const store = collections.find(item => item.id === selected) ?? collections[0];
  return <section id="storefronts" data-store={store.id} className={styles.showcase} aria-labelledby="storefronts-title">
    <div className={styles.inner}>
      <header className={styles.heading} data-motion-heading>
        <div><p className={styles.eyebrow} data-type="label">Meet the storefronts</p><h2 id="storefronts-title" data-motion-headline>Small businesses.<br/>A world to discover.</h2></div>
        <p className={styles.introduction} data-type="intro">Style with a story. Coffee with a community. Food and design made with care. Find your next favourite, right here.</p>
      </header>
      <div className={styles.categories} role="group" aria-label="Choose a storefront category">{collections.map(item => <button key={item.id} type="button" aria-pressed={selected === item.id} aria-controls="featured-storefront" onClick={() => setSelected(item.id)}>{item.label}<Icon kind="arrow" size={18}/></button>)}</div>
      <label className={styles.mobileCategory}>Category<select aria-label="Storefront category" value={selected} onChange={event => setSelected(event.target.value)} aria-controls="featured-storefront">{collections.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select><Icon kind="chevronDown" size={18}/></label>
      <div key={store.id} id="featured-storefront" data-store={store.id} className={styles.feature}>
        <a className={styles.stage} href={store.path} aria-label={`Explore ${store.name} storefront`}>
          <div className={styles.desktopFrame}><div className={styles.browserBar} aria-hidden="true"><i/><i/><i/><span>{store.name} · Storefront preview</span></div><StoreComposition store={store}/></div>
          <div className={styles.phoneFrame}><div className={styles.phoneCamera}/><StoreComposition store={store} phone/></div>
          <span className={styles.previewBadge}>Take a closer look<Icon kind="external" size={17}/></span>
        </a>
        <div className={styles.storeDetails}>
          <div><p className={styles.eyebrow} data-type="label">{store.label} / WisConnect community</p><h3>{store.name}</h3><p className={styles.description} data-type="intro">{store.description}</p></div>
          <div className={styles.storeAction}><a href={store.path} className={styles.explore}>Explore storefront<Icon kind="arrow" size={20}/></a><span className={styles.founder}>{store.portrait && <img src={assetPath(store.portrait)} alt="" width="32" height="32" loading="lazy"/>}{store.founder}</span></div>
        </div>
      </div>
      <div className={styles.more}><span>Independent businesses. Connected through WisConnect.</span><a href={`${MAIN_SITE_ORIGIN}/businesses/`} target="_blank" rel="noopener noreferrer">Meet all our businesses<Icon kind="external" size={18}/></a></div>
    </div>
  </section>;
}
