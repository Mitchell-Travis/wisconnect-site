'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { PublicBusiness } from './businesses';
import Icon from './site-icon';
import styles from './business-showcase.module.css';

const featuredIds=['momentum','ilava','bdavis','bunnyland','exquisite-catering'];
const shortName=(business:PublicBusiness)=>business.id==='bunnyland'?'Bunnyland':business.id==='exquisite-catering'?'Exquisite Catering':business.name;

export function BusinessShowcase({businesses,returnBusiness,renderImage,onExplore}:{businesses:PublicBusiness[];returnBusiness?:string|null;renderImage:(business:PublicBusiness)=>ReactNode;onExplore:(business:PublicBusiness,source:HTMLButtonElement)=>void}) {
  const featured=featuredIds.flatMap(id=>businesses.find(b=>b.id===id)??[]);
  const [active,setActive]=useState(0);
  const [playing,setPlaying]=useState(true);
  const [reduced,setReduced]=useState(true);
  const [hovered,setHovered]=useState(false);
  const [focused,setFocused]=useState(false);
  const [inView,setInView]=useState(false);
  const [pageVisible,setPageVisible]=useState(true);
  const root=useRef<HTMLDivElement>(null);
  const pointer=useRef<{x:number;y:number}|null>(null);
  const ignoreClick=useRef(false);
  const picker=useRef<HTMLDivElement>(null);
  const current=active%Math.max(1,featured.length);
  const returnIndex=featured.findIndex(item=>item.id===returnBusiness);
  useEffect(()=>{if(returnIndex>=0){setActive(returnIndex);setPlaying(false);}},[returnIndex]);

  useEffect(()=>{
    const rail=picker.current;
    const item=rail?.children[current] as HTMLElement|undefined;
    if(rail&&item&&rail.scrollWidth>rail.clientWidth)rail.scrollTo({left:item.offsetLeft-rail.offsetLeft-(rail.clientWidth-item.clientWidth)/2,behavior:reduced?'instant':'smooth'});
  },[current,reduced]);

  useEffect(()=>{
    const query=matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduced(query.matches);
    update();query.addEventListener('change',update);
    const visibility=()=>setPageVisible(!document.hidden);
    visibility();document.addEventListener('visibilitychange',visibility);
    const observer=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting&&entry.intersectionRatio>=.3),{threshold:.3});
    if(root.current)observer.observe(root.current);
    return()=>{query.removeEventListener('change',update);document.removeEventListener('visibilitychange',visibility);observer.disconnect();};
  },[]);
  useEffect(()=>{
    if(!playing||reduced||hovered||focused||!inView||!pageVisible||featured.length<2)return;
    const timer=setTimeout(()=>setActive(index=>(index+1)%featured.length),6000);
    return()=>clearTimeout(timer);
  },[playing,reduced,hovered,focused,inView,pageVisible,featured.length,active]);

  const select=(index:number)=>{setPlaying(false);setActive((index+featured.length)%featured.length);};
  if(!featured.length)return null;

  return <div ref={root} className={styles.showcase} role="region" aria-roledescription="carousel" aria-label="Featured local businesses"
    onPointerEnter={event=>{if(event.pointerType==='mouse')setHovered(true);}} onPointerLeave={()=>setHovered(false)}
    onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false);}}>
    <div className={styles.stage} tabIndex={0} aria-label="Business gallery. Use left and right arrow keys to browse."
      onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();event.currentTarget.focus();select(current+(event.key==='ArrowRight'?1:-1));}}}
      onClickCapture={event=>{if(ignoreClick.current){event.preventDefault();event.stopPropagation();ignoreClick.current=false;}}}
      onPointerDown={event=>{ignoreClick.current=false;if(event.pointerType!=='mouse')pointer.current={x:event.clientX,y:event.clientY};}}
      onPointerCancel={()=>{pointer.current=null;}}
      onPointerUp={event=>{const start=pointer.current;pointer.current=null;if(start&&Math.abs(event.clientX-start.x)>45&&Math.abs(event.clientX-start.x)>Math.abs(event.clientY-start.y)){event.preventDefault();ignoreClick.current=true;select(current+(event.clientX<start.x?1:-1));}}}>
      {featured.map((business,index)=>{
        let offset=(index-current+featured.length)%featured.length;
        if(offset>featured.length/2)offset-=featured.length;
        return <button id={`showcase-business-${business.id}`} key={business.id} type="button" className={styles.card} data-offset={offset} data-business={business.id} tabIndex={offset===0?0:-1}
          aria-label={offset===0?`Explore ${business.name}`:`Show ${business.name}`}
          onClick={event=>{if(offset!==0)select(index);else{setPlaying(false);onExplore(business,event.currentTarget);}}}>
          <span className={styles.cardTop}><span>{business.location}</span><span className={styles.number}>{String(index+1).padStart(2,'0')} / {String(featured.length).padStart(2,'0')}</span></span>
          <strong className={styles.name}>{shortName(business)}</strong>
          <span className={styles.picture} data-business-image>{renderImage(business)}{!['bdavis','ilava','momentum','exquisite-catering'].includes(business.id)&&<span className={styles.photoNote}>Illustrative image</span>}</span>
          <span className={styles.cardBottom}><span>{business.sector}</span><Icon kind="arrow" size={20}/></span>
          <span className={styles.explore}>Meet the business <Icon kind="external" size={16}/></span>
        </button>;
      })}
    </div>
    <div className={styles.controls}>
      <button type="button" aria-label="Previous featured business" onClick={()=>select(current-1)}><span className={styles.back}><Icon kind="arrow" size={18}/></span></button>
      <p aria-live={playing?'off':'polite'}>{shortName(featured[current])}<span>{current+1} / {featured.length}</span></p>
      <button type="button" aria-label="Next featured business" onClick={()=>select(current+1)}><Icon kind="arrow" size={18}/></button>
      {!reduced&&<button type="button" className={styles.playback} aria-label={playing?'Pause business gallery':'Play business gallery'} onClick={()=>setPlaying(value=>!value)}><Icon kind={playing?'pause':'play'} size={14}/></button>}
    </div>
    <div ref={picker} className={styles.picker} role="group" aria-label="Choose a featured business">
      {featured.map((business,index)=><button key={business.id} type="button" aria-pressed={index===current} onClick={()=>select(index)}>{shortName(business)}</button>)}
    </div>
  </div>;
}
