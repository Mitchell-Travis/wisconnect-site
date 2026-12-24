"use client";

import {useEffect,useRef,useState,type CSSProperties} from 'react';
import Link from 'next/link';
import Icon from './site-icon';
import {assetPath} from './assets';
import {MAIN_SITE_ORIGIN,MARKETPLACE_ORIGIN} from './site-links';
import {marketplaceNavigation} from './marketplace/marketplace-navigation';
import styles from './page.module.css';
import menuStyles from './site-menu.module.css';

function ArrowUpRightIcon(){return <Icon kind="external" className="inline-icon"/>;}
const allNavigationMenus = [
  {label:'About',groups:[
    {title:'Our purpose',links:[{label:'About WisConnect',description:'Independent businesses. Collective ambition.',href:'/about/'},{label:'Mission & vision',description:'Connecting Black women across Africa and the diaspora.',href:'/about/#mission-vision'}]},
    {title:'Our approach',links:[{label:'The cooperative model',description:'Land, capital and communities, working together.',href:'#about'},{label:'Impact & connections',description:'Our connection vision and evidence to be shared.',href:'#impact'}]}
  ],feature:{image:'ilava-chicago-fashion-week-cover-640.webp',title:'A future we shape together.',description:'Business begins with people. So does our cooperative.'}},
  {label:'Our people',groups:[
    {title:'Meet the network',links:[{label:'Meet our members',description:'The women and experience behind WisConnect.',href:'#members'}]},
    {title:'Enterprise',links:[{label:'Chicago business sectors',description:'From coffee and child care to design and food.',href:'#businesses'},{label:'Business directory',description:'A place for approved member-owned business listings.',href:'#business-directory'}]}
  ],feature:{image:'ig-rahel-studio-640.webp',title:'Experience worth sharing.',description:'Meet the people bringing their knowledge and ambition to the cooperative.'}},
  {label:'Our work',groups:[
    {title:'Support & learning',links:[{label:'Services & support',description:'The practical role of the cooperative.',href:'#what-we-do'},{label:'Programs & activities',description:'Proposed ways to learn and connect.',href:'#programs'}]},
    {title:'Shared knowledge',links:[{label:'Resources & videos',description:'Guides and learning materials.',href:'#resources'},{label:'Community work',description:'Contributions and local initiatives.',href:'#community-work'}]}
  ],feature:{image:'bdavis-creative-work-640.webp',title:'Knowledge, shared.',description:'Explore the ideas behind practical support.'}},
  {label:'Updates',groups:[
    {title:'From the network',links:[{label:'Stories',description:'People, ideas and everyday contributions.',href:'#stories'},{label:'News & announcements',description:'Updates from WisConnect.',href:'#news'}]},
    {title:'Gather & explore',links:[{label:'Events calendar',description:'Confirmed gatherings will appear here.',href:'#events'},{label:'Photo gallery',description:'Space for approved community photographs.',href:'#gallery'}]}
  ],feature:{image:'bdavis-collaboration-640.webp',title:'A shared perspective.',description:'Discover the stories behind our vision.'}},
  {label:'Get involved',groups:[
    {title:'Membership interest',links:[{label:'How to get involved',description:'Introduce yourself and start a conversation.',href:'/join'},{label:'Your questions, answered',description:'What the introduction means and what comes next.',href:'#faq'}]},
    {title:'Start a conversation',links:[{label:'Membership & partnerships',description:'Find your next step with WisConnect.',href:'#join'},{label:'Contact WisConnect',description:'Bring a question, an idea or a possibility.',href:'/contact'}]}
  ],feature:{image:'bdavis-collaboration-640.webp',title:'Bring what you know.',description:'Your experience, ideas and relationships can help shape what grows.'}}
] as const;
const cooperativeNavigation = [
  {...allNavigationMenus[0],groups:[
    {title:'Our purpose',links:[{label:'About WisConnect',description:'Independent businesses. Collective ambition.',href:'/about/'},{label:'Mission & vision',description:'Connecting Black women across Africa and the diaspora.',href:'/about/#mission-vision'}]},
    {title:'Our approach',links:[{label:'The cooperative model',description:'How businesses, members and communities connect.',href:'#cooperative-model'},{label:'Land · Capital · Communities',description:'The belief behind the work.',href:'#about'}]}
  ]},
  {...allNavigationMenus[1],groups:[
    {title:'Meet the network',links:[{label:'Meet our members',description:'The women and experience behind WisConnect.',href:'#members'},{label:'Business directory',description:'Meet the enterprises, their people and their locations.',href:'#business-directory'}]},
    {title:'Enterprise',links:[{label:'Chicago business sectors',description:'Eight sectors at the heart of the Chicago vision.',href:'#businesses'}]}
  ]},
  {...allNavigationMenus[2],groups:[
    {title:'Places & connections',links:[{label:'Our wider connections',description:'The network and its developing relationships.',href:'#impact'}]},
    {title:'The work',links:[{label:'Marketplace',description:'Explore Member-Subscriber access.',href:'/marketplace/'},{label:'Services & support',description:'Professional expertise, commercial space and trade.',href:'#what-we-do'},{label:'Community projects',description:'The Wisdom Connection Initiative and Liberia focus.',href:'#community-projects'}]}
  ]},
  allNavigationMenus[4]
];
export function SiteHeader({home=false,onMenuChange,mainSiteOrigin='',marketplace=false}:{home?:boolean;onMenuChange?:(open:boolean)=>void;mainSiteOrigin?:string;marketplace?:boolean}){
  const navigationMenus = marketplace ? marketplaceNavigation : cooperativeNavigation;
  const resolveHref=(href:string)=>{
    if(marketplace){
      if(href==='/')return `${MARKETPLACE_ORIGIN}/`;
      if(href.startsWith('#'))return `${MARKETPLACE_ORIGIN}/${href}`;
      if(href.startsWith('/'))return `${MAIN_SITE_ORIGIN}${href}`;
      return href;
    }
    if(href==='/marketplace/')return `${MARKETPLACE_ORIGIN}/`;
    const path=href==='#business-directory'?'/businesses/':href==='#members'?'/members/':href.startsWith('#')&&!home?`/${href}`:href;
    return mainSiteOrigin&&path.startsWith('/')?`${mainSiteOrigin}${path}`:path;
  };
  const header=useRef<HTMLElement>(null);
  const menuButton=useRef<HTMLButtonElement>(null);
  const languagePicker=useRef<HTMLDetailsElement>(null);
  const [menuOpen,setMenuOpen]=useState(false);
  const [activeNav,setActiveNav]=useState<number|null>(null);

  const navHover=useRef(false);
  const navFocus=useRef<string|null>(null);
  const navCloseTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  function cancelNavClose(){if(navCloseTimer.current)clearTimeout(navCloseTimer.current);}
  function openNav(index:number,hover=false){
    cancelNavClose();
    navHover.current=hover;
    setActiveNav(index);
    if(languagePicker.current)languagePicker.current.open=false;
  }
  function backToNavigation(){
    const index=activeNav;
    if(index!==null)navFocus.current=menuOpen?`#drawer-trigger-${index}`:`#nav-trigger-${index}`;
    setActiveNav(null);
  }
  useEffect(()=>{
    if(navFocus.current){document.querySelector<HTMLElement>(navFocus.current)?.focus();navFocus.current=null;}
    else if(menuOpen&&activeNav!==null)header.current?.querySelector<HTMLButtonElement>(`.${menuStyles.back}`)?.focus();
  },[activeNav,menuOpen]);
  useEffect(()=>()=>cancelNavClose(),[]);
  useEffect(()=>{
    if(activeNav===null)return;
    const dismiss=(event:KeyboardEvent)=>{if(event.key==='Escape'&&!event.defaultPrevented){cancelNavClose();backToNavigation();}};
    document.addEventListener('keydown',dismiss);
    return()=>document.removeEventListener('keydown',dismiss);
  },[activeNav]);
  useEffect(()=>{
    const desktop=window.matchMedia('(min-width: 960px)');
    const nav=header.current;
    const page=nav?.closest<HTMLElement>('[data-home-system]');
    if(!nav||!page)return;
    // Scroll changes presentation only. Keep it out of homepage React state so
    // crossing the header threshold doesn't rerender every section mid-animation.
    const setScrolled=(value:boolean)=>{
      const next=String(value);
      if(nav.dataset.scrolled===next)return;
      nav.dataset.scrolled=next;
      page.dataset.navScrolled=next;
    };
    const setNavHidden=(value:boolean)=>{
      const next=String(value&&nav.dataset.menuOpen!=='true'&&nav.dataset.submenuOpen!=='true');
      if(nav.dataset.hidden!==next)nav.dataset.hidden=next;
    };
    let previousY=Math.max(0,window.scrollY);
    let direction=0;
    let travel=0;
    let frame=0;
    const update=()=>{
      frame=0;
      const y=Math.max(0,Math.min(window.scrollY,document.documentElement.scrollHeight-window.innerHeight));
      const delta=y-previousY;
      previousY=y;
      setScrolled(y>(desktop.matches?96:32));
      const interacting=nav?.dataset.submenuOpen==='true'||nav?.querySelector('details[open], :focus-visible');
      if(!desktop.matches||y<=160||interacting){
        travel=0;
        setNavHidden(false);
        return;
      }
      if(!delta)return;
      const nextDirection=Math.sign(delta);
      travel=nextDirection===direction?travel+Math.abs(delta):Math.abs(delta);
      direction=nextDirection;
      // Ignore small scroll jitter; reveal more readily than we hide.
      if(travel>=(direction>0?32:8))setNavHidden(direction>0);
    };
    const onScroll=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const onResize=()=>{previousY=Math.max(0,window.scrollY);travel=0;setNavHidden(false);onScroll();};
    update();
    window.addEventListener('scroll',onScroll,{passive:true});
    desktop.addEventListener('change',onResize);
    return()=>{
      window.removeEventListener('scroll',onScroll);
      desktop.removeEventListener('change',onResize);
      cancelAnimationFrame(frame);
    };
  },[]);
  useEffect(()=>{
    const desktop=window.matchMedia('(min-width: 960px)');
    const closeOnResize=()=>{
      setMenuOpen(false);setActiveNav(null);
      if(menuOpen)requestAnimationFrame(()=>{
        const button=menuButton.current;
        (button&&button.getClientRects().length?button:header.current?.querySelector<HTMLAnchorElement>(`.${styles.brand}`))?.focus({preventScroll:true});
      });
    };
    const closeOutside=(event:PointerEvent)=>{
      if(!(event.target instanceof Element))return;
      const insideMenu=desktop.matches&&!menuOpen
        ? event.target.closest(`.${styles.navTrigger}, .${styles.megaPanel}`)
        : header.current?.contains(event.target);
      if(!insideMenu){cancelNavClose();setMenuOpen(false);setActiveNav(null);}
    };
    desktop.addEventListener('change',closeOnResize);
    document.addEventListener('pointerdown',closeOutside);
    return()=>{
      desktop.removeEventListener('change',closeOnResize);
      document.removeEventListener('pointerdown',closeOutside);
    };
  },[menuOpen]);
  useEffect(()=>{
    if(!menuOpen)return;
    const previous=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    return()=>{document.documentElement.style.overflow=previous;};
  },[menuOpen]);
  useEffect(()=>{
    const closeLanguageOutside=(event:PointerEvent)=>{
      if(languagePicker.current&&event.target instanceof Node&&!languagePicker.current.contains(event.target))languagePicker.current.open=false;
    };
    document.addEventListener('pointerdown',closeLanguageOutside);
    return()=>document.removeEventListener('pointerdown',closeLanguageOutside);
  },[]);
  const close=()=>{cancelNavClose();setMenuOpen(false);setActiveNav(null);if(languagePicker.current)languagePicker.current.open=false};

  // Keep the home URL clean, including when returning from a section anchor.
  function goHome(event:{preventDefault:()=>void}){
    close();
    if(!home)return;
    event.preventDefault();
    window.history.replaceState(null,'',window.location.pathname);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      header.current?.querySelector<HTMLAnchorElement>(`.${styles.brand}`)?.focus({preventScroll:true});
    }));
  }
  function navigateTo(href:string,event:{preventDefault:()=>void}){
    close();
    const destination=resolveHref(href);
    if(marketplace){event.preventDefault();window.location.assign(destination);return;}
    if(!home||!destination.startsWith('#'))return;
    const target=document.getElementById(destination.slice(1));
    if(!target)return;
    event.preventDefault();
    if(window.location.hash!==destination)window.history.pushState(null,'',destination);
    // Let the drawer release scroll locking and main's inert state before moving focus.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      target.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      const focusTarget=Array.from(target.querySelectorAll<HTMLElement>('h1,h2,h3,summary')).find(element=>element.getClientRects().length>0&&!element.closest('[inert]')&&getComputedStyle(element).visibility==='visible')??target;
      if(!focusTarget.hasAttribute('tabindex'))focusTarget.tabIndex=-1;
      focusTarget.focus({preventScroll:true});
      if(destination==='#languages')window.dispatchEvent(new HashChangeEvent('hashchange'));
    }));
  }

  useEffect(()=>{onMenuChange?.(menuOpen);},[menuOpen,onMenuChange]);
  return <>
    <a className={styles.skipLink} href="#main-content">Skip to content</a>
    {(home||marketplace)&&<aside className={styles.announcement} aria-label="WisConnect announcement" inert={menuOpen}>
      <Link className={styles.announcementLink} href={marketplace?`${MAIN_SITE_ORIGIN}/`:`${MARKETPLACE_ORIGIN}/`} target="_blank" rel="noopener noreferrer">
        <span className={styles.announcementTag}>Coming soon</span>
        <span>{marketplace?'WisConnect Marketplace · Visit our cooperative':'Our online marketplace'}</span>
        <Icon kind="arrow" size={18}/>
      </Link>
    </aside>}
    {(activeNav!==null||menuOpen)&&<div className={styles.navBackdrop} aria-hidden="true" onPointerDown={close}/>}
    <header ref={header} data-marketplace-header={marketplace||undefined} className={styles.header} data-scrolled={false} data-hidden={false} data-menu-open={menuOpen} data-submenu-open={activeNav!==null}
      onFocusCapture={event=>{event.currentTarget.dataset.hidden='false';}}
      onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))close()}}
      onKeyDown={event=>{
        if(event.key==='Escape'){if(activeNav!==null){event.preventDefault();cancelNavClose();backToNavigation();}else if(menuOpen){close();menuButton.current?.focus();}}
        if(event.key==='Tab'&&menuOpen){const items=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),summary')).filter(el=>el.getClientRects().length>0&&getComputedStyle(el).visibility==='visible');const first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}
      }}>
      <div className={styles.navShell}>
        <Link className={styles.brand} href={resolveHref("/")} aria-label={marketplace?"WisConnect Marketplace home":"WisConnect home"} onNavigate={goHome}><img src={assetPath('wisconnect-logo-approved-320.webp')} alt="" width="320" height="218"/><img className={styles.brandWordmark} src={assetPath('logo-nav.webp')} alt="" width="480" height="160"/></Link>
        <button ref={menuButton} className={styles.menuToggle} type="button" onClick={()=>{if(menuOpen)close();else{cancelNavClose();setActiveNav(null);setMenuOpen(true);}}} aria-controls="site-menu" aria-expanded={menuOpen} aria-label={menuOpen?'Close navigation':'Open navigation'}>
          <span className={menuStyles.icon} aria-hidden="true"><span/><span/><span/><span/></span>
        </button>
        {menuOpen&&activeNav!==null&&<button type="button" className={menuStyles.back} onClick={backToNavigation}><Icon kind="arrow"/> <span>Back</span></button>}
        <div id="primary-navigation" className={styles.navPanel} data-open={menuOpen}>
        <nav className={styles.navigation} aria-label={marketplace?"Marketplace":"Primary navigation"}>
          {navigationMenus.map((menu,index)=><div className={styles.navItem} key={menu.label}
            onPointerEnter={cancelNavClose}
            onPointerLeave={event=>{if(event.pointerType==='mouse'&&window.innerWidth>=960){cancelNavClose();navCloseTimer.current=setTimeout(()=>setActiveNav(null),180);}}}>
            <button id={`nav-trigger-${index}`} type="button" className={styles.navTrigger} aria-expanded={activeNav===index} aria-controls={`nav-dropdown-${index}`}
              onPointerEnter={event=>{if(event.pointerType==='mouse'&&window.innerWidth>=960)openNav(index,true);}}
              onClick={()=>{if(activeNav===index&&!navHover.current)setActiveNav(null);else openNav(index);navHover.current=false;}}
              onKeyDown={event=>{
                if(event.key==='ArrowDown'){event.preventDefault();if(activeNav===index)document.querySelector<HTMLAnchorElement>(`#nav-dropdown-${index} a`)?.focus();else{navFocus.current=`#nav-dropdown-${index} a`;openNav(index);}}
                if(window.innerWidth>=960&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?navigationMenus.length-1:(index+(event.key==='ArrowRight'?1:-1)+navigationMenus.length)%navigationMenus.length;openNav(next);document.getElementById(`nav-trigger-${next}`)?.focus();}
              }}>{menu.label}<Icon kind="chevronDown"/></button>
            <div id={`nav-dropdown-${index}`} className={styles.megaPanel} hidden={activeNav!==index} aria-labelledby={`nav-trigger-${index}`}>
              <div className={styles.megaMain}><div className={styles.megaColumns}>
                {menu.groups.map(group=><div key={group.title}><p>{group.title}</p><ul>{group.links.map(link=><li key={link.label}><Link href={resolveHref(link.href)} target={link.href==='/marketplace/'?'_blank':undefined} rel={link.href==='/marketplace/'?'noopener noreferrer':undefined} onNavigate={event=>navigateTo(link.href,event)}><strong>{link.label}</strong><span>{link.description}</span></Link></li>)}</ul></div>)}
              </div></div>
              <aside className={styles.megaFeature}><p>{marketplace?"WisConnect Marketplace":"Inside WisConnect"}</p><img src={assetPath(menu.feature.image)} alt="" width="640" height="360"/><strong>{menu.feature.title}</strong><p>{menu.feature.description}</p></aside>
            </div>
          </div>)}
        </nav>
        {!marketplace&&<details ref={languagePicker} className={styles.languagePicker} onToggle={event=>{if(event.currentTarget.open)setActiveNav(null);}}
          onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))event.currentTarget.open=false}}
          onKeyDown={event=>{if(event.key==='Escape'&&event.currentTarget.open){event.stopPropagation();event.currentTarget.open=false;event.currentTarget.querySelector('summary')?.focus()}}}>
          <summary aria-label="Choose language" className={styles.languageTrigger}>
            <Icon kind="globe" size={20}/>EN<Icon kind="chevronDown" size={14}/>
          </summary>
          <div className={styles.languageDropdown}>
            <p>Language</p>
            <button type="button" lang="en" aria-current="true" onClick={()=>{if(languagePicker.current){languagePicker.current.open=false;languagePicker.current.querySelector('summary')?.focus()}}}>English <span>Selected</span></button>
            <button type="button" lang="fr" disabled>Français <span lang="en">Awaiting translation</span></button>
            <Link className={styles.contentLink} href={resolveHref("#languages")} onNavigate={event=>navigateTo("#languages",event)}>Language availability</Link>
          </div>
        </details>}
        </div>
        <div id="site-menu" className={menuStyles.panel} data-open={menuOpen} inert={!menuOpen} aria-label="Site menu">
          <div className={menuStyles.scrollArea}>
            <nav className={menuStyles.screen} key={activeNav??'root'} data-level={activeNav===null?'root':'detail'} aria-label={activeNav===null?'Site navigation':`${navigationMenus[activeNav].label} navigation`}>
              {activeNav===null?<>
                <Link className={menuStyles.row} href={resolveHref("/")} onNavigate={goHome} aria-current={home?'page':undefined}>{marketplace?'Marketplace home':'Home'}</Link>
                {navigationMenus.map((menu,index)=><button key={menu.label} id={`drawer-trigger-${index}`} className={menuStyles.row} type="button" style={{'--menu-index':index+1} as CSSProperties} onClick={()=>setActiveNav(index)}>{menu.label}<Icon kind="chevronDown"/></button>)}
                {marketplace?<Link className={menuStyles.languageLink} href={`${MAIN_SITE_ORIGIN}/`} onNavigate={close}>Visit WisConnect cooperative</Link>:<Link className={menuStyles.languageLink} href={resolveHref('#languages')} onNavigate={event=>navigateTo('#languages',event)}>Language availability</Link>}
              </>:<>
                <h2 className={menuStyles.title}>{navigationMenus[activeNav].label}</h2>
                {navigationMenus[activeNav].groups.flatMap(group=>group.links).map((link,index)=><Link className={menuStyles.row} key={link.href} href={resolveHref(link.href)} target={link.href==='/marketplace/'?'_blank':undefined} rel={link.href==='/marketplace/'?'noopener noreferrer':undefined} style={{'--menu-index':index} as CSSProperties} onNavigate={event=>navigateTo(link.href,event)}>{link.label}</Link>)}
              </>}
            </nav>
          </div>
          <div className={menuStyles.actions}><Link href={resolveHref("/contact")} onNavigate={close}>Contact us</Link>{marketplace?<a href="#waitlist" onClick={close}>Join the waitlist <ArrowUpRightIcon/></a>:<Link href={resolveHref("/join")} onNavigate={close}>Membership <ArrowUpRightIcon/></Link>}</div>
        </div>
        <Link className={styles.navContact} href={resolveHref("/contact")} onClick={close}>Contact</Link>
        {marketplace?<a data-ui="button" className={styles.navJoin} href="#waitlist" onClick={close}>Join the waitlist</a>:<Link data-ui="button" className={styles.navJoin} href={resolveHref("/join")} onClick={close}>Membership</Link>}
      </div>
    </header>

  </>;
}
