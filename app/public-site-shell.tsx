'use client';

import {useState,type ReactNode} from 'react';
import {SiteHeader} from './site-header';
import {SiteFooter} from './site-footer';
import homeStyles from './page.module.css';
import refresh from './homepage-refresh.module.css';
import styles from './public-site-shell.module.css';

export function PublicSiteShell({children,className='',step}:{children:ReactNode;className?:string;step?:number}){
  const [navigationBlocked,setNavigationBlocked]=useState(false);
  return <div className={`${homeStyles.page} ${refresh.home} ${styles.shell} ${className}`} data-step={step} data-home-system data-home-edition="editorial" data-nav-scrolled={false} onPointerDownCapture={event=>{event.currentTarget.dataset.inputMethod='pointer';}} onKeyDownCapture={event=>{event.currentTarget.dataset.inputMethod='keyboard';}}>
    <SiteHeader onMenuChange={setNavigationBlocked}/>
    <main id="main-content" className={styles.main} tabIndex={-1} inert={navigationBlocked}>
      {children}
      <SiteFooter/>
    </main>
  </div>;
}
