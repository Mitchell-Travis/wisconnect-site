'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from './site-icon';

const returnKey='wisconnect-business-return';
type DirectoryState={location:string;category:string;query:string;expanded:boolean;filtersOpen:boolean;service?:string};
export function rememberBusinessReturn(id:string,source:HTMLElement,directory?:DirectoryState){
  try{sessionStorage.setItem(returnKey,JSON.stringify({id,source:source.id,y:scrollY,at:Date.now(),directory,url:window.location.pathname+window.location.search+window.location.hash}));}catch{}
}
export function getBusinessReturn():{id:string;source:string;url?:string;directory?:DirectoryState}|null{
  try{
    const saved=JSON.parse(sessionStorage.getItem(returnKey)??'null');
    if(saved&&Date.now()-saved.at<3600000)return saved;
  }catch{}
  return null;
}
export function clearBusinessReturn(){try{sessionStorage.removeItem(returnKey);}catch{}}

export function BusinessBackLink({id,className}:{id:string;className?:string}){
  const router=useRouter();
  return <Link className={className} href="/businesses/" onClick={event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    try{
      const saved=JSON.parse(sessionStorage.getItem(returnKey)??'null');
      if(saved?.id===id&&Date.now()-saved.at<3600000&&history.length>1){
        event.preventDefault();
        // Let homepage galleries restore their own selection and position;
        // browser history scroll restoration can race its responsive sticky layout.
        if((saved.source?.startsWith('sector-link-')||saved.source?.startsWith('showcase-business-'))&&saved.url?.startsWith('/')&&!saved.url.startsWith('//')){
          // Saved browser URLs include the Pages prefix; Next adds it itself.
          const basePath=process.env.NEXT_PUBLIC_BASE_PATH??'';
          const destination=basePath&&(saved.url===basePath||saved.url.startsWith(`${basePath}/`))?saved.url.slice(basePath.length)||'/':saved.url;
          router.push(destination,{scroll:false});
        }
        else router.back();
      }
    }catch{}
  }}><Icon kind="arrowLeft" size={17}/> Back to businesses</Link>;
}
