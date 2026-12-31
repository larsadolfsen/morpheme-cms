import { loadButtons } from '../../buttonsLoad';
import type { Load } from '../view';
import type { ButtonsView } from './view';

export const load: Load<ButtonsView> = async (props, { texts }) => ({ buttons: await loadButtons(props.items, texts.items) });
