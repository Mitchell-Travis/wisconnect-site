import Link from 'next/link';
import {assetPath} from './assets';
import {FooterSocials} from './footer-socials';
import {MARKETPLACE_ORIGIN} from './site-links';
import styles from './page.module.css';

export function SiteFooter({home=false,mainSiteOrigin='',marketplace=false}:{home?:boolean;mainSiteOrigin?:string;marketplace?:boolean}){
  const mainHref=(path:string)=>`${mainSiteOrigin}${path}`;
  if(marketplace)return <footer className="site-footer" data-home-footer={false}><div className="shell footer-grid">
    <div className="footer-brand"><img className={styles.footerLogo} src={assetPath('wisconnect-logo-approved-320.webp')} alt="WisConnect" width="320" height="218" loading="lazy" decoding="async"/><p><a className={styles.footerPillars} href={`${MARKETPLACE_ORIGIN}/`}>WisConnect Marketplace</a></p><p>Independent businesses.<br/>One shared marketplace.</p><FooterSocials/></div>
    <div><strong>Browse the marketplace</strong><a href={`${MARKETPLACE_ORIGIN}/?category=ilava#storefronts`}>Fashion</a><a href={`${MARKETPLACE_ORIGIN}/?category=momentum#storefronts`}>Coffee</a><a href={`${MARKETPLACE_ORIGIN}/?category=exquisite-catering#storefronts`}>Catering</a><a href={`${MARKETPLACE_ORIGIN}/?category=bdavis#storefronts`}>Design</a><a href={`${MARKETPLACE_ORIGIN}/#preview`}>Explore member offerings</a></div>
    <div><strong>Meet the businesses</strong><a href={`${MARKETPLACE_ORIGIN}/storefronts/ilava/`}>ILAVA</a><a href={`${MARKETPLACE_ORIGIN}/storefronts/momentum/`}>Momentum Coffee</a><a href={`${MARKETPLACE_ORIGIN}/storefronts/exquisite-catering/`}>Exquisite Catering Co.</a><a href={`${MARKETPLACE_ORIGIN}/storefronts/bdavis/`}>BDavis Designs</a></div>
    <div><strong>Stay connected</strong><a href="#waitlist">Join the waitlist</a><a href={`${MARKETPLACE_ORIGIN}/#marketplace-faq`}>Marketplace FAQ</a><Link href={mainHref('/contact/?support=marketplace')}>Bring your business</Link><Link href={mainHref('/contact/')}>Contact WisConnect</Link><Link href={mainHref('/about/')}>About the cooperative</Link></div>
    </div><div className="shell footer-bottom"><span>© 2026 WisConnect</span><Link href={mainHref('/terms')}>Terms &amp; Conditions</Link></div></footer>;
  return <footer className="site-footer" data-home-footer={home}><div className="shell footer-grid">
      <div className="footer-brand"><img className={styles.footerLogo} src={assetPath('wisconnect-logo-approved-320.webp')} alt="WisConnect" width="320" height="218" loading="lazy" decoding="async"/><p><Link className={styles.footerPillars} href={mainHref(home?'#about':'/#about')}>Land · Capital · Communities</Link></p><p>WisConnect Holding Cooperative</p><FooterSocials/></div>
      <div><strong>Explore WisConnect</strong><Link href={mainHref('/about/')}>About WisConnect</Link><Link href={mainHref('/about/#mission-vision')}>Mission &amp; vision</Link><Link href={mainHref(home?"#cooperative-model":"/#cooperative-model")}>The cooperative model</Link><Link href={mainHref('/members/')}>Meet our members</Link><Link href={mainHref('/businesses/')}>Business directory</Link><Link href={mainHref(home?"#businesses":"/#businesses")}>Chicago business sectors</Link></div>
      <div><strong>Our work</strong><a href={`${MARKETPLACE_ORIGIN}/`} target="_blank" rel="noopener noreferrer">Marketplace</a><Link href={mainHref(home?"#impact":"/#impact")}>Our wider connections</Link><Link href={mainHref(home?"#what-we-do":"/#what-we-do")}>Services &amp; support</Link><Link href={mainHref(home?"#community-projects":"/#community-projects")}>Community projects</Link></div>
      <div><strong>Get involved</strong><Link href={mainHref('/join')}>How to get involved</Link><Link href={mainHref('/join')}>Membership interest</Link><Link href={mainHref('/contact')}>Contact WisConnect</Link><Link href={mainHref(home?"#faq":"/#faq")}>Your questions, answered</Link><Link href={mainHref(home?"#languages":"/#languages")}>Language availability</Link></div>
    </div><div className="shell footer-bottom"><span>© 2026 WisConnect</span><Link href={mainHref('/terms')}>Terms &amp; Conditions</Link></div></footer>;
}
