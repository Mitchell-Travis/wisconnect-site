import type { Metadata } from 'next';
import { publicMetadata } from '../../seo';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { businesses } from '../../businesses';
import { businessProfile } from '../../business-profiles';
import { businessInfo, businessData } from '../business-info';
import { storefronts } from '../../business-storefronts';
import { BusinessGallery } from '../../business-gallery';
import { AllBusinessesLink, BusinessBackLink, BusinessProfileLink } from '../../business-return';
import { assetPath } from '../../assets';
import Icon from '../../site-icon';
import styles from './page.module.css';

type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return businesses.map(business=>({slug:business.id}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {slug}=await params;
  const business=businesses.find(item=>item.id===slug);
  if(!business)notFound();
  const { path, member, role, image } = businessInfo(business);
  const lead = member && role ? `${role.toLowerCase()} ${member.name}` : business.person;
  const feature = storefronts[business.id];
  const title = `${business.name} | ${business.location} | WisConnect`;
  const description = feature && lead
    ? `Meet ${lead} of ${business.name} in ${business.location}. ${feature.summary}`
    : lead
      ? `Meet ${lead} at ${business.name} in ${business.location}. Ask WisConnect for an introduction.`
      : `Explore ${business.name} in ${business.location} and ask WisConnect for an introduction to the business.`;
  const metadata = publicMetadata(path, title, description);
  if (image) {
    metadata.openGraph = { ...metadata.openGraph, images: [image] };
    metadata.twitter = { ...metadata.twitter, images: [image] };
  }
  return metadata;
}

export default async function BusinessPage({params}:Props){
  const {slug}=await params;
  const business=businesses.find(item=>item.id===slug);
  if(!business)notFound();
  const profile=businessProfile(business);
  const info = businessInfo(business);
  const { member, portrait, role } = info;
  const storefront = business.website && storefronts[business.id];
  const contact = `/contact/?business=${encodeURIComponent(business.name)}`;
  const related=businesses.filter(item=>item.id!==business.id&&['ilava','momentum','bdavis','exquisite-catering'].includes(item.id)).slice(0,3);
  return <div className={styles.page} data-home-type>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessData(info)).replace(/</g, '\\u003c') }} />
    <nav className={styles.navigation} aria-label="Profile navigation">
      <BusinessBackLink/>
    </nav>
    <main>
      <article>
        <header className={styles.intro}>
          <div className={styles.identity}>
            {member && portrait && <Link className={styles.owner} href={`/members/?q=${encodeURIComponent(member.name)}`}>
              <span className={styles.avatar}><img src={assetPath(portrait)} alt="" width="88" height="88" data-person={member.image}/></span>
              <span>{role && <small>{role}</small>}{member.name}</span>
            </Link>}
            <h1>{business.name}</h1>
            <p className={styles.meta}><Icon kind="pin" size={16}/>{business.location} · {business.sector}</p>
            {profile.introduction !== business.sector && <p className={styles.tagline}>{profile.introduction}</p>}
            <div className={styles.actions}>
              {business.website && <a data-ui="button" className={styles.primary} href={business.website} target="_blank" rel="noopener noreferrer">
                Visit website <Icon kind="external" size={16}/>
              </a>}
              <Link data-ui={business.website ? 'link' : 'button'} className={business.website ? styles.introduction : styles.primary} href={contact}>
                Get introduced <Icon kind="arrow" size={17}/>
              </Link>
            </div>
          </div>
          <BusinessGallery key={business.id} photos={profile.photos} name={business.name}/>
          {profile.photos[0].credit.startsWith('Illustrative') && <p className={styles.credit}>{profile.photos[0].credit}</p>}
        </header>

        {storefront && <section className={styles.showcase} aria-labelledby="featured-title" data-layout={storefront.layout}>
          <h2 id="featured-title">{storefront.heading}</h2>
          <div className={styles.items}>
            {storefront.items.map(item => <a key={item.path} className={styles.item} href={new URL(item.path, business.website).href}
              target="_blank" rel="noopener noreferrer">
              {item.image && <div className={styles.preview}><img src={assetPath(item.image)} alt="" loading="lazy"/></div>}
              <h3>{item.title}</h3>
              {item.description && <p>{item.description}</p>}
              <span>{item.action ?? storefront.action}{item.path.endsWith('.pdf') && ' (PDF)'} <Icon kind="external" size={16}/></span>
            </a>)}
          </div>
        </section>}

        <section className={styles.story} aria-labelledby="about-business">
          <div>
            <h2 id="about-business">About the business</h2>
            <dl>
              <div><dt>Based in</dt><dd>{business.location}{business.country !== business.location && ', ' + business.country}</dd></div>
              {business.person && <div><dt>The people behind it</dt><dd>{business.person}</dd></div>}
            </dl>
          </div>
          <div className={styles.storyBody}>
            <p>{business.description}</p>
            {profile.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <div className={styles.contactLinks}>
              <Link data-ui="link" href={contact}>Ask WisConnect for an introduction <Icon kind="arrow" size={17}/></Link>
              {business.public_email && <a href={`mailto:${business.public_email}`}>Email {business.name} <Icon kind="external" size={16}/></a>}
              {business.public_phone && <a href={`tel:${business.public_phone.replace(/[^+\d]/g,'')}`}>{business.public_phone}</a>}
            </div>
          </div>
        </section>
        <div className={styles.shared}><p>Part of a wider circle.</p><h2>Local experience.<br/><em>Shared possibilities.</em></h2><div><p>Explore the people and enterprises in WisConnect’s network, or start a conversation about where your business fits.</p><Link href="/join">Introduce yourself <Icon kind="external" size={16}/></Link></div></div>
      </article>
      <section className={styles.related} aria-labelledby="related-businesses">
        <div className={styles.relatedHeading}>
          <h2 id="related-businesses">Keep exploring.</h2>
          <AllBusinessesLink className={styles.viewAll}/>
        </div>
        <div className={styles.relatedGrid}>
          {related.map(item => {
            const photo = businessProfile(item).photos[0];
            return <BusinessProfileLink key={item.id} id={item.id}>
              <div className={styles.relatedImage}>
                <img src={photo.src.startsWith('http') ? photo.src : assetPath(photo.src)} alt={photo.alt} loading="lazy"/>
              </div>
              <span>{item.sector}</span>
              <h3>{item.name} <Icon kind="arrow" size={18}/></h3>
            </BusinessProfileLink>;
          })}
        </div>
      </section>
    </main>
    <footer className={styles.footer}><Link href="/">WisConnect Cooperative</Link><span>Land · Capital · Communities</span></footer>
  </div>;
}
