import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { assetPath } from '../../assets';
import { PublicSiteShell } from '../../public-site-shell';
import { publicMetadata } from '../../seo';
import { MAIN_SITE_ORIGIN, MARKETPLACE_ORIGIN } from '../../site-links';
import Icon from '../../site-icon';
import { marketplaceCollections } from '../../marketplace/marketplace-collections';
import { storefrontDesign } from '../../marketplace/storefront-design';
import { MarketplaceInvitation } from '../../marketplace/marketplace-invitation';
import { MarketplaceWaitlist } from '../../marketplace/marketplace-waitlist';
import { StorefrontMotion } from '../storefront-motion';
import styles from './page.module.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return marketplaceCollections.map(store => ({ slug: store.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const store = marketplaceCollections.find(item => item.id === slug);
  if (!store) notFound();
  const metadata = publicMetadata(store.path, `${store.name} | WisConnect Marketplace`, store.description);
  const image = `${MARKETPLACE_ORIGIN}/assets/${store.cover}`;
  metadata.openGraph = { ...metadata.openGraph, images: [{ url: image, alt: store.alt }] };
  metadata.twitter = { ...metadata.twitter, images: [image] };
  return metadata;
}

export default async function StorefrontPage({ params }: Props) {
  const { slug } = await params;
  const store = marketplaceCollections.find(item => item.id === slug);
  if (!store) notFound();
  const related = marketplaceCollections.filter(item => item.id !== slug);
  const design = storefrontDesign[store.id];

  return <MarketplaceInvitation autoInvite={false}><PublicSiteShell mainSiteOrigin={MAIN_SITE_ORIGIN}><StorefrontMotion>
    <div className={styles.storePage} data-store={store.id}>
      <nav className={styles.navigation} aria-label="Storefront navigation">
        <a href={`${MARKETPLACE_ORIGIN}/?category=${store.id}#storefronts`}><Icon kind="arrowLeft" size={19}/>Back to marketplace</a>
        <span>WisConnect Marketplace</span>
        <a href="#waitlist">Join the waitlist<Icon kind="arrow" size={18}/></a>
      </nav>
      <article>
        <div className={styles.businessBar}><h1>{store.name}</h1><nav aria-label={`${store.name} sections`}><a href="#offerings">{design.navigation}</a><a href="#our-story">Our story</a></nav></div>
        <header className={styles.hero}>
          <div className={styles.heroCopy} data-store-intro><p className={styles.eyebrow} data-type="label">Independent spirit. Shared possibilities.</p><h2>{design.title}</h2><p className={styles.description} data-type="intro">{store.description}</p><div className={styles.heroActions}><a className={styles.merchantLink} href="#offerings">{store.heading}<Icon kind="arrow" size={18}/></a><a className={styles.websiteLink} href={store.website} target="_blank" rel="noopener noreferrer">Visit business website<Icon kind="external" size={17}/></a></div><span className={styles.founder}>{store.portrait && <img src={assetPath(store.portrait)} alt="" width="40" height="40"/>}By {store.founder}</span></div>
          <div className={styles.heroMedia} data-store-media><img className={styles.cover} src={assetPath(design.image)} alt={design.alt} width="1280" height="1200" fetchPriority="high"/></div>
        </header>
        <section id="offerings" className={styles.offerings} aria-labelledby="offerings-title">
          <header data-motion-heading><h2 id="offerings-title" data-motion-headline>{store.heading}</h2><p data-type="intro">Explore with {store.name}. Links open on the business’s own website for current details and orders.</p></header>
          <ul data-motion-stagger>{store.items.map(item => <li key={item.href}><a href={item.href} target="_blank" rel="noopener noreferrer"><div className={styles.productPhoto}><img src={assetPath(item.image)} alt="" width="480" height="600" loading="lazy"/></div><h3>{item.title}</h3><span>{item.action}{item.href.endsWith('.pdf') ? ' (PDF)' : ''}<Icon kind="external" size={17}/></span></a></li>)}</ul>
        </section>
        <div id="our-story" className={styles.story} data-motion-enter><div>{store.portrait && <img src={assetPath(store.portrait)} alt="" width="64" height="64" loading="lazy"/>}<div><p data-type="label">The person behind the business</p><h2>{store.founder}</h2></div></div><a href={store.profilePath} target="_blank" rel="noopener noreferrer">Meet {store.name}<Icon kind="external" size={19}/></a></div>
      </article>
      <section className={styles.related} aria-labelledby="more-storefronts-title"><header data-motion-heading><p className={styles.eyebrow} data-type="label">More from our cooperative</p><h2 id="more-storefronts-title" data-motion-headline>Keep discovering.</h2></header><div className={styles.relatedGrid} data-motion-stagger>{related.map(item => <a key={item.id} href={item.path}><div className={styles.relatedPhoto}><img src={assetPath(item.cover)} alt={item.alt} width="640" height="480" loading="lazy"/></div><span>{item.label}</span><h3>{item.name}<Icon kind="arrow" size={20}/></h3></a>)}</div></section>
      <section id="waitlist" className={styles.waitlist} aria-labelledby="store-waitlist-title"><div className={styles.waitlistInner}><div data-motion-heading><p className={styles.eyebrow} data-type="label">WisConnect Marketplace / Coming soon</p><h2 id="store-waitlist-title" data-motion-headline>Good finds are<br/>just the beginning.</h2><p data-type="intro">Join the waitlist for an email when our shared marketplace opens.</p></div><div data-motion-enter><MarketplaceWaitlist/></div></div></section>
    </div>
  </StorefrontMotion></PublicSiteShell></MarketplaceInvitation>;
}
