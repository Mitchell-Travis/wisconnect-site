import Link from 'next/link';
import { assetPath } from '../assets';
import { MarketplaceShell } from './marketplace-shell';
import { publicMetadata } from '../seo';
import { MAIN_SITE_ORIGIN, MARKETPLACE_ORIGIN } from '../site-links';
import Icon from '../site-icon';
import { MarketplacePreview } from './marketplace-preview';
import { MarketplaceWaitlist } from './marketplace-waitlist';
import { MarketplaceMotion } from './marketplace-motion';
import { MarketplaceInvitation } from './marketplace-invitation';
import { MarketplaceStorefronts } from './marketplace-storefronts';
import { MarketplaceHero } from './marketplace-hero';
import { marketplaceCollections as collections } from './marketplace-collections';
import home from '../page.module.css';
import styles from './page.module.css';

export const metadata = publicMetadata(
  `${MARKETPLACE_ORIGIN}/`,
  'Online Marketplace Preview | WisConnect',
  'Preview the WisConnect cooperative marketplace. Discover fashion, coffee, catering and design from Black women entrepreneurs and explore planned Member-Subscriber benefits.',
);

const inquiry = `${MAIN_SITE_ORIGIN}/contact/?support=marketplace`;

export default function MarketplacePage() {
  return <MarketplaceInvitation><MarketplaceShell>
    <MarketplaceMotion>
      <img className={home.heroMark} src={assetPath('wisconnect-logo-approved-320.webp')} width="320" height="218" alt=""/>

      <section id="marketplace" className={`${styles.hero} ${home.heroOpening}`} aria-labelledby="marketplace-title">
        <div className={styles.intro}>
          <p className={styles.label} data-hero-fade data-type="label">Coming soon</p>
          <h1 id="marketplace-title">
            <span><span className={home.heroLine}>Independent businesses.</span></span>{' '}
            <span><span className={home.heroLine}>One shared marketplace.</span></span>
          </h1>
          <p className={styles.lead} data-hero-fade data-type="intro">Discover fashion, food and design from the Black women entrepreneurs behind our cooperative.</p>
          <div className={styles.actions} data-hero-fade>
            <a className={styles.button} href="#waitlist">Join the waitlist</a>
            <a className={styles.textLink} href="#preview">Preview the marketplace</a>
          </div>
        </div>

        <MarketplaceHero collections={collections}/>
      </section>

      <MarketplaceStorefronts collections={collections}/>

      <section id="preview" className={styles.preview} aria-labelledby="preview-title">
        <h2 data-motion-headline id="preview-title">Explore what our members offer</h2>
        <p data-motion-enter data-type="intro" className={styles.lead}>Browse a selection from our cooperative. Each item opens on the business’s own site while we build the marketplace.</p>
        <MarketplacePreview collections={collections}/>
        <Link data-motion-enter className={styles.textLink} href={`${MAIN_SITE_ORIGIN}/businesses/`}>Explore all businesses <Icon kind="arrow" size={18}/></Link>
      </section>

      <section id="member-subscriber" className={styles.membership} aria-labelledby="member-title">
        <div className={styles.split}>
          <div data-motion-heading>
            <p data-type="label" className={styles.label}>Member-Subscriber access</p>
            <h2 data-motion-headline id="member-title">Learn from other business owners.</h2>
            <p className={styles.lead} data-type="intro">Alongside the marketplace, we’re planning ways for entrepreneurs to share skills and build relationships. Subscriptions aren’t open yet.</p>
            <div className={styles.benefits} data-motion-stagger>
              <details name="benefit" open>
                <summary>Workshops and coaching</summary>
                <p>Member-Owners and affiliates plan to share practical guides, lead workshops and offer one-on-one business coaching.</p>
              </details>
              <details name="benefit">
                <summary>Connections across borders</summary>
                <p>Through meetups and a global trade network, we plan to introduce members to potential suppliers, partners and customers across Africa and the diaspora.</p>
              </details>
            </div>
            <Link className={styles.button} href={inquiry}>Ask about access</Link>
          </div>
          <figure className={styles.memberEvent}><div className={styles.memberPhotos} data-reveal-media>
            <img src={assetPath('wci-community-roundtable-1600.webp')} alt="Participants exchanging ideas around a table at the Wisdom Connection Initiative Community Design Event" loading="lazy" width="1600" height="1067"/>
            <img src={assetPath('wci-community-planning-1600.webp')} alt="Participants reviewing plans and sharing ideas at the Wisdom Connection Initiative Community Design Event" loading="lazy" width="1600" height="1067"/>
          </div><figcaption>From the Wisdom Connection Initiative Community Design Event.</figcaption></figure>
        </div>
      </section>

      <section id="marketplace-faq" className={styles.faq} aria-labelledby="marketplace-questions">
        <h2 data-motion-headline id="marketplace-questions">Marketplace FAQ</h2>
        <div data-motion-stagger>
          <details>
            <summary>When will the marketplace open?</summary>
            <p>We haven’t announced a date yet. <a href="#waitlist">Join the waitlist</a> for a launch email, or <a href="#preview">preview member offerings</a> now.</p>
          </details>
          <details>
            <summary>Can I buy something today?</summary>
            <p>Follow a product or menu link to the business’s website for current prices, availability and orders. WisConnect doesn’t take payments here.</p>
          </details>
          <details>
            <summary>How can I introduce my business?</summary>
            <p><Link href={`${MAIN_SITE_ORIGIN}/join/`}>Explore Member-Owner participation</Link> if you’re interested in shared ownership, or <Link href={`${MAIN_SITE_ORIGIN}/contact/`}>contact our team</Link> to tell us about your business.</p>
          </details>
          <details>
            <summary>How much will a subscription cost?</summary>
            <p>Member-Subscriber packages and prices are still in development. <Link href={inquiry}>Ask about planned access</Link> and tell us what support would help your business.</p>
          </details>
        </div>
      </section>

      <section id="waitlist" className={styles.closing} aria-labelledby="waitlist-title">
        <div className={styles.split}>
          <div data-motion-heading>
            <p data-type="label" className={styles.label}>WisConnect Marketplace</p>
            <h2 data-motion-headline id="waitlist-title">Join the waitlist.</h2>
            <p data-type="intro" className={styles.lead}>Find out when the marketplace opens. We’ll use your email for the launch announcement only.</p>
          </div>
          <div data-motion-enter><MarketplaceWaitlist/></div>
        </div>
      </section>
    </MarketplaceMotion>
  </MarketplaceShell></MarketplaceInvitation>;
}
