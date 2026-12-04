import styles from './footer-socials.module.css';

// Official profiles supplied by WisConnect; Facebook remains a placeholder.
export function FooterSocials() {
  return <ul className={styles.icons} aria-label="Social channels">
    <li><a href="https://www.instagram.com/_wisconnect_/" target="_blank" rel="noopener noreferrer" aria-label="WisConnect on Instagram (opens in a new tab)" title="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a></li>
    <li><a href="https://www.linkedin.com/in/wisconnect-holding-cooperative-lwca-57859944a/" target="_blank" rel="noopener noreferrer" aria-label="WisConnect on LinkedIn (opens in a new tab)" title="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="2"/><path d="M3.3 9h3.4v12H3.3zM10 9h3.3v1.6c.7-1.2 1.9-1.9 3.6-1.9 3.3 0 4.1 2.1 4.1 5.1V21h-3.4v-6.4c0-1.5-.3-2.8-2-2.8-1.8 0-2.2 1.4-2.2 2.8V21H10z"/></svg></a></li>
    <li><span role="img" aria-label="Facebook — link coming soon" title="Facebook — link coming soon"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 22v-9h3l.5-3H14V8c0-.9.3-1.5 1.7-1.5H18V3.2c-.4-.1-1.8-.2-3-.2-3 0-4.8 1.8-4.8 5V10H7v3h3.2v9z"/></svg></span></li>
  </ul>;
}
