'use client';

import Icon from "./site-icon";

import { useEffect, useImperativeHandle, useState, type Ref } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { rememberBusinessReturn, getBusinessReturn, clearBusinessReturn } from './business-return';
import { assetPath } from './assets';
import { businesses as fallbackBusinesses, publicBusinessListings, type PublicBusiness } from './businesses';
import { localApiAvailable, localApiUrl, requestSignal } from './local-api';
import styles from './business-directory.module.css';
import { BusinessShowcase, featuredBusinessIds } from './business-showcase';
import { businessServices, isBusinessService, matchingBusinesses, type BusinessService } from './business-services';

const previewIds=['bdavis','bunnyland','ilava','momentum'];
const categories=['All sectors','Food & hospitality','Design','Child care','Professional','Industry'];
const normalize=(value:string)=>value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLowerCase();


function DirectoryPicture({business}:{business:PublicBusiness}) {
  const local = business.id==='bdavis'?'bdavis-collaboration-640.webp':business.id==='ilava'?'ilava-chicago-fashion-week-cover-640.webp':null;
  if(local)return <img src={assetPath(local)} width="640" height="427" alt={business.id==='bdavis'?'Women collaborating on design work at BDavis Designs':'ILAVA at Chicago Fashion Week'} loading="lazy" decoding="async"/>;
  if(business.id==='momentum')return <img src={assetPath('momentum-community-960.webp')} width="960" height="720" alt="The counter and seating area inside Momentum Coffee" loading="lazy" decoding="async"/>;
  return <BusinessVisual business={business}/>;
}

function BusinessVisual({business}:{business:PublicBusiness}){
  const identity=business.visual;
  if(business.id==='exquisite-catering')return <img src={assetPath('ig-exquisite-catering-1280.webp')} srcSet={`${assetPath('ig-exquisite-catering-640.webp')} 640w, ${assetPath('ig-exquisite-catering-1280.webp')} 1280w`} sizes="(max-width: 760px) 90vw, 45vw" alt="Food and pastry display catered by Exquisite Catering Co." width="1280" height="960" loading="lazy" decoding="async"/>;
  if(business.id==='momentum')return <span className={styles.momentumVisual}><img className={styles.momentumLogo} src={assetPath('momentum-coffee-logo-640.webp')} width="640" height="209" alt="" loading="lazy" decoding="async"/></span>;
  if(business.id==='ilava')return <span className={styles.ilavaGallery} aria-hidden="true">
    <img src={identity.image} alt="" width="1500" height="1000" loading="lazy"/>
    <img src="https://myilava.com/cdn/shop/files/ILAVA-Sneak-028_websize.jpg?v=1710435074&width=1600" alt="" width="800" height="600" loading="lazy"/>
    <img src="https://myilava.com/cdn/shop/files/Empower_ILAVA.jpg?v=1711385573&width=1600" alt="" width="800" height="600" loading="lazy"/>
  </span>;
  if(!identity.image)return <span className={styles.visualPlaceholder}>{business.name}</span>;
  const imageSource=/^https?:\/\//i.test(identity.image)?identity.image:assetPath(identity.image);
  return <img src={imageSource} alt={identity.alt} width="1200" height="675" loading="lazy"/>;
}

export type BusinessDirectoryHandle = { open: (id: string, source: HTMLButtonElement) => void };

export function BusinessDirectory({ref}:{ref?:Ref<BusinessDirectoryHandle>}){
  const router=useRouter();
  const openBusiness=(id:string,source:HTMLButtonElement)=>{rememberBusinessReturn(id,source,{location,category,query,expanded,filtersOpen,service});router.push(`/businesses/${encodeURIComponent(id)}`);};
  const [records,setRecords]=useState<PublicBusiness[]>(fallbackBusinesses);
  const businesses=records ?? [];
  const currentPreviewIds=[...businesses.filter(b=>previewIds.includes(b.id)),...businesses.filter(b=>!previewIds.includes(b.id))].slice(0,4).map(b=>b.id);
  useEffect(()=>{
    if(!localApiAvailable())return;
    const controller=new AbortController();const pending=requestSignal(controller.signal);
    (async()=>{
      const items:PublicBusiness[]=[];let cursor:number|null=0;
      while(cursor!==null){
        const response=await fetch(localApiUrl(`/businesses?after=${cursor}`),{signal:pending.signal,cache:'no-store',credentials:'omit'});
        if(!response.ok)throw new Error('The business directory is temporarily unavailable.');
        const page:{items:PublicBusiness[];next_cursor:number|null}=await response.json();
        items.push(...page.items);cursor=page.next_cursor;
      }
      if(!controller.signal.aborted)setRecords(publicBusinessListings(items));
    })().catch(()=>{}).finally(()=>pending.dispose());
    return()=>controller.abort();
  },[]);
  const [location,setLocation]=useState('All locations');
  const [category,setCategory]=useState('All sectors');
  const [query,setQuery]=useState('');
  const [expanded,setExpanded]=useState(false);
  const [filtersOpen,setFiltersOpen]=useState(false);
  const [returnBusiness,setReturnBusiness]=useState<string|null>(null);
  const [service,setService]=useState<BusinessService>('all');
  useImperativeHandle(ref,()=>({open:openBusiness}),[router,location,category,query,expanded,filtersOpen,service]);
  useEffect(()=>{
    const saved=getBusinessReturn();
    if(!saved)return;
    if(saved.url&&saved.url.split(/[?#]/)[0]!==window.location.pathname)return;
    setReturnBusiness(saved.id);
    if(isBusinessService(saved.directory?.service))setService(saved.directory.service);
    if(saved.directory){setLocation(saved.directory.location);setCategory(saved.directory.category);setQuery(saved.directory.query);setExpanded(saved.directory.expanded);setFiltersOpen(saved.directory.filtersOpen);}
    const restore=()=>{
      const source=document.getElementById(saved.source)||document.getElementById('business-directory');
      if(source?.id.startsWith('sector-link-')){
        source.dispatchEvent(new Event('wisconnect:restore-sector',{bubbles:true}));
        clearBusinessReturn();
        return;
      }
      source?.scrollIntoView({block:'center',behavior:'instant'});
      source?.focus({preventScroll:true});
      clearBusinessReturn();
    };
    // Allow the homepage's responsive scroll sections to establish their heights.
    const timer=setTimeout(restore,350);
    return()=>clearTimeout(timer);
  },[]);
  const reset=()=>{setLocation('All locations');setCategory('All sectors');setQuery('');setExpanded(true);};

  useEffect(()=>{
    const revealBusiness=(id:string)=>{
      if(!businesses.some(b=>`business-${b.id}`===id))return;
      setExpanded(true);
      setLocation('All locations');setCategory('All sectors');setQuery('');
      requestAnimationFrame(()=>{
        const tile=document.getElementById(id);
        tile?.focus({preventScroll:true});
        tile?.scrollIntoView({block:'start'});
      });
    };
    const onHash=()=>revealBusiness(window.location.hash.slice(1));
    const onLink=(event:MouseEvent)=>{
      if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href^="#business-"]'):null;
      if(link)revealBusiness(link.hash.slice(1));
    };
    onHash();window.addEventListener('hashchange',onHash);document.addEventListener('click',onLink);
    return()=>{window.removeEventListener('hashchange',onHash);document.removeEventListener('click',onLink);};
  },[records]);

  const visible=businesses.filter(b=>(location==='All locations'||b.country===location)&&(category==='All sectors'||b.visual.group===category)&&normalize([b.name,b.person,b.location,b.country,b.sector,b.description].join(' ')).includes(normalize(query.trim())));
  const isFiltered=location!=='All locations'||category!=='All sectors'||query!=='';
  const matches=service==='all'?businesses.filter(business=>featuredBusinessIds.includes(business.id)):matchingBusinesses(businesses,service);
  const serviceLabel=businessServices.find(item=>item.id===service)?.label;

  return <section id="business-directory" data-divider="background" className={`section ${styles.directory}`} aria-labelledby="directory-title">
    <svg className={styles.directoryThreads} viewBox="0 0 1600 1100" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
      {Array.from({length:24},(_,i)=><path key={i} d={`M-100 ${i*28+350} C360 ${i*17+700} 790 ${i*12+140} 1120 ${i*20+240} S1510 ${i*35+500} 1700 ${i*29+320}`} stroke={i%5===0?'#b99561':'#7b5aa6'} strokeWidth="1"/>)}
    </svg>
    <div className="shell">
    <div className={styles.heading} data-home-reveal>
      <div><p className="eyebrow">Meet the businesses</p><h2 id="directory-title" data-section-headline>Local businesses.<br/><em>Shared possibilities.</em></h2></div>
      <div className={styles.headingAside}><p data-section-description className={styles.introduction}>Find your next connection. Discover a business for what you need, and the people behind it.</p>
        <div className={styles.headingActions}><Link id="directory-browse-toggle" className={styles.browseLink} href="/businesses/">Explore all businesses <Icon kind="arrow" size={17}/></Link><Link href="/contact">Find your connection <Icon kind="external" size={15}/></Link></div>
      </div>
    </div>
    <div className={styles.serviceFinder}>
      <div className={styles.finderHeading}><h3 id="business-service-title">What are you looking for?</h3><p role="status" aria-live="polite" aria-atomic="true">{matches.length} {service==='all'?'featured businesses':`${matches.length===1?'business':'businesses'} · ${serviceLabel}`}</p></div>
      <div className={styles.serviceChoices} role="group" aria-labelledby="business-service-title">
        <button type="button" aria-pressed={service==='all'} aria-controls="business-showcase" onClick={()=>setService('all')}>Featured businesses</button>
        {businessServices.map(item=><button key={item.id} type="button" aria-pressed={service===item.id} aria-controls="business-showcase" onClick={()=>setService(item.id)}>{item.label}</button>)}
      </div>
    </div>
    {matches.length?<BusinessShowcase key={service} businesses={matches} autoplay={service==='all'} returnBusiness={returnBusiness} renderImage={business=><DirectoryPicture business={business}/>} onExplore={(business,source)=>openBusiness(business.id,source)}/>:<div id="business-showcase" className={styles.empty}><h3>No matching listings yet.</h3><p>Try another service or ask WisConnect for an introduction.</p><button type="button" onClick={()=>setService('all')}>Show all businesses</button></div>}
    <div id="directory-browser" className={styles.directoryBrowser} hidden={!expanded&&!isFiltered}>
    <button type="button" className={styles.filterToggle} aria-expanded={filtersOpen} aria-controls="directory-filters" onClick={()=>setFiltersOpen(open=>!open)}><Icon kind="search"/>Search &amp; filter{isFiltered&&<span className={styles.filterIndicator} aria-label="Filters active"/>}<span aria-hidden="true"><Icon kind={filtersOpen ? "minus" : "plus"}/></span></button>
    <div id="directory-filters" className={styles.filters} data-open={filtersOpen}>
    <div className={styles.toolbar}>
      <div className={styles.locations} role="group" aria-label="Filter businesses by location">{['All locations',...Array.from(new Set(businesses.map(b=>b.country)))].map(place=><button key={place} type="button" aria-pressed={location===place} onClick={()=>setLocation(place)}>{place}<span>{place==='All locations'?businesses.length:businesses.filter(b=>b.country===place).length}</span></button>)}</div>
      <div className={styles.search}><Icon kind="search"/><input type="search" aria-label="Search businesses" placeholder="Search businesses or people" value={query} onChange={event=>setQuery(event.target.value)}/>{query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery('')}><Icon kind="close"/></button>}</div>
    </div>
    <div className={styles.categories} role="group" aria-label="Filter businesses by sector">{categories.map(item=><button key={item} type="button" aria-pressed={category===item} onClick={()=>setCategory(item)}>{item}</button>)}</div>
    </div>
    <div className={styles.results}><p role="status" aria-live="polite">{`${!expanded&&!isFiltered?`Showing ${currentPreviewIds.length} of ${visible.length}`:visible.length} ${visible.length===1?'business':'businesses'} · Select a business to explore`}</p>{isFiltered&&<button type="button" onClick={reset}>Clear filters <Icon kind="close"/></button>}</div>
    <div id="directory-businesses" data-motion-enter className={styles.grid} data-preview={!expanded&&!isFiltered}>{visible.map(b=><button id={`business-${b.id}`} key={b.id} hidden={!expanded&&!isFiltered&&!currentPreviewIds.includes(b.id)} type="button" className={styles.listing} data-business={b.id} aria-label={`Explore ${b.name}`} onClick={event=>openBusiness(b.id,event.currentTarget)}>
      <span className={styles.listingImage} data-business-image><DirectoryPicture business={b}/>{!['bdavis','ilava','momentum','exquisite-catering'].includes(b.id)&&<span className={styles.photoNote}>Illustrative image</span>}</span>
      <span className={styles.listingSector}>{b.sector}</span><span className={styles.listingName}>{b.name}</span><span className={styles.listingLocation}>{b.location}</span>
      <span className={styles.listingExplore}>Meet the business</span>
    </button>)}</div>
    {!isFiltered&&businesses.length>4&&<div className={styles.browse}><Link href="/businesses/">Explore all {businesses.length} businesses <Icon kind="arrow" size={18}/></Link></div>}
    {visible.length===0&&<div className={styles.empty}><h3>No businesses found.</h3><p>Try another name, location or sector.</p><button type="button" onClick={reset}>Show all businesses <Icon kind="external"/></button></div>}
    </div>
    <div className={styles.directoryFooter}><p>A local business. A wider circle of possibility.</p><Link href="/contact">Ask us for an introduction <Icon kind="external"/></Link></div>
  </div>
  </section>;
}
