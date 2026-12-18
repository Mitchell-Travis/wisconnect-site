'use client';

import {createContext,useContext,type ReactNode} from 'react';
import Link from 'next/link';

export const StoryNavigation=createContext<((id:string,source:HTMLElement)=>void)|null>(null);
export const OpenStoryId=createContext<string|null>(null);

export function StoryLink({id,children,className,ariaLabel}:{id:string;children:ReactNode;className?:string;ariaLabel?:string}){
  const open=useContext(StoryNavigation);
  return <Link href={`/stories/${id}/`} className={className} aria-label={ariaLabel} onClick={event=>{
    if(!open||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();open(id,event.currentTarget);
  }}>{children}</Link>;
}
