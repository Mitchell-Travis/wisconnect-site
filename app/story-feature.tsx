'use client';

import {useContext,useEffect,useRef,useState,type CSSProperties} from 'react';
import {featuredStories} from './cooperative-stories';
import {ProjectStoryImage} from './project-story-image';
import {StoryBrand} from './story-brand';
import {StoryLink,OpenStoryId} from './story-navigation';
import {StoryControls} from './story-controls';
import Icon from './site-icon';
import styles from './story-feature.module.css';

// Image-led tones keep the text legible throughout each background transition.
const storyPresentation:Record<string,{color:string;title:string}>={
  'renewable-energy-cooperative':{color:'#563578',title:'Renewable Energy Cooperative (RECO)'},
  'wisdom-connection-initiative':{color:'#626247',title:'The Wisdom Connection Initiative'},
  'enterprise-rooted-in-place':{color:'#36564b',title:'Enterprise rooted in place'},
  'building-bridges-in-panama':{color:'#344e63',title:'Building Bridges in Panama'},
  'ilava-chicago-fashion-week':{color:'#705b67',title:'ILAVA at Chicago Fashion Week'},
};

export function StoryFeature(){
  const [active,setActive]=useState(0);
  const [visible,setVisible]=useState(false);
  const [focused,setFocused]=useState(false);
  const [held,setHeld]=useState(false);
  const [hovered,setHovered]=useState(false);
  const feature=useRef<HTMLElement>(null);
  const elapsed=useRef(0);
  const [reduced,setReduced]=useState(true);
  useEffect(()=>{
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduced(preference.matches);
    update();
    preference.addEventListener('change',update);
    return()=>preference.removeEventListener('change',update);
  },[]);
  const reading=useContext(OpenStoryId);
  const story=featuredStories[active];
  const presentation=storyPresentation[story.id];
  const select=(index:number)=>{
    elapsed.current=0;
    feature.current?.style.setProperty('--story-progress','0');
    feature.current?.setAttribute('data-manual','');
    setActive(index);
  };
  const change=(step:number)=>select((active+step+featuredStories.length)%featuredStories.length);
  useEffect(()=>{
    if(!reading)return;
    const index=featuredStories.findIndex(item=>item.id===reading);
    if(index>=0)select(index);
  },[reading]);
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.3});
    if(feature.current)observer.observe(feature.current);
    return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(reduced||!visible||focused||held||reading||hovered)return;
    let frame=0;
    let previous=performance.now();
    const tick=(now:number)=>{
      if(!document.hidden)elapsed.current+=Math.min(now-previous,100);
      previous=now;
      const progress=Math.min(elapsed.current/8000,1);
      feature.current?.style.setProperty('--story-progress',String(progress));
      if(progress===1){
        elapsed.current=0;
        feature.current?.style.setProperty('--story-progress','0');
        feature.current?.removeAttribute('data-manual');
        if(featuredStories.length>1){setActive((active+1)%featuredStories.length);return;}
      }
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(frame);
  },[active,reduced,visible,focused,held,reading,hovered]);
  return <section ref={feature} id="renewable-energy-cooperative" className={styles.feature} style={{'--story-color':presentation.color} as CSSProperties} data-visible={visible} aria-label="Featured cooperative stories" aria-roledescription="carousel" onPointerEnter={event=>{if(event.pointerType==='mouse')setHovered(true);}} onPointerLeave={()=>setHovered(false)} onFocusCapture={event=>setFocused(event.target.matches(':focus-visible'))} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setFocused(false);}}>
    <div className={styles.copy}>
      <div className={styles.headlines} aria-live={focused?'polite':'off'}>
        {featuredStories.map((item,index)=><div key={item.id} className={styles.copyInner} aria-hidden={index!==active}>
          <StoryBrand story={item}/>
          <p data-type="eyebrow" className={styles.eyebrow}>{item.status}</p>
          <h3>{storyPresentation[item.id].title}</h3>
        </div>)}
      </div>
      <StoryLink id={story.id} className={styles.explore} ariaLabel={`Read the story: ${story.title}`}>Read the story</StoryLink>
    </div>
    <div className={styles.navigation}>
      <div className={styles.progress} aria-label="Choose a story">{featuredStories.map((item,index)=><button key={item.id} type="button" aria-label={`Show ${item.title}`} aria-current={active===index?'true':undefined} onClick={()=>select(index)}><span data-current={active===index} data-complete={index<active}/></button>)}</div>
    </div>
    <div className={styles.visual}>
      {featuredStories.map((item,index)=><div key={item.id} className={styles.image} data-active={index===active} aria-hidden={index!==active}><ProjectStoryImage story={item}/></div>)}
      <StoryControls onStep={change} onHold={setHeld}/>
      <div className={styles.imageFooter}>
        <StoryLink id={story.id} className={styles.storyLink} ariaLabel={`Read the story: ${story.title}`}><span>{presentation.title}</span><Icon kind="external" size={20}/></StoryLink>
      </div>
    </div>
  </section>;
}
