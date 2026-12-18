'use client';

import Icon from "../site-icon";
import LocalInboxLink from '../local-inbox-link';

import { useEffect, useState, type FormEvent } from 'react';
import { newsletterAvailable, newsletterRequest } from './api';
import styles from './signup.module.css';

export function NewsletterSignup({ tone = 'light' }: { tone?: 'light' | 'dark' | 'feature' }) {
  const [available, setAvailable] = useState(false);
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error' | 'unavailable'>('idle');
  const [error, setError] = useState('');
  useEffect(() => { setAvailable(newsletterAvailable()); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'sending') return;
    if (!available) {
      setState('unavailable');
      return;
    }
    setState('sending'); setError('');
    try { await newsletterRequest('subscribe', { email, consent: true }); setState('sent'); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Please try again.'); setState('error'); }
  }
  return <div className={`${styles.signup} ${tone === 'dark' ? styles.dark : tone === 'feature' ? styles.feature : ''}`}>
    <h3>Stay connected.</h3>
    <p data-type="body" className={styles.description}>Stories, news and opportunities from WisConnect, straight to your inbox.</p>
    {state === 'sent' ? <div role="status" className={styles.success}><strong>Check your inbox.</strong><p>If this address needs confirmation, you’ll receive a link. Click it to join the list.</p><p className={styles.note}><LocalInboxLink>Open the local test inbox <Icon kind="external" size={16}/></LocalInboxLink></p><button type="button" className={styles.reset} onClick={() => {setState('idle'); setEmail('');}}>Use another email</button></div> : <form onSubmit={submit}>
      <label htmlFor="newsletter-email">Email address</label>
      <div className={styles.controls}>
        <input id="newsletter-email" name="email" type="email" autoComplete="email" inputMode="email"
          placeholder="Your email" maxLength={254} required value={email} disabled={state === 'sending'}
          aria-describedby="newsletter-note newsletter-feedback"
          onChange={event => {
            setEmail(event.target.value);
            setState('idle');
            setError('');
          }}/>
        <button data-ui="button" disabled={state === 'sending'} type="submit">
          {state === 'sending' ? 'Sending…' : 'Subscribe'}
          <span aria-hidden="true"><Icon kind="external"/></span>
        </button>
      </div>
      <p id="newsletter-note" className={styles.note} role="status">
        {available ? 'By subscribing, you agree to receive WisConnect updates by email. Confirm in your inbox. Unsubscribe anytime.'
          : state === 'unavailable' ? 'Signup opens soon. We haven’t saved your email.'
          : 'Email signup is coming soon.'}
      </p>
      <p id="newsletter-feedback" role="status" className={styles.error}>{error}</p>
    </form>}
  </div>;
}
