import { blockNameOf } from '../../lib/appId.mjs';

/**
 * @param {Record<string, { lead: import('../schema').Lead }>} modules glob results, keyed by the path of each lead.ts
 * @returns {Record<string, import('../schema').Lead>} the leads, keyed by block name (blockNameOf)
 */
export function leadsOf(modules) {
  return Object.fromEntries(Object.entries(modules).map(([path, m]) => [blockNameOf(path), m.lead]));
}
