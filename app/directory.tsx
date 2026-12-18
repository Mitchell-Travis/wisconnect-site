'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { BusinessBackLink } from './business-return';
import { SiteFooter } from './site-footer';
import Icon from './site-icon';
import home from './page.module.css';
import refresh from './homepage-refresh.module.css';
import styles from './directory.module.css';

type DirectoryProps = {
  kind: 'businesses' | 'members';
  query: string;
  search: (value: string) => void;
  count: number;
  reset?: () => void;
  filters?: ReactNode;
  children: ReactNode;
};

export function Directory({ kind, query, search, count, reset, filters, children }: DirectoryProps) {
  const shops = kind === 'businesses';
  const noun = count === 1 ? (shops ? 'business' : 'member') : kind;
  return <>
    <div className={styles.page} data-home-type>
      <nav className={styles.bar} aria-label="Directory navigation">
        <BusinessBackLink/>
        <Link href={shops ? '/members/' : '/businesses/'} className={styles.switcher}>
          <Icon kind={shops ? 'people' : 'business'} size={18}/>
          {shops ? 'Meet our members' : 'Explore businesses'}
        </Link>
      </nav>
      <main id="main-content" className={styles.main} tabIndex={-1}>
        <header className={styles.header}>
          <h1>{shops ? 'Our businesses' : 'Meet our members'}</h1>
          <div className={styles.search}>
            <Icon kind="search" size={20}/>
            <input type="search" aria-label={shops ? 'Search all businesses' : 'Search members'}
              placeholder={shops ? 'Search by business, owner or sector' : 'Search by name, expertise or location'}
              value={query} onChange={event => search(event.target.value)}/>
            {query && <button type="button" aria-label="Clear search" onClick={event => {
              event.currentTarget.parentElement?.querySelector('input')?.focus();
              search('');
            }}><Icon kind="close" size={18}/></button>}
          </div>
        </header>
        <div className={styles.tools}>
          {filters}
          <div className={styles.count}>
            <span role="status">{count} {noun}</span>
            {shops && reset && <button type="button" onClick={reset}>Clear filters</button>}
          </div>
        </div>
        <section id={'all-' + kind} aria-label={'All ' + kind}>
          {count ? children : <div className={styles.empty}>
            <h2>No {kind} found.</h2>
            <p>{shops ? 'Try a different name, location or industry.' : 'Try a different name, location or area of expertise.'}</p>
            <button type="button" onClick={reset}>Show all {kind}</button>
          </div>}
        </section>
        <section className={styles.invite}>
          <h2>{shops ? 'Looking for a connection?' : 'Tell us about your work.'}</h2>
          <Link data-ui="button" href={shops ? '/contact/' : '/join/'}>
            {shops ? 'Ask for an introduction' : 'Introduce yourself'} <Icon kind="arrow" size={18}/>
          </Link>
        </section>
      </main>
    </div>
    <div className={`${home.page} ${refresh.home} ${styles.footer}`} data-home-system data-home-edition="editorial">
      <SiteFooter/>
    </div>
  </>;
}
