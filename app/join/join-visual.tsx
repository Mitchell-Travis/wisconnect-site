import { assetPath } from '../assets';
import styles from './page.module.css';

export default function JoinVisual() {
  return <figure className={styles.visual}>
    <img src={assetPath('account-join-conversation-640.webp')} srcSet={`${assetPath('account-join-conversation-640.webp')} 640w, ${assetPath('account-join-conversation-1200.webp')} 1200w`} sizes="(max-width: 959px) 90vw, 45vw" width="1200" height="800" alt="Three women sharing ideas with notebooks and a laptop"/>
    <figcaption><strong>Individual strength.<br/>Shared possibility.</strong><span>Illustrative photography · PICHA Stock / Pexels</span></figcaption>
  </figure>;
}
