'use client';

import Icon from "./site-icon";

import { useState } from 'react';
import Link from 'next/link';
import { assetPath } from './assets';
import styles from './what-wisconnect-does.module.css';
import { supportAreas as areas, supportPhotos as photos } from './support-areas';

export function WhatWisConnectDoes() {
  const [active, setActive] = useState<number | null>(0);

  return <section id="what-we-do" data-divider="background" className={styles.section} aria-labelledby="what-we-do-title">
    <div className={styles.inner} data-content-rail>
      <header className={styles.heading} data-home-reveal>
        <div><p className={styles.eyebrow}>What we make possible</p>
        <h2 id="what-we-do-title" data-section-headline>More possibility.<br/><em>Less doing it alone.</em></h2></div>
        <div className={styles.intro}><p data-section-description>Practical support for the business you’re building and the community-owned you’re sustaining. A shared vision for what comes next.</p><Link className={styles.cta} href="/contact">Let’s talk</Link></div>
      </header>
      <div className={styles.solutions}>
        <div className={styles.visual} aria-hidden="true">
          {photos.map((photo,index)=><img key={photo} src={assetPath(photo)} alt="" width="640" height="640" loading="lazy" className={styles.preview} data-active={(active ?? 0)===index}/>)}
        </div>
        <div className={styles.accordion}>
          {areas.map((area,index)=><article key={area.name} className={styles.item} data-active={active===index}>
            <h3 className={styles.itemHeading}><button id={`support-trigger-${index}`} type="button" aria-expanded={active===index} aria-controls={`support-detail-${index}`} aria-labelledby={`support-name-${index}`} aria-describedby={`support-summary-${index}`} onClick={()=>setActive(current=>current===index?null:index)}>
              <span className={styles.itemLabel}><span id={`support-name-${index}`}>{area.name}</span><span id={`support-summary-${index}`} className={styles.summary}>{area.summary}</span></span><span className={styles.toggleIcon} aria-hidden="true"><Icon kind={active===index?"minus":"plus"} size={24}/></span>
            </button></h3>
            <div id={`support-detail-${index}`} className={styles.detail} role="region" aria-labelledby={`support-trigger-${index}`} aria-hidden={active!==index} inert={active!==index}>
              <div className={styles.detailClip}><div className={styles.detailBody}>
              <p className={styles.description}>{area.description}</p>
              {area.points.length>0&&<ul>{area.points.map(point=><li key={point}>{point}</li>)}</ul>}
              <Link className={styles.detailLink} href={area.href}>{area.action} <Icon kind="arrow" size={18}/></Link>
              <img className={styles.mobileImage} src={assetPath(photos[index])} alt="" width="640" height="640" loading="lazy"/>
              </div></div>
            </div>
          </article>)}
        </div>
      </div>
    </div>
  </section>;
}
