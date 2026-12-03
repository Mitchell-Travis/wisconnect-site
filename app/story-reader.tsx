'use client';

import {useCallback,useEffect,useRef,useState,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {allCooperativeStories,type CooperativeStory} from './cooperative-stories';
import {StoryNavigation,StoryReaderOpen} from './story-navigation';
import {StoryArticle} from './story-article';
import styles from './story-reader.module.css';

function StorySheet({story,onClose}:{story:CooperativeStory;onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const closing=useRef(false);
  useEffect(()=>{
    const sheet=dialog.current!;
    const overflow=document.body.style.overflow;
    const title=document.title;
    document.body.style.overflow='hidden';
    sheet.showModal();
    return()=>{sheet.close();document.body.style.overflow=overflow;document.title=title;};
  },[]);
  useEffect(()=>{
    document.title=`${story.title} | WisConnect`;
    dialog.current?.scrollTo({top:0,behavior:'instant'});
    dialog.current?.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true});
  },[story.id,story.title]);
  const close=async()=>{
    if(closing.current)return;
    closing.current=true;
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      await dialog.current?.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(18vh)',opacity:0}],{duration:220,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});
    }
    onClose();
  };
  return createPortal(<dialog ref={dialog} className={styles.sheet} aria-labelledby={`story-title-${story.id}`} onCancel={event=>{event.preventDefault();void close();}} onClick={event=>{if(event.target===event.currentTarget)void close();}}>
    <div className={styles.sheetContent}><button autoFocus type="button" className={styles.close} aria-label="Close story" onClick={()=>void close()}><span aria-hidden="true">×</span></button><StoryArticle story={story}/></div>
  </dialog>,document.body);
}

export function StoryReader({children}:{children:ReactNode}){
  const [selected,setSelected]=useState<CooperativeStory|null>(null);
  const origin=useRef<{element:HTMLElement|null;y:number;url:string}|null>(null);
  useEffect(()=>{
    const restore=(event:PopStateEvent)=>{
      const story=allCooperativeStories.find(story=>story.id===event.state?.wisconnectStory)??null;
      setSelected(story);
    };
    window.addEventListener('popstate',restore);
    return()=>window.removeEventListener('popstate',restore);
  },[]);
  useEffect(()=>{
    const saved=origin.current;
    if(selected||!saved||location.pathname+location.search+location.hash!==saved.url)return;
    const frame=requestAnimationFrame(()=>{window.scrollTo({top:saved.y,behavior:'instant'});saved.element?.focus({preventScroll:true});});
    return()=>cancelAnimationFrame(frame);
  },[selected]);
  const open=useCallback((id:string,source:HTMLElement)=>{
    const story=allCooperativeStories.find(item=>item.id===id);
    if(!story)return;
    const url=`${process.env.NEXT_PUBLIC_BASE_PATH??''}/stories/${id}/`;
    // The static URL also renders independently on refresh or in a new tab.
    if(window.history.state?.wisconnectStory)window.history.replaceState({wisconnectStory:id},'',url);
    else {
      origin.current={element:source,y:window.scrollY,url:location.pathname+location.search+location.hash};
      window.history.pushState({wisconnectStory:id},'',url);
    }
    setSelected(story);
  },[]);
  return <StoryNavigation.Provider value={open}><StoryReaderOpen.Provider value={!!selected}>{children}{selected&&<StorySheet story={selected} onClose={()=>window.history.back()}/>}</StoryReaderOpen.Provider></StoryNavigation.Provider>;
}
