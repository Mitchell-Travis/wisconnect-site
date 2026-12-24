'use client';

import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { assetPath } from '../assets';
import Icon from '../site-icon';
import { MarketplaceWaitlist } from './marketplace-waitlist';
import styles from './marketplace-enhancements.module.css';

const SEEN_KEY = 'wisconnect-marketplace-invitation-seen';
const JOINED_KEY = 'wisconnect-marketplace-waitlist-joined';

export function MarketplaceInvitation({ children, autoInvite = true }: { children: ReactNode; autoInvite?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const scrollStyle = useRef('');
  const active = useRef(false);
  const pendingOpen = useRef(0);

  const open = useCallback((trigger?: HTMLElement) => {
    const element = dialog.current;
    if (!element || element.open) return;
    returnTo.current = trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    scrollStyle.current = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    active.current = true;
    element.showModal();
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* Storage is optional. */ }
  }, []);
  const restore = useCallback(() => {
    if (!active.current) return;
    active.current = false;
    document.documentElement.style.overflow = scrollStyle.current;
    returnTo.current?.focus({ preventScroll: true });
  }, []);
  const close = () => { dialog.current?.close(); restore(); };

  useEffect(() => {
    let seen = false;
    try { seen = Boolean(sessionStorage.getItem(SEEN_KEY) || localStorage.getItem(JOINED_KEY)); } catch { /* Keep manual signup available. */ }
    // Never interrupt a deep link, another dialog, or someone using a control.
    const timer = autoInvite && !seen && !location.hash ? window.setTimeout(() => {
      let joined = false;
      try { joined = Boolean(localStorage.getItem(JOINED_KEY)); } catch {}
      if (joined || document.visibilityState !== 'visible' || document.querySelector('dialog[open]') || document.activeElement?.matches('input,textarea,select,button,a,summary')) return;
      open();
    }, 12000) : undefined;
    return () => { window.clearTimeout(timer); cancelAnimationFrame(pendingOpen.current); restore(); };
  }, [autoInvite, open, restore]);

  return <div className={styles.enhanced} onClick={event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const trigger = (event.target as HTMLElement).closest<HTMLElement>('a[href="#waitlist"], [data-open-waitlist]');
    if (trigger) {
      event.preventDefault();
      const mobileHeader = trigger.closest<HTMLElement>('header[data-menu-open="true"]');
      if (mobileHeader) {
        // Let the shared mobile drawer release its scroll lock before opening the dialog.
        const returnControl = mobileHeader.querySelector<HTMLElement>('button[aria-controls="site-menu"]') ?? trigger;
        cancelAnimationFrame(pendingOpen.current);
        pendingOpen.current = requestAnimationFrame(() => {
          pendingOpen.current = requestAnimationFrame(() => open(returnControl));
        });
      } else open(trigger);
    }
  }}>
    {children}
    <dialog ref={dialog} className={styles.waitlistDialog} aria-labelledby="waitlist-dialog-title" aria-describedby="waitlist-dialog-description" onClose={restore} onCancel={event => { event.preventDefault(); close(); }} onClick={event => {
      if (event.target !== event.currentTarget) return;
      const box = event.currentTarget.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
    }}>
      <button type="button" autoFocus onClick={close} className={styles.dialogClose} aria-label="Close waitlist"><Icon kind="close" size={20}/></button>
      <div className={styles.dialogArt} aria-hidden="true"><img src={assetPath('ig-ilava-sanaa-1200.webp')} alt="" width="1200" height="1600" loading="lazy"/><span>Good finds.<br/><em>Worth the wait.</em></span><small>ILAVA · From our cooperative</small></div>
      <div className={styles.dialogContent}><p className={styles.eyebrow}>You’re invited</p><h2 id="waitlist-dialog-title">Be part of<br/>what’s next.</h2><p id="waitlist-dialog-description">A new way to discover independent businesses is taking shape. Get an email when the WisConnect Marketplace opens.</p>
        <MarketplaceWaitlist/>
        <button type="button" className={styles.keepExploring} onClick={close}>I’ll keep exploring</button>
      </div>
    </dialog>
  </div>;
}
