import type {ReactNode} from 'react';
import Link from 'next/link';
import {allCooperativeStories,type CooperativeStory} from './cooperative-stories';
import {ProjectStoryImage} from './project-story-image';
import {StoryBrand} from './story-brand';
import {StoryLink} from './story-navigation';
import {assetPath} from './assets';
import Icon from './site-icon';
import styles from './story-reader.module.css';

export function StoryArticle({story,heroControls}:{story:CooperativeStory;heroControls?:ReactNode}){
  return <article className={styles.article}>
    <figure className={styles.hero}>
      <ProjectStoryImage story={story} eager/>
      {heroControls}
    </figure>
    <div className={styles.reading}>
      <StoryBrand story={story}/>
      <p data-type="eyebrow" className={styles.eyebrow}>{story.featureLabel??story.place}</p>
      <h1 id={`story-title-${story.id}`}>{story.title}</h1>
      <p className={styles.summary}>{story.summary}</p>
      <dl className={styles.facts}>
        <div><dt>Rooted in</dt><dd>{story.location}</dd></div>
        <div><dt>Stage</dt><dd>{story.status}</dd></div>
        <div><dt>Focus</dt><dd>{story.focus}</dd></div>
      </dl>
      <div className={styles.body}>{story.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</div>
      {story.source&&<a className={styles.source} href={story.source.url} target="_blank" rel="noopener noreferrer">{story.source.label} <Icon kind="external" size={16}/></a>}
      {story.links?.map(link=><a className={styles.source} key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} <Icon kind="external" size={16}/></a>)}
    </div>
    {story.additionalImages?.map(image=><figure className={styles.gallery} key={image.image}>
      <img src={image.image.startsWith('http')?image.image:assetPath(image.image)} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async"/>
      <figcaption>{image.caption}</figcaption>
    </figure>)}
    <div className={styles.reading}><Link data-ui="button" className={styles.contact} href={`/contact?business=${encodeURIComponent(story.title)}`}>Talk with WisConnect <Icon kind="arrow" size={18}/></Link></div>
    <section className={styles.related} aria-label="More cooperative stories">
      <h2>More stories. Shared possibilities.</h2>
      <div>{allCooperativeStories.filter(item=>item.id!==story.id).slice(0,3).map(item=><StoryLink id={item.id} key={item.id} className={styles.relatedCard}>
        <ProjectStoryImage story={item}/><span>{item.featureLabel??item.place}</span><h3>{item.title} <Icon kind="arrow" size={18}/></h3>
      </StoryLink>)}</div>
    </section>
  </article>;
}
