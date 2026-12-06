"use client";

import Link from 'next/link';
import Icon from './site-icon';
import { StoryFeature } from './story-feature';
import { StoryReader } from './story-reader';
import styles from './community-projects.module.css';

export function CommunityProjects(){
  return <StoryReader><section id="community-projects" data-divider="background" className={`section ${styles.section}`} aria-labelledby="projects-title">
    <div className="shell">
      <div className={`section-heading split-heading ${styles.heading}`}>
        <div><p className="eyebrow">The work taking shape</p><h2 id="projects-title" data-section-headline>Business growth.<br/><em>Community ownership.</em></h2></div>
        <div className={styles.intro}><p data-section-description>Explore the projects, events and experiences shaping our cooperative’s work.</p><Link href="/contact" className={styles.contact}>Talk with WisConnect <Icon kind="arrow" size={18}/></Link></div>
      </div>
      <StoryFeature/>
    </div>
  </section></StoryReader>;
}
