import { assetPath } from './assets';
import { avifAssetPath } from './avif-assets';
import type { CooperativeStory } from './cooperative-stories';

const imagePath=(path:string)=>/^https?:\/\//i.test(path)?path:assetPath(path);

export function ProjectStoryImage({story,eager=false}:{story:CooperativeStory;eager?:boolean}){
  const largeAvif = avifAssetPath(story.image);
  const smallAvif = story.smallImage ? avifAssetPath(story.smallImage) : undefined;
  const avif = largeAvif && (!story.smallImage || smallAvif)
    ? story.smallImage ? `${smallAvif} ${story.smallImageWidth??640}w, ${largeAvif} ${story.imageWidth}w` : largeAvif
    : undefined;
  return <picture>
    {avif && <source type="image/avif" srcSet={avif} sizes="(max-width: 760px) 100vw, 1200px"/>}
    <img src={imagePath(story.image)} srcSet={story.smallImage?`${imagePath(story.smallImage)} ${story.smallImageWidth??640}w, ${imagePath(story.image)} ${story.imageWidth}w`:undefined} sizes="(max-width: 760px) 100vw, 1200px" alt={story.alt} width={story.imageWidth} height={story.imageHeight} loading={eager?'eager':'lazy'} decoding="async" style={{objectPosition:story.position,objectFit:story.imageFit,background:story.imageBackground}}/>
  </picture>;
}
