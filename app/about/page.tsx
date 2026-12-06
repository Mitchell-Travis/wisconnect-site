import Link from 'next/link';
import { CooperativeIntroduction } from '../cooperative-introduction';
import { PublicSiteShell } from '../public-site-shell';
import { publicMetadata } from '../seo';
import styles from './page.module.css';

export const metadata = publicMetadata('/about/', 'About WisConnect | Our Mission & Vision', 'Meet WisConnect, a holding cooperative connecting Black women entrepreneurs across Africa and the diaspora through shared knowledge, collective resources, business and working relationships and a vision for community ownership.');

export default function AboutPage() {
  return <PublicSiteShell>
    <CooperativeIntroduction full/>
    <section className={styles.model} aria-labelledby="about-model-title">
      <p className={styles.eyebrow}>The cooperative model</p>
      <h2 id="about-model-title">Independent strengths.<br/><em>A shared structure.</em></h2>
      <div className={styles.columns}>
        <div>
          <h3>Businesses and people</h3>
          <p>Our members span food, child care, design, agriculture and professional services, bringing knowledge of their work and communities.</p>
          <p>WisConnect’s holding company model brings different enterprises into a shared structure, with professional support and a long-term vision for community-owned assets.</p>
        </div>
        <div>
          <h3>Building together</h3>
          <p>Members pool experience, build relationships and take part in decisions. WisConnect’s current members make collective decisions by consensus.</p>
          <p>The ambition reaches beyond individual enterprise: commercial space, local livelihoods and community ownership that support lasting growth.</p>
        </div>
      </div>
      <div className={styles.actions}>
        <Link href="/businesses/">Meet the businesses</Link>
        <Link href="/contact/">Talk with WisConnect</Link>
      </div>
    </section>
  </PublicSiteShell>;
}
