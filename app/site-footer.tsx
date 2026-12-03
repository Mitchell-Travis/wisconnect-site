import Link from 'next/link';
import {assetPath} from './assets';
import {FooterSocials} from './footer-socials';
import styles from './page.module.css';

export function SiteFooter({home=false}:{home?:boolean}){
  return <footer className="site-footer"><div className="shell footer-grid">
      <div className="footer-brand"><img className={styles.footerLogo} src={assetPath('wisconnect-logo-approved-320.webp')} alt="WisConnect" width="320" height="218" loading="lazy" decoding="async"/><p>Land · Capital · Communities</p><p>WisConnect Holding Cooperative</p><FooterSocials/></div>
      <div><strong>Explore WisConnect</strong><Link href={home?"#purpose":"/#purpose"}>Mission &amp; vision</Link><Link href={home?"#cooperative-model":"/#cooperative-model"}>The cooperative model</Link><Link href={home?"#members":"/#members"}>Meet our members</Link><Link href="/businesses/">Business directory</Link><Link href={home?"#businesses":"/#businesses"}>Chicago business sectors</Link></div>
      <div><strong>Our work</strong><Link href={home?"#impact":"/#impact"}>Our wider connections</Link><Link href={home?"#what-we-do":"/#what-we-do"}>Services &amp; support</Link><Link href={home?"#community-projects":"/#community-projects"}>Community projects</Link><Link href={home?"#member-stories":"/#member-stories"}>Member stories</Link></div>
      <div><strong>Get involved</strong><Link href={home?"#get-involved":"/#get-involved"}>How to get involved</Link><Link href="/join">Membership interest</Link><Link href="/contact">Contact WisConnect</Link><Link href={home?"#faq":"/#faq"}>Your questions, answered</Link><Link href={home?"#languages":"/#languages"}>Language availability</Link></div>
    </div><div className="shell footer-bottom"><span>© 2026 WisConnect</span><Link href="/terms">Terms &amp; Conditions</Link></div></footer>;
}
