import { buttonsOfActions } from '../../../lib/itemList.mjs';
import { loadButtons } from '../../buttonsLoad';
import type { Load } from '../view';
import type { ActionBarView } from './view';

export const load: Load<ActionBarView> = async ({ name, potentialAction }) => {
  const buttons = await loadButtons(buttonsOfActions(potentialAction));
  return buttons.length ? { label: name, buttons } : null;
};
