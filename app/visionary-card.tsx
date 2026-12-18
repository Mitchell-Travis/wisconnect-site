'use client';

import { assetPath } from './assets';
import type { MemberProfile } from './member-profiles';
import Icon from './site-icon';
import styles from './visionary-card.module.css';

export function VisionaryCard({ member, onReadProfile }: { member: MemberProfile; onReadProfile: () => void }) {
  return <button type="button" className={styles.card} data-dialog-control aria-haspopup="dialog"
    aria-label={`View profile for ${member.name}`} onClick={event=>{
      event.currentTarget.focus({preventScroll:true});
      onReadProfile();
    }}>
    <span className={styles.portrait}>
      <img src={assetPath(`${member.image}-studio-480.webp`)}
        srcSet={`${assetPath(`${member.image}-studio-320.webp`)} 320w, ${assetPath(`${member.image}-studio-480.webp`)} 480w, ${assetPath(`${member.image}-studio-800.webp`)} 800w`}
        sizes="(max-width:700px) 45vw, (max-width:1000px) 30vw, 306px"
        style={{objectPosition:member.portraitPosition, transform:member.portraitScale ? `scale(${member.portraitScale})` : undefined}}
        alt="" width="800" height="800" loading="lazy" decoding="async"/>
      <span className={styles.open}><Icon kind="plus" size={18}/></span>
    </span>
    <strong>{member.name}</strong>
    <span className={styles.role}>{member.cardRole}</span>
  </button>;
}
