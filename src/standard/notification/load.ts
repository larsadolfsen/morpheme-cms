import { buttonsOfActions } from '../../../lib/itemList.mjs';
import { loadButtons } from '../../buttonsLoad';
import type { Load } from '../view';
import type { NotificationView } from './view';

export const load: Load<NotificationView> = async ({ '@id': id, description, potentialAction }) =>
  description ? { id, text: description, buttons: await loadButtons(buttonsOfActions(potentialAction)) } : null;
