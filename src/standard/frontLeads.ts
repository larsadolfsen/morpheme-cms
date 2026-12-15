import type { Lead } from '../schema';
import { leadsOf } from './leads.mjs';

type Found = Record<string, { lead: Lead }>;

export const frontLeads: Record<string, Lead> = leadsOf({
  ...import.meta.glob<{ lead: Lead }>('./*/lead.ts', { eager: true }),
  ...(import.meta.glob<{ lead: Lead }>('/src/apps/*/blocks/*/lead.ts', { eager: true }) as Found),
});
