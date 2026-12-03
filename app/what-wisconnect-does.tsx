'use client';

import Icon from "./site-icon";

import { useState } from 'react';
import Link from 'next/link';
import { assetPath } from './assets';
import styles from './what-wisconnect-does.module.css';

const photos = ['business-professional.webp', 'project-community-planning-640.webp', 'business-design-process.webp', 'purpose-community-640.webp'];

const areas = [
  { name: 'Advising', title: 'Cooperative governance & operations advice', summary: 'Advice for your business. A voice in shared decisions.', description: 'Explore business operations and shared decisions with practical advice.', points: ['Operations advice', 'Business guidance', 'Shared decision-making'] },
  { name: 'Spaces', title: 'Commercial space & community ownership', summary: 'Space to work, grow and serve your community.', description: 'Our vision includes affordable commercial space and community-owned assets for local businesses.', points: ['Affordable commercial space', 'Inclusive development', 'Community-owned assets'] },
  { name: 'Growth', title: 'Business development & visibility', summary: 'Build your business. Help more people discover it.', description: 'Consulting, shared marketing and introductions. In Liberia, this includes construction, agriculture, and food and beverage businesses.', points: ['Business consulting', 'Shared marketing', 'Entrepreneur introductions'] },
  { name: 'Connections', title: 'Trade & relationships across borders', summary: 'Reach beyond your local market.', description: 'Explore ways to access markets and build relationships with partners, suppliers and customers across borders.', points: ['International markets', 'Business partnerships', 'Build a global value chain'] },
];

export function WhatWisConnectDoes() {
  const [active, setActive] = useState(0);

  return <section id="what-we-do" data-divider="background" className={styles.section} aria-labelledby="what-we-do-title">
    <div className={styles.inner} data-content-rail>
      <header className={styles.heading} data-home-reveal>
        <div><p className={styles.eyebrow}>What we make possible</p>
        <h2 id="what-we-do-title" data-section-headline>More possibility.<br/><em>Less going it alone.</em></h2></div>
        <div className={styles.intro}><p data-section-description>Practical support for the business you’re building. A shared vision for what comes next.</p><Link className={styles.cta} href="/contact">Let’s talk</Link></div>
      </header>
      <div className={styles.solutions}>
        <div className={styles.visual} aria-hidden="true">
          {photos.map((photo,index)=><img key={photo} src={assetPath(photo)} alt="" width="640" height="640" loading="lazy" className={styles.preview} data-active={active===index}/>)}
        </div>
        <div className={styles.accordion}>
          {areas.map((area,index)=><article key={area.name} className={styles.item} data-active={active===index}
            onPointerMove={event=>{if(event.pointerType==='mouse'&&window.matchMedia('(min-width: 761px) and (hover: hover)').matches)setActive(index);}}>
            <h3 className={styles.itemHeading}><button id={`support-trigger-${index}`} type="button" aria-expanded={active===index} aria-controls={`support-detail-${index}`} onClick={()=>setActive(index)} onFocus={()=>setActive(index)}>
              {area.name}<span aria-hidden="true"><Icon kind="external" size={28}/></span>
            </button></h3>
            <div id={`support-detail-${index}`} className={styles.detail} role="region" aria-labelledby={`support-trigger-${index}`} aria-hidden={active!==index} inert={active!==index}>
              <div className={styles.detailClip}><div className={styles.detailBody}>
              <p className={styles.detailTitle}>{area.title}</p>
              <p className={styles.description}>{area.description}</p>
              <ul>{area.points.map(point=><li key={point}>{point}</li>)}</ul>
              <Link className={styles.detailLink} href="/contact">Explore {area.name.toLowerCase()} <Icon kind="arrow" size={18}/></Link>
              <img className={styles.mobileImage} src={assetPath(photos[index])} alt="" width="640" height="640" loading="lazy"/>
              </div></div>
            </div>
          </article>)}
        </div>
      </div>
      <p className={styles.note}>Support is taking shape and varies by location. Ask what’s available for your business today. Photography is illustrative.</p>
    </div>
  </section>;
}
