import { buttonsOfActions } from '../../../lib/itemList.mjs';
import { loadButtons } from '../../buttonsLoad';
import type { Load } from '../view';
import type { ActionButtonView } from './view';

const SIZES: Record<string, ActionButtonView['size']> = { MediumExtendedFab: 'medium', LargeExtendedFab: 'large' };

export const load: Load<ActionButtonView> = async ({ componentType, potentialAction }) => {
  const [button] = await loadButtons(buttonsOfActions(potentialAction));
  return button?.icon ? { ...button, icon: button.icon, size: SIZES[componentType] ?? 'small' } : null;
};
