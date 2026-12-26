'use client';

import { contactEmail } from '../contact-email';
import Icon from "../site-icon";

import Link from 'next/link';
import { localApiAvailable, localApiUrl } from '../local-api';
import { useContactSubmission } from '../use-contact-submission';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import styles from '../inquiry-form.module.css';
import { AnswerReview, FormActions, FormNote, InquiryPage } from '../inquiry-form';
import { sectors, type Sector } from '../business-sectors';
import { businesses } from '../businesses';
import { supportAreas } from '../support-areas';

const emptyAnswers = { name: '', email: '', topic: 'General inquiry', message: '' };
const labels = { name: 'Full name', email: 'Email address', message: 'Your message' };
type RequiredField = keyof typeof labels;
type Errors = Partial<Record<RequiredField, string>>;

export default function ContactForm() {
  const [reviewing, setReviewing] = useState(false);
  const [beforeEdit, setBeforeEdit] = useState<typeof emptyAnswers | null>(null);
  const [answers, setAnswers] = useState(emptyAnswers);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [available, setAvailable] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [sector, setSector] = useState<Sector | null>(null);
  const [support, setSupport] = useState<(typeof supportAreas)[number] | null>(null);
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ reference: number; test_mode: boolean } | null>(null);
  const summary = useRef<HTMLDivElement>(null);
  const submission = useContactSubmission();
  const submitting = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const requestedSector = params.get('sector');
    const matchedSector = sectors.find(item => item === requestedSector);
    const requestedSupport = params.get('support');
    const matchedSupport = supportAreas.find(item => item.id === (requestedSupport === 'connections' ? 'marketplace' : requestedSupport));
    const business = businesses.find(item => item.name === params.get('business'));
    if (business) {
      setBusinessName(business.name);
      setAnswers({ ...emptyAnswers, topic: 'Member enterprises', message: `Hello WisConnect, could you introduce me to ${business.name}?` });
    } else if (matchedSector) {
      setSector(matchedSector);
      setAnswers({ ...emptyAnswers, topic: 'Member enterprises', message: `Hello WisConnect, I’d like to learn more about ${matchedSector.toLowerCase()} in your Chicago network. Could you help me find a business or make an introduction?` });
    } else if (matchedSupport) {
      setSupport(matchedSupport);
      setAnswers({ ...emptyAnswers, message: `Hello WisConnect, ${matchedSupport.inquiry}` });
    }
    setAvailable(localApiAvailable());
    setReady(true);
  }, []);
  function updateAnswer(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.currentTarget;
    setAnswers(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name]: undefined }));
    setError('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !ready) return;
    if (!reviewing) {
      const nextErrors: Errors = {};
      if (!answers.name.trim()) nextErrors.name = 'Enter your name.';
      if (!answers.message.trim()) nextErrors.message = 'Tell us how we can help.';
      const email = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
      if (!answers.email.trim()) nextErrors.email = 'Enter your email address.';
      else if (email.validity.typeMismatch) nextErrors.email = 'Enter an email address like name@example.com.';
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        requestAnimationFrame(() => summary.current?.focus());
        return;
      }
      setBeforeEdit(null);
      setReviewing(true);
      return;
    }
    if (!available) return;
    submitting.current = true;
    setBusy(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);
    try {
      const response = await fetch(localApiUrl('/contact'), {
        method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json', 'X-WisConnect-Request': '1' },
        body: submission.body(answers),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(response.status === 404 || response.status >= 500
        ? `Submissions are temporarily unavailable. Your answers are still here. Please try again, or email ${contactEmail}.`
        : typeof result.detail === 'string' ? result.detail : 'We couldn’t save your message. Please try again.');
      if (result.received !== true || typeof result.reference !== 'number') throw new Error('We couldn’t confirm receipt. Please try again.');
      setReceipt(result);
      setAnswers(emptyAnswers);
      submission.clear();
    } catch (reason) {
      setError(reason instanceof Error && reason.name !== 'AbortError' && !(reason instanceof TypeError)
        ? reason.message : `We couldn’t confirm receipt. Your answers are still here. Please try again, or email ${contactEmail}.`);
    } finally {
      clearTimeout(timeout);
      submitting.current = false;
      setBusy(false);
    }
  }

  const invalidFields = (Object.keys(labels) as RequiredField[]).filter(key => errors[key]);
  const emailBody = `Name: ${answers.name.trim()}\nEmail: ${answers.email.trim()}\nTopic: ${answers.topic}\n\n${answers.message.trim()}`;
  const emailHref = `mailto:${contactEmail}?subject=${encodeURIComponent(sector ? `Chicago sector inquiry: ${sector}` : `WisConnect inquiry: ${support?.name ?? answers.topic}`)}&body=${encodeURIComponent(emailBody)}`;
  const fieldProps = (key: RequiredField) => ({
    id: 'contact-' + key, name: key, value: answers[key], onChange: updateAnswer, required: true,
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? 'contact-' + key + '-error' : undefined,
  });
  const errorText = (key: RequiredField) => errors[key] && <p className={styles.fieldError} id={'contact-' + key + '-error'}>{errors[key]}</p>;

  if (receipt) return <InquiryPage kind="contact" stage="complete" title="Thanks for reaching out."
    intro="We received your message. The WisConnect team can reply to the address you provided.">
    <div role="status" className={styles.confirmation}>
      <Icon kind="check" size={28}/>
      <p>Reference #{receipt.reference}</p>
      {receipt.test_mode && <p>Saved in the local dashboard. Email notifications currently go to the test inbox.</p>}
      <Link className={styles.primary} href="/">Back to WisConnect <Icon kind="arrow" size={18}/></Link>
    </div>
  </InquiryPage>;

  const intro = businessName ? <>Request an introduction to <strong>{businessName}</strong>. You can personalize the message below.</>
    : sector ? <>Ask about <strong>{sector.toLowerCase()}</strong> in Chicago. We’ve started a message for you.</>
    : support ? <>Ask us about <strong>{support.name.toLowerCase()}</strong>. Add your location and what your business needs.</>
    : 'Ask a question, share an idea or request an introduction.';

  return <InquiryPage kind="contact" stage={reviewing ? 'review' : 'write'}
    title={reviewing ? 'Review your message.' : 'Get in touch.'}
    intro={reviewing ? (available ? 'Check your details before sending your message to WisConnect.' : 'Open the draft and press Send in your email app to reach WisConnect.') : intro}>
    <form onSubmit={submit} noValidate aria-label="Contact WisConnect" aria-busy={busy}>
      {invalidFields.length > 0 && <div ref={summary} className={styles.errorSummary} role="alert" tabIndex={-1}>
        <strong>Check {invalidFields.length === 1 ? 'this field' : 'these fields'}</strong>
        <ul>{invalidFields.map(key => <li key={key}><a href={'#contact-' + key} onClick={event => {
          event.preventDefault(); document.getElementById('contact-' + key)?.focus();
        }}>{labels[key]}</a></li>)}</ul>
      </div>}
      <fieldset disabled={!ready || busy}>
        <legend className={styles.srOnly}>Your contact details and message</legend>
        {reviewing ? <AnswerReview answers={[
          ['Full name',answers.name],['Email address',answers.email],['Topic',answers.topic],['Your message',answers.message]
        ]}/> : <div className={styles.fields}>
          <div className={styles.pair}>
            <div>
              <label htmlFor="contact-name">Full name</label>
              <input {...fieldProps('name')} autoComplete="name" placeholder="Your name" maxLength={120}/>
              {errorText('name')}
            </div>
            <div>
              <label htmlFor="contact-email">Email address</label>
              <input {...fieldProps('email')} type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="you@example.com" maxLength={254}/>
              {errorText('email')}
            </div>
          </div>
          <div>
            <label htmlFor="contact-topic">Topic</label>
            <div className={styles.select}>
              <select id="contact-topic" name="topic" value={answers.topic} onChange={updateAnswer}>
                <option>General inquiry</option><option>Membership</option><option>Partnerships</option><option>Member enterprises</option>
              </select>
              <Icon kind="chevronDown" size={18}/>
            </div>
          </div>
          <div>
            <label htmlFor="contact-message">Your message</label>
            <textarea {...fieldProps('message')} placeholder="How can we help?" rows={5} maxLength={3000}/>
            {errorText('message')}
            {answers.message.length >= 2700 && <small>{3000 - answers.message.length} characters remaining</small>}
          </div>
        </div>}
        <FormActions key={String(reviewing)} kind="contact" reviewing={reviewing} direct={available} busy={busy}
          edit={()=>{setBeforeEdit(answers);setError('');setReviewing(false);}}
          cancel={beforeEdit ? ()=>{setAnswers(beforeEdit);setErrors({});setBeforeEdit(null);setReviewing(true);} : undefined}
          draft={emailHref} text={emailBody}/>
      </fieldset>
      {error && <div className={styles.errorSummary} role="alert">{error}</div>}
      {!reviewing && <FormNote direct={available}/>}
    </form>
  </InquiryPage>;
}
