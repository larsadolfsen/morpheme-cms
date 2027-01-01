import { buttonsOfActions } from '../../../lib/itemList.mjs';
import { loadButtons } from '../../buttonsLoad';
import { containerColorOf } from '../../containerColor';
import type { Load } from '../view';
import type { NotificationView } from './view';

export const load: Load<NotificationView> = async ({ '@id': id, description, containerColor, potentialAction }) =>
  description
    ? {
        id,
        text: description,
        containerColor: containerColorOf(containerColor),
        buttons: await loadButtons(buttonsOfActions(potentialAction)),
      }
    : null;
