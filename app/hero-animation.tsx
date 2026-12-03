"use client";

import { useEffect, useRef, useState } from 'react';
import { assetPath } from './assets';
import Icon from './site-icon';
import styles from './page.module.css';
import { businesses } from './businesses';

const heroBusinesses = businesses.filter((business,index,all) => all.findIndex(item => item.visual.name === business.visual.name) === index);
const heroPhotos = [
  { file: 'ilava-chicago-fashion-week-cover-1400.webp', position: '50% 42%', width: 1400, height: 603 },
  { file: 'ig-tiffany-kitchen-1280.webp', position: '50% 18%', width: 1280, height: 1280 },
  { file: 'ig-momentum-latte-1280.webp', position: '50% 55%', width: 1280, height: 1701 },
];

/** Full-viewport hero background and the directory's moving business-name strip. */
export function HeroAnimation() {
  const [reducedMotion, setReducedMotion] = useState(true);
  const [paused, setPaused] = useState(false);
  const [slide, setSlide] = useState(0);
  const media = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      // Freeze the selected image as it shrinks into the scroll collage.
      if (document.hidden || window.scrollY > 80) return;
      setSlide(current => {
        const next = (current + 1) % heroPhotos.length;
        const image = media.current?.querySelectorAll('img')[next];
        return image?.complete && image.naturalWidth > 0 ? next : current;
      });
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion]);

  return <div className={styles.heroStage} data-paused={paused} data-hero-slide={slide}>
    <div ref={media} className={styles.heroStagePeople} aria-hidden="true">
      {heroPhotos.map((photo,index)=><img key={photo.file} src={assetPath(photo.file)} width={photo.width} height={photo.height} alt="" fetchPriority={index===0?'high':'low'} decoding="async" data-active={slide===index} style={{objectPosition:photo.position}}/>)}
    </div>
    <div className={styles.heroStageVeil} aria-hidden="true"/>
    <div className={styles.heroBusinessRail} aria-label="Businesses in the WisConnect directory">
      <div className={styles.heroBusinessTrack}>
        {[0,1].map(copy=><div key={copy} className={styles.heroBusinessGroup} aria-hidden={copy===1 ? true : undefined}>
          {heroBusinesses.map(business=><span key={business.id}>{business.visual.name || business.name}</span>)}
        </div>)}
      </div>
    </div>
    {!reducedMotion && <button
      type="button" className={styles.heroPlayback}
      aria-label={paused ? 'Play hero motion' : 'Pause hero motion'}
      onClick={() => setPaused(value => !value)}
    ><Icon kind={paused ? 'play' : 'pause'} size={16}/><span>{paused ? 'Play motion' : 'Pause motion'}</span></button>}
  </div>;
}
