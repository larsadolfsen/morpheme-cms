import { api } from './lib/gateway/api.mjs';

export const gateway = Object.freeze({
  api: Object.freeze({ fetch: api.fetch }),
  storage: Object.freeze({
    /** @param {{ id?: string, url?: string }} query */
    get: (query) => api.storage('get', query),
    /** @param {{ type: string, filter?: object, sort?: { field: string, direction?: 'asc' | 'desc' }, limit?: number, query?: string }} query */
    list: (query) => api.storage('list', query),
    /** @param {{ document: Record<string, unknown>, openedAt: string | null }[]} changes */
    save: (changes, ...options) => api.storage('save', changes, ...options),
  }),
  media: Object.freeze({
    /** @param {{ name: string, bytes: Uint8Array, sizes?: Uint8Array[] }} file `sizes` are smaller WebP copies of an image */
    upload: (file) => api.media('upload', file),
  }),
  tasks: Object.freeze({
    /** @param {{ name: string, scheduledTime: string, data?: unknown }} task */
    save: (task) => api.tasks('save', task),
    /** @param {{ name: string }} task */
    delete: (task) => api.tasks('delete', task?.name),
    list: () => api.tasks('list'),
  }),
});
