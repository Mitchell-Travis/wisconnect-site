import ContactForm from './contact-form';
import { publicMetadata } from '../seo';

export const metadata = publicMetadata('/contact/', 'Contact | WisConnect', 'Connect with WisConnect about membership, partnerships, member enterprises and opportunities to work together.');

export default function ContactPage() {
  return <ContactForm/>;
}
