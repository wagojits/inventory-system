import { CustomerLocation } from '../models/customer.model';

export function getLocationFromId(customerId: string): CustomerLocation {
  const prefix = customerId.split('_')[0].toUpperCase();

  if (prefix === 'US') return CustomerLocation.US;
  if (prefix === 'ASIA') return CustomerLocation.ASIA;

  return CustomerLocation.EU;
}
