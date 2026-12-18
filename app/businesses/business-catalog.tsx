'use client';

import {useLayoutEffect,useState} from 'react';
import Link from 'next/link';
import {businesses} from '../businesses';
import {businessProfile} from '../business-profiles';
import {assetPath} from '../assets';
import {rememberBusinessReturn,getBusinessReturn,clearBusinessReturn} from '../business-return';
import Icon from '../site-icon';
import styles from './page.module.css';
import {Directory} from '../directory';
import {memberProfiles} from '../member-profiles';

const sectors=[...new Set(businesses.map(item=>item.visual.group))].sort();
const locations=[...new Set(businesses.map(item=>item.country))].sort();
const normalize=(text:string)=>text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLowerCase();
type Filters={query:string;sector:string;location:string};
const empty:Filters={query:'',sector:'',location:''};

export function BusinessCatalog(){
  const [filters,setFilters]=useState<Filters>(empty);
  useLayoutEffect(()=>{
    const restore=()=>{
      const params=new URLSearchParams(window.location.search);
      setFilters({query:params.get('q')??'',sector:sectors.includes(params.get('sector')??'')?params.get('sector')!:'',location:locations.includes(params.get('location')??'')?params.get('location')!:''});
    };
    restore();window.addEventListener('popstate',restore);
    const saved=getBusinessReturn();
    if(saved?.source.startsWith('catalog-')) window.scrollTo({top:saved.y,behavior:'instant'});
    const frame=saved?.source.startsWith('catalog-')?requestAnimationFrame(()=>{
      const source=document.getElementById(saved.source);
      window.scrollTo({top:saved.y,behavior:'instant'});source?.focus({preventScroll:true});clearBusinessReturn();
    }):undefined;
    return()=>{window.removeEventListener('popstate',restore);if(frame!==undefined)cancelAnimationFrame(frame);};
  },[]);
  const update=(next:Filters)=>{
    setFilters(next);
    const params=new URLSearchParams();
    if(next.query)params.set('q',next.query);
    if(next.sector)params.set('sector',next.sector);
    if(next.location)params.set('location',next.location);
    window.history.replaceState(null,'',window.location.pathname+(params.size?`?${params}`:''));
  };
  const visible=businesses.filter(b=>(!filters.sector||b.visual.group===filters.sector)&&(!filters.location||b.country===filters.location)&&normalize([b.name,b.person,b.country,b.location,b.sector,b.description].join(' ')).includes(normalize(filters.query.trim())));
  const filtered=!!(filters.query||filters.sector||filters.location);
  const controls = <div className={styles.filters}>
    <label>
      <select aria-label="Filter by location" value={filters.location} onChange={event=>update({...filters,location:event.target.value})}>
        <option value="">All locations</option>
        {locations.map(item=><option key={item}>{item}</option>)}
      </select>
      <Icon kind="chevronDown" size={16}/>
    </label>
    <label>
      <select aria-label="Filter by industry" value={filters.sector} onChange={event=>update({...filters,sector:event.target.value})}>
        <option value="">All industries</option>
        {sectors.map(item=><option key={item}>{item}</option>)}
      </select>
      <Icon kind="chevronDown" size={16}/>
    </label>
  </div>;
  return <Directory kind="businesses" query={filters.query} search={query=>update({...filters,query})}
    filters={controls} count={visible.length} reset={filtered ? ()=>update(empty) : undefined}>
    <div className={styles.grid}>
      {visible.map(b=>{
        const photo=businessProfile(b).photos[0];
        const owner=memberProfiles.find(member=>member.name===b.profile);
        return <Link key={b.id} id={`catalog-${b.id}`} className={styles.card} href={`/businesses/${b.id}/`}
          aria-label={`Meet ${b.name}, ${b.location}, ${b.sector}`}
          onClick={event=>{
            if (!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey) rememberBusinessReturn(b.id,event.currentTarget);
          }}>
          <div className={styles.cover}>
            <img src={assetPath(photo.src)} alt={photo.alt} style={{objectPosition:photo.position}} width="1200" height="675" loading="lazy" decoding="async"/>
          </div>
          <div className={styles.caption}>
            <div>
              <h2>{b.name}</h2>
              <p><Icon kind="pin" size={15}/>{b.location} · {b.sector}</p>
            </div>
            {owner && <span className={styles.owner}>
              <img src={assetPath(owner.image+'-studio-320.webp')} data-person={owner.image} alt={owner.name} width="56" height="56" loading="lazy"/>
            </span>}
          </div>
        </Link>;
      })}
    </div>
  </Directory>;
}
