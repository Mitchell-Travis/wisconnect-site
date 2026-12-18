'use client';

import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { assetPath } from './assets';
import styles from './page.module.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Each clean photograph appears once; graphics with captions stay out of the collage.
const photos = [
  'ilava-gallery-wrap-640.webp', 'ig-exquisite-catering-640.webp', 'ilava-chicago-fashion-week-gallery-960.webp', 'momentum-community-960.webp',
  'ig-ilava-outdoor-640.webp', 'ig-nikki-community-640.webp', 'ilava-gallery-empower-640.webp', 'ig-ilava-sanaa-640.webp', 'momentum-sandwich-960.webp',
  'ilava-chicago-fashion-week-cover-640.webp', 'ig-exquisite-table-640.webp', 'ig-rahel-studio-640.webp', 'roseland-theatre-640.webp', 'ilava-gallery-design-640.webp',
  'ig-tiffany-kitchen-640.webp', 'ilava-gallery-sneak-640.webp', 'ig-momentum-latte-640.webp', 'momentum-cafe-960.webp',
];
const positions = [[2,4,6,8],[1,3,5,7,9],[],[1,3,5,7,9],[2,4,6,8]].flatMap((columns,row) => columns.map(column => ({row:row+1,column})));
const mainTile = 11;
const messageWords = ['Individual','strengths.','A','shared','vision.'];

export function HeroScrollTransition() {
  const collage = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useGSAP(() => {
    const root = collage.current;
    const section = root?.closest<HTMLElement>('#top');
    if (!root || !section || reduced) return;
    const media = section.querySelector(`.${styles.heroStagePeople}`);
    const frame = section.querySelector<HTMLElement>(`.${styles.heroFrame}`);
    const target = root.querySelector<HTMLElement>('[data-collage-main]');
    if (!media || !frame || !target) return;
    section.dataset.heroMotion = 'true';
    const tiles = root.querySelectorAll('[data-collage-tile]:not([data-collage-main])');
    // Layout dimensions stay stable while the tile itself is being transformed.
    const scale = () => target.offsetWidth / Math.min(frame.clientWidth,frame.clientHeight);
    const clip = () => {
      const w=frame.clientWidth,h=frame.clientHeight;
      const inset=Math.abs(w-h)/2/Math.max(w,h)*100;
      const radius=24/scale();
      return w>h ? `inset(0 ${inset}% round ${radius}px)` : `inset(${inset}% 0 round ${radius}px)`;
    };
    const timeline = gsap.timeline({
      // Match the inset card's sticky interval, including responsive navigation height.
      scrollTrigger: { trigger: section, start: () => `clamp(top ${getComputedStyle(frame).top})`, end: 'bottom bottom', scrub: .35, invalidateOnRefresh: true },
    });
    // Keep both CTAs on the same timeline position and leave their hover transforms alone.
    const primary = section.querySelectorAll(`.${styles.heroWord}, .${styles.heroIntroduction}, .${styles.heroActions}`);
    // An early scroll or keyboard focus should bypass the entrance. Leave
    // the looping business names and photo crossfades running independently.
    const finishIntro = () => {
      for (const animation of section.getAnimations({ subtree: true })) {
        if (animation instanceof CSSAnimation && animation.effect?.getTiming().iterations === 1) {
          animation.finish();
        }
      }
    };
    if (window.scrollY || section.contains(document.activeElement)) finishIntro();
    else {
      window.addEventListener('scroll', finishIntro, { once: true, passive: true });
      section.addEventListener('focusin', finishIntro, { once: true });
    }
    timeline
      .fromTo(media, { scale: 1, x: 0, y: 0, clipPath: 'inset(0% 0% round 0px)' }, {
        scale,
        x: 0,
        y: () => target.getBoundingClientRect().top + target.getBoundingClientRect().height/2 - (frame.getBoundingClientRect().top + frame.clientHeight/2),
        clipPath: clip,
        duration: 10,
        ease: 'none',
      }, 0)
      .fromTo(section.querySelectorAll(`.${styles.heroBusinessRail}, .${styles.heroPlayback}`), { autoAlpha: 1 }, { autoAlpha: 0, duration: 5, ease: 'none' }, 0)
      .fromTo(primary, { autoAlpha: 1 }, { autoAlpha: 0, stagger: .25, duration: 4 }, 1)
      .fromTo(primary, { yPercent: 0 }, { yPercent: -100, stagger: .25, duration: 4, ease: 'circ.in' }, 1)
      .fromTo(section.querySelector(`.${styles.heroStageVeil}`), { autoAlpha: 1 }, { autoAlpha: 0, duration: 5, ease: 'none' }, 0)
      .fromTo(tiles, { autoAlpha: 0, scale: .25 }, { autoAlpha: 1, scale: 1, duration: 10, ease: 'none' }, 0)
      .fromTo(root.querySelectorAll('[data-collage-tile]:not([data-collage-main]) img'), { scale: 1.5 }, { scale: 1, duration: 10, ease: 'none' }, 0)
      .fromTo(media, { autoAlpha: 1 }, { autoAlpha: 0, duration: 1, ease: 'none', immediateRender: false }, 9)
      .fromTo(target, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1, ease: 'none' }, 9)
      .fromTo(root.querySelectorAll('[data-collage-word]'), { autoAlpha: .2, y: 100 }, { autoAlpha: 1, y: 0, stagger: .25, duration: 5 }, 5);
    const refresh = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.removeEventListener('scroll', finishIntro);
      section.removeEventListener('focusin', finishIntro);
      cancelAnimationFrame(refresh);
      delete section.dataset.heroMotion;
    };
  }, { scope: collage, dependencies: [reduced], revertOnUpdate: true });

  return <div ref={collage} className={styles.heroCollage}>
    <div className={styles.heroCollageMessage} data-collage-message>
      <h2>{messageWords.map((word,index)=><Fragment key={word}>{index>0 ? ' ' : ''}<span data-collage-word>{word}</span></Fragment>)}</h2>
    </div>
    <div className={styles.heroCollageTiles}>
      {photos.map((file,index) => <div className={styles.heroCollageTile} data-collage-tile={index} data-collage-main={index===mainTile ? true : undefined} key={`${file}-${index}`} style={{'--collage-column':positions[index].column,'--collage-row':positions[index].row} as CSSProperties}>
        <img src={assetPath(file)} alt="" width="640" height="640" loading="lazy" decoding="async" style={{objectPosition:[4,7,11,14].includes(index) ? '50% 18%' : 'center'}}/>

      </div>)}
    </div>
  </div>;
}
