'use client';

import { useLayoutEffect, useState } from 'react';
import { useMemberReturn } from '../business-return';
import { Directory } from '../directory';
import { memberProfiles } from '../member-profiles';
import { MemberDialog } from '../member-profile-content';
import { VisionaryCard } from '../visionary-card';
import styles from './page.module.css';

const normalize=(value:string)=>value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

export function MemberDirectory() {
  const [query,setQuery]=useState('');
  const [selected,setSelected]=useState<number|null>(null);
  useMemberReturn(setSelected);
  useLayoutEffect(()=>{
    const restore=()=>setQuery(new URLSearchParams(window.location.search).get('q')??'');
    restore();window.addEventListener('popstate',restore);
    return()=>window.removeEventListener('popstate',restore);
  },[]);
  const search=(value:string)=>{
    setQuery(value);
    const params=new URLSearchParams();if(value)params.set('q',value);
    window.history.replaceState(null,'',window.location.pathname+(params.size?`?${params}`:''));
  };
  const visible=memberProfiles.map((member,index)=>({member,index})).filter(({member})=>normalize([member.name,member.role,member.location,...member.expertise].join(' ')).includes(normalize(query.trim())));

  return <div className={styles.directory}
    onPointerDownCapture={event=>{event.currentTarget.dataset.inputMethod='pointer';}}
    onKeyDownCapture={event=>{event.currentTarget.dataset.inputMethod='keyboard';}}>
    <Directory kind="members" query={query} search={search} count={visible.length} reset={query ? ()=>search('') : undefined}>
      <div className={styles.grid}>
        {visible.map(({member,index})=><VisionaryCard key={member.name} member={member} onReadProfile={()=>setSelected(index)}/>)}
      </div>
    </Directory>
    <MemberDialog index={selected} onClose={()=>setSelected(null)}/>
  </div>;
}
