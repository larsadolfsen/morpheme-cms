import { config } from '@site/config';
import type { SiteSchema } from '../site/schema';

export const schema: SiteSchema = {
  ids: { business: 'business', person: 'person' },
  businessType: 'LocalBusiness',
  country: config.locale.split('-')[1] ?? 'DK',
  terms: {},
  areaServed: [],
  offers: null,
  person: null,
  aboutPath: config.aboutPath ?? null,
};
