import type { Metadata } from 'next';
import { publicMetadata } from '../../seo';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { businesses } from '../../businesses';
import { businessProfile } from '../../business-profiles';
import { BusinessGallery } from '../../business-gallery';
import { BusinessBackLink } from '../../business-return';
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
  return publicMetadata(`/businesses/${business.id}/`, `${business.name} | WisConnect`, business.description);
}

export default async function BusinessPage({params}:Props){
  const {slug}=await params;
  const business=businesses.find(item=>item.id===slug);
  if(!business)notFound();
  const profile=businessProfile(business);
  const related=businesses.filter(item=>item.id!==business.id&&['ilava','momentum','bdavis','exquisite-catering'].includes(item.id)).slice(0,3);
  return <div className={styles.page}>
    <header className={styles.navigation}><Link href="/" aria-label="WisConnect home"><img src={assetPath('logo-nav.webp')} alt="WisConnect" width="480" height="160"/></Link><BusinessBackLink id={business.id} className={styles.back}/></header>
    <main>
      <article>
        <header className={styles.intro}><p className={styles.eyebrow}>Business spotlight</p><div><h1>{business.name}</h1><p className={styles.tagline}>{profile.introduction}</p></div></header>
        <BusinessGallery photos={profile.photos} name={business.name}/>
        <div className={styles.story}>
          <aside aria-label="Business details"><dl>
            <div><dt>Industry</dt><dd>{business.sector}</dd></div>
            <div><dt>Rooted in</dt><dd>{business.location}<br/>{business.country}</dd></div>
            {business.person&&<div><dt>The people behind it</dt><dd>{business.person}</dd></div>}
          </dl>{business.website&&<a className={styles.website} href={business.website} target="_blank" rel="noopener noreferrer">Visit website <Icon kind="external" size={16}/></a>}</aside>
          <div className={styles.storyBody}><p className={styles.description}>{business.description}</p>{profile.paragraphs.map(paragraph=><p className={styles.paragraph} key={paragraph}>{paragraph}</p>)}
            <div className={styles.contactLinks}><Link href={`/contact?business=${encodeURIComponent(business.name)}`}>Connect with this business <Icon kind="arrow" size={17}/></Link>{business.public_email&&<a href={`mailto:${business.public_email}`}>Email {business.name} <Icon kind="external" size={16}/></a>}{business.public_phone&&<a href={`tel:${business.public_phone.replace(/[^+\d]/g,'')}`}>{business.public_phone}</a>}</div>
          </div>
        </div>
        <div className={styles.shared}><p>Part of a wider circle.</p><h2>Local experience.<br/><em>Shared possibilities.</em></h2><div><p>Explore the people and enterprises in WisConnect’s network, or start a conversation about where your business fits.</p><Link href="/join">Introduce yourself <Icon kind="external" size={16}/></Link></div></div>
      </article>
      <section className={styles.related} aria-labelledby="related-businesses"><div className={styles.relatedHeading}><h2 id="related-businesses">Keep exploring.</h2><BusinessBackLink id={business.id} className={styles.back}/></div><div className={styles.relatedGrid}>{related.map(item=>{const photo=businessProfile(item).photos[0];return <Link key={item.id} href={`/businesses/${item.id}`}><div className={styles.relatedImage}><img src={photo.src.startsWith('http')?photo.src:assetPath(photo.src)} alt={photo.alt} loading="lazy"/></div><span>{item.sector}</span><h3>{item.name} <Icon kind="arrow" size={18}/></h3></Link>;})}</div></section>
    </main>
    <footer className={styles.footer}><Link href="/">WisConnect Cooperative</Link><span>Land · Capital · Communities</span><BusinessBackLink id={business.id} className={styles.back}/></footer>
  </div>;
}
