import { api } from './lib/gateway/api.mjs';

export const gateway = Object.freeze({ api: Object.freeze({ fetch: api.fetch }) });
