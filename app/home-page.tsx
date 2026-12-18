"use client";

import { useMemberReturn } from './business-return';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { FooterSocials } from './footer-socials';
import Icon from "./site-icon";
import { useHomepageMotion } from './homepage-motion';

import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { motion, MotionConfig, useInView } from 'motion/react';
import { assetPath } from './assets';
import styles from './page.module.css';
import type { BusinessDirectoryHandle } from './business-directory';
import { businesses, CooperativeOverview, BusinessDirectory, CommunityProjects } from './wisconnect-content';
import { CooperativeIntroduction } from './cooperative-introduction';
import refresh from './homepage-refresh.module.css';
import { WhatWisConnectDoes } from './what-wisconnect-does';
import { HomeClosing } from './home-closing';
import { BusinessSectors } from './business-sectors-gallery';
import { VisionaryCard } from './visionary-card';
import { memberProfiles } from './member-profiles';
import { MemberProfileContent } from './member-profile-content';
import { DiasporaMap } from './diaspora-map';
import { HeroAnimation } from './hero-animation';
import { HeroScrollTransition } from './hero-scroll-transition';
import { sectors, sectorBusinessIds, type Sector } from './business-sectors';

// Retain unfinished sections and their original content for a later release.
const showUnfinishedSections = false;
const mobilePillarDuration = 7000;
const homepageMemberIndexes=['chipo','elizabeth-carter','tiffany','nikki'].map(image=>memberProfiles.findIndex(member=>member.image===image)).filter(index=>index>=0);

const networkStories = [
  {image:'enterprise',category:'Enterprise',title:'Made by her. Ready for more.',description:'A good product is a beginning. The next chapter takes connections, practical support and room to grow.',alt:'A woman sewing fabric at her workshop table',position:'65% center',credit:'Joaquin Reyes Ramos',source:'https://www.pexels.com/photo/african-woman-sewing-fabric-with-vintage-machine-37409120/',paragraphs:[
    'Picture the work behind a finished garment: choosing the cloth, cutting the pattern, stitching the seams and finding the person who will wear it. The maker brings the skill. Building a business around that skill asks something more of her every day.',
    'A conversation about pricing, an introduction to a supplier or a recommendation from another business owner can open a next step. That is the possibility behind WisConnect: a place where individual enterprise can meet shared knowledge, resources and ambition. The craft stays hers. The circle around it can grow.'
  ]},
  {image:'ownership',category:'Cooperative thinking',title:'A seat at the table. A stake in tomorrow.',description:'Shared ownership starts with a simple idea: the people building the future should help shape it.',alt:'Three women listening and taking notes around a meeting table',position:'75% center',credit:'Christina Morillo',source:'https://www.pexels.com/photo/photo-of-women-listening-during-discussion-1181624/',paragraphs:[
    'What should we build together? It is a small question with a big consequence: it invites people to bring their experience into the decisions ahead. A maker may see a need for better access to materials. An adviser may see a chance to share practical expertise. Each perspective adds something the others cannot.',
    'WisConnect’s cooperative vision brings those perspectives into a shared project. Ownership is a reason to take part, ask questions and consider what a decision means beyond one business. A stronger institution begins with people who can see a place for themselves in its future.'
  ]},
  {image:'skills',category:'Knowledge exchange',title:'One conversation. New possibilities.',description:'The lesson you learned the hard way could be the starting point someone else needs.',alt:'Two women exchanging ideas across a table by a window',position:'80% center',credit:'Christina Morillo',source:'https://www.pexels.com/photo/photography-of-women-talking-to-each-other-1181717/',paragraphs:[
    'Sometimes the useful question comes after the presentation: how did you price your first order, find a reliable partner or explain your work to a new customer? Experience becomes especially valuable when someone is willing to share the detail behind it.',
    'Imagine a network where a conversation can connect a first-time founder with someone who remembers that same uncertainty. This is the spirit of knowledge exchange at WisConnect: practical questions, generous listening and lessons people can put to work. Everyone brings something to learn. Everyone may have something to teach.'
  ]},
  {image:'community',category:'Community connections',title:'Local roots. A wider circle.',description:'Behind every exchange is a relationship. Stronger connections can help local enterprise reach further.',alt:'Women exchanging goods at an outdoor market',position:'72% center',credit:'Kold Shots',source:'https://www.pexels.com/photo/vibrant-african-market-scene-with-women-33489791/',paragraphs:[
    'A market is a place to buy and sell, but it is also a place to meet. People exchange recommendations, remember a regular customer and learn what their neighbours need. Business grows out of those everyday relationships.',
    'WisConnect’s vision starts close to that local life and looks outward. Connections across communities can introduce new ideas, potential collaborators and different ways of working. The ambition is to widen the circle of opportunity while keeping people, their work and their communities at its centre.'
  ]}
] as const;
const beliefPillars = [
  {label:'Land',title:'A place to take root.',description:'We aim to connect people and enterprises with land and commercial spaces that create room to grow.'},
  {label:'Capital',title:'Make room for the next step.',description:'Through a community investment vehicle, we pool resources from our members and residents from the surrounding neighborhoods to raise community capital for collective use.'},
  {label:'Communities',title:'Let business growth reach further.',description:'We aim for growth that supports families, serves neighborhoods and builds stronger local economies through local work.'}
] as const;
const cooperativeCards = [
  {id:'capital',label:'Capital',step:'02',heading:'Give good ideas',accent:'room to grow.',description:beliefPillars[1].description,detail:beliefPillars[1].title,image:'account-join-conversation-1200.webp',alt:'Illustrative photograph of women sharing ideas around a table'},
  {id:'communities',label:'Communities',step:'03',heading:'Stronger businesses.',accent:'Stronger communities.',description:beliefPillars[2].description,detail:beliefPillars[2].title,image:'momentum-cafe-960.webp',alt:'People gathering at Momentum Coffee'}
] as const;
// Sector list supplied by Elizabeth Carter on September 26, 2026 (Chicago).
const sectorStories: Record<Sector,{image:string|null;alt:string;position:string;description:string}> = {
  'Coffee shops': {
    image:'ig-momentum-latte-640.webp', position:'50% 50%',
    alt:'Latte art at Momentum Coffee',
    description:'Coffee, conversation and hospitality, with a place for people to meet throughout the day.'
  },
  'Day care': {
    image:'sector-day-care-1000.webp', position:'50% 50%',
    alt:'Illustrative photograph of children playing with building blocks',
    description:'Child care and early learning, with room for children to play, discover and grow.'
  },
  'Shared kitchens': {
    image:'ig-tiffany-kitchen-1280.webp', position:'50% 50%',
    alt:'Chef Tiffany Williams in a professional kitchen',
    description:'Commercial kitchen space for food entrepreneurs to prepare products and develop their businesses.'
  },
  'Food & Beverages': {
    image:'ig-exquisite-table-640.webp', position:'50% 35%',
    alt:'A grazing table prepared by Exquisite Catering',
    description:'Food and dining experiences that bring culinary skill, culture and hospitality to the table.'
  },
  Wellness: {
    image:'sector-wellness-1000.webp', position:'52% 50%',
    alt:'A Black woman practicing seated yoga on a mat',
    description:'Yoga, aesthetics and spa services that make space for movement, relaxation and personal care.'
  },
  'Juice bars': {
    image:'sector-juice-bar-1000.webp', position:'50% 50%',
    alt:'Glasses of fresh orange juice on a sunlit table',
    description:'Fresh juices and fruit-led drinks, bringing a refreshing option to everyday routines.'
  },
  'Clothing stores': {
    image:'ig-rahel-studio-1280.webp', position:'76% 50%',
    alt:'Rahel Mwitula Williams at the ILAVA studio',
    description:'Apparel and retail businesses connecting personal style with the experience of shopping locally.'
  },
  'Screen printing': {
    image:'bdavis-creative-work-1200.webp', position:'50% 50%',
    alt:'Creative work from BDavis Designs',
    description:'Custom printing that brings graphics, identities and creative ideas to fabric and apparel.'
  }
};

function ArrowUpRightIcon(){
  return <Icon kind="external" className="inline-icon"/>;
}
function ArrowDownIcon(){
  return <Icon kind="arrowDown" className="inline-icon"/>;
}


const backgroundAssets = {
  '--belief-background': `url("${assetPath('bg-light.webp')}")`,
  '--textile-background': `url("${assetPath('royal-purple-gold-textile.webp')}")`
} as CSSProperties;

export default function Home(){
  const mainRef=useRef<HTMLElement>(null);
  const businessDirectory=useRef<BusinessDirectoryHandle>(null);
  const reducedMotion=useHomepageMotion(mainRef);
  const [beliefPillar,setBeliefPillar]=useState(0);
  const [mobileBelief,setMobileBelief]=useState('land');
  const beliefStack=useRef<HTMLDivElement>(null);
  const [mobileBeliefPaused,setMobileBeliefPaused]=useState(false);
  const [isMobileBelief,setIsMobileBelief]=useState(false);
  const [pageVisible,setPageVisible]=useState(true);
  const beliefInView=useInView(beliefStack,{amount:.4});
  // Automatic motion is mobile-only and stops when reading is interrupted.
  const mobileBeliefPlaying=isMobileBelief&&beliefInView&&pageVisible&&!mobileBeliefPaused&&reducedMotion===false;
  useEffect(()=>{
    const media=window.matchMedia('(max-width: 760px)');
    const updateViewport=()=>setIsMobileBelief(media.matches);
    const updateVisibility=()=>setPageVisible(document.visibilityState==='visible');
    updateViewport();
    updateVisibility();
    media.addEventListener('change',updateViewport);
    document.addEventListener('visibilitychange',updateVisibility);
    return()=>{
      media.removeEventListener('change',updateViewport);
      document.removeEventListener('visibilitychange',updateVisibility);
    };
  },[]);
  useEffect(()=>{
    if(!mobileBeliefPlaying)return;
    const timer=window.setTimeout(()=>{
      const pillars=['land','capital','communities'];
      setMobileBelief(pillars[(pillars.indexOf(mobileBelief)+1)%pillars.length]);
    },mobilePillarDuration);
    return()=>window.clearTimeout(timer);
  },[mobileBelief,mobileBeliefPlaying]);
  function selectMobileBelief(id:string){
    setMobileBelief(id);
  }
  useEffect(()=>{
    const revealLinkedBelief=()=>{
      const pillar=window.location.hash.replace('#belief-','');
      if(!['land','capital','communities'].includes(pillar))return;
      setMobileBelief(pillar);
      if(window.matchMedia('(max-width: 760px)').matches){
        requestAnimationFrame(()=>beliefStack.current?.scrollIntoView({behavior:'instant',block:'start'}));
      }
    };
    revealLinkedBelief();
    window.addEventListener('hashchange',revealLinkedBelief);
    return()=>window.removeEventListener('hashchange',revealLinkedBelief);
  },[]);
  useEffect(()=>{
    const stack=beliefStack.current;
    if(!stack)return;
    const cards=Array.from(stack.querySelectorAll('[data-pillar]'));
    const update=()=>stack.style.setProperty('--belief-card-height',`${Math.max(...cards.map(card=>card.getBoundingClientRect().height))}px`);
    const observer=new ResizeObserver(update);
    cards.forEach(card=>observer.observe(card));
    update();
    return()=>observer.disconnect();
  },[]);
  const [navigationBlocked,setNavigationBlocked]=useState(false);
  const [impactMetric,setImpactMetric]=useState(0);
  const [impactHover,setImpactHover]=useState<number|null>(null);
  const impactIndicator=impactHover??impactMetric;
  const [selectedMember,setSelectedMember]=useState<number|null>(null);
  useMemberReturn(setSelectedMember);
  function openMemberByName(name:string){
    const index=memberProfiles.findIndex(member=>member.name===name);
    if(index>=0)setSelectedMember(index);
  }
  const [activeStory,setActiveStory]=useState(0);
  const [selectedStory,setSelectedStory]=useState<number|null>(null);
  const storyTrack=useRef<HTMLDivElement>(null);
  const storyDialog=useRef<HTMLDialogElement>(null);
  function selectStory(index:number){
    const next=Math.max(0,Math.min(networkStories.length-1,index));
    setActiveStory(next);
    const track=storyTrack.current;
    if(track&&window.matchMedia('(max-width: 760px)').matches){
      track.scrollTo({left:next*(track.clientWidth+16),behavior:reducedMotion?'instant':'smooth'});
    }
  }
  useEffect(()=>{
    const align=()=>{const track=storyTrack.current;if(track)track.scrollTo({left:window.innerWidth<=760?activeStory*(track.clientWidth+16):0,behavior:'instant'});};
    window.addEventListener('resize',align);
    return()=>window.removeEventListener('resize',align);
  },[activeStory]);
  const profileDialog=useRef<HTMLDialogElement>(null);
  function closeProfile(){
    const dialog=profileDialog.current;
    if(!dialog?.open||dialog.dataset.closing)return;
    if(reducedMotion){dialog.close();return;}
    dialog.dataset.closing='true';
    const exit=dialog.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(100dvh)',opacity:0}],{duration:260,easing:'cubic-bezier(.4,0,1,1)'});
    exit.finished.then(()=>dialog.close()).catch(()=>{}).finally(()=>{delete dialog.dataset.closing;});
  }
  useEffect(()=>{
    if(selectedMember===null&&selectedStory===null)return;
    const dialog=selectedStory!==null?storyDialog.current:profileDialog.current;
    if(!dialog?.open)dialog?.showModal();
    const previousOverflow=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    return()=>{
      document.documentElement.style.overflow=previousOverflow;
      if(dialog?.open)dialog.close();
    };
  },[selectedMember,selectedStory]);
  return <MotionConfig reducedMotion="user"><div className={`${styles.page} ${refresh.home}`} data-home-system data-home-edition="editorial" data-home-type data-nav-scrolled={false} style={backgroundAssets} onPointerDownCapture={event=>{event.currentTarget.dataset.inputMethod='pointer';}} onKeyDownCapture={event=>{if(!['Shift','Control','Alt','Meta'].includes(event.key))event.currentTarget.dataset.inputMethod='keyboard';}}>
    <SiteHeader home onMenuChange={setNavigationBlocked}/>
    <main ref={mainRef} id="main-content" tabIndex={-1} inert={navigationBlocked}>
    <section id="top" className={styles.hero} aria-labelledby="hero-title">
      <img className={styles.heroMark} src={assetPath('wisconnect-logo-approved-320.webp')} width="320" height="218" alt=""/>
      <div className={styles.heroFrame}>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <h1 id="hero-title">
              {['Where shared', 'vision becomes', 'shared power'].map(line=>(
                <span key={line}>
                  <span className={styles.heroLine}>
                    {line.split(' ').map((word,index)=><Fragment key={word}>{index>0 ? ' ' : ''}<span className={styles.heroWord}>{word}</span></Fragment>)}
                  </span>{' '}
                </span>
              ))}
            </h1>
            <p data-type="hero-original" className={styles.heroIntroduction}>A cooperative connecting Black women entrepreneurs across Africa and the diaspora.</p>
            <div className={styles.heroActions}>
              <Link className={styles.primaryAction} href="/businesses/">Explore businesses</Link>
              <Link className={styles.secondaryAction} href="/join/">Explore membership</Link>
            </div>
          </div>
        </div>
        <HeroAnimation/>
        <HeroScrollTransition/>
      </div>
    </section>

    <CooperativeIntroduction/>

    <WhatWisConnectDoes/>

    <dialog className={`${styles.profileDialog} ${styles.visionarySheet}`} ref={profileDialog} aria-labelledby="profile-name" aria-describedby="profile-role" onClose={()=>setSelectedMember(null)} onCancel={event=>{event.preventDefault();closeProfile();}} onClick={event=>{
      if(event.target!==event.currentTarget)return;
      const bounds=event.currentTarget.getBoundingClientRect();
      if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)closeProfile();
    }}>
      {selectedMember!==null&&<MemberProfileContent member={memberProfiles[selectedMember]} index={selectedMember} total={memberProfiles.length} onClose={closeProfile}/>}
    </dialog>

    {showUnfinishedSections ? <section id="business-directory" data-divider="background" className={`section ${styles.contentSection}`} aria-labelledby="business-directory-title"><div className="shell">
      <div className="section-heading split-heading"><div><p className="eyebrow">Business directory</p><h2 id="business-directory-title" data-section-headline>Discover member-owned businesses.</h2></div><p>Meet the enterprises behind the cooperative, with approved details and a direct way to connect.</p></div>
      <div className={styles.emptyContent}><h3>Listings awaiting approval.</h3><p>No business listings are published here yet. Each listing will include the business and owner’s name, sector, description, approved photo or logo, and contact link.</p><p>This directory introduces businesses. Purchases and payments are not available on this website.</p><Link className={styles.contentLink} href="/contact">Ask about listing your business <ArrowUpRightIcon/></Link></div>
    </div></section> : <BusinessDirectory ref={businessDirectory}/>}

    <section id="members" data-divider="background" className={`section ${styles.members}`} aria-labelledby="members-title">
      <div className="shell">
        <div className={styles.membersHeading} data-home-reveal>
          <p className="eyebrow">The people behind the possibility</p>
          <h2 id="members-title" data-section-headline>Meet our members</h2>
          <p data-section-description className={styles.memberLede}>The business owners, advisers and community builders behind WisConnect.</p>
        </div>
        <div id="member-cards" data-motion-stagger className={styles.memberGrid} role="group" aria-label="Member profiles">
          {homepageMemberIndexes.map(index=><VisionaryCard key={memberProfiles[index].name} member={memberProfiles[index]} onReadProfile={()=>setSelectedMember(index)}/>)}
        </div>
        <div className={styles.memberConnection}><Link data-ui="button" className={styles.memberBrowse} href="/members/">Meet all {memberProfiles.length} members <ArrowUpRightIcon/></Link><Link className={styles.contentLink} href="/contact">Ask about an introduction <ArrowUpRightIcon/></Link></div>
      </div>
    </section>


    <CooperativeOverview/>

    <section id="about" data-divider="background" className={styles.beliefSection} aria-label="Land, capital and communities"><div id="cooperative" ref={beliefStack} className={`shell ${styles.beliefStack}`} data-mobile-pillar={mobileBelief} data-auto-playing={mobileBeliefPlaying} style={{'--pillar-duration':`${mobilePillarDuration}ms`} as CSSProperties} onFocusCapture={event=>{if(isMobileBelief&&(event.target as HTMLElement).matches(':focus-visible'))setMobileBeliefPaused(true);}} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setMobileBeliefPaused(false);}}>
      <div className={styles.beliefMobileNav}>
        <div className={styles.beliefNavHeading}>
          <p>Land · Capital · Communities</p>
        </div>
        <div className={styles.beliefTabs} role="group" aria-label="Choose a cooperative pillar">
          {beliefPillars.map((pillar,index)=>{
            const id=pillar.label.toLowerCase();
            return <button key={id} type="button" aria-pressed={mobileBelief===id} aria-controls={`belief-${id}`} onClick={()=>selectMobileBelief(id)}>
              <span className={styles.beliefTabLabel}>{pillar.label}</span>
              <span className={styles.beliefTabIcon}><Icon kind={index===0?'home':index===1?'wallet':'people'} size={24}/><span key={`${id}-${mobileBelief}`} className={styles.beliefTabProgress} aria-hidden="true"/></span>
              <svg className={styles.beliefBridge} viewBox="0 0 60 24" aria-hidden="true"><path d="M16 0H44C36 7 36 12 44 17C49 20 54 22 60 24H0C6 22 11 20 16 17C24 12 24 7 16 0Z"/></svg>
            </button>;
          })}
        </div>
      </div>
      <div id="belief-land" className={styles.beliefCard} data-pillar="land" data-mobile-active={mobileBelief==='land'}>
        <div className={styles.beliefCopy}>
          <div>
            <p data-type="eyebrow" className={styles.beliefEyebrow}><span><span className={styles.beliefMobileIcon}><Icon kind="home" size={18}/></span>Land<span className={styles.beliefDesktopLabel}> · What we bring together</span></span></p>
            <h2 id="belief-title" data-section-headline>A place to take root.<span>Room to grow.</span></h2>
            <p data-section-description className={styles.beliefDescription}>{beliefPillars[0].description}</p>
          </div>
          <div className={styles.beliefBottom}>
            <div className={styles.beliefChoices} role="group" aria-label="Explore our cooperative belief">
              {beliefPillars.map((pillar,index)=><button key={pillar.label} type="button" aria-pressed={beliefPillar===index} aria-controls="belief-detail" onClick={()=>setBeliefPillar(index)}><span aria-hidden="true">0{index+1}</span>{pillar.label}</button>)}
            </div>
            <div id="belief-detail" className={styles.beliefDetail} aria-live="polite" aria-atomic="true">{beliefPillar===0?<p><strong>Roseland pilot.</strong> The Wisdom Connection Initiative is a proposed development in Greater Roseland, Chicago.</p>:<p><strong>{beliefPillars[beliefPillar].title}</strong> {beliefPillars[beliefPillar].description}</p>}</div>
            <div className={styles.beliefActions}><Link href="/join">Introduce yourself <ArrowUpRightIcon/></Link><a href="#belief-capital">Explore the cooperative <ArrowUpRightIcon/></a></div>
          </div>
        </div>
        <figure className={styles.beliefVisual}>
          <img src={assetPath('roseland-theatre-1240.webp')} srcSet={`${assetPath('roseland-theatre-640.webp')} 640w, ${assetPath('roseland-theatre-1240.webp')} 1240w`} sizes="(max-width: 760px) 90vw, 45vw" width="1240" height="620" loading="lazy" decoding="async" alt="Roseland Theatre, the proposed Wisdom Connection site in Chicago"/>
        </figure>
      </div>
      {cooperativeCards.map(card=><article key={card.id} id={`belief-${card.id}`} className={styles.beliefCard} data-pillar={card.id} data-mobile-active={mobileBelief===card.id} aria-labelledby={`belief-${card.id}-title`}>
        <div className={styles.beliefCopy}>
          <div>
            <p data-type="eyebrow" className={styles.beliefEyebrow}><span><span className={styles.beliefMobileIcon}><Icon kind={card.id==='capital'?'wallet':'people'} size={18}/></span><span className={styles.beliefDesktopLabel}>{card.step} · </span>{card.label}</span></p>
            <h3 id={`belief-${card.id}-title`} data-section-headline>{card.heading}<span>{card.accent}</span></h3>
            <p data-section-description className={styles.beliefDescription}>{card.description}</p>
          </div>
          <div className={styles.beliefBottom}>
            <div className={styles.beliefDetail}><p><strong>{card.detail}</strong></p></div>
            <div className={styles.beliefActions}><Link href="/join">Introduce yourself <ArrowUpRightIcon/></Link><a href={card.id==='capital'?'#belief-communities':'#businesses'}>{card.id==='capital'?'Explore communities':'Explore business sectors'} <ArrowUpRightIcon/></a></div>
          </div>
        </div>
        <figure className={styles.beliefVisual}><img src={assetPath(card.image)} loading="lazy" decoding="async" alt={card.alt}/></figure>
      </article>)}
    </div></section>

    <BusinessSectors items={sectors.map(sector=>{
      const business=businesses.find(item=>item.id===sectorBusinessIds[sector]);
      return {sector,...sectorStories[sector],businessId:business?.id,href:business?`/businesses/${business.id}/`:`/contact?sector=${encodeURIComponent(sector)}`,action:business?`View ${business.id==='bunnyland'?'Bunnyland':business.name}`:'Ask about this sector'};
    })}/>

    {showUnfinishedSections && <section id="programs" className={`section ${styles.contentSection}`} aria-labelledby="programs-title"><div className="shell">
      <div className="section-heading split-heading"><div><p className="eyebrow">Programs & activities</p><h2 id="programs-title" data-section-headline>Ways to learn. Reasons to connect.</h2></div><p>Ideas raised for regular engagement with Black women business owners. These activities are proposed; no schedule or registration is confirmed.</p></div>
      <div className={styles.contentGrid}>
        <article><span className={styles.contentLabel}>Proposed</span><h3>Webinars</h3><p>Conversations around members’ questions and experience. Topics, presenters and frequency await the team’s decision.</p></article>
        <article><span className={styles.contentLabel}>Proposed</span><h3>Tutorials</h3><p>Practical learning led by shared expertise. Content, format and contributors are still to be agreed.</p></article>
        <article><span className={styles.contentLabel}>Proposed</span><h3>Coffee meetings</h3><p>Space for introductions and regular exchange. Hosts, locations and meeting frequency are still to be agreed.</p></article>
      </div><a className={styles.contentLink} href="#events">See the events calendar <ArrowDownIcon/></a>
    </div></section>}

    {showUnfinishedSections && <section id="resources" data-divider="background" className={`section ${styles.contentSection}`} aria-labelledby="resources-title"><div className="shell">
      <div className="section-heading"><p className="eyebrow">Resources & videos</p><h2 id="resources-title" data-section-headline>Knowledge to share.</h2></div>
      <div className={styles.contentGrid}>
        <article><span className={styles.contentLabel}>Awaiting content</span><h3>Guides & learning materials</h3><p>Approved resources, authors and accessible download links will be listed here when supplied.</p></article>
        <article><span className={styles.contentLabel}>Awaiting content</span><h3>Watch & listen</h3><p>Member conversations and approved videos will appear here with captions or transcripts. No videos are published yet.</p></article>
      </div><Link className={styles.contentLink} href="/contact">Suggest a resource <ArrowUpRightIcon/></Link>
    </div></section>}

    {showUnfinishedSections ? <section id="community-work" className={`section ${styles.contentSection}`} aria-labelledby="community-title"><div className="shell">
      <div className="section-heading split-heading"><div><p className="eyebrow">Community work</p><h2 id="community-title" data-section-headline>What each of us can contribute.</h2></div><p>Skills, mentorship, local knowledge and relationships can all be part of a member’s contribution.</p></div>
      <div className={styles.emptyContent}><h3>Community initiatives awaiting approval.</h3><p>We are making space for members to describe their work, why it matters, the people involved and the contributions behind it. Project details and outcomes will be shared after verification and publication consent.</p><Link className={styles.contentLink} href="/join">Tell us what you would like to contribute <ArrowUpRightIcon/></Link></div>
    </div></section> : <CommunityProjects/>}

    <section id="impact" data-divider="background" className={styles.impact} aria-labelledby="connections-title">
      <div className={styles.impactFrame} data-content-rail>
        {showUnfinishedSections && <>
        <div className={styles.impactHeading}>
          <p className="eyebrow">Impact & proof</p>
          <h2 id="impact-title" data-section-headline>The power of<br/><em>shared ownership.</em></h2>
        </div>
        <dl id="impact-metrics" className={styles.impactMetrics} aria-describedby="impact-note" style={{'--metric-index':impactIndicator,'--metric-column':impactIndicator%2,'--metric-row':Math.floor(impactIndicator/2)} as CSSProperties} onPointerLeave={()=>setImpactHover(null)}>
          {['Members','Member businesses','Projects & programs','Community outcomes'].map((label,index)=><div key={label} data-active={impactMetric===index} onPointerEnter={event=>{if(event.pointerType==='mouse')setImpactHover(index);}}>
            <dt id={`impact-label-${index}`}>{label}</dt><dd aria-label="Awaiting verification"><button type="button" aria-label={`${label}: awaiting verification`} aria-pressed={impactMetric===index} aria-controls="impact-map" onFocus={()=>setImpactHover(index)} onBlur={()=>setImpactHover(null)} onClick={()=>setImpactMetric(index)}><span aria-hidden="true">—</span></button></dd>
          </div>)}
        </dl>
        <p id="impact-note" className={styles.impactNote}>Awaiting verification. Member totals, business totals, project activity and community outcomes will be published with sources and reporting dates once approved.</p>
        </>}
        <DiasporaMap/>
      </div>
    </section>


    {showUnfinishedSections && <section id="stories" data-divider="background" className="section stories-section" aria-labelledby="stories-title"><div className="shell">
      <div className={styles.storiesHeader}>
        <div><p className="eyebrow">Stories from the network</p><h2 id="stories-title" data-section-headline>Good things grow together.</h2><p>People, ideas and everyday work behind a shared future. Member stories will explore what motivates the work, the talents and assets people bring, and the impact of their contributions.</p></div>
        <div className={styles.enterpriseControls} role="group" aria-label="Story navigation">
          <span className={styles.storyCount}>0{activeStory+1} <span>/ 04</span></span>
          <button type="button" aria-label="Previous story" aria-controls="story-gallery" disabled={activeStory===0} onClick={()=>selectStory(activeStory-1)}><ArrowDownIcon/></button>
          <button type="button" aria-label="Next story" aria-controls="story-gallery" disabled={activeStory===networkStories.length-1} onClick={()=>selectStory(activeStory+1)}><ArrowDownIcon/></button>
        </div>
      </div>
      <div id="story-gallery" ref={storyTrack} className={styles.storyGallery} role="group" aria-label="Choose a story"
        onScrollEnd={event=>{const track=event.currentTarget;if(track.scrollWidth>track.clientWidth)setActiveStory(Math.round(track.scrollLeft/(track.clientWidth+16)))}}
        onKeyDown={event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?networkStories.length-1:Math.max(0,Math.min(networkStories.length-1,activeStory+(event.key==='ArrowRight'?1:-1)));selectStory(next);(storyTrack.current?.children[next] as HTMLElement)?.focus({preventScroll:true});}}>
        {networkStories.map((story,index)=><button key={story.image} type="button" className={styles.storyCard} aria-label={`${story.category}: ${story.title}`} aria-pressed={activeStory===index} aria-controls="story-detail" style={{'--story-position':story.position} as CSSProperties} onClick={()=>selectStory(index)}>
          <img src={assetPath(`story-${story.image}-1400.webp`)} srcSet={`${assetPath(`story-${story.image}-640.webp`)} 640w, ${assetPath(`story-${story.image}-1400.webp`)} 1400w`} sizes="(max-width: 760px) 90vw, 65vw" alt={story.alt} loading="lazy" decoding="async" width="1400" height="1000"/>
          <span className={styles.storyNumber} aria-hidden="true">0{index+1}</span>
          <span className={styles.storyOverlay} aria-hidden="true"><span>{story.category}</span><strong>{story.title}</strong></span>
        </button>)}
      </div>
      <div id="story-detail" className={styles.storyDetail}>
        <div aria-live="polite" aria-atomic="true"><motion.p key={activeStory} initial={reducedMotion?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.3}}><strong>{networkStories[activeStory].title}</strong> {networkStories[activeStory].description}</motion.p></div>
        <button type="button" data-ui="button" className={styles.storyRead} onClick={()=>setSelectedStory(activeStory)} aria-haspopup="dialog">Read the story <ArrowUpRightIcon/></button>
      </div>
      <p className={styles.storyNote}>From the WisConnect perspective · Editorial previews</p>
    </div></section>}
    <dialog ref={storyDialog} className={styles.profileDialog} aria-labelledby="story-dialog-title" onClose={()=>setSelectedStory(null)}>
      {selectedStory!==null&&<>
        <div className={styles.dialogToolbar}><span>Stories from the network</span><button type="button" className={styles.dialogClose} onClick={()=>storyDialog.current?.close()} autoFocus>Close <span aria-hidden="true"><Icon kind="close"/></span></button></div>
        <img className={styles.storyDialogImage} src={assetPath(`story-${networkStories[selectedStory].image}-1400.webp`)} alt={networkStories[selectedStory].alt}/>
        <article className={`${styles.dialogContent} ${styles.storyArticle}`}><p className="eyebrow">{networkStories[selectedStory].category}</p><h2 id="story-dialog-title">{networkStories[selectedStory].title}</h2>
          {networkStories[selectedStory].paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}
          <p className={styles.storyCredit}>Editorial preview exploring our cooperative vision.</p>
        </article>
      </>}
    </dialog>

    {showUnfinishedSections && <section id="news" className={`section ${styles.contentSection}`} aria-labelledby="news-title"><div className="shell">
      <div className="section-heading"><p className="eyebrow">News & announcements</p><h2 id="news-title" data-section-headline>From the cooperative.</h2></div>
      <div className={styles.emptyContent}><h3>No approved updates yet.</h3><p>News, announcements and community updates will appear here with publication dates. WisConnect is confirming who supplies and approves regular updates.</p></div>
    </div></section>}

    {showUnfinishedSections && <section id="events" className={`section ${styles.contentSection}`} aria-labelledby="events-title"><div className="shell">
      <div className="section-heading split-heading"><div><p className="eyebrow">Events calendar</p><h2 id="events-title" data-section-headline>Come into the conversation.</h2></div><p>Find dates, details, locations or online links, and registration information for confirmed gatherings.</p></div>
      <div className={styles.emptyContent}><h3>No confirmed events to display.</h3><p>Dates and RSVP links will be added when approved. Proposed webinars, tutorials and coffee meetings are not scheduled events.</p><Link className={styles.contentLink} href="/contact">Ask about upcoming gatherings <ArrowUpRightIcon/></Link></div>
    </div></section>}

    {showUnfinishedSections && <section id="gallery" data-divider="background" className={`section ${styles.contentSection}`} aria-labelledby="gallery-title"><div className="shell">
      <div className="section-heading split-heading"><div><p className="eyebrow">Photo gallery</p><h2 id="gallery-title" data-section-headline>Life in the network.</h2></div><p>A home for approved member, event, program and community photographs. Images, captions, credits and publication permissions are still to come.</p></div>
      <div className={styles.contentGrid}>{['Members & their work','Events & programs','Community moments'].map(label=><figure className={styles.galleryPlaceholder} key={label}><div aria-hidden="true">Photo to come</div><figcaption><strong>{label}</strong><span>Awaiting approved photography</span></figcaption></figure>)}</div>
    </div></section>}

    <HomeClosing/>

    {showUnfinishedSections && <section id="contact-info" data-divider="background" className={`section ${styles.contentSection}`} aria-labelledby="contact-info-title"><div className="shell">
      <div className="section-heading split-heading"><div><p className="eyebrow">Contact & connect</p><h2 id="contact-info-title" data-section-headline>Start with a conversation.</h2></div><p>Get in touch about membership, partnerships, business listings or a general question.</p></div>
      <div className={styles.contentGrid}><article><h3>Write to WisConnect</h3><Link className={styles.contentLink} href="/contact">Open the contact form <ArrowUpRightIcon/></Link><a className={styles.contentLink} href="mailto:hello@wisconnect.co">hello@wisconnect.co</a><p>Questions about WisConnect? We’d love to hear from you.</p></article><article><h3>Locations & social channels</h3><p>Approved office or service-area details and official social links are awaiting confirmation. The map above illustrates a connection vision.</p></article></div>
    </div></section>}

    

    {showUnfinishedSections ? <footer className="site-footer"><div className="shell footer-grid">
      <div className="footer-brand"><img className={styles.footerLogo} src={assetPath('wisconnect-logo-approved-320.webp')} alt="WisConnect" width="320" height="218" loading="lazy" decoding="async"/><p>Land · Capital · Communities</p><FooterSocials/></div>
      <div><strong>Explore WisConnect</strong><Link href="/about/#mission-vision">Mission &amp; vision</Link><a href="#about">The cooperative model</a><a href="#members">Meet our members</a><a href="#businesses">Chicago business sectors</a><a href="#business-directory">Business directory</a><a href="#impact">Impact &amp; connections</a></div>
      <div><strong>Get involved</strong><Link href="/join">How to get involved</Link><Link href="/join">Membership interest</Link><a href="#join">Partnerships &amp; conversation</a><a href="#faq">Your questions, answered</a><a href="#programs">Programs &amp; activities</a><a href="#resources">Resources</a><a href="#community-work">Community work</a></div>
      <div><strong>Keep in touch</strong><Link href="/contact">Contact WisConnect</Link><a href="mailto:hello@wisconnect.co">hello@wisconnect.co</a><Link href="/login">Member sign in</Link><a href="#languages">Language availability</a><a href="#stories">Stories</a><a href="#news">News</a><a href="#events">Events</a><a href="#gallery">Gallery</a><a href="#contact-info">Contact &amp; social channels</a></div>
    </div><div className="shell footer-bottom"><span>© 2026 WisConnect</span><Link href="/terms">Terms &amp; Conditions</Link></div></footer> : <SiteFooter home/>}
  </main></div></MotionConfig>
}
