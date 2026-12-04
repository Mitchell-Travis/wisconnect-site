'use client';

import { useEffect, useRef } from 'react';
import { FrequentlyAskedQuestions } from './frequently-asked-questions';
import { NextStep } from './next-step';
import styles from './home-closing.module.css';

export function HomeClosing(){
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const group=root.current;
    const invitation=group?.querySelector<HTMLElement>('#join');
    if(!group||!invitation)return;
    const measure=()=>group.style.setProperty('--closing-next-height',`${invitation.offsetHeight}px`);
    measure();
    group.dataset.ready='true';
    const observer=new ResizeObserver(measure);
    observer.observe(invitation);
    // Keyboard focus must uncover controls that are still behind the FAQ panel.
    const uncover=(event:FocusEvent)=>{
      if(!(event.target instanceof HTMLElement)||!invitation.contains(event.target))return;
      const panel=group.querySelector<HTMLElement>('#faq');
      if(panel&&panel.getBoundingClientRect().bottom>event.target.getBoundingClientRect().top){
        window.scrollTo({top:panel.getBoundingClientRect().bottom+scrollY-76,behavior:'instant'});
      }
    };
    group.addEventListener('focusin',uncover);
    return()=>{observer.disconnect();group.removeEventListener('focusin',uncover);delete group.dataset.ready;group.style.removeProperty('--closing-next-height');};
  },[]);
  return <div ref={root} className={styles.closing} data-home-closing><FrequentlyAskedQuestions/><NextStep/></div>;
}
