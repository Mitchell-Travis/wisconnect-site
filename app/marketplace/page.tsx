import Link from 'next/link';
import { assetPath } from '../assets';
import { businesses } from '../businesses';
import { businessInfo } from '../businesses/business-info';
import { storefronts } from '../business-storefronts';
import { PublicSiteShell } from '../public-site-shell';
import { publicMetadata } from '../seo';
import { MAIN_SITE_ORIGIN, MARKETPLACE_ORIGIN } from '../site-links';
import Icon from '../site-icon';
import { MarketplaceNavigation, MarketplacePreview } from './marketplace-preview';
import { MarketplaceWaitlist } from './marketplace-waitlist';
import { MarketplaceMotion } from './marketplace-motion';
import { MarketplaceInvitation } from './marketplace-invitation';
import enhancements from './marketplace-enhancements.module.css';
import home from '../page.module.css';
import styles from './page.module.css';

export const metadata = publicMetadata(
  `${MARKETPLACE_ORIGIN}/`,
  'Online Marketplace Preview | WisConnect',
  'Preview the WisConnect cooperative marketplace. Discover fashion, coffee, catering and design from Black women entrepreneurs and explore planned Member-Subscriber benefits.',
);

const inquiry = `${MAIN_SITE_ORIGIN}/contact/?support=marketplace`;
const categories = [
  { id: 'ilava', label: 'Fashion', featured: 'store-cape.webp', cover: 'ig-rahel-studio-1280.webp', alt: 'Rahel Mwitula-Williams in the ILAVA studio', description: 'Handmade Tanzanian fashion, expressive prints and everyday statement pieces.' },
  { id: 'momentum', label: 'Coffee', featured: 'ig-momentum-latte-640.webp', cover: 'momentum-community-960.webp', alt: 'The welcoming interior of Momentum Coffee', description: 'Locally roasted coffee, breakfast favourites and a welcoming place to connect.' },
  { id: 'exquisite-catering', label: 'Catering', featured: 'store-brunch.webp', cover: 'ig-exquisite-catering-1280.webp', alt: 'An event spread prepared by Exquisite Catering Co.', description: 'Thoughtfully prepared menus for gatherings, celebrations and memorable moments.' },
  { id: 'bdavis', label: 'Design', featured: 'store-pebbles.webp', cover: 'bdavis-three-women-1200.webp', alt: 'Women together at a BDavis Designs community event', description: 'Branding, web design and creative direction for businesses with a vision.' },
];

// Use the same product and menu destinations as the public business profiles.
const collections = categories.flatMap(({ id, label, featured, cover, alt, description }) => {
  const business = businesses.find(item => item.id === id);
  const store = storefronts[id];
  if (!business?.website || !store) return [];
  const { portrait, path, member } = businessInfo(business);
  const items = store.items.flatMap(item => item.image ? [{
    title: item.title,
    image: item.image,
    href: new URL(item.path, business.website).href,
    action: item.action ?? store.action,
  }] : []);
  return [{ id, label, featured, cover, alt, description, founder: member?.name, name: business.name, portrait, path: `${MAIN_SITE_ORIGIN}${path}`, items }];
});

export default function MarketplacePage() {
  return <MarketplaceInvitation><PublicSiteShell mainSiteOrigin={MAIN_SITE_ORIGIN}>
    <MarketplaceMotion>
      <img className={home.heroMark} src={assetPath('wisconnect-logo-approved-320.webp')} width="320" height="218" alt=""/>
      <MarketplaceNavigation/>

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

        <div className={styles.spotlight}>
          <a href={`${MAIN_SITE_ORIGIN}/businesses/ilava/`}>
            <picture>
              <source media="(max-width: 640px)" srcSet={assetPath('ig-rahel-studio-1280.webp')}/>
              <img src={assetPath('ilava-chicago-fashion-week-cover-1400.webp')} alt="" width="1400" height="603" fetchPriority="high"/>
            </picture>
            <span className={styles.caption} data-hero-fade>
              <span><strong>ILAVA</strong>Fashion by Rahel Mwitula-Williams</span>
              <span className={styles.visit}>View storefront <Icon kind="arrow" size={18}/></span>
            </span>
          </a>
        </div>
      </section>

      <section id="storefronts" className={enhancements.storefronts} aria-labelledby="storefronts-title">
        <header className={enhancements.storeHeading} data-motion-heading><p className={styles.label} data-type="label">The people behind the possibilities</p><h2 id="storefronts-title" data-motion-headline>Meet the storefronts.</h2><p className={styles.lead} data-type="intro">Four distinctive businesses. One connected community. Step inside and discover what makes each one their own.</p></header>
        <div className={enhancements.storeGrid} data-motion-stagger>{collections.map(store => <article className={enhancements.storeCard} key={store.id}>
          <a href={store.path} className={enhancements.storePhoto}><img src={assetPath(store.cover)} alt={store.alt} width="640" height="480" loading="lazy"/><span>{store.label}</span></a>
          <div className={enhancements.storeCopy}><h3><a href={store.path}>{store.name}<Icon kind="arrow" size={20}/></a></h3><p>{store.description}</p><a href={store.path} className={enhancements.storeFounder}>{store.portrait && <img src={assetPath(store.portrait)} alt="" width="36" height="36" loading="lazy"/>}<span>{store.founder}<small>Explore the storefront</small></span><Icon kind="external" size={16}/></a></div>
        </article>)}</div>
        <div className={enhancements.storeFooter}><span>Discover more businesses in our cooperative.</span><Link className={styles.textLink} href={`${MAIN_SITE_ORIGIN}/businesses/`}>Explore the directory <Icon kind="arrow" size={18}/></Link></div>
      </section>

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
          <div className={styles.memberPhotos} data-reveal-media>
            <img src={assetPath('bdavis-collaboration-1200.webp')} alt="Women collaborating on a design project at BDavis Designs" loading="lazy" width="1200" height="900"/>
            <img src={assetPath('momentum-cafe-960.webp')} alt="People meeting at Momentum Coffee" loading="lazy" width="960" height="960"/>
          </div>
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
  </PublicSiteShell></MarketplaceInvitation>;
}
