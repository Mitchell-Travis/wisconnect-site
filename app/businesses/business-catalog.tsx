'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {businesses} from '../businesses';
import {businessProfile} from '../business-profiles';
import {assetPath} from '../assets';
import {rememberBusinessReturn,getBusinessReturn,clearBusinessReturn} from '../business-return';
import Icon from '../site-icon';
import styles from './page.module.css';
import homeStyles from '../page.module.css';
import refresh from '../homepage-refresh.module.css';
import {SiteHeader} from '../site-header';
import {SiteFooter} from '../site-footer';

const sectors=[...new Set(businesses.map(item=>item.visual.group))].sort();
const locations=[...new Set(businesses.map(item=>item.country))].sort();
const normalize=(text:string)=>text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLowerCase();
type Filters={query:string;sector:string;location:string};
const empty:Filters={query:'',sector:'',location:''};

export function BusinessCatalog(){
  const [filters,setFilters]=useState<Filters>(empty);
  const [navigationBlocked,setNavigationBlocked]=useState(false);
  useEffect(()=>{
    const restore=()=>{
      const params=new URLSearchParams(window.location.search);
      setFilters({query:params.get('q')??'',sector:sectors.includes(params.get('sector')??'')?params.get('sector')!:'',location:locations.includes(params.get('location')??'')?params.get('location')!:''});
    };
    restore();window.addEventListener('popstate',restore);
    const saved=getBusinessReturn();
    const timer=saved?.url?.split('?')[0]===window.location.pathname?setTimeout(()=>{
      const source=document.getElementById(saved.source);
      source?.scrollIntoView({block:'center',behavior:'instant'});source?.focus({preventScroll:true});clearBusinessReturn();
    },100):undefined;
    return()=>{window.removeEventListener('popstate',restore);clearTimeout(timer);};
  },[]);
  const update=(next:Filters)=>{
    setFilters(next);
    const params=new URLSearchParams();
    if(next.query)params.set('q',next.query);
    if(next.sector)params.set('sector',next.sector);
    if(next.location)params.set('location',next.location);
    window.history.replaceState(null,'',window.location.pathname+(params.size?`?${params}`:''));
  };
  const visible=businesses.filter(b=>(!filters.sector||b.visual.group===filters.sector)&&(!filters.location||b.country===filters.location)&&normalize([b.name,b.person,b.country,b.location,b.sector,b.description].join(' ')).includes(normalize(filters.query.trim())));
  const filtered=!!(filters.query||filters.sector||filters.location);
  return <div className={`${styles.page} ${homeStyles.page} ${refresh.home}`} data-home-system data-home-edition="editorial" data-nav-scrolled={false} onPointerDownCapture={event=>{event.currentTarget.dataset.inputMethod='pointer';}} onKeyDownCapture={event=>{event.currentTarget.dataset.inputMethod='keyboard';}}>
    <SiteHeader onMenuChange={setNavigationBlocked}/>
    <main id="main-content" className={styles.main} tabIndex={-1} inert={navigationBlocked}>
      <header className={styles.intro}><h1>Find your next business connection.</h1><div className={styles.search}><Icon kind="search" size={18}/><input type="search" aria-label="Search all businesses" placeholder="Search all businesses..." value={filters.query} onChange={event=>update({...filters,query:event.target.value})}/>{filters.query&&<button type="button" aria-label="Clear search" onClick={()=>update({...filters,query:''})}><Icon kind="close" size={16}/></button>}</div></header>
      <div className={styles.toolbar}>
        <div className={styles.filters}><label><span>Location</span><select aria-label="Filter by location" value={filters.location} onChange={event=>update({...filters,location:event.target.value})}><option value="">All locations</option>{locations.map(item=><option key={item}>{item}</option>)}</select></label><label><span>Industry</span><select aria-label="Filter by industry" value={filters.sector} onChange={event=>update({...filters,sector:event.target.value})}><option value="">All industries</option>{sectors.map(item=><option key={item}>{item}</option>)}</select></label></div>
        <div className={styles.tabs}><button type="button" aria-pressed={!filtered} onClick={()=>update(empty)}>All businesses</button><Link href="/#members">Meet our members</Link><Link href="/contact">Find your connection <Icon kind="arrow" size={15}/></Link></div>
      </div>
      <section id="all-businesses" className={styles.results} aria-labelledby="all-businesses-title" tabIndex={-1}>
        <div className={styles.resultsHeading}><h2 id="all-businesses-title">{filtered?'Your business matches':'All businesses'}</h2><div><span role="status" aria-live="polite">{visible.length} {visible.length===1?'business':'businesses'}</span>{filtered&&<button type="button" onClick={()=>update(empty)}>Clear filters <Icon kind="close" size={14}/></button>}</div></div>
        <div className={styles.grid}>{visible.map(b=>{
          const photo=businessProfile(b).photos[0];
          const illustrative=/illustrative/i.test(photo.credit);
          return <article className={styles.card} key={b.id}>
            <Link id={`catalog-${b.id}`} className={styles.preview} href={`/businesses/${b.id}/`} aria-label={`Meet ${b.name}`} onClick={event=>{if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)rememberBusinessReturn(b.id,event.currentTarget);}}>
              <span className={styles.frame} aria-hidden="true"><i/><i/><i/></span><img src={/^https?:\/\//.test(photo.src)?photo.src:assetPath(photo.src)} alt={photo.alt} style={{objectPosition:photo.position}} width="1200" height="675" loading="lazy" decoding="async"/>
              {illustrative&&<span className={styles.photoNote}>Illustrative image</span>}
              <span className={styles.overlay}><span className={styles.meet}>Meet the business <Icon kind="arrow" size={17}/></span><span className={styles.previewSector}>{b.sector}</span></span>
            </Link>
            <div className={styles.caption}><h3><Link href={`/businesses/${b.id}/`} onClick={event=>{if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)rememberBusinessReturn(b.id,document.getElementById(`catalog-${b.id}`)!);}}>{b.name}</Link></h3><span className={styles.country}>{b.country}</span></div><p className={styles.location}>{b.location} · {b.sector}</p>
          </article>;
        })}</div>
        {visible.length===0&&<div className={styles.empty}><h3>No businesses found.</h3><p>Try another business name, person, industry or location.</p><button type="button" onClick={()=>update(empty)}>Show all businesses</button></div>}
      </section>
      <section className={styles.closing}><h2>Local experience.<br/>A wider circle of possibility.</h2><p>Meet the businesses bringing their knowledge, craft and ambition to WisConnect. Start a conversation about the connection you’re looking for.</p><Link href="/contact">Ask us for an introduction <Icon kind="arrow" size={18}/></Link></section>
      <SiteFooter/>
    </main>
  </div>;
}
