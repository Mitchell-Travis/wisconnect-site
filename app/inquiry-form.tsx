'use client';

import { contactEmail } from './contact-email';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { MARKETPLACE_ORIGIN } from './site-links';
import { assetPath } from './assets';
import { BusinessBackLink } from './business-return';
import Icon from './site-icon';
import styles from './inquiry-form.module.css';

type Kind = 'contact' | 'membership';
type Stage = 'write' | 'review' | 'complete';

const portraits = {
  contact: ['brandi','nikki','tiffany'],
  membership: ['chipo','elizabeth-carter','priscilla'],
};

function MembershipGuide() {
  return <div className={styles.options}>
    <div><strong>Member-Owners</strong>
      <p>Members share ownership and make decisions together. Membership agreements define rights, responsibilities and financial terms.</p>
    </div>
    <div><strong>Member-Subscribers</strong>
      <p>Workshops, coaching and a global trade network are planned. Subscriptions aren’t open yet. <Link href={`${MARKETPLACE_ORIGIN}/`} target="_blank" rel="noopener noreferrer">See planned benefits</Link></p>
    </div>
    <p>Terms are still being finalized. <Link href="/contact/">Ask about eligibility and fees</Link>.</p>
  </div>;
}

export function InquiryPage({kind, stage, title, intro, children}: {
  kind: Kind; stage: Stage; title: string; intro: ReactNode; children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(stage);
  const membership = kind === 'membership';
  const id = membership ? 'step-title' : 'contact-title';

  useEffect(() => {
    if (previous.current === stage) return;
    previous.current = stage;
    heading.current?.focus({preventScroll:true});
    window.scrollTo({top:0, behavior:'instant'});
  }, [stage]);

  return <div className={styles.page} data-stage={stage}>
    <main id="main-content" className={styles.layout} aria-labelledby={id}>
      <section className={styles.panel} id={membership ? 'application' : undefined}>
        <div className={styles.bar}>
          <BusinessBackLink/>
          <Link className={styles.brand} href="/" aria-label="WisConnect home">
            <img src={assetPath('wisconnect-logo-approved-320.webp')} alt="" width="320" height="218"/>
            <img src={assetPath('logo-nav.webp')} alt="" width="480" height="160"/>
          </Link>
          {membership ? <Link href="/login/">Sign in</Link> : <Link href="/join/">Membership</Link>}
        </div>
        <h1 ref={heading} id={id} tabIndex={-1}>{title}</h1>
        <div className={styles.lede}>{intro}</div>
        {membership && stage==='write' && <details className={styles.guide}>
          <summary>How membership works <Icon kind="chevronDown" size={16}/></summary>
          <MembershipGuide/>
        </details>}
        {children}
        <noscript>To reach WisConnect, email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</noscript>
      </section>
      <aside className={styles.aside}>
        <div className={styles.portraits} aria-hidden="true">
          {portraits[kind].map(name=><img key={name} src={assetPath(name+'-studio-320.webp')} alt="" width="320" height="320"/>)}
        </div>
        {membership ? <>
          <h2>Two ways to take part</h2>
          <MembershipGuide/>
        </> : <>
          <h2>Looking for an introduction?</h2>
          <p>Tell us which business you’d like to meet and a little about why. We’ll help you make the connection.</p>
          <Link className={styles.browse} href="/businesses/">Browse businesses <Icon kind="arrow" size={16}/></Link>
        </>}
      </aside>
    </main>
    <footer className={styles.footer}>
      <span>© 2026 WisConnect</span>
      <Link href="/terms/">Terms &amp; Conditions</Link>
    </footer>
  </div>;
}

export function AnswerReview({answers}: {answers: [string,string][]}) {
  return <dl className={styles.review}>
    {answers.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value.trim()}</dd></div>)}
  </dl>;
}

export function FormActions({kind, reviewing, direct, busy, retry, edit, cancel, draft, text}: {
  kind: Kind; reviewing: boolean; direct: boolean; busy: boolean; retry?: boolean;
  edit: () => void; cancel?: () => void; draft: string; text: string;
}) {
  const [prepared,setPrepared] = useState(false);
  const [copyStatus,setCopyStatus] = useState('');
  const membership = kind === 'membership';
  const noun = membership ? 'introduction' : 'message';
  const submitLabel = busy ? 'Sending…' : retry ? 'Retry submission' : membership ? 'Submit introduction' : 'Send message';
  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(`Copied. Paste it into an email to ${contactEmail}.`);
    } catch {
      setCopyStatus('Copy isn’t available here. Open the text below to copy it manually.');
    }
  }
  return <>
    {!reviewing && !direct && <p className={styles.note} data-type="note">You’ll send the draft from your email app.</p>}
    <div className={styles.actions}>
      {reviewing && <button className={styles.edit} type="button" disabled={busy || retry} onClick={edit}>Edit {noun}</button>}
      {cancel && <button className={styles.edit} type="button" onClick={cancel}>Cancel edit</button>}
      {reviewing && !direct
        ? <a className={styles.primary} href={draft} onClick={()=>setPrepared(true)}>Open email draft <Icon kind="arrow" size={18}/></a>
        : <button type="submit" className={styles.primary} disabled={busy}>
            {reviewing ? submitLabel : cancel ? 'Save and review' : 'Review '+noun} <Icon kind="arrow" size={18}/>
          </button>}
    </div>
    {reviewing && !direct && <div className={styles.fallback}>
      {prepared && <p role="status">Press Send in your email app to finish. Nothing has been submitted through this website.</p>}
      <p>Using webmail? Copy your {noun} and email it to <strong>{contactEmail}</strong>.</p>
      <button type="button" onClick={copyText}>Copy {noun}</button>
      {copyStatus && <p role="status">{copyStatus}</p>}
      <details>
        <summary>View {noun} text</summary>
        <textarea id={membership?'application-text':'contact-email-text'} aria-label={'Copy your '+noun} value={text} readOnly rows={6}/>
      </details>
    </div>}
  </>;
}

export function FormNote({membership=false, direct}: {membership?: boolean; direct:boolean}) {
  if (membership && !direct) return null;
  return <div className={styles.privacy}>
    {direct && <span>{membership ? 'Submitted introductions are stored for administrator review.' : 'We use your details to respond to your inquiry.'}</span>}
    {!membership && <span>Prefer email? <a href={`mailto:${contactEmail}`}>{contactEmail}</a></span>}
  </div>;
}
