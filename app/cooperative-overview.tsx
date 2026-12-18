'use client';

import Icon from './site-icon';

import { useEffect, useRef, type CSSProperties } from 'react';
import { assetPath } from './assets';
import styles from './cooperative-overview.module.css';

// An original wing-shaped W, drawn for this section rather than a brand logo.
const wingPath='M50 100 C180 45 280 110 310 200 L370 400 L500 180 L630 400 L690 200 C720 110 820 45 950 100 L800 570 C780 630 700 650 650 590 L500 390 L350 590 C300 650 220 630 200 570 Z';
const wingMask=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700"><path fill="white" d="${wingPath}"/></svg>`)}")`;

// Keep the original portrait arrangement aligned with the W as it opens.
const wingImages=[
  {src:'chipo-studio-800.webp',width:800,height:800},
  {src:'priscilla-studio-800.webp',width:800,height:800},
  {src:'ade-wede-studio-800.webp',width:800,height:800},
  {src:'nikki-studio-800.webp',width:800,height:800},
  {src:'elizabeth-carter-studio-800.webp',width:800,height:800},
  {src:'brandi-studio-800.webp',width:800,height:800},
  {src:'tiffany-studio-800.webp',width:800,height:800},
  {src:'kailyn-studio-800.webp',width:800,height:800},
  {src:'sikola-studio-800.webp',width:800,height:800},
  {src:'rahel-studio-800.webp',width:800,height:1120},
];
function WingPortraits(){
  return wingImages.map(image=><div className={styles.wingTile} key={image.src}><img src={assetPath(image.src)} srcSet={`${assetPath(image.src.replace('-800','-320'))} 320w, ${assetPath(image.src.replace('-800','-480'))} 480w, ${assetPath(image.src)} 800w`} sizes="25vw" width={image.width} height={image.height} alt="" loading="lazy"/></div>);
}

// Temporary silent footage. Swap the source and poster together when the film is ready.
const film = { src: 'hero-shared-enterprise-exchange-720.mp4', poster: 'hero-shared-enterprise-960.webp' };
const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function CooperativeOverview() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const watch = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = track.current!;
    const frame = stage.current!;
    const clip = video.current!;
    const button = watch.current!;
    const motion = matchMedia('(min-height: 501px) and (prefers-reduced-motion: no-preference)');
    const supported = CSS.supports('mask-image', wingMask) || CSS.supports('-webkit-mask-image', wingMask);
    let request = 0;
    let visible = false;
    let manuallyPaused = false;
    let animated = false;

    const play = () => { void clip.play().catch(() => { /* Native controls remain available. */ }); };
    const onPause = () => { if (visible && !clip.ended) manuallyPaused = true; };
    const onPlay = () => { manuallyPaused = false; };
    const updatePlayback = (next: boolean) => {
      if (next === visible) return;
      visible = next;
      if (!visible) clip.pause();
      else if (animated && !manuallyPaused && !clip.ended) play();
    };

    const geometry = () => {
      const rect = root.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(frame).top) || 0;
      const distance = Math.max(1, (rect.height - frame.clientHeight) * .63);
      return { offset: top - rect.top, distance };
    };
    const draw = () => {
      request = 0;
      const bounds = frame.getBoundingClientRect();
      let open = true;
      if (animated) {
        const { offset, distance } = geometry();
        const progress = clamp(offset / distance);
        const width = Math.min(frame.clientWidth * 1.06, (frame.clientHeight - 86) / .7);
        const size = width + (Math.max(bounds.width, bounds.height) * 18 - width) * progress ** 3;
        root.style.setProperty('--wing-size', `${size}px`);
        root.style.setProperty('--wing-align', String(progress * .5));
        root.style.setProperty('--film-opacity', String(clamp((progress - .08) / .36)));
        root.dataset.portraits = String(progress < .44);
        root.style.setProperty('--watch-opacity', String(1 - clamp(progress * 4)));
        open = progress >= .84;
        root.dataset.open = String(open);
        clip.inert = !open;
        button.inert = progress > .25;
      }
      updatePlayback(open && !document.hidden && bounds.bottom > innerHeight * .25 && bounds.top < innerHeight * .75);
    };
    const schedule = () => { if (!request) request = requestAnimationFrame(draw); };
    const configure = () => {
      updatePlayback(false);
      animated = motion.matches && supported;
      root.dataset.motion = animated ? 'on' : 'off';
      clip.inert = false;
      draw();
    };
    const watchNow = () => {
      const { offset, distance } = geometry();
      window.scrollBy({ top: distance - offset, behavior: 'instant' });
      draw();
      if (clip.paused) play();
      clip.focus({ preventScroll: true });
    };
    const visibility = () => { if (document.hidden) updatePlayback(false); else schedule(); };

    configure();
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    resize.observe(frame);
    clip.addEventListener('pause', onPause);
    clip.addEventListener('play', onPlay);
    button.addEventListener('click', watchNow);
    motion.addEventListener('change', configure);
    window.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(request);
      resize.disconnect();
      clip.removeEventListener('pause', onPause);
      clip.removeEventListener('play', onPlay);
      button.removeEventListener('click', watchNow);
      motion.removeEventListener('change', configure);
      window.removeEventListener('scroll', schedule);
      document.removeEventListener('visibilitychange', visibility);
      clip.pause();
    };
  }, []);

  return <section id="cooperative-model" data-divider="background" className={styles.journey} aria-labelledby="model-title">
    <div className={styles.sectionHeading} data-content-rail data-motion-heading>
      <p data-type="eyebrow">A cooperative of businesses</p>
      <h2 id="model-title" data-section-headline>Own together.<br/><em>Build for each other.</em></h2>
      <p data-section-description>Our members share resources, exchange expertise and make decisions by consensus.</p>
    </div>
    <div ref={track} className={styles.track} style={{'--wing-mask':wingMask} as CSSProperties}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.visual}>
          <div className={styles.wingCollage} aria-hidden="true"><WingPortraits/></div>
          <video ref={video} className={styles.film} src={assetPath(film.src)} poster={assetPath(film.poster)}
            controls muted playsInline preload="none" width="576" height="720"
            aria-label="WisConnect film preview. Three entrepreneurs exchange ideas around a laptop, without sound."/>
        </div>
        <button ref={watch} className={styles.watch} type="button">
          <Icon kind="play" size={17}/> Watch preview
        </button>
      </div>
      <div id="cooperative-story-end" className={styles.end}/>
    </div>
  </section>;
}
