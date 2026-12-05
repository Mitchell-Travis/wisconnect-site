import HomePage from './home-page';
import { publicMetadata, SITE_DESCRIPTION, organizationData } from './seo';

export const metadata = publicMetadata('/', 'WisConnect | Black Women Business Development & Cooperative Ownership', SITE_DESCRIPTION);

export default function Page() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData).replace(/</g, '\\u003c') }} />
    <HomePage />
  </>;
}
