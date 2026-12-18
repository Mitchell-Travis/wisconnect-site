import {assetPath} from './assets';
import {avifAssetPath} from './avif-assets';
import type {CooperativeStory} from './cooperative-stories';
import styles from './story-brand.module.css';

export function StoryBrand({story}:{story:CooperativeStory}){
  if(!story.logo)return null;
  return <span className={styles.mark}>
    <picture>
      {avifAssetPath(story.logo.image) && <source type="image/avif" srcSet={avifAssetPath(story.logo.image)}/>}
      <img src={assetPath(story.logo.image)} alt={story.logo.alt} width="2000" height="2000" loading="lazy" decoding="async"/>
    </picture>
  </span>;
}
