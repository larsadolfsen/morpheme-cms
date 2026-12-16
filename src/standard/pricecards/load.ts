import { loadButtons } from '../buttons/load';
import type { Load } from '../view';
import { priceCardOf, type PriceCardProps, type PriceCardsView } from './view';

export const load: Load<PriceCardsView> = async (props) => ({
  items: await Promise.all(((props.items ?? []) as PriceCardProps[]).map(async (c) => priceCardOf(c, await loadButtons(c.buttons, [])))),
});
