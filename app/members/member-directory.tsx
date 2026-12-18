'use client';

import { useMemberReturn } from '../business-return';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {PublicSiteShell} from '../public-site-shell';
import {memberProfiles} from '../member-profiles';
import {MemberProfileContent} from '../member-profile-content';
import {VisionaryCard} from '../visionary-card';
import Icon from '../site-icon';
import homeStyles from '../page.module.css';
import styles from './page.module.css';

const normalize=(value:string)=>value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

export function MemberDirectory(){
  const [query,setQuery]=useState('');
  const [selected,setSelected]=useState<number|null>(null);
  useMemberReturn(setSelected);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const restore=()=>setQuery(new URLSearchParams(window.location.search).get('q')??'');
    restore();window.addEventListener('popstate',restore);
    return()=>window.removeEventListener('popstate',restore);
  },[]);
  const search=(value:string)=>{
    setQuery(value);
    const params=new URLSearchParams();if(value)params.set('q',value);
    window.history.replaceState(null,'',window.location.pathname+(params.size?`?${params}`:''));
  };
  useEffect(()=>{
    if(selected===null)return;
    const sheet=dialog.current;
    const previous=document.documentElement.style.overflow;
    sheet?.showModal();document.documentElement.style.overflow='hidden';
    return()=>{document.documentElement.style.overflow=previous;if(sheet?.open)sheet.close();};
  },[selected]);
  const close=()=>dialog.current?.close();
  const visible=memberProfiles.map((member,index)=>({member,index})).filter(({member})=>normalize([member.name,member.role,member.location,...member.expertise].join(' ')).includes(normalize(query.trim())));

  return <PublicSiteShell>
    <header className={styles.intro}>
      <p data-type="eyebrow" className={styles.eyebrow}>The people behind the possibility</p>
      <h1>Meet our members.</h1>
      <p>Different experiences. A shared belief in what we can build together.</p>
      <div className={styles.search}><Icon kind="search" size={20}/><input type="search" aria-label="Search members" placeholder="Search by name, expertise or location" value={query} onChange={event=>search(event.target.value)}/>{query&&<button type="button" aria-label="Clear member search" onClick={()=>search('')}><Icon kind="close" size={18}/></button>}</div>
    </header>
    <section className={styles.directory} data-divider="background" aria-labelledby="all-members-title">
      <div className={styles.toolbar}><h2 id="all-members-title">{query?'Your member matches':'All members'}</h2><span role="status" aria-live="polite">{visible.length} {visible.length===1?'member':'members'}</span><Link href="/businesses/">Explore their businesses <Icon kind="arrow" size={16}/></Link></div>
      <div className={styles.grid}>{visible.map(({member,index})=><VisionaryCard key={member.name} member={member} onReadProfile={()=>setSelected(index)}/>)}</div>
      {!visible.length&&<div className={styles.empty}><h3>No members found.</h3><p>Try another name, area of expertise or location.</p><button type="button" onClick={()=>search('')}>Show all members</button></div>}
    </section>
    <section className={styles.invitation} data-divider="background"><h2>Your experience belongs in the conversation.</h2><p>Tell us about your work and your interest in WisConnect.</p><Link href="/join">Introduce yourself <Icon kind="arrow" size={18}/></Link></section>
    <dialog ref={dialog} className={`${homeStyles.profileDialog} ${homeStyles.visionarySheet}`} aria-labelledby="profile-name" aria-describedby="profile-role" onClose={()=>setSelected(null)} onClick={event=>{
      if(event.target!==event.currentTarget)return;
      const rect=event.currentTarget.getBoundingClientRect();
      if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)close();
    }}>{selected!==null&&<MemberProfileContent member={memberProfiles[selected]} index={selected} total={memberProfiles.length} onClose={close}/>}</dialog>
  </PublicSiteShell>;
}
