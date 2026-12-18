'use client';

import { useEffect, useRef, useState } from 'react';
import { assetPath } from './assets';
import { avifAssetPath } from './avif-assets';
import Icon from './site-icon';
import type { BusinessPhoto } from './business-profiles';
import styles from './business-gallery.module.css';

const source = (photo: BusinessPhoto) => /^https?:\/\//.test(photo.src) ? photo.src : assetPath(photo.src);

export function BusinessGallery({ photos, name }: { photos: BusinessPhoto[]; name: string }) {
  const [opened, setOpened] = useState<number | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sheet = dialog.current;
    if (opened === null || !sheet) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    sheet.showModal();
    const frame = requestAnimationFrame(() => sheet.querySelector(`[data-photo-index="${opened}"]`)?.scrollIntoView({ block: 'start', behavior: 'instant' }));
    return () => {
      cancelAnimationFrame(frame);
      sheet.close();
      document.documentElement.style.overflow = previous;
      trigger.current?.focus({ preventScroll: true });
    };
  }, [opened]);

  function move(direction: number) {
    const track = rail.current;
    if (!track) return;
    const current = Math.round(track.scrollLeft / track.clientWidth);
    const next = (current + direction + photos.length) % photos.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return <section className={styles.gallery} aria-label={name + ' photo gallery'}>
    <div ref={rail} className={styles.rail}>
      {photos.map((photo, index) => <button key={photo.src} type="button" className={styles.frame}
        aria-label={`Enlarge photo ${index + 1} of ${photos.length}: ${photo.alt}`} aria-haspopup="dialog"
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + photos.length) % photos.length;
          rail.current?.querySelectorAll('button')[next]?.focus();
        }}
        onClick={event => { trigger.current = event.currentTarget; setOpened(index); }}>
        <picture>
          {avifAssetPath(photo.src) && <source type="image/avif" srcSet={avifAssetPath(photo.src)}/>}
          <img src={source(photo)} alt={photo.alt} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'} style={{ objectPosition: photo.position }}/>
        </picture>
        <span className={styles.caption}>{photos.length === 1 ? 'View photo' : `${index + 1} / ${photos.length} photos`}</span>
      </button>)}
    </div>
    {photos.length > 1 && <div className={styles.arrows}>
      <button type="button" aria-label="Previous photograph" onClick={() => move(-1)}><Icon kind="arrowLeft" size={18}/></button>
      <button type="button" aria-label="Next photograph" onClick={() => move(1)}><Icon kind="arrow" size={18}/></button>
    </div>}
    <dialog ref={dialog} className={styles.dialog} aria-label={name + ' expanded gallery'} onCancel={event => { event.preventDefault(); setOpened(null); }}>
      <div className={styles.galleryBar}><span>{name} · Gallery</span><button type="button" aria-label="Close photo gallery" onClick={() => setOpened(null)} autoFocus><Icon kind="close" size={22}/></button></div>
      {opened !== null && photos.map((photo, index) => <figure key={photo.src} data-photo-index={index} className={styles.fullPhoto}>
        <picture>
          {avifAssetPath(photo.src) && <source type="image/avif" srcSet={avifAssetPath(photo.src)}/>}
          <img src={source(photo)} alt={photo.alt} loading="lazy"/>
        </picture>
        <figcaption><span>{photo.caption}</span><span>{photo.credit}</span></figcaption>
      </figure>)}
    </dialog>
  </section>;
}
