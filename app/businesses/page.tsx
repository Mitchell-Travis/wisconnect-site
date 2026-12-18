import type {Metadata} from 'next';
import {BusinessCatalog} from './business-catalog';
import {publicMetadata, SITE_ORIGIN} from '../seo';
import {businesses} from '../businesses';
import {businessInfo} from './business-info';

export const metadata:Metadata=publicMetadata('/businesses/', 'Our businesses | WisConnect', 'Explore the businesses in WisConnect’s cooperative network. Search by name, sector or location and meet the people behind each enterprise.');

export default function BusinessesPage() {
  const directory = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': SITE_ORIGIN + '/businesses/#directory',
    name: 'WisConnect businesses',
    numberOfItems: businesses.length,
    itemListElement: businesses.map((business, index) => {
      const { url, organization } = businessInfo(business);
      return { '@type': 'ListItem', position: index + 1, url, item: { '@type': 'Organization', '@id': organization['@id'], name: business.name } };
    }),
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(directory).replace(/</g, '\\u003c') }} />
    <BusinessCatalog/>
  </>;
}
