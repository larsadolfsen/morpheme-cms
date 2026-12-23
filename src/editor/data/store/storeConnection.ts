import { callConnection, type ConnectionDeps, type StoreConnection } from './storeConnectionCall';
import { forgetCatalog } from '../../../store';
import { timedFetch } from './storeFetch';
import { t } from '../../../i18n';

export type { StoreConnection };

const deps = (): ConnectionDeps => ({
  fetch: (url, init) => timedFetch(fetch, url, init),
  forgetCatalog,
  busy: t.apps.connectBusy,
  failed: t.apps.storeFailed,
});

export const connection = () => callConnection('GET', deps());

export const connect = () => callConnection('POST', deps());

export const disconnect = () => callConnection('DELETE', deps());
