
import { PublicSiteShell } from '../public-site-shell';
import styles from './page.module.css';
import ContactForm from './contact-form';
import { publicMetadata } from '../seo';

export const metadata = publicMetadata('/contact/', 'Contact | WisConnect', 'Connect with WisConnect about membership, partnerships, member enterprises and opportunities to work together.');

export default function ContactPage() {
  return <PublicSiteShell className={styles.page}>
    <section className={styles.main} aria-labelledby="contact-title" data-divider="background">
      <ContactForm/>
    </section>
  </PublicSiteShell>;
}
