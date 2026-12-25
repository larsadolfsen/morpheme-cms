import { api } from './lib/gateway/api.mjs';

export const gateway = Object.freeze({
  api: Object.freeze({ fetch: api.fetch }),
  storage: Object.freeze({
    /** @param {{ id?: string, url?: string }} query */
    get: (query) => api.read('get', query),
    /** @param {{ type: string, filter?: object, sort?: { field: string, direction?: 'asc' | 'desc' }, limit?: number, query?: string }} query */
    list: (query) => api.read('list', query),
  }),
});
