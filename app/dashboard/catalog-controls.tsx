'use client';

import { useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import Icon from './workspace-icon';
import styles from './dashboard.module.css';
import catalog from './catalog.module.css';

export type CatalogFilter = { key: string; label: string; allLabel: string; options: [string, string][] };

export function CatalogToolbar({ name, query, onQuery, onSearch, filters, values, onFilter, loading, updating, onRefresh, searchInput }: {
  name: string; query: string; onQuery: (value: string) => void; onSearch: () => void;
  filters: CatalogFilter[]; values: Record<string, string>; onFilter: (values: Record<string, string>) => void;
  loading: boolean; updating: boolean; onRefresh: () => void; searchInput: RefObject<HTMLInputElement | null>;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState(values);
  const active = filters.filter(filter => values[filter.key] !== 'all');
  const primary = filters[0];
  return <>
    <form className={catalog.toolbar} role="search" aria-label={`Find ${name}`} onSubmit={event => {event.preventDefault(); onSearch();}}>
      {primary && <label className={catalog.statusFilter}><span className={styles.visuallyHidden}>{primary.label}</span><select value={values[primary.key]} onChange={event => onFilter({...values, [primary.key]: event.target.value})}><option value="all">{primary.allLabel}</option>{primary.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><Icon kind="chevronDown" size={14}/></label>}
      <div className={catalog.searchTools}>
        <button type="button" className={`${catalog.iconButton} ${catalog.refresh}`} disabled={loading} aria-label={`Refresh ${name}`} onClick={onRefresh}><Icon kind="rotate" size={16}/></button>
        <button ref={trigger} type="button" className={catalog.filterButton} aria-label={`Filter ${name}${active.length ? `, ${active.length} active ${active.length === 1 ? 'filter' : 'filters'}` : ''}`} aria-haspopup="dialog" onClick={() => {setDraft({...values}); dialog.current?.showModal();}}><Icon kind="filter" size={16}/><span className={catalog.filterLabel}>Filter</span>{active.length > 0 && <span className={catalog.filterCount}>{active.length}</span>}</button>
        <div className={catalog.search}><label className={styles.visuallyHidden} htmlFor={`${id}-search`}>Search {name}</label><Icon kind="search" size={16}/><input id={`${id}-search`} ref={searchInput} type="search" value={query} maxLength={100} placeholder="Search..." onChange={event => onQuery(event.target.value)}/>{query && <button type="button" className={catalog.clearSearch} aria-label="Clear search" onClick={() => {onQuery(''); searchInput.current?.focus();}}><Icon kind="close" size={14}/></button>}{updating && <span className={catalog.updating} role="status"><span className={catalog.spinner} aria-hidden="true"/><span className={styles.visuallyHidden}>Updating {name}…</span></span>}</div>
      </div>
    </form>
    {active.length > 0 && <div className={catalog.activeFilters}>{active.map(filter => <button key={filter.key} type="button" onClick={() => onFilter({...values, [filter.key]: 'all'})} aria-label={`Clear ${filter.label.toLowerCase()} filter`}>{filter.options.find(([value]) => value === values[filter.key])?.[1]}<Icon kind="close" size={12}/></button>)}</div>}
    <dialog ref={dialog} className={catalog.filterDialog} aria-labelledby={`${id}-filters`} onClose={() => trigger.current?.focus()} onClick={event => {if (event.target === event.currentTarget) event.currentTarget.close();}}>
      <header className={catalog.filterHeading}><h2 id={`${id}-filters`}>Filter your {name}</h2><button type="button" aria-label="Close filters" onClick={() => dialog.current?.close()}><Icon kind="close" size={14}/></button></header>
      <div className={catalog.filterBody}>{filters.map(filter => <details key={filter.key} className={catalog.filterSection}><summary>{filter.label}<Icon kind="chevron" size={16}/></summary><fieldset><legend className={styles.visuallyHidden}>{filter.label}</legend>{[['all', filter.allLabel], ...filter.options].map(([value, label]) => <label key={value}><input type="radio" name={`${id}-${filter.key}`} value={value} checked={draft[filter.key] === value} onChange={() => setDraft(old => ({...old, [filter.key]: value}))}/><span>{label}</span></label>)}</fieldset></details>)}</div>
      <div className={catalog.filterFooter}><button type="button" disabled={filters.every(filter => draft[filter.key] === 'all')} onClick={() => setDraft(Object.fromEntries(filters.map(filter => [filter.key, 'all'])))}>Clear all</button><button type="button" className={catalog.applyFilter} disabled={filters.every(filter => draft[filter.key] === values[filter.key])} onClick={() => {onFilter(draft); dialog.current?.close();}}>Apply</button></div>
    </dialog>
  </>;
}

type RowAction = { label: string; icon?: 'edit' | 'external' | 'account' | 'clipboard' | 'trash'; onSelect?: () => void; href?: string; disabled?: boolean };

export function CatalogActions({ name, actions, disabled = false }: {name: string; actions: RowAction[]; disabled?: boolean}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const restoreFocus = useRef(true);
  function show() {
    const menu = dialog.current, button = trigger.current;
    if (!menu || !button) return;
    const rect = button.getBoundingClientRect();
    menu.style.setProperty('--menu-left', `${Math.max(12, Math.min(innerWidth - 232, rect.right - 220))}px`);
    menu.style.setProperty('--menu-top', `${Math.max(12, Math.min(innerHeight - actions.length * 44 - 28, rect.bottom + 6))}px`);
    restoreFocus.current = true; menu.showModal(); setOpen(true);
  }
  return <>
    <button ref={trigger} type="button" className={catalog.moreButton} disabled={disabled} aria-label={`Actions for ${name}`} aria-haspopup="menu" aria-expanded={open} onClick={show}><Icon kind="more" size={18}/></button>
    <dialog ref={dialog} className={catalog.actionsDialog} aria-label={`Actions for ${name}`} onClose={() => {setOpen(false); if (restoreFocus.current && !document.querySelector('dialog[open]')) trigger.current?.focus({preventScroll: true});}} onClick={event => {if (event.target === event.currentTarget) event.currentTarget.close();}}>
      <div role="menu" aria-label={`Actions for ${name}`} onKeyDown={event => {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)'));
        const current = items.indexOf(document.activeElement as HTMLElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        event.preventDefault(); items[next]?.focus();
      }}>{actions.map(action => action.href ? <a key={action.label} role="menuitem" href={action.href} target="_blank" rel="noopener noreferrer" onClick={() => dialog.current?.close()}>{action.icon && <Icon kind={action.icon} size={16}/>} {action.label}</a> : <button key={action.label} type="button" role="menuitem" disabled={action.disabled} onClick={() => {restoreFocus.current = false; dialog.current?.close(); action.onSelect?.();}}>{action.icon && <Icon kind={action.icon} size={16}/>} {action.label}</button>)}</div>
    </dialog>
  </>;
}

export function CatalogIdentity({ name, secondary, summary, onOpen, children, ...data }: {name: string; secondary?: string; summary: ReactNode; onOpen?: () => void; children?: ReactNode; 'data-member-id'?: number; 'data-application'?: number}) {
  const content = <>{children || <span className={catalog.thumbnail} aria-hidden="true">{name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase()}</span>}<span className={catalog.identityText}><strong title={name}>{name}</strong>{secondary && <small className={catalog.desktopLocation} title={secondary}>{secondary}</small>}<span className={catalog.mobileSummary}>{summary}</span></span></>;
  return onOpen ? <button type="button" className={catalog.identity} aria-label={`Open ${name}`} onClick={onOpen} {...data}>{content}</button> : <div className={catalog.identity}>{content}</div>;
}
