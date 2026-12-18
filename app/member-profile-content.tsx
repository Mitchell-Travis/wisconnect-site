'use client';

import { useLayoutEffect, useRef } from 'react';
import Link from 'next/link';
import Icon from './site-icon';
import { assetPath } from './assets';
import { BusinessProfileLink } from './business-return';
import { businesses } from './businesses';
import { businessProfile } from './business-profiles';
import { memberProfiles } from './member-profiles';
import styles from './member-profile.module.css';

export function MemberDialog({ index, onClose }: { index: number | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const sheet = dialog.current;
    if (!sheet || index === null) return;
    sheet.showModal();
    return () => { if (sheet.open) sheet.close(); };
  }, [index]);

  if (index === null) return null;
  const member = memberProfiles[index];
  const connections = businesses.filter(b => b.profile === member.name);
  return <dialog ref={dialog} className={styles.sheet} data-home-type
    aria-labelledby="profile-name" aria-describedby="profile-role"
    onClose={event => { if (!event.currentTarget.open) onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
    <div className={styles.content}>
      <div className={styles.toolbar}>
        <button type="button" aria-label="Close profile" data-dialog-control autoFocus onClick={()=>dialog.current?.close()}>
          <Icon kind="close" size={22}/>
        </button>
      </div>
      <div className={styles.layout}>
        <div className={styles.portrait}>
          <img src={assetPath(member.image+'-studio-800.webp')} alt={`Portrait of ${member.name}`} width="800" height="800"
            style={{objectPosition:member.portraitPosition, transform:member.portraitScale ? `scale(${member.portraitScale})` : undefined}}/>
        </div>
        <header>
          <h2 id="profile-name">{member.name}</h2>
          <p id="profile-role">{member.role}</p>
          {member.location && <p className={styles.location}><Icon kind="pin" size={16}/>{member.location}</p>}
        </header>
        <div className={styles.body}>
          {connections.length > 0 && <div className={styles.connections}>
            {connections.map(b=><BusinessProfileLink key={b.id} id={b.id} memberIndex={index}>
              <img src={assetPath(businessProfile(b).photos[0].src)} alt="" width="54" height="54"/>
              <span>{b.name}</span><Icon kind="arrow" size={19}/>
            </BusinessProfileLink>)}
          </div>}
          {member.bio.split('\n\n').map((paragraph,i)=><p key={i}>{paragraph}</p>)}
          <ul aria-label="Areas of expertise">
            {member.expertise.map(item=><li key={item}>{item}</li>)}
          </ul>
          <Link data-ui="button" className={styles.join} href="/join/">Introduce yourself <Icon kind="arrow" size={16}/></Link>
        </div>
      </div>
    </div>
  </dialog>;
}
