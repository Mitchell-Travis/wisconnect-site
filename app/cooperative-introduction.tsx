import Link from 'next/link';
import { assetPath } from './assets';
import styles from './cooperative-introduction.module.css';

export function CooperativeIntroduction({ full = false }: { full?: boolean }) {
  const Heading = full ? 'h1' : 'h2';
  return <section id="purpose" className={styles.section} aria-labelledby="purpose-title">
    <div className={styles.inner}>
      <div className={styles.copy} data-home-reveal>
        <p data-type="eyebrow" className={styles.eyebrow}>Independent businesses. Collective ambition.</p>
        <Heading id="purpose-title" data-section-headline>Your strengths.<br/>Our shared <em>future.</em></Heading>
        <p data-type="lead" className={styles.lede} data-section-description>{full ? 'WisConnect brings Black women entrepreneurs and visionaries together across Africa and the diaspora.' : 'We connect Black women in business through shared knowledge, collective resources, mutual business and working relationships, and a vision for community ownership.'}</p>
        {full && <p data-type="body" className={styles.description}>A holding cooperative built around shared knowledge, collective resources, business and working relationships and a long-term vision for community-owned assets.</p>}
        {!full && <Link data-ui="link" className={styles.link} href="/about/">Get to know the cooperative</Link>}
      </div>
      <figure className={styles.image} data-reveal-media>
        <img src={assetPath('bdavis-collaboration-1200.webp')} srcSet={`${assetPath('bdavis-collaboration-640.webp')} 640w, ${assetPath('bdavis-collaboration-1200.webp')} 1200w`} sizes="(max-width: 760px) 100vw, 45vw" width="1200" height="800" alt="Women collaborating over design work at BDavis Designs" loading="lazy" decoding="async"/>
        <figcaption>Ideas become possibilities when we connect.</figcaption>
      </figure>
      {full && <>
        <div id="mission-vision" className={styles.beliefs}>
          <section aria-labelledby="mission-title"><h2 id="mission-title">Our mission</h2><p>To provide connectivity among Black women visionaries through open-source technology and accessible inclusive spaces that mobilize personalized resources for collective abundance.</p></section>
          <section aria-labelledby="vision-title"><h2 id="vision-title">Our vision</h2><p>A transformative and co-created ecosystem made by and for every woman in Africa and the Diaspora.</p></section>
        </div>
      </>}
    </div>
  </section>;
}
