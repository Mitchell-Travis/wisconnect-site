'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { assetPath } from './assets';
import { businesses } from './businesses';
import { BusinessProfileLink } from './business-return';
import { businessProfile } from './business-profiles';
import { memberProfiles } from './member-profiles';
import Icon from './site-icon';
import styles from './diaspora-map.module.css';

// Percentage positions on impact-world.svg, ordered west to east for keyboard navigation.
const places = [
  { id: 'us', name: 'Chicago', country: 'United States', x: 25.66, y: 30,
    label: 'Local businesses',
    text: 'Chicago members run businesses in design, child care, food and hospitality, from Roseland to the wider city.' },
  { id: 'brazil', name: 'Brazil', country: 'Brazil', x: 35.6, y: 69.25,
    label: 'Developing connections', image: 'rio', caption: 'Rio de Janeiro, Brazil',
    text: 'Our connection to Brazil begins in Rio de Janeiro, where WisConnect co-founder Priscilla Cadette is based.' },
  { id: 'liberia', name: 'Liberia', country: 'Liberia', x: 47.4, y: 54.5,
    label: 'Local businesses',
    text: 'Our affiliate cooperative in Liberia connects local enterprises working in agriculture, mining, food and professional services.' },
  { id: 'ghana', name: 'Ghana', country: 'Ghana', x: 49.8, y: 53,
    label: 'Planned connection', image: 'winneba', caption: 'Winneba Beach, Ghana',
    text: 'Ghana is part of WisConnect’s plans to expand its network in West Africa. We welcome introductions to Ghanaian entrepreneurs and cooperatives.' },
  { id: 'vietnam', name: 'Vietnam', country: 'Vietnam', x: 79.7, y: 49.75,
    label: 'Developing connections', image: 'hanoi', caption: 'Hoàn Kiếm Lake, Hanoi, Vietnam',
    text: 'WisConnect is developing connections in Vietnam. We welcome introductions to local entrepreneurs interested in working with the cooperative.' },
] as const;

const rioMember = memberProfiles.find(member => member.image === 'priscilla');

function Location({ place }: { place: typeof places[number] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const local = businesses
    .filter(business => business.country === place.country && (place.id !== 'us' || business.location.includes('Chicago')))
    .map(business => ({ business, photo: businessProfile(business).photos[0] }));
  const title = 'location-' + place.id;

  return <>
    <button type="button" className={styles.marker} data-place={place.id} style={{left: place.x+'%', top: place.y+'%'}}
      aria-label={place.name === place.country ? place.name : place.name+', '+place.country}
      aria-haspopup="dialog" aria-controls={title+'-panel'}
      onClick={() => {
        dialog.current?.showModal();
        dialog.current?.scrollTo({top: 0, behavior: 'instant'});
      }}>
      <span aria-hidden="true">{place.name}</span>
    </button>
    <dialog ref={dialog} id={title+'-panel'} className={styles.panel} aria-labelledby={title}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className={styles.content}>
        <button type="button" className={styles.close} aria-label="Close location" onClick={() => dialog.current?.close()}>
          <Icon kind="close" size={20}/>
        </button>
        <div className={styles.outline}>
          <img src={assetPath('map-'+place.id+'.svg')} alt="" loading="lazy"/>
          <h3 id={title}>{place.name}</h3>
        </div>
        <div className={styles.details}>
          <h4>{place.label}</h4>
          <p data-type="body">{place.text}</p>
          {local.length > 0 && <ul className={styles.gallery}>
            {local.map(({business, photo}) => (
              <li key={business.id}>
                <BusinessProfileLink id={business.id}>
                  <img src={assetPath(photo.src)} alt={photo.alt} loading="lazy" style={{objectPosition:photo.position}}/>
                  <span>{business.name}<Icon kind="arrow" size={18}/></span>
                  <small>{business.sector}</small>
                </BusinessProfileLink>
              </li>
            ))}
          </ul>}
          {'image' in place && <figure className={styles.city}>
            <img src={assetPath('map-'+place.image+'.jpg')} alt={place.caption} loading="lazy"/>
            <figcaption>{place.caption}</figcaption>
          </figure>}
          {place.id === 'brazil' && rioMember && <Link className={styles.member}
            href={'/members/?q='+encodeURIComponent(rioMember.name)} onNavigate={() => dialog.current?.close()}>
            <img src={assetPath(rioMember.image+'-studio-320.webp')} alt="" loading="lazy"/>
            <span>{rioMember.name}<small>{rioMember.cardRole} · {rioMember.location}</small></span>
            <Icon kind="arrow" size={20}/>
          </Link>}
          {(place.id === 'vietnam' || place.id === 'ghana') && <Link data-ui="link" href="/contact/" onNavigate={() => dialog.current?.close()}>
            Make an introduction <Icon kind="arrow" size={18}/>
          </Link>}
          {local.some(({photo}) => photo.credit.startsWith('Illustrative')) &&
            <small className={styles.note}>Some images illustrate the type of work each business does.</small>}
        </div>
      </div>
    </dialog>
  </>;
}

export function DiasporaMap() {
  const viewport = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);

  // Native scrollbars disappear on touch devices. Keep a draggable indicator
  // in sync with swiping, keyboard focus and orientation changes.
  useEffect(() => {
    const view = viewport.current!;
    const bar = slider.current!;
    const sync = () => { bar.value = String(view.scrollLeft); };
    const resize = new ResizeObserver(() => {
      const range = view.scrollWidth - view.clientWidth;
      bar.hidden = range <= 0;
      bar.max = String(range);
      bar.style.setProperty('--thumb', (100 * view.clientWidth / view.scrollWidth) + '%');
      sync();
    });
    resize.observe(view);
    view.addEventListener('scroll', sync);
    return () => {
      resize.disconnect();
      view.removeEventListener('scroll', sync);
    };
  }, []);

  return <div className={styles.section} id="global-reach">
    <header className={styles.heading}>
      <div className={styles.line}><p data-type="eyebrow">Across the diaspora</p></div>
      <div className={styles.line}><h2 id="connections-title">Local roots. Diaspora connections.</h2></div>
      <div className={styles.line}><p data-section-description>Rooted in Chicago and Liberia, with developing connections in Brazil, Ghana and Vietnam.</p></div>
      <Link data-ui="button" className={styles.join} href="/join/">Explore membership</Link>
    </header>
    <div ref={viewport} className={styles.viewport}>
      <div id="impact-map" className={styles.map} role="group" aria-label="Explore locations across the diaspora">
        <img src={assetPath('impact-world.svg')} width="1000" height="480" loading="lazy" alt=""/>
        {places.map(place => <Location key={place.id} place={place}/>)}
      </div>
    </div>
    <input ref={slider} className={styles.slider} type="range" min="0" defaultValue="0" hidden
      aria-label="Pan the world map" aria-controls="impact-map"
      onInput={event => viewport.current?.scrollTo({left:event.currentTarget.valueAsNumber, behavior:'instant'})}/>
    <div className={styles.hint} aria-hidden="true">Swipe to explore <Icon kind="arrow" size={18}/></div>
  </div>;
}
