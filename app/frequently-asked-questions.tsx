'use client';

import Icon from "./site-icon";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MARKETPLACE_ORIGIN } from './site-links';
import { localApiAvailable } from './local-api';
import styles from './frequently-asked-questions.module.css';

const questions = [
  {id:'faq-who',title:'Who is WisConnect for?',answer:<p>Our focus is Black women entrepreneurs and visionaries across Africa and the diaspora. Explore <Link href="/join">Member-Owner participation and planned Member-Subscriber access</Link>, then discuss eligibility, fees and the right path with our team.</p>},
  {id:'faq-ownership',title:'What does shared ownership mean?',answer:<p>WisConnect brings businesses into a holding cooperative, with members participating in collective decisions by consensus. The aim is to build shared value across enterprises and community assets. Membership agreements set out each member’s rights, responsibilities and financial terms.</p>},
  {id:'faq-membership',title:'How do I express interest in membership?',answer:<IntroductionAnswer/>},
  {id:'faq-contribute',title:'What can I contribute?',answer:<p>Your business experience, professional skills, mentorship, local knowledge and relationships can all be part of the conversation. Tell us what you know, what you care about and where you would like to take part.</p>},
  {id:'faq-opportunities',title:'What opportunities are available now?',answer:<><p>You can <Link href="/businesses/">explore member businesses</Link>, read our project stories and <Link href="/join/">introduce yourself</Link> to discuss membership or partnerships.</p><p>Member-Subscriber packages, funding opportunities and program schedules are still being developed. <Link href={`${MARKETPLACE_ORIGIN}/`} target="_blank" rel="noopener noreferrer">See the planned benefits</Link> and ask the team what is available for your situation.</p></>},
  {id:'languages',title:'Is the website available in French?',answer:<><p>English is available now. French content is awaiting translation, review and an agreed launch date.</p><p lang="fr">La version française est en préparation. La date de publication reste à confirmer.</p></>},
];

function Arrow(){
  return <Icon kind="arrow"/>;
}

export function FrequentlyAskedQuestions(){
  const answers = useRef<HTMLDivElement>(null);

  function revealAnswer(id:string){
    const answer = document.getElementById(id);
    if(!(answer instanceof HTMLDetailsElement)||!answers.current?.contains(answer))return;
    answer.open=true;
    answer.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }

  useEffect(()=>{
    function revealHash(){
      const id=window.location.hash.slice(1);
      if(questions.some(question=>question.id===id))revealAnswer(id);
    }
    revealHash();
    window.addEventListener('hashchange',revealHash);
    return()=>window.removeEventListener('hashchange',revealHash);
  },[]);

  return <section id="faq" data-divider="background" className={styles.section} aria-labelledby="faq-title">
    <div className="shell">
      <div className={styles.answerLayout}>
        <header className={styles.heading} data-motion-heading>
          <h2 id="faq-title" data-motion-headline>Frequently asked questions</h2>
        </header>
        <div ref={answers} className={styles.answers} data-motion-stagger>
          {questions.map((question,index)=><details key={question.id} id={question.id} name="wisconnect-faq" className={styles.answer} open={index===0}>
            <summary><span>{question.title}</span><span className={styles.plus} aria-hidden="true"><Icon kind="plus"/></span></summary>
            <div className={styles.answerBody}>{question.answer}</div>
          </details>)}
        </div>
        <Link href="/contact" className={styles.contact}>Still have a question? Ask our team <Arrow/></Link>
      </div>
    </div>
  </section>;
}

function IntroductionAnswer(){
  const [direct,setDirect]=useState(false);useEffect(()=>setDirect(localApiAvailable()),[]);
  return <p>Complete the <Link href="/join">five-question introduction</Link>, review your answers and {direct ? 'submit them for the team to review' : 'send the prepared draft from your own email app'}. Completing the form does not send it automatically or make you a member.</p>;
}
