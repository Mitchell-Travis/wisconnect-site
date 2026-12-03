
import { PublicSiteShell } from '../public-site-shell';
import styles from './page.module.css';
import ContactForm from './contact-form';

export const metadata = { title: 'Contact | WisConnect' };

export default function ContactPage() {
  return <PublicSiteShell className={styles.page}>
    <section className={styles.main} aria-labelledby="contact-title" data-divider="background">
      <ContactForm/>
    </section>
  </PublicSiteShell>;
}
