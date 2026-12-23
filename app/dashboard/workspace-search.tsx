'use client';

import { useEffect, useRef, useState } from 'react';
import type { View } from './sections';
import type { IconKind } from '../site-icon';
import Icon from './workspace-icon';
import styles from './dashboard.module.css';

type Page = { key: View; title: string; icon: IconKind };

export default function WorkspaceSearch({ pages, onClose, onSelect }: {
  pages: Page[]; onClose: () => void; onSelect: (view: View) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const matches = pages.filter(page => page.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    element?.showModal();
    input.current?.focus();
    return () => { element?.close(); if (trigger?.isConnected) trigger.focus({preventScroll: true}); };
  }, []);
  function select(view: View) { onClose(); onSelect(view); }
  return <dialog ref={dialog} className={styles.searchDialog} aria-labelledby="workspace-search-title" onCancel={event => {event.preventDefault(); onClose();}} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
  }}>
    <div className={styles.searchDialogHeader}>
      <Icon kind="search"/>
      <h2 id="workspace-search-title" className={styles.visuallyHidden}>Search workspace pages</h2>
      <input ref={input} type="search" autoComplete="off" aria-label="Search workspace pages" placeholder="Find a page in your workspace…" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => {
        if (event.key === 'ArrowDown') {event.preventDefault(); results.current?.querySelector('button')?.focus();}
        if (event.key === 'Enter' && matches[0]) {event.preventDefault(); select(matches[0].key);}
      }}/>
      <button type="button" aria-label="Close workspace search" onClick={onClose}><Icon kind="close"/></button>
    </div>
    <p className={styles.searchResultsLabel} role="status">{query ? `${matches.length} ${matches.length === 1 ? 'page' : 'pages'} found` : 'Go to a workspace page'}</p>
    <ul ref={results} className={styles.searchResults} onKeyDown={event => {
      const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      if (event.key === 'ArrowDown') {event.preventDefault(); buttons[Math.min(index + 1, buttons.length - 1)]?.focus();}
      if (event.key === 'ArrowUp') {event.preventDefault(); if (index <= 0) input.current?.focus(); else buttons[index - 1]?.focus();}
    }}>
      {matches.map(page => <li key={page.key}><button type="button" onClick={() => select(page.key)}><Icon kind={page.icon}/><span>{page.title}</span><Icon kind="arrow"/></button></li>)}
    </ul>
    {!matches.length && <p className={styles.searchEmpty}>No matching pages. Try a different page name or “settings”.</p>}
    <div className={styles.searchHint}><span>↑ ↓ to move</span><span>Enter to open</span><span>Esc to close</span></div>
  </dialog>;
}
