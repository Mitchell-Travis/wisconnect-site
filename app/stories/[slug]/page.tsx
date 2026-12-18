
import Icon from "../../site-icon";
import type { Metadata } from 'next';
import { publicMetadata } from '../../seo';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { assetPath } from '../../assets';
import { allCooperativeStories } from '../../cooperative-stories';
import { StoryArticle } from '../../story-article';
import styles from '../../story-reader.module.css';

type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){
  return allCooperativeStories.flatMap(story=>[story.id,...(story.legacySlugs??[])].map(slug=>({slug})));
}
const findStory=(slug:string)=>allCooperativeStories.find(item=>item.id===slug||item.legacySlugs?.includes(slug));
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {slug}=await params;
  const story=findStory(slug);
  if(!story)notFound();
  return publicMetadata(`/stories/${story.id}/`, `${story.title} | WisConnect`, story.summary);
}

export default async function StoryPage({params}:Props){
  const {slug}=await params;
  const story=findStory(slug);
  if(!story)notFound();
  return <div className={styles.standalone}>
    <header className={styles.navigation}><Link href="/" aria-label="WisConnect home"><img src={assetPath('logo-nav.webp')} alt="WisConnect" width="480" height="160"/></Link><Link href="/#community-projects"><Icon kind="arrowLeft" size={17}/> Back to stories</Link></header>
    <main><StoryArticle story={story}/></main>
  </div>;
}
