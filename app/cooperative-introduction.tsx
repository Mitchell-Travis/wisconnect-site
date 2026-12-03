import { assetPath } from './assets';
import styles from './cooperative-introduction.module.css';

export function CooperativeIntroduction() {
  return <section id="purpose" className={styles.section} aria-labelledby="purpose-title">
    <div className={styles.inner}>
      <div className={styles.copy} data-home-reveal>
        <p className={styles.eyebrow}>Independent businesses. Collective ambition.</p>
        <h2 id="purpose-title" data-section-headline>Your strengths.<br/>Our shared <em>future.</em></h2>
        <p className={styles.lede} data-section-description>WisConnect brings Black women entrepreneurs and visionaries together across Africa and the diaspora.</p>
        <p className={styles.description}>A holding cooperative built around shared knowledge, business relationships and a long-term vision for community-owned assets.</p>
        <a className={styles.link} href="#cooperative-model">Get to know the cooperative</a>
      </div>
      <figure className={styles.image} data-reveal-media>
        <img src={assetPath('bdavis-collaboration-1200.webp')} srcSet={`${assetPath('bdavis-collaboration-640.webp')} 640w, ${assetPath('bdavis-collaboration-1200.webp')} 1200w`} sizes="(max-width: 760px) 100vw, 45vw" width="1200" height="800" alt="Women collaborating over design work at BDavis Designs" loading="lazy" decoding="async"/>
        <figcaption>Ideas become possibilities when we connect.</figcaption>
      </figure>
      <div className={styles.beliefs}>
        <details><summary>Our mission <span aria-hidden="true">+</span></summary><p>To provide connectivity among Black women visionaries through open-source technology and accessible inclusive spaces that mobilize personalized resources for collective abundance.</p></details>
        <details><summary>Our vision <span aria-hidden="true">+</span></summary><p>A transformative and co-created ecosystem made by and for every woman in Africa and the Diaspora.</p></details>
      </div>
      <p className={styles.credit}>Photo from BDavis Designs</p>
    </div>
  </section>;
}
