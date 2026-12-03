'use client';

import {useContext,useEffect,useRef,useState} from 'react';
import {featuredStories} from './cooperative-stories';
import {ProjectStoryImage} from './project-story-image';
import {StoryLink,StoryReaderOpen} from './story-navigation';
import Icon from './site-icon';
import styles from './story-feature.module.css';

export function StoryFeature(){
  const [active,setActive]=useState(0);
  const [paused,setPaused]=useState(false);
  const [finished,setFinished]=useState(false);
  const [visible,setVisible]=useState(false);
  const [focused,setFocused]=useState(false);
  const [held,setHeld]=useState(false);
  const feature=useRef<HTMLElement>(null);
  const elapsed=useRef(0);
  const touch=useRef<{x:number;y:number}|null>(null);
  const swiped=useRef(false);
  const [reduced,setReduced]=useState(true);
  useEffect(()=>{
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduced(preference.matches);
    update();
    preference.addEventListener('change',update);
    return()=>preference.removeEventListener('change',update);
  },[]);
  const reading=useContext(StoryReaderOpen);
  const story=featuredStories[active];
  const select=(index:number)=>{elapsed.current=0;feature.current?.style.setProperty('--story-progress','0');setFinished(false);setActive(index);};
  const change=(step:number)=>select((active+step+featuredStories.length)%featuredStories.length);
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.3});
    if(feature.current)observer.observe(feature.current);
    return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(reduced||paused||finished||!visible||focused||held||reading)return;
    let frame=0;
    let previous=performance.now();
    const tick=(now:number)=>{
      if(!document.hidden)elapsed.current+=Math.min(now-previous,100);
      previous=now;
      const progress=Math.min(elapsed.current/8000,1);
      feature.current?.style.setProperty('--story-progress',String(progress));
      if(progress===1){
        if(active<featuredStories.length-1){elapsed.current=0;setActive(active+1);}
        else setFinished(true);
        return;
      }
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(frame);
  },[active,reduced,paused,finished,visible,focused,held,reading]);
  return <section ref={feature} id="renewable-energy-cooperative" className={styles.feature} data-visible={visible} aria-label="Featured cooperative stories" aria-roledescription="carousel" onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setFocused(false);}}>
    <div className={styles.copy}>
      <div key={story.id} className={styles.copyInner}>
        <p className={styles.eyebrow}>{story.featureLabel??story.place}</p>
        <h3>{story.title}</h3>
        <StoryLink id={story.id} className={styles.explore}>Explore</StoryLink>
      </div>

    </div>
      <div className={styles.progress} aria-label="Story progress">{featuredStories.map((item,index)=><button key={item.id} type="button" aria-label={`Show ${item.title}`} aria-current={active===index?'true':undefined} onClick={()=>select(index)}><span data-current={active===index} data-complete={index<active}/></button>)}</div>
    <div className={styles.visual} onPointerDown={event=>{touch.current={x:event.clientX,y:event.clientY};setHeld(true);}} onPointerUp={event=>{setHeld(false);const start=touch.current;touch.current=null;if(start&&Math.abs(event.clientX-start.x)>50&&Math.abs(event.clientY-start.y)<40&&featuredStories.length>1){swiped.current=true;change(event.clientX<start.x?1:-1);}}} onPointerCancel={()=>{setHeld(false);touch.current=null;}} onPointerLeave={()=>setHeld(false)} onClickCapture={event=>{if(swiped.current){event.preventDefault();event.stopPropagation();swiped.current=false;}}}>

      {featuredStories.map((item,index)=><div key={item.id} className={styles.image} data-active={index===active} aria-hidden={index!==active}><ProjectStoryImage story={item}/></div>)}
      <div className={styles.imageFooter}>
        <p className={styles.credit}>{story.imageLabel}</p>
        <StoryLink id={story.id} className={styles.storyLink} ariaLabel={`Read the story: ${story.title}`}><span>{story.id==='renewable-energy-cooperative'?'RECO':story.title}</span><Icon kind="external" size={20}/></StoryLink>
        <div className={styles.controls}>{featuredStories.length>1&&<button type="button" aria-label="Previous featured story" onClick={()=>change(-1)}><Icon kind="arrowLeft" size={18}/></button>}{!reduced&&<button type="button" aria-label={finished?'Replay story preview':paused?'Play story preview':'Pause story preview'} onClick={()=>{if(finished)select(0);setPaused(finished?false:!paused);setFocused(false);}}><Icon kind={paused||finished?'play':'pause'} size={16}/></button>}{featuredStories.length>1&&<><span aria-live="polite">{active+1} / {featuredStories.length}</span><button type="button" aria-label="Next featured story" onClick={()=>change(1)}><Icon kind="arrow" size={18}/></button></>}</div>
      </div>
    </div>
  </section>;
}
