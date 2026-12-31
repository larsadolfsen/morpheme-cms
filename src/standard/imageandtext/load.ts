import type { Load } from '../view';
import { loadCards } from '../cardItems/load';
import type { CardsView } from '../cardItems/view';
import { mediaFor, settingsOf } from './view';

export const load: Load<CardsView> = async (props) => ({
  ...settingsOf(props),
  items: await loadCards(props.items ?? [], mediaFor(props), ''),
});
