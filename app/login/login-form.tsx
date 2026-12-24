'use client';

import Link from 'next/link';
import AccountField from '../account-field';
import { ApiError, accountRequest } from '../account-api';
import type { WorkspaceUser } from '../workspace-access';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import styles from '../member-access.module.css';

type Challenge = { challenge: string; expires_in: number; resend_after: number };

export default function LoginForm({ busy, error, onEdit, onSignIn, onStepChange }: {
  busy: boolean;
  error: string;
  onEdit: () => void;
  onSignIn: (user: WorkspaceUser) => void;
  onStepChange: (codeSent: boolean) => void;
}) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [working, setWorking] = useState<false | 'sending' | 'verifying'>(false);
  const [failure, setFailure] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [expiresAt, setExpiresAt] = useState(0);
  const [resendAt, setResendAt] = useState(0);
  const [retryAt, setRetryAt] = useState(0);
  const [clock, setClock] = useState(0);
  const pending = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  const serviceError = useRef<HTMLParagraphElement>(null);
  const fieldSummary = useRef<HTMLParagraphElement>(null);
  const activeError = failure || error;
  const disabled = busy || Boolean(working);
  const retrySeconds = Math.max(0, Math.ceil((retryAt - clock) / 1000));
  const resendSeconds = Math.max(retrySeconds, Math.ceil((resendAt - clock) / 1000), 0);
  const expired = Boolean(challenge && clock >= expiresAt);

  useEffect(() => {
    mounted.current = true;
    const tick = () => setClock(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => { mounted.current = false; controller.current?.abort(); window.clearInterval(timer); };
  }, []);
  useEffect(() => { if (activeError) serviceError.current?.focus(); }, [activeError]);
  useEffect(() => {
    if (challenge && !working && !activeError && !fieldError) document.getElementById('sign-in-code')?.focus();
  }, [challenge, working]);

  async function run(work: (signal: AbortSignal) => Promise<void>, operation: 'sending' | 'verifying' = 'verifying') {
    if (disabled || pending.current) return;
    pending.current = true;
    controller.current = new AbortController();
    setWorking(operation); setFailure(''); setFieldError(''); onEdit();
    try { await work(controller.current.signal); }
    catch (err) {
      if (!mounted.current) return;
      setFailure(err instanceof Error ? err.message : 'Please try again.');
      if (err instanceof ApiError && err.status === 429) {
        setRetryAt(Date.now() + (err.retryAfter || 60) * 1000);
        setClock(Date.now());
      }
    } finally {
      pending.current = false;
      if (mounted.current) setWorking(false);
    }
  }

  async function sendCode() {
    await run(async signal => {
      const result: Challenge = await accountRequest('/login-code/request', 'POST', { email: email.trim() }, signal);
      if (!mounted.current) return;
      const timestamp = Date.now();
      setEmail(email.trim().toLowerCase()); setCode(''); setChallenge(result);
      setExpiresAt(timestamp + result.expires_in * 1000);
      setResendAt(timestamp + result.resend_after * 1000);
      setRetryAt(0); setClock(timestamp); onStepChange(true);
    }, 'sending');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || pending.current || retrySeconds > 0) return;
    if (!challenge) {
      const field = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
      if (!email.trim() || field.validity.typeMismatch) {
        setFieldError(email.trim() ? 'Enter an email address like maya@example.com.' : 'Enter your email address.');
        requestAnimationFrame(() => fieldSummary.current?.focus()); return;
      }
      await sendCode();
    } else {
      if (expired) return;
      if (!/^[0-9]{6}$/.test(code)) {
        setFieldError('Enter the six-digit code from your email.');
        requestAnimationFrame(() => fieldSummary.current?.focus()); return;
      }
      await run(async signal => {
        const user: WorkspaceUser = await accountRequest('/login-code/verify', 'POST', { challenge: challenge.challenge, code }, signal);
        if (!mounted.current) return;
        setCode(''); setChallenge(null); onSignIn(user);
      });
    }
  }

  function changeEmail() {
    if (disabled) return;
    setChallenge(null); setCode(''); setFailure(''); setFieldError(''); setRetryAt(0); setResendAt(0);
    onEdit(); onStepChange(false);
    requestAnimationFrame(() => document.getElementById('email')?.focus());
  }

  return <>
    <p className={styles.codeIntro}>{challenge ? <>If this email has an active account, we’ve sent a six-digit code to <strong>{email}</strong></> : 'Enter your member email. We’ll send you a one-time code to log in.'}</p>
    <form className={styles.signInForm} onSubmit={submit} noValidate aria-label={challenge ? 'Verify sign-in code' : 'Sign in'} aria-busy={disabled}>
      {activeError && <p ref={serviceError} className={styles.loginErrors} role="alert" tabIndex={-1}>{activeError}</p>}
      {fieldError && <p ref={fieldSummary} className={styles.loginErrors} role="alert" tabIndex={-1}><a href={challenge ? '#sign-in-code' : '#email'} onClick={event => { event.preventDefault(); document.getElementById(challenge ? 'sign-in-code' : 'email')?.focus(); }}>{fieldError}</a></p>}
      <fieldset disabled={disabled} className={styles.loginFields}>
        <legend className={styles.srOnly}>{challenge ? 'Enter your sign-in code' : 'Sign in with your member email'}</legend>
        {challenge ? <>
          <AccountField id="sign-in-code" label="Six-digit code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" autoCapitalize="none" spellCheck={false} required maxLength={6} pattern="[0-9]{6}" value={code} aria-invalid={!!fieldError} aria-describedby="code-help" onChange={event => { setCode(event.target.value.replace(/[^0-9]/g, '').slice(0, 6)); setFieldError(''); setFailure(''); onEdit(); }} onPaste={event => { const pasted = event.clipboardData.getData('text').replace(/[^0-9]/g, ''); if (pasted.length === 6) { event.preventDefault(); setCode(pasted); setFieldError(''); setFailure(''); onEdit(); } }}>
            <p id="code-help" className={styles.fieldHint}>Use your latest code in this browser. It expires in 10 minutes.</p>
          </AccountField>
          {expired && <p className={styles.codeExpired} role="status">This code has expired. Request a new code below.</p>}
        </> : <AccountField id="email" label="Email address" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={254} value={email} aria-invalid={!!fieldError} onChange={event => { setEmail(event.target.value); setFieldError(''); setFailure(''); onEdit(); }}/>}
        <button type="submit" className={styles.signInButton} disabled={disabled || expired || retrySeconds > 0}>{working && <span className={styles.buttonSpinner} aria-hidden="true"/>}{working ? (working === 'sending' ? 'Sending your code…' : 'Checking your code…') : retrySeconds > 0 ? `Try again in ${retrySeconds}s` : challenge ? 'Verify & log in' : 'Send sign-in code'}</button>
      </fieldset>
      {challenge && <div className={styles.codeActions}>
        <button type="button" className={styles.accountTextButton} disabled={disabled || resendSeconds > 0} onClick={() => void sendCode()}>{resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : 'Resend code'}</button>
        <button type="button" className={styles.accountTextButton} disabled={disabled} onClick={changeEmail}>Use another email</button>
        <p className={styles.codeHelp}>Check your spam folder too. <Link href="/contact/">Get help signing in</Link>.</p>
      </div>}
    </form>
  </>;
}
