import { buttonsOfActions } from '../../../lib/itemList.mjs';
import { loadButtons } from '../../buttonsLoad';
import type { Load } from '../view';
import type { ActionButtonView } from './view';

const SIZES: Record<string, 'medium' | 'large'> = { MediumExtendedFab: 'medium', LargeExtendedFab: 'large' };

export const load: Load<ActionButtonView> = async ({ componentType, name, icon, potentialAction }) => {
  const actions = (await loadButtons(buttonsOfActions(potentialAction))).flatMap((button) =>
    button.icon ? { ...button, icon: button.icon } : [],
  );
  if (actions.length > 1) return { name, icon, actions };
  return actions[0] ? { ...actions[0], size: SIZES[componentType] ?? 'small' } : null;
};
