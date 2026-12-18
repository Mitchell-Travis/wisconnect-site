'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import Icon from './site-icon';

type DirectoryState = { location:string; category:string; query:string; expanded:boolean; filtersOpen:boolean; service?:string; featuredId?:string };
type ReturnState = {
  id: string;
  source: string;
  y: number;
  directory?: DirectoryState;
  memberIndex?: number;
  panelTop?: number;
  mapLeft?: number;
  sectorLeft?: number;
};

// Save on the entry we are leaving. Each step through related businesses
// then has its own position, even if the visitor opens the same shop twice.
export function rememberBusinessReturn(id: string, source: HTMLElement, directory?: DirectoryState, memberIndex?: number) {
  const panel = source.closest('dialog');
  const businessReturn: ReturnState = {
    id, source: source.id, y: window.scrollY, directory, memberIndex,
    panelTop: panel?.scrollTop,
    mapLeft: panel?.closest('#impact-map')?.parentElement?.scrollLeft,
    sectorLeft: source.closest('#enterprise-cards')?.scrollLeft,
  };
  history.replaceState({ ...history.state, businessReturn }, '');
}

export function getBusinessReturn(): ReturnState | undefined {
  return history.state?.businessReturn;
}

export function clearBusinessReturn() {
  if (getBusinessReturn()) history.replaceState({ ...history.state, businessReturn: undefined }, '');
}

export function BusinessBackLink() {
  const router = useRouter();
  return <Link href="/" aria-label="Go back" title="Go back" onNavigate={event => {
    // A directly opened profile has no previous in-app page. Keep the home link.
    const navigation = (window as Window & { navigation?: { canGoBack: boolean } }).navigation;
    if (!(navigation?.canGoBack ?? history.length > 1)) return;
    event.preventDefault();
    router.back();
  }}><Icon kind="arrowLeft" size={24}/></Link>;
}

export function useMemberReturn(select: (index: number) => void) {
  useLayoutEffect(() => {
    const saved = getBusinessReturn();
    if (saved?.memberIndex !== undefined) select(saved.memberIndex);
  }, [select]);
}

export function BusinessProfileLink({id, memberIndex, children}: {id:string; memberIndex?:number; children:ReactNode}) {
  const link = useRef<HTMLAnchorElement>(null);
  const source = (memberIndex === undefined ? 'profile-link-' : 'member-link-') + id;
  useLayoutEffect(() => {
    const saved = getBusinessReturn();
    const node = link.current;
    if (!node || saved?.source !== source) return;
    const panel = node.closest('dialog');
    const restore = () => {
      window.scrollTo({ top: saved.y, behavior: 'instant' });
      if (panel) {
        if (saved.mapLeft !== undefined) {
          const viewport = panel.closest('#impact-map')?.parentElement;
          if (viewport) viewport.scrollLeft = saved.mapLeft;
          if (!panel.open) panel.showModal();
        }
        panel.scrollTop = saved.panelTop ?? 0;
        panel.getAnimations().forEach(animation => animation.finish());
      }
      node.focus({ preventScroll: true });
    };
    restore();
    // The member sheet opens and the homepage measures its sections on mount.
    const frame = requestAnimationFrame(() => { restore(); clearBusinessReturn(); });
    return () => cancelAnimationFrame(frame);
  }, [source]);

  return <Link ref={link} id={source} href={`/businesses/${id}/`} onNavigate={() => {
    if (link.current) rememberBusinessReturn(id, link.current, undefined, memberIndex);
  }}>{children}</Link>;
}

export function AllBusinessesLink({className}:{className:string}) {
  return <Link className={className} href="/businesses/" aria-label="View all businesses">
    <span>View all<span> businesses</span></span>
    <Icon kind="arrow" size={17}/>
  </Link>;
}
