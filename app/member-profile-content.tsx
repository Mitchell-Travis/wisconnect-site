import Link from 'next/link';
import Icon from './site-icon';
import {assetPath} from './assets';
import { BusinessProfileLink } from './business-return';
import {businesses} from './businesses';
import type {MemberProfile} from './member-profiles';
import styles from './page.module.css';

function ArrowUpRightIcon(){return <Icon kind="external"/>;}

export function MemberProfileContent({member,index,total,onClose}:{member:MemberProfile;index:number;total:number;onClose:()=>void}){
  return <>
        <div className={styles.sheetToolbar}><span className={styles.sheetHandle} aria-hidden="true"/><button className={styles.sheetClose} data-dialog-control type="button" onClick={onClose} aria-label="Close profile" autoFocus><span aria-hidden="true"><Icon kind="close"/></span></button></div>
        <div className={styles.sheetGrid}>
          <div className={styles.sheetIntro}><p className="eyebrow">Meet our members · {String(index+1).padStart(2,'0')} / {String(total).padStart(2,'0')}</p><h2 id="profile-name">{member.name}</h2><p id="profile-role" className={styles.sheetRole}>{member.role}</p>{member.location && <p className={styles.sheetLocation}>{member.location}</p>}</div>
          <img className={styles.sheetPortrait} src={assetPath(`${member.image}-studio-800.webp`)} alt={`Portrait of ${member.name}`} width="800" height="800"/>
          <div className={styles.sheetBio}>{member.bio.split('\n\n').map((paragraph,index)=><p key={index}>{paragraph}</p>)}{businesses.filter(b=>b.profile===member.name).length>0&&<div className={styles.profileBusinesses}><h3>Her business connections</h3>{businesses.filter(b=>b.profile===member.name).map(b=><BusinessProfileLink key={b.id} id={b.id} memberIndex={index}>{b.name} <ArrowUpRightIcon/></BusinessProfileLink>)}</div>}<ul aria-label="Areas of expertise">{member.expertise.map(item=><li key={item}><Icon kind="check" size={18}/>{item}</li>)}</ul><Link data-ui="button" className={styles.sheetAction} href="/join">Introduce yourself <ArrowUpRightIcon/></Link></div>
        </div>
      </>;
}
