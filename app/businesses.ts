import catalog from './business-catalog.json';

export type BusinessVisual = { name: string; sub: string; tone: string; poster: string; group: string; image: string; alt: string };
export type PublicBusiness = { id: string; name: string; person: string | null; country: string; location: string; sector: string; description: string; profile: string | null; visual: BusinessVisual; public_email: string; public_phone: string; website: string };
// Team-approved public corrections apply to both the static export and older API
// snapshots. Keep historical catalog records and private business data intact.
export function publicBusinessListings(records: PublicBusiness[]): PublicBusiness[] {
  return records.filter(business=>business.id!=='czl').map(business=>{
    if(business.id==='exquisite-catering')return {...business,name:'Exquisite Catering Co.',website:'https://www.exquisitecateringevents.com/catering-1',visual:{...business.visual,sub:'CATERING CO.'}};
    if(business.id==='exquisite-kitchen')return {...business,website:'https://www.exquisitecateringevents.com/exquisitekitchens',visual:{...business.visual,image:'ig-tiffany-kitchen-1280.webp',alt:'Tiffany Williams at work in a professional kitchen'}};
    return business;
  }).sort((a,b)=>a.name.localeCompare(b.name));
}
export const businesses: PublicBusiness[] = publicBusinessListings(catalog);
