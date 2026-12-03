"use client";

import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import localFont from 'next/font/local';
import Icon from './site-icon';
import {assetPath} from './assets';
import styles from './page.module.css';

const announcementFont=localFont({src:'./fonts/geist-latin.woff2',weight:'100 900',display:'swap'});
function ArrowUpRightIcon(){return <Icon kind="external" className="inline-icon"/>;}
function ArrowDownIcon(){return <Icon kind="arrowDown" className="inline-icon"/>;}
const allNavigationMenus = [
  {label:'About',groups:[
    {title:'Our purpose',links:[{label:'Mission & vision',description:'Connecting Black women across Africa and the diaspora.',href:'#purpose'}]},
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
    {title:'Membership interest',links:[{label:'How to get involved',description:'Introduce yourself and start a conversation.',href:'#get-involved'},{label:'Your questions, answered',description:'What the introduction means and what comes next.',href:'#faq'}]},
    {title:'Start a conversation',links:[{label:'Membership & partnerships',description:'Find your next step with WisConnect.',href:'#join'},{label:'Contact WisConnect',description:'Bring a question, an idea or a possibility.',href:'/contact'}]}
  ],feature:{image:'bdavis-collaboration-640.webp',title:'Bring what you know.',description:'Your experience, ideas and relationships can help shape what grows.'}}
] as const;
const navigationMenus = [
  {...allNavigationMenus[0],groups:[
    {title:'Our purpose',links:[{label:'Mission & vision',description:'Connecting Black women across Africa and the diaspora.',href:'#purpose'}]},
    {title:'Our approach',links:[{label:'The cooperative model',description:'How businesses, members and communities connect.',href:'#cooperative-model'},{label:'Land · Capital · Communities',description:'The belief behind the work.',href:'#about'}]}
  ]},
  {...allNavigationMenus[1],groups:[
    {title:'Meet the network',links:[{label:'Meet our members',description:'The women and experience behind WisConnect.',href:'#members'},{label:'Business directory',description:'Meet the enterprises, their people and their locations.',href:'#business-directory'}]},
    {title:'Enterprise',links:[{label:'Chicago business sectors',description:'Eight sectors at the heart of the Chicago vision.',href:'#businesses'},{label:'Member stories',description:'Experience behind the businesses.',href:'#member-stories'}]}
  ]},
  {...allNavigationMenus[2],groups:[
    {title:'Places & connections',links:[{label:'Our wider connections',description:'The network and its developing relationships.',href:'#impact'}]},
    {title:'The work',links:[{label:'Services & support',description:'Professional expertise, commercial space and trade.',href:'#what-we-do'},{label:'Community projects',description:'The Wisdom Connection Initiative and Liberia focus.',href:'#community-projects'}]}
  ]},
  allNavigationMenus[4]
];
const mobileNavigationMenus = [
  {id:'explore',label:'Explore',links:[
    {label:'Mission & vision',href:'#purpose'},
    {label:'The cooperative model',href:'#cooperative-model'},
    {label:'Meet our members',href:'#members'},
    {label:'Business directory',href:'#business-directory'},
    {label:'Chicago business sectors',href:'#businesses'},
    {label:'Member stories',href:'#member-stories'},
    {label:'Impact & connections',href:'#impact'},
    {label:'Services & support',href:'#what-we-do'},
    {label:'Community projects',href:'#community-projects'}
  ]},
  {id:'connect',label:'Connect',links:[
    {label:'How to get involved',href:'#get-involved'},
    {label:'Membership interest',href:'/join'},
    {label:'Contact WisConnect',href:'/contact'},
    {label:'Frequently asked questions',href:'#faq'}
  ]}
] as const;

export function SiteHeader({home=false,onMenuChange}:{home?:boolean;onMenuChange?:(open:boolean)=>void}){
  const resolveHref=(href:string)=>href==='#business-directory'?'/businesses/':href==='#members'?'/members/':href.startsWith('#')&&!home?`/${href}`:href;
  const header=useRef<HTMLElement>(null);
  const menuButton=useRef<HTMLButtonElement>(null);
  const languagePicker=useRef<HTMLDetailsElement>(null);
  const [menuOpen,setMenuOpen]=useState(false);
  const [activeNav,setActiveNav]=useState<number|null>(null);
  const [mobileNavOpen,setMobileNavOpen]=useState<'explore'|'connect'|null>(null);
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
    if(index!==null)navFocus.current=`#nav-trigger-${index}`;
    setActiveNav(null);
  }
  useEffect(()=>{
    if(navFocus.current){document.querySelector<HTMLElement>(navFocus.current)?.focus();navFocus.current=null;}
    else if(menuOpen&&activeNav!==null)header.current?.querySelector<HTMLButtonElement>(`.${styles.navBack}`)?.focus();
  },[activeNav,menuOpen]);
  useEffect(()=>()=>cancelNavClose(),[]);
  useEffect(()=>{
    if(activeNav===null)return;
    const dismiss=(event:KeyboardEvent)=>{if(event.key==='Escape'&&!event.defaultPrevented){cancelNavClose();backToNavigation();}};
    document.addEventListener('keydown',dismiss);
    return()=>document.removeEventListener('keydown',dismiss);
  },[activeNav]);
  const [announcementOpen,setAnnouncementOpen]=useState(true);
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
    const closeOnResize=()=>{setMenuOpen(false);setActiveNav(null);};
    const closeOutside=(event:PointerEvent)=>{
      if(!(event.target instanceof Element))return;
      const insideMenu=desktop.matches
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
  },[]);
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
  const close=()=>{cancelNavClose();setMenuOpen(false);setActiveNav(null);setMobileNavOpen(null);if(languagePicker.current)languagePicker.current.open=false};

  useEffect(()=>{onMenuChange?.(menuOpen||mobileNavOpen!==null);},[menuOpen,mobileNavOpen,onMenuChange]);
  return <>
    <a className={styles.skipLink} href="#main-content">Skip to content</a>
    {announcementOpen&&<aside className={`${styles.announcement} ${announcementFont.className}`} aria-label="WisConnect announcement">
      <div className={styles.announcementMessage}>
        <Icon kind="announcement" size={16}/>
        <p className={styles.announcementStatic}><span className={styles.announcementDesktopCopy}>Meet the people and businesses behind WisConnect.</span><span className={styles.announcementMobileCopy}>Meet the people behind WisConnect.</span>{' '}<Link className={styles.announcementLink} href="/businesses/">Explore the directory <Icon kind="arrow" size={14}/></Link></p>
      </div>
      <button type="button" aria-label="Dismiss announcement" onClick={()=>{setAnnouncementOpen(false);header.current?.querySelector<HTMLAnchorElement>('a')?.focus({preventScroll:true});}}><Icon kind="close" size={16}/></button>
    </aside>}
    {(activeNav!==null||menuOpen||mobileNavOpen!==null)&&<div className={styles.navBackdrop} aria-hidden="true" onPointerDown={close}/>}
    <header ref={header} className={styles.header} data-scrolled={false} data-hidden={false} data-menu-open={menuOpen} data-submenu-open={activeNav!==null}
      onFocusCapture={event=>{event.currentTarget.dataset.hidden='false';}}
      onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))close()}}
      onKeyDown={event=>{
        if(event.key==='Escape'){if(mobileNavOpen!==null){event.preventDefault();const target=mobileNavOpen;close();document.getElementById(`mobile-nav-${target}`)?.focus();}else if(activeNav!==null){event.preventDefault();cancelNavClose();backToNavigation();}else if(menuOpen){close();menuButton.current?.focus();}}
        if(event.key==='Tab'&&menuOpen){const items=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),summary')).filter(el=>el.getClientRects().length>0&&getComputedStyle(el).visibility==='visible');const first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}
      }}>
      <div className={styles.navShell}>
        <Link className={styles.brand} href={home?"#top":"/"} aria-label="WisConnect home" onClick={close}><img src={assetPath('logo-nav.webp')} alt="WisConnect" width="480" height="160"/></Link>
        <nav className={styles.mobileQuickNav} aria-label="Mobile navigation">
          <Link className={`${styles.mobileNavHome} ${home?styles.mobileNavActive:""}`} href={home?"#top":"/"} aria-current={home?"page":undefined} onClick={close}>Home</Link>
          {mobileNavigationMenus.map(menu=><button id={`mobile-nav-${menu.id}`} key={menu.id} type="button" className={styles.mobileNavTrigger} aria-expanded={mobileNavOpen===menu.id} aria-controls={`mobile-nav-panel-${menu.id}`} onClick={()=>setMobileNavOpen(current=>current===menu.id?null:menu.id)}>{menu.label}<Icon kind="chevronDown"/></button>)}
        </nav>
        <button ref={menuButton} className={styles.menuToggle} type="button" onClick={()=>{if(menuOpen)close();else setMenuOpen(true);}} aria-controls="primary-navigation" aria-expanded={menuOpen} aria-label={menuOpen?'Close navigation':'Open navigation'}><Icon kind={menuOpen ? "close" : "menu"}/></button>
        {activeNav!==null&&<button type="button" className={styles.navBack} onClick={backToNavigation}><ArrowDownIcon/> Back</button>}
        <div id="primary-navigation" className={styles.navPanel} data-open={menuOpen}>
        <nav className={styles.navigation} aria-label="Primary navigation">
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
                {menu.groups.map(group=><div key={group.title}><p>{group.title}</p><ul>{group.links.map(link=><li key={link.label}><Link href={resolveHref(link.href)} onClick={close}><strong>{link.label}</strong><span>{link.description}</span></Link></li>)}</ul></div>)}
              </div></div>
              <aside className={styles.megaFeature}><p>Inside WisConnect</p><img src={assetPath(menu.feature.image)} alt="" width="640" height="360"/><strong>{menu.feature.title}</strong><p>{menu.feature.description}</p></aside>
            </div>
          </div>)}
        </nav>
        <details ref={languagePicker} className={styles.languagePicker} onToggle={event=>{if(event.currentTarget.open)setActiveNav(null);}}
          onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))event.currentTarget.open=false}}
          onKeyDown={event=>{if(event.key==='Escape'&&event.currentTarget.open){event.stopPropagation();event.currentTarget.open=false;event.currentTarget.querySelector('summary')?.focus()}}}>
          <summary aria-label="Choose language" className={styles.languageTrigger}>EN <Icon kind="chevronDown"/></summary>
          <div className={styles.languageDropdown}>
            <p>Language</p>
            <button type="button" lang="en" aria-current="true" onClick={()=>{if(languagePicker.current){languagePicker.current.open=false;languagePicker.current.querySelector('summary')?.focus()}}}>English <span>Selected</span></button>
            <button type="button" lang="fr" disabled>Français <span lang="en">Awaiting translation</span></button>
            <Link className={styles.contentLink} href={resolveHref("#languages")} onClick={close}>Language availability</Link>
          </div>
        </details>
        <div className={styles.mobileNavActions}><Link href="/join" onClick={close}>Membership interest <ArrowUpRightIcon/></Link><Link href="/contact" onClick={close}>Contact us</Link></div>
        </div>
        {mobileNavigationMenus.map(menu=><div key={menu.id} id={`mobile-nav-panel-${menu.id}`} className={styles.mobileQuickPanel} aria-labelledby={`mobile-nav-${menu.id}`} hidden={mobileNavOpen!==menu.id}>
          <p>{menu.id==='explore'?'Explore WisConnect':'Start a conversation'}</p>
          <ul>{menu.links.map(link=><li key={link.label}><Link href={resolveHref(link.href)} onClick={close}>{link.label}<ArrowUpRightIcon/></Link></li>)}</ul>
        </div>)}
        <Link className={styles.navContact} href="/contact" onClick={close}>Contact</Link>
        <Link className={styles.navJoin} href="/join" onClick={close}>Membership <ArrowUpRightIcon/></Link>
      </div>
    </header>

  </>;
}
