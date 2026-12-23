import type { ReactNode } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import { assetPath } from "./assets";
import styles from "./member-access.module.css";

const madefor = localFont({ src: "./dashboard/fonts/WixMadeforText.ttf", weight: "400 800", display: "swap", variable: "--account-font" });
const madeforDisplay = localFont({ src: "./dashboard/fonts/WixMadeforDisplay.ttf", weight: "400 800", display: "swap", variable: "--account-display" });

export default function AccountShell({ title, busy = false, children }: { title: string; busy?: boolean; children: ReactNode }) {
  return <div className={`${styles.page} ${madefor.variable} ${madeforDisplay.variable}`}>
    <header className={styles.header}>
      <a className={styles.skip} href="#main-content">Skip to content</a>
      <Link className={styles.brand} href="/" aria-label="WisConnect home">
        <img src={assetPath("wisconnect-logo-approved-320.webp")} alt="" width="40" height="40"/>
        <img src={assetPath("logo-nav.webp")} alt="" width="120" height="40"/>
      </Link>
      <Link className={styles.headerHelp} href="/contact/">Need help?</Link>
    </header>
    <main id="main-content" className={styles.main} aria-labelledby="access-title">
      <section className={styles.card} aria-busy={busy}>
        <div className={styles.content}>
          <h1 id="access-title" tabIndex={-1}>{title}</h1>
          {children}
        </div>
        <footer className={styles.cardFooter}>
          <Link href="/terms/">Terms &amp; Conditions</Link>
          <Link href="/contact/">Contact WisConnect</Link>
        </footer>
      </section>
    </main>
    <footer className={styles.pageFooter}>© 2026 WisConnect</footer>
  </div>;
}
