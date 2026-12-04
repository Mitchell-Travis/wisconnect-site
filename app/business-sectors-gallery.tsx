'use client';

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Icon from './site-icon';
import { assetPath } from './assets';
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
      const target=Math.max(0,Math.min(list.scrollWidth-list.clientWidth,card.offsetLeft-parseFloat(getComputedStyle(list).paddingLeft)));
      if(scroll.current){
        window.scrollTo({top:scroll.current.start+target,behavior:'instant'});
        scroll.current.animation?.progress(target/(list.scrollWidth-list.clientWidth));
        scroll.current.getTween()?.progress(1);
      }else section.scrollIntoView({block:'start',behavior:'instant'});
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
    media.add('(min-width: 960px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)',()=>{
      section.dataset.scroll='on';
      const distance=()=>Math.max(0,list.scrollWidth-list.clientWidth);
      const measure=()=>section.style.setProperty('--sector-height',`${frame.offsetHeight+distance()}px`);
      measure();
      const tween=gsap.fromTo(list,{scrollLeft:0},{scrollLeft:distance,ease:'none',scrollTrigger:{
        trigger:section,start:'top 76px',end:()=>`+=${distance()}`,scrub:.35,invalidateOnRefresh:true,onRefreshInit:measure,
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
        <div><p className={styles.eyebrow}>Business sectors · Chicago</p><h2 id="enterprises-title" data-motion-headline>Different businesses.<br/>Common ground.</h2></div>
        <div className={styles.intro}><p>Eight sectors in the Chicago vision, from coffee and shared kitchens to child care and design.</p><Link href="/businesses/" className={styles.browse}>Explore all businesses <Icon kind="arrow" size={18}/></Link></div>
      </div>
      <ul ref={track} id="enterprise-cards" className={styles.track} tabIndex={0} aria-label="Chicago business sectors" onScroll={update}
        onKeyDown={event=>{if(event.target!==event.currentTarget)return;if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}if(event.key==='Home'||event.key==='End'){event.preventDefault();goTo(event.key==='Home'?0:event.currentTarget.scrollWidth);}}}
        onFocusCapture={event=>{
          if(restoring.current)return;
          if(event.target===event.currentTarget)return;
          const card=(event.target as HTMLElement).closest('li');
          if(!card||!track.current)return;
          const list=track.current,box=card.getBoundingClientRect(),view=list.getBoundingClientRect();
          if(scroll.current||box.left<view.left||box.right>view.right)goTo(list.scrollLeft+box.left-view.left-parseFloat(getComputedStyle(list).paddingLeft));
        }}>
        {items.map((item,index)=>{
          return <li className={styles.card} key={item.sector} id={`enterprise-${index}`}>
            <Link id={`sector-link-${index}`} href={item.href} className={styles.cardLink} aria-label={`${item.sector} — ${item.action}`} onClick={event=>{
              if(item.businessId&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)rememberBusinessReturn(item.businessId,event.currentTarget);
            }}>
              <div className={styles.image} data-reveal-media>{item.image&&<img src={assetPath(item.image)} alt={item.alt} style={{objectPosition:item.position}} sizes="(max-width: 959px) 85vw, 40vw" loading="lazy" decoding="async" draggable={false}/>}</div>
              <div className={styles.caption} data-motion-enter><h3>{item.sector}</h3><p>{item.description}</p><span className={styles.action}>{item.action}<Icon kind="arrow" size={18}/></span></div>
            </Link>
          </li>;
        })}
      </ul>
      <div className={styles.bottom}>
        <p>Member business photography alongside illustrative sector images.</p>
        <div className={styles.controls} role="group" aria-label="Browse Chicago sectors"><span aria-live="off">{String(active+1).padStart(2,'0')} / {String(items.length).padStart(2,'0')}</span><button type="button" aria-label="Previous enterprise" aria-controls="enterprise-cards" disabled={atStart} onClick={()=>move(-1)}><Icon kind="arrowLeft"/></button><button type="button" aria-label="Next enterprise" aria-controls="enterprise-cards" disabled={atEnd} onClick={()=>move(1)}><Icon kind="arrow"/></button></div>
      </div>
    </div>
  </section>;
}
