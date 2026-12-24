'use client';

import { contactEmail } from '../contact-email';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { localApiAvailable, localApiUrl, requestSignal } from '../local-api';
import { useContactSubmission } from '../use-contact-submission';
import styles from './page.module.css';

const topic = 'Marketplace waitlist';
const message = 'Please add me to the WisConnect Marketplace waitlist and email me when it opens.';
const recipient = contactEmail;

export function MarketplaceWaitlist() {
  const noteId = useId();
  const [online, setOnline] = useState<boolean | null>(null);
  const [stage, setStage] = useState<'form' | 'sending' | 'draft' | 'received' | 'test'>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [copyNote, setCopyNote] = useState('');
  const submission = useContactSubmission();
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => setOnline(localApiAvailable()), []);
  useEffect(() => { feedback.current?.focus(); }, [stage]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (online === null || stage !== 'form') return;
    if (!online) {
      setStage('draft');
      return;
    }
    setError('');
    setStage('sending');
    const pending = requestSignal(undefined, 35000);
    try {
      const response = await fetch(localApiUrl('/contact'), {
        method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json', 'X-WisConnect-Request': '1' },
        body: submission.body({ name, email, topic, message }),
        signal: pending.signal,
      });
      const data = await response.json();
      if (!response.ok || data.received !== true || typeof data.reference !== 'number' || typeof data.test_mode !== 'boolean') {
        throw new Error('Missing receipt');
      }
      setStage(data.test_mode ? 'test' : 'received');
      if (!data.test_mode) {
        try { localStorage.setItem('wisconnect-marketplace-waitlist-joined', '1'); } catch { /* Storage is optional. */ }
      }
      setName('');
      setEmail('');
      submission.clear();
    } catch {
      setError('We couldn’t confirm your request. Try again or send it by email.');
      setStage('form');
    } finally {
      pending.dispose();
    }
  }

  if (stage === 'received' || stage === 'test') return (
    <div className={styles.signup} ref={feedback} tabIndex={-1} role="status">
      <h3>{stage === 'test' ? 'Test request saved.' : 'Waitlist request received.'}</h3>
      <p>{stage === 'test' ? 'This preview saved a test entry only.' : 'Thank you for joining. Watch your inbox for the marketplace launch.'}</p>
      <button type="button" onClick={() => setStage('form')}>Use another email</button>
    </div>
  );

  if (stage === 'draft') {
    const body = `${message}\n\nName: ${name.trim()}\nEmail: ${email.trim()}`;
    const href = `mailto:${recipient}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(body)}`;
    async function copy() {
      try {
        await navigator.clipboard.writeText(body);
        setCopyNote(`Copied. Paste the message into an email to ${recipient}.`);
      } catch {
        setCopyNote('Select and copy the message above to use it in your email app.');
      }
    }
    return <div className={styles.signup} ref={feedback} tabIndex={-1}>
      <h3>Send your request to finish.</h3>
      <p>Nothing has been sent yet. Open your email app or copy this message and send it to {recipient}.</p>
      <div className={styles.draft}>{body}</div>
      <a className={styles.button} href={href}>Open email draft</a>
      <div><button type="button" onClick={copy}>Copy message</button> · <button type="button" onClick={() => {
        setStage('form'); setCopyNote('');
      }}>Edit details</button></div>
      {copyNote && <small role="status">{copyNote}</small>}
    </div>;
  }

  const busy = stage === 'sending';
  return <form className={styles.signup} method="post" aria-label="Marketplace waitlist" onSubmit={submit}
    onChange={() => setError('')}>
    <label>Name
      <input autoComplete="name" name="name" placeholder="Your name" required maxLength={120} pattern={'.*\\S.*'}
        value={name} onChange={event => setName(event.target.value)} disabled={busy}/>
    </label>
    <label>Email address
      <input autoComplete="email" name="email" type="email" placeholder="you@example.com" maxLength={254} required
        pattern={'.+@.+\\.[a-zA-Z]{2,63}'} title="Enter an email address like name@example.com."
        value={email} onChange={event => setEmail(event.target.value)} disabled={busy}/>
    </label>
    <small id={noteId}>{online ? 'By joining, you agree to receive an email when the marketplace opens.' : 'We’ll prepare a request for you to send from your email app.'}</small>
    <button className={styles.button} aria-describedby={noteId} disabled={online === null || busy} type="submit">
      {busy ? 'Sending…' : online ? 'Join the waitlist' : 'Prepare email request'}
    </button>
    {error && <><p role="alert">{error}</p><button type="button" onClick={() => setStage('draft')}>Use email instead</button></>}
    <noscript>Email {recipient} to ask to join the marketplace waitlist.</noscript>
  </form>;
}
