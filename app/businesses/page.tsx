import type {Metadata} from 'next';
import {BusinessCatalog} from './business-catalog';

export const metadata:Metadata={title:'All businesses | WisConnect',description:'Explore the businesses in WisConnect’s cooperative network. Search by name, sector or location and meet the people behind each enterprise.'};

export default function BusinessesPage(){return <BusinessCatalog/>;}
