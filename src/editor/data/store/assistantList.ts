import { callAssistants, type Assistants, type AssistantsDeps, type Connection } from './assistantsCall';
import { timedFetch } from './storeFetch';
import { t } from '../../../i18n';

export type { Assistants, Connection };

const deps = (): AssistantsDeps => ({
  fetch: (url, init) => timedFetch(fetch, url, init),
  forbidden: t.assistants.forbidden,
  failed: t.assistants.failed,
});

export const assistants = () => callAssistants('GET', undefined, deps());

export const disconnect = (id: string) => callAssistants('DELETE', id, deps());
