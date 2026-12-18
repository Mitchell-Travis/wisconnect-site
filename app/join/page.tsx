"use client";

import { contactEmail } from '../contact-email';
import Icon from "../site-icon";
import { localApiAvailable, newRequestId } from '../local-api';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { AnswerReview, FormActions, FormNote, InquiryPage } from '../inquiry-form';
import { ApiError } from '../account-api';
import { submitIntroduction } from './introduction-api';
import styles from '../inquiry-form.module.css';

const fieldLabels={name:'Full name',email:'Email address',location:'Location',expertise:'Your business or expertise',contribution:'Your contribution'};
type Field = keyof typeof fieldLabels;
const emptyAnswers={name:'',email:'',location:'',expertise:'',contribution:''};

export default function JoinPage(){
  const [reviewing,setReviewing]=useState(false);
  const [direct,setDirect]=useState(false);
  const [sending,setSending]=useState(false);
  const [sendError,setSendError]=useState('');
  const [receipt,setReceipt]=useState<number | null>(null);
  const submission=useRef<{id: string; answers: typeof emptyAnswers} | null>(null);
  const pending=useRef(false);
  useEffect(()=>setDirect(localApiAvailable()),[]);
  async function sendIntroduction(){
    if(pending.current || receipt !== null)return;
    pending.current=true;setSending(true);setSendError('');
    // Keep the same key and answers after uncertain delivery, including network timeouts.
    if(!submission.current)submission.current={id:newRequestId(),answers:{...answers}};
    try{const result=await submitIntroduction({...submission.current.answers,submission_id:submission.current.id});setReceipt(result.reference);}
    catch(error){if(error instanceof ApiError && [403,422,429].includes(error.status))submission.current=null;setSendError(error instanceof Error ? error.message : 'Could not save your introduction. Try again.');}
    finally{pending.current=false;setSending(false);}
  }
  const [answers,setAnswers]=useState(emptyAnswers);
  const [beforeEdit,setBeforeEdit]=useState<typeof emptyAnswers | null>(null);
  const [errors,setErrors]=useState<Partial<Record<Field,string>>>({});
  const summary=useRef<HTMLDivElement>(null);

  function updateAnswer(event:ChangeEvent<HTMLInputElement|HTMLTextAreaElement>){
    const {name,value}=event.currentTarget;
    setAnswers(previous=>({...previous,[name]:value}));
    setErrors(previous=>({...previous,[name]:undefined}));
  }

  function continueApplication(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(reviewing){if(direct)void sendIntroduction();return;}
    const form=event.currentTarget;
    const nextErrors:Partial<Record<Field,string>>={};
    for(const field of form.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('input, textarea')){
      if(!field.value.trim())nextErrors[field.name as Field]='Please add your answer.';
      else if(field instanceof HTMLInputElement && field.type==='email' && field.validity.typeMismatch)nextErrors.email='Enter an email address like maya@example.com.';
    }
    setErrors(nextErrors);
    if(Object.keys(nextErrors).length){requestAnimationFrame(()=>summary.current?.focus());return;}
    setBeforeEdit(null);
    setReviewing(true);
  }

  const application=[
    'WisConnect membership interest — introduction','',
    `Name: ${answers.name.trim()}`,`Email: ${answers.email.trim()}`,`Location: ${answers.location.trim()}`,'',
    'Business or professional expertise:',answers.expertise.trim(),'',
    'What I hope to contribute:',answers.contribution.trim()
  ].join('\n');
  const emailUrl=`mailto:${contactEmail}?subject=${encodeURIComponent(`Membership interest — ${answers.name.trim()}`)}&body=${encodeURIComponent(application)}`;

  const invalidFields=(Object.keys(fieldLabels) as Field[]).filter(key=>errors[key]);
  const fieldProps=(key:Field)=>({
    id:key==='name'?'full-name':key, name:key, required:true, value:answers[key], onChange:updateAnswer,
    'aria-invalid':!!errors[key],
    'aria-describedby':errors[key]?'join-'+key+'-error':undefined,
  });
  const errorText=(key:Field)=>errors[key]&&<p className={styles.fieldError} id={'join-'+key+'-error'}>{errors[key]}</p>;

  if(receipt!==null)return <InquiryPage kind="membership" stage="complete" title="Introduction received."
    intro="The WisConnect team will review your introduction. Membership still requires approval.">
    <div className={styles.confirmation} role="status">
      <Icon kind="check" size={28}/>
      <p>Reference #{receipt}. No confirmation email has been sent.</p>
      <Link className={styles.primary} href="/">Back to WisConnect <Icon kind="arrow" size={18}/></Link>
    </div>
  </InquiryPage>;

  return <InquiryPage kind="membership" stage={reviewing?'review':'write'}
    title={reviewing?'Review your introduction.':'Explore membership.'}
    intro={reviewing ? 'This introduction lets us know you’re interested. Membership depends on eligibility and a review by the cooperative.'
      : 'Tell us about yourself and what you’d like to bring to the cooperative.'}>
    <form onSubmit={continueApplication} noValidate aria-labelledby="step-title" aria-busy={sending}>
      {invalidFields.length>0&&<div ref={summary} className={styles.errorSummary} role="alert" tabIndex={-1}>
        <strong>Check {invalidFields.length===1?'this field':'these fields'}</strong>
        <ul>{invalidFields.map(key=><li key={key}><a href={'#'+fieldProps(key).id} onClick={event=>{
          event.preventDefault();document.getElementById(fieldProps(key).id)?.focus();
        }}>{fieldLabels[key]}</a></li>)}</ul>
      </div>}
      {reviewing ? <AnswerReview answers={[
        ['Full name',answers.name],['Email address',answers.email],['Location',answers.location],
        ['Your work',answers.expertise],['Your contribution',answers.contribution]
      ]}/> : <div className={styles.fields}>
        <div className={styles.pair}>
          <div>
            <label htmlFor="full-name">Full name</label>
            <input {...fieldProps('name')} autoComplete="name" maxLength={120} placeholder="Your name"/>
            {errorText('name')}
          </div>
          <div>
            <label htmlFor="email">Email address</label>
            <input {...fieldProps('email')} type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" autoCapitalize="none" spellCheck={false}/>
            {errorText('email')}
          </div>
        </div>
        <div>
          <label htmlFor="location">Where are you based?</label>
          <input {...fieldProps('location')} autoComplete="address-level2" maxLength={160} placeholder="City or neighborhood"/>
          {errorText('location')}
        </div>
        <div>
          <label htmlFor="expertise">What do you do?</label>
          <textarea {...fieldProps('expertise')} rows={3} maxLength={1200} placeholder="Tell us about your business, work or skills."/>
          {errorText('expertise')}
        </div>
        <div>
          <label htmlFor="contribution">What would you like to contribute?</label>
          <textarea {...fieldProps('contribution')} rows={3} maxLength={1200} placeholder="For example, mentorship, introductions or a community idea."/>
          {errorText('contribution')}
        </div>
      </div>}
      <FormActions key={String(reviewing)} kind="membership" reviewing={reviewing} direct={direct} busy={sending}
        retry={submission.current!==null}
        edit={()=>{setBeforeEdit(answers);setSendError('');setReviewing(false);}}
        cancel={beforeEdit?()=>{setAnswers(beforeEdit);setBeforeEdit(null);setErrors({});setReviewing(true);}:undefined}
        draft={emailUrl} text={application}/>
      {sendError&&<div className={styles.errorSummary} role="alert"><strong>{sendError}</strong>
        <p>{submission.current?'Your submitted answers are kept unchanged so a retry cannot create a duplicate.':'You can edit your answers before trying again.'}</p>
      </div>}
      <FormNote membership direct={direct}/>
    </form>
  </InquiryPage>;
}
