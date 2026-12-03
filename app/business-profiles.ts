import type { PublicBusiness } from './businesses';

export type BusinessPhoto={src:string;alt:string;caption:string;credit:string;position?:string};
const photo=(src:string,alt:string,caption:string,credit:string,position?:string):BusinessPhoto=>({src,alt,caption,credit,position});
const exquisite=[
  photo('ig-exquisite-catering-1280.webp','An Exquisite Catering display of food, pastries and flowers','Made for gathering.','Exquisite Catering Co.'),
  photo('ig-exquisite-table-640.webp','Fruit, cheeses and flowers arranged on an Exquisite grazing table','The details make the table.','Exquisite Catering Co.'),
  photo('ig-tiffany-kitchen-1280.webp','Tiffany Williams at work in a professional kitchen','Tiffany “Chef Mama” Williams.','Exquisite Catering Co.','center 30%'),
];
const ribbon=photo('ig-exquisite-ribbon-640.webp','Exquisite’s Small Business Saturday graphic featuring a community ribbon cutting','A community milestone, shared by Chef Mama.','Chef Mama / Exquisite Catering Co.');
const galleries:Record<string,BusinessPhoto[]>={
  momentum:[
    photo('momentum-community-960.webp','Counter and seating inside Momentum Coffee','A place to come together.','Momentum Coffee'),
    photo('momentum-cafe-960.webp','People in conversation at Momentum Coffee','Community, in conversation.','Momentum Coffee'),
    photo('ig-momentum-latte-1280.webp','Latte art at Momentum Coffee','A little care in every cup.','Momentum Coffee'),
    photo('momentum-sandwich-960.webp','A croissant breakfast sandwich from Momentum Coffee','Something to start the day.','Momentum Coffee'),
  ],
  ilava:[
    photo('ilava-chicago-fashion-week-cover-1400.webp','Women wearing ILAVA designs at Chicago Fashion Week','ILAVA at Chicago Fashion Week.','ILAVA'),
    photo('ig-ilava-sanaa-1200.webp','A model wearing ILAVA’s Sanaa maxi dress','Pattern, movement and possibility.','ILAVA','center 24%'),
    photo('ig-rahel-studio-1280.webp','Rahel Mwitula-Williams beside clothing at the ILAVA studio','Inside the studio with Rahel.','Rahel Mwitula-Williams / ILAVA','center 18%'),
    photo('ig-ilava-outdoor-1280.webp','An ILAVA design photographed outdoors','Design beyond the runway.','ILAVA','center 20%'),
    photo('ilava-chicago-fashion-week-gallery-960.webp','Three women celebrating in colorful designs','A shared moment at MITC Studio.','ILAVA'),
    photo('ilava-gallery-sneak-640.webp','Women modeling a collection of ILAVA clothing','Distinct designs. Shared expression.','ILAVA'),
  ],
  bdavis:[
    photo('bdavis-collaboration-1200.webp','Three women collaborating, framed by BDavis brand artwork','Ideas take shape together.','BDavis Designs'),
    photo('bdavis-creative-work-1200.webp','A client at a laptop against colorful BDavis artwork','Building a visual identity.','BDavis Designs'),
    photo('bdavis-community-1200.webp','A woman using a tablet against BDavis brand artwork','Design with people at its heart.','BDavis Designs'),
  ],
  'exquisite-catering':[...exquisite,ribbon],
  'exquisite-kitchen':[exquisite[2],ribbon,{...exquisite[0],caption:'Catering by Exquisite Catering Co., Tiffany’s sister business.'}],
  bunnyland:[
    photo('business-creative-play.webp','Children learning through creative play','Room to learn and grow.','Illustrative child-care photograph; not a Bunnyland site photograph.'),
    photo('sector-day-care-1000.webp','A child-care learning environment','Early learning, everyday possibility.','Illustrative child-care photograph; not a Bunnyland site photograph.'),
  ],
};
const introductions:Record<string,string>={
  momentum:'Coffee. Community. A place to connect.',
  ilava:'Rooted in Tanzania. Made for a world of possibility.',
  bdavis:'Bringing business ideas into view.',
  bunnyland:'Growing with the families of Roseland.',
  'exquisite-catering':'Food that brings people together.',
  'exquisite-kitchen':'Space for the next food entrepreneur.',
};
const stories:Record<string,string[]>={
  momentum:['Co-founded by Nikki Bravo and Tracy Powell, Momentum connects the everyday experience of a café with a wider interest in entrepreneurship and community investment.'],
  ilava:['Founded by Rahel Mwitula-Williams, ILAVA creates contemporary pieces handmade in Tanzania while supporting economic opportunity for women.','Its Chicago Fashion Week presentation at MITC Studio shared a platform with other women-owned brands, connecting craft, enterprise and community.'],
  bdavis:['Led by Brandi Davis-Fitch, the business brings graphic design, web design and apparel production together for entrepreneurs, small businesses and community organisations.'],
  bunnyland:['Founded in 1979, Bunnyland’s work spans generations. Kailyn Harrington now leads the family-founded organisation as managing owner.'],
  'exquisite-catering':['Tiffany “Chef Mama” Williams founded Exquisite Catering & Events in 2017. Her creative, made-from-scratch menus serve events, productions and entertainment clients.','Her work also includes Exquisite Kitchen, supporting food entrepreneurs through shared kitchen space, mentorship and practical guidance.'],
  'exquisite-kitchen':['Tiffany “Chef Mama” Williams supports food entrepreneurs through shared commercial kitchen space, mentorship and operational guidance.'],
};

export function businessProfile(business:PublicBusiness){
  return {
    introduction:introductions[business.id]??business.sector,
    paragraphs:stories[business.id]??[],
    photos:galleries[business.id]??[photo(business.visual.image,business.visual.alt,business.sector,'Illustrative imagery for this business sector.')],
  };
}
