import HomePage from './home-page';
import { publicMetadata, SITE_TITLE, SITE_DESCRIPTION, organizationData } from './seo';

export const metadata = publicMetadata('/', SITE_TITLE, SITE_DESCRIPTION);

export default function Page() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData).replace(/</g, '\\u003c') }} />
    <HomePage />
  </>;
}
