'use client';

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Icon from './site-icon';
import { assetPath } from './assets';
import { avifAssetPath } from './avif-assets';
import { rememberBusinessReturn } from './business-return';
import styles from './business-sectors-gallery.module.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

type SectorCard = {sector:string; image:string|null; alt:string; position:string; description:string; href:string; action:string; businessId?:string};

export function BusinessSectors({items}:{items:SectorCard[]}) {
  const root=useRef<HTMLElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const track=useRef<HTMLUListElement>(null);
  const scroll=useRef<ScrollTrigger|null>(null);
  const restoring=useRef(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const [inquiry,setInquiry]=useState<SectorCard|null>(null);
  useEffect(()=>{
    if(inquiry)dialog.current?.showModal();
  },[inquiry]);
  const [active,setActive]=useState(0);
  const [atStart,setAtStart]=useState(true);
  const [atEnd,setAtEnd]=useState(false);
  const update=()=>{
    const list=track.current;
    if(!list?.firstElementChild)return;
    const step=list.firstElementChild.getBoundingClientRect().width+parseFloat(getComputedStyle(list).gap);
    setActive(Math.min(items.length-1,Math.round(list.scrollLeft/step)));
    setAtStart(list.scrollLeft<=2);
    setAtEnd(list.scrollLeft>=list.scrollWidth-list.clientWidth-2);
  };
  useEffect(()=>{
    const observer=new ResizeObserver(update);
    if(track.current)observer.observe(track.current);
    return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    const section=root.current;
    if(!section)return;
    const restore=(event:Event)=>{
      const source=event.target as HTMLElement;
      const list=track.current,card=source.closest('li');
      if(!list||!card)return;
      restoring.current=true;
      ScrollTrigger.refresh();
      const saved=(event as CustomEvent<{y:number;sectorLeft:number}>).detail;
      const target=Math.max(0,Math.min(list.scrollWidth-list.clientWidth,saved.sectorLeft));
      window.scrollTo({top:saved.y,behavior:'instant'});
      if(scroll.current){
        scroll.current.animation?.progress(target/(list.scrollWidth-list.clientWidth));
        scroll.current.getTween()?.progress(1);
      }
      list.scrollLeft=target;
      source.focus({preventScroll:true});
      restoring.current=false;
    };
    section.addEventListener('wisconnect:restore-sector',restore);
    return()=>section.removeEventListener('wisconnect:restore-sector',restore);
  },[]);

  useGSAP(()=>{
    const section=root.current,frame=stage.current,list=track.current;
    if(!section||!frame||!list)return;
    const media=gsap.matchMedia();
    media.add('(min-width: 600px) and (min-height: 580px) and (prefers-reduced-motion: no-preference)',()=>{
      section.dataset.scroll='on';
      const distance=()=>Math.max(0,list.scrollWidth-list.clientWidth);
      const measure=()=>section.style.setProperty('--sector-height',`${frame.offsetHeight+distance()}px`);
      measure();
      const tween=gsap.fromTo(list,{scrollLeft:0},{scrollLeft:distance,ease:'none',scrollTrigger:{
        trigger:section,start:()=>`top ${getComputedStyle(frame).top}`,end:()=>`+=${distance()}`,scrub:.35,invalidateOnRefresh:true,onRefreshInit:measure,
      }});
      scroll.current=tween.scrollTrigger!;
      const observer=new ResizeObserver(()=>ScrollTrigger.refresh());
      observer.observe(frame);
      return()=>{observer.disconnect();scroll.current=null;delete section.dataset.scroll;section.style.removeProperty('--sector-height');list.scrollLeft=0;};
    });
    return()=>media.revert();
  },{scope:root});

  const goTo=(left:number)=>{
    const list=track.current;
    if(!list)return;
    const maximum=list.scrollWidth-list.clientWidth;
    const target=Math.max(0,Math.min(maximum,left));
    const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
    if(scroll.current&&maximum>0){
      scroll.current.refresh();
      window.scrollTo({top:scroll.current.start+(target/maximum)*(scroll.current.end-scroll.current.start),behavior});
    }else list.scrollTo({left:target,behavior});
  };
  const move=(direction:number)=>{
    const list=track.current;
    if(list?.firstElementChild)goTo(list.scrollLeft+direction*(list.firstElementChild.getBoundingClientRect().width+parseFloat(getComputedStyle(list).gap)));
  };

  return <section ref={root} id="businesses" data-sector-gallery data-divider="background" className={styles.section} aria-labelledby="enterprises-title">
    <div ref={stage} className={styles.stage}>
      <div className={styles.heading} data-motion-heading>
        <div><p data-type="eyebrow" className={styles.eyebrow}>Business sectors · Chicago</p><h2 id="enterprises-title" data-motion-headline>Different businesses.<br/>Common ground.</h2></div>
        <div className={styles.intro}><p data-section-description>Eight sectors at the Chicago location, from coffee and shared kitchens to child care and design.</p><Link href="/businesses/" className={styles.browse}>Explore all businesses <Icon kind="arrow" size={18}/></Link></div>
      </div>
      <ul ref={track} id="enterprise-cards" className={styles.track} tabIndex={0} aria-label="Chicago business sectors" onScroll={update}
        onKeyDown={event=>{if(event.target!==event.currentTarget)return;if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}if(event.key==='Home'||event.key==='End'){event.preventDefault();goTo(event.key==='Home'?0:event.currentTarget.scrollWidth);}}}
        onFocusCapture={event=>{
          if(restoring.current||inquiry||!event.target.matches(':focus-visible'))return;
          if(event.target===event.currentTarget)return;
          const card=(event.target as HTMLElement).closest('li');
          if(!card||!track.current)return;
          const list=track.current,box=card.getBoundingClientRect(),view=list.getBoundingClientRect();
          if(scroll.current||box.left<view.left||box.right>view.right)goTo(list.scrollLeft+box.left-view.left-parseFloat(getComputedStyle(list).paddingLeft));
        }}>
        {items.map((item,index)=>{
          const label=`${item.sector} — ${item.action}`;
          const content=<>
            <div className={styles.image} data-reveal-media>{item.image&&<picture>
              {avifAssetPath(item.image) && <source type="image/avif" srcSet={avifAssetPath(item.image)}/>}
              <img src={assetPath(item.image)} alt={item.alt} style={{objectPosition:item.position}} sizes="(max-width: 959px) 85vw, 40vw" loading="lazy" decoding="async" draggable={false}/>
            </picture>}</div>
            <div className={styles.caption} data-motion-enter><h3>{item.sector}</h3><p>{item.description}</p><span className={styles.action}>{item.action}<Icon kind="arrow" size={18}/></span></div>
          </>;
          return <li className={styles.card} key={item.sector} id={`enterprise-${index}`}>
            {item.businessId ? <Link id={`sector-link-${index}`} href={item.href} className={styles.cardLink} aria-label={label} onClick={event=>{
              if(item.businessId&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)rememberBusinessReturn(item.businessId,event.currentTarget);
            }}>{content}</Link> : <div className={styles.cardLink}>
              {content}
              <button type="button" id={`sector-link-${index}`} className={styles.trigger} aria-label={label} aria-haspopup="dialog" aria-controls="sector-inquiry" onClick={()=>setInquiry(item)}/>
            </div>}
          </li>;
        })}
      </ul>
      <div className={styles.bottom}>
        <div className={styles.controls} role="group" aria-label="Browse Chicago sectors"><span aria-live="off">{String(active+1).padStart(2,'0')} / {String(items.length).padStart(2,'0')}</span><button type="button" aria-label="Previous enterprise" aria-controls="enterprise-cards" disabled={atStart} onClick={()=>move(-1)}><Icon kind="arrowLeft"/></button><button type="button" aria-label="Next enterprise" aria-controls="enterprise-cards" disabled={atEnd} onClick={()=>move(1)}><Icon kind="arrow"/></button></div>
      </div>
    </div>
    <dialog ref={dialog} className={styles.dialog} id="sector-inquiry" aria-labelledby="sector-name sector-title" aria-describedby="sector-message"
      onClose={()=>setInquiry(null)} onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close();}}>
      {inquiry&&<div className={styles.dialogBody}>
        <button className={styles.close} type="button" aria-label="Close" onClick={()=>dialog.current?.close()}><Icon kind="close"/></button>
        <p id="sector-name" className={styles.eyebrow} data-type="eyebrow">Chicago · {inquiry.sector}</p>
        <h3 id="sector-title">No listings yet.</h3>
        <p id="sector-message">Looking for a business in this sector? Tell us what you need and we’ll try to make an introduction.</p>
        <Link className={styles.browse} href={inquiry.href} onNavigate={()=>dialog.current?.close()}>{inquiry.action} <Icon kind="arrow" size={18}/></Link>
      </div>}
    </dialog>
  </section>;
}
