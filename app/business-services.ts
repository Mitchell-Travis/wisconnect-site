import type { PublicBusiness } from './businesses';

// Match the services in the approved public listings, rather than guessing from names.
export const businessServices = [
  { id: 'catering', label: 'Catering', businessIds: ['exquisite-catering'] },
  { id: 'childcare', label: 'Childcare', businessIds: ['bunnyland'] },
  { id: 'coffee', label: 'Coffee', businessIds: ['momentum'] },
  { id: 'kitchens', label: 'Shared kitchens', businessIds: ['exquisite-kitchen'] },
  { id: 'design', label: 'Design & websites', businessIds: ['bdavis'] },
  { id: 'fashion', label: 'Fashion & apparel', businessIds: ['ilava', 'bdavis'] },
] as const;

export type BusinessService = 'all' | typeof businessServices[number]['id'];
export function isBusinessService(value: unknown): value is BusinessService {
  return value === 'all' || businessServices.some(service => service.id === value);
}
export function matchingBusinesses(businesses: PublicBusiness[], service: BusinessService) {
  if (service === 'all') return businesses;
  const match = businessServices.find(item => item.id === service);
  return businesses.filter(business => match?.businessIds.some(id => id === business.id));
}
