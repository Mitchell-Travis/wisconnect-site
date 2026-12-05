import type {Metadata} from 'next';
import {BusinessCatalog} from './business-catalog';
import {publicMetadata} from '../seo';

export const metadata:Metadata=publicMetadata('/businesses/', 'Our businesses | WisConnect', 'Explore the businesses in WisConnect’s cooperative network. Search by name, sector or location and meet the people behind each enterprise.');

export default function BusinessesPage(){return <BusinessCatalog/>;}
