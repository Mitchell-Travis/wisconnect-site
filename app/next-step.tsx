'use client';

import Link from 'next/link';
import { assetPath } from './assets';
import { NewsletterSignup } from './newsletter/signup';
import styles from './next-step.module.css';

export function NextStep() {
  return <section id="join" data-divider="background" className={styles.section} aria-labelledby="join-title">
    <div className={styles.surface} data-invitation-surface>
      <div className={styles.inner} data-content-rail>
        <div className={styles.composition}>
          <div className={styles.statement} data-home-reveal>
            <p data-type="eyebrow" className={styles.eyebrow}>Your next step. Our shared future.</p>
            <h2 id="join-title" data-section-headline>Bring your experience.<em>Shape what grows.</em></h2>
            <p data-section-description data-type="lead" className={styles.lede}>Your business, knowledge and ideas have a place in the conversation.</p>
          </div>
          <div className={styles.actions} data-home-reveal>
            <Link data-ui="button" className={styles.primary} href="/join">Introduce yourself</Link>
            <Link data-ui="link" className={styles.secondary} href="/contact">Explore a partnership</Link>
          </div>
          <div className={styles.artwork} data-reveal-media aria-hidden="true">
            <picture>
              <source type="image/avif" srcSet={assetPath('next-step-gold-ribbon.avif')}/>
              <img src={assetPath('next-step-gold-ribbon.png')} width="1254" height="1254" alt="" loading="lazy"/>
            </picture>
          </div>
        </div>
        <div className={styles.connection} data-motion-enter><NewsletterSignup tone="feature"/></div>
      </div>
    </div>
  </section>;
}
