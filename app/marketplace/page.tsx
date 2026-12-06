import Link from 'next/link';
import { PublicSiteShell } from '../public-site-shell';
import { publicMetadata } from '../seo';
import { supportAreas } from '../support-areas';
import styles from './page.module.css';

export const metadata = publicMetadata('/marketplace/', 'Marketplace | WisConnect', 'Explore WisConnect’s upcoming consumer-facing Member-Subscriber membership, business support and global marketplace access.');

export default function MarketplacePage() {
  return <PublicSiteShell>
    <section className={styles.main} aria-labelledby="marketplace-title">
      <p className={styles.eyebrow}>WisConnect Marketplace</p>
      <h1 id="marketplace-title">Member-Subscriber access.</h1>
      <p className={styles.lede}>Our consumer-facing membership will offer packages with different levels of access.</p>
      <div id="member-subscriber" className={styles.access}>
        {supportAreas.filter(area=>area.id==='growth'||area.id==='connections').map(area=><section key={area.id}><h2>{area.title}</h2><p>{area.description}</p></section>)}
      </div>
      <div className={styles.next}>
        <h2>Package details are coming soon.</h2>
        <p>Subscription packages and access details will be shared here. Subscriptions are not open yet.</p>
        <Link href="/contact/?support=marketplace">Ask about Member-Subscriber access</Link>
      </div>
    </section>
  </PublicSiteShell>;
}
