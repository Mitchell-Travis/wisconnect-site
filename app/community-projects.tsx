'use client';

import Icon from "./site-icon";
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { cooperativeStories as stories } from './cooperative-stories';
import { ProjectStoryImage } from './project-story-image';
import { StoryFeature } from './story-feature';
import { StoryReader } from './story-reader';
import { StoryLink } from './story-navigation';
import styles from './community-projects.module.css';

function Arrow(){
  return <Icon kind="arrow" size={18}/>;
}

const cardLabels=['Wisdom Connection','Enterprise in Liberia','Building Bridges in Panama','ILAVA in Chicago'];

export function CommunityProjects(){
  const [desktop,setDesktop]=useState(false);
  const [active,setActive]=useState(0);
  const [stacked,setStacked]=useState(false);
  const storyTrack=useRef<HTMLDivElement>(null);
  const reducedMotion=useReducedMotion();

  useEffect(()=>{
    const query=window.matchMedia('(min-width: 1024px)');
    const stackQuery=window.matchMedia('(max-width: 1023px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');
    const update=()=>{setDesktop(query.matches);setStacked(stackQuery.matches);};
    update();query.addEventListener('change',update);stackQuery.addEventListener('change',update);
    return()=>{query.removeEventListener('change',update);stackQuery.removeEventListener('change',update);};
  },[]);

  useEffect(()=>{
    const track=storyTrack.current;
    if(!track||!stacked)return;
    const stack=track.firstElementChild as HTMLElement;
    let frame=0;
    let stickyTop=0;
    const update=()=>{
      frame=0;
      const travel=Math.max(1,track.offsetHeight-stack.offsetHeight);
      const progress=(stickyTop-track.getBoundingClientRect().top)/travel;
      setActive(Math.max(0,Math.min(stories.length-1,Math.floor(progress*stories.length))));
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const resize=()=>{stickyTop=parseFloat(getComputedStyle(stack).top)||0;schedule();};
    const observer=new ResizeObserver(resize);
    observer.observe(track);
    resize();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',resize);
    return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',resize);};
  },[stacked]);

  const selectStory=(index:number)=>{
    setActive(index);
    const track=storyTrack.current;
    if(!stacked||!track)return;
    const stack=track.firstElementChild as HTMLElement;
    const top=parseFloat(getComputedStyle(stack).top)||0;
    const travel=track.offsetHeight-stack.offsetHeight;
    // Land inside the selected scroll segment so taps and keyboard focus agree with scrolling.
    window.scrollTo({top:window.scrollY+track.getBoundingClientRect().top-top+(index+.05)*travel/stories.length,behavior:'instant'});
  };

  return <StoryReader><section id="community-projects" data-divider="background" className={`section ${styles.section}`} aria-labelledby="projects-title">
    <div className="shell">
      <div className={`section-heading split-heading ${styles.heading}`}>
        <div><p className="eyebrow">The work taking shape</p><h2 id="projects-title" data-section-headline>Business growth.<br/><em>Community ownership.</em></h2></div>
        <div className={styles.intro}><p data-section-description>Explore the projects, events and experiences shaping our cooperative’s work.</p><Link href="/contact" className={styles.contact}>Talk with WisConnect <Arrow/></Link></div>
      </div>
      <StoryFeature/>
      <div ref={storyTrack} className={styles.storyTrack}>
      <div className={styles.storyStack} data-desktop={desktop}>
        {stories.map((item,index)=>{
          const expanded=(!desktop&&!stacked)||active===index;
          return <article key={item.id} className={styles.story} data-open={expanded} data-story-index={index}>
            <div className={styles.storyVisual}>
            <button type="button" className={styles.card} aria-label={`Show ${item.title}`} aria-expanded={expanded} aria-controls={`project-panel-${item.id}`}
              onClick={()=>selectStory(index)} onFocus={()=>{if(active!==index)selectStory(index);}} onPointerMove={event=>{if(event.pointerType==='mouse'&&desktop)setActive(index);}}>
              <ProjectStoryImage story={item} eager={index===0}/>
              <span className={styles.shade} aria-hidden="true"/>
              <span className={styles.place} aria-hidden="true">{item.place}</span>
              <span className={styles.imageLabel} aria-hidden="true">{item.imageLabel}</span>
              <span className={styles.cardTitle}>{expanded&&desktop?item.title:(cardLabels[index]??item.title)}</span>
            </button>
            <motion.div id={`project-panel-${item.id}`} className={styles.details} role="region" aria-labelledby={`project-heading-${item.id}`} aria-hidden={!expanded} inert={!expanded}
              initial={false} animate={{opacity:expanded?1:0,y:expanded?0:14}} transition={{duration:reducedMotion?0:.3,ease:[0,0,.2,1]}}>
              <p className={styles.stage}>{item.status}</p>
              <h3 id={`project-heading-${item.id}`}>{item.title}</h3>
              <p className={styles.summary}>{item.summary}</p>
              <div className={styles.detailFooter}><span>{item.focus}</span><StoryLink id={item.id} ariaLabel={`Read the story: ${item.title}`}>Read the story <Arrow/></StoryLink></div>
            </motion.div>
            </div>
          </article>;
        })}
      </div>
      </div>
    </div>
  </section></StoryReader>;
}
