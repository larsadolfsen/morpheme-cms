import type { Load } from '../view';
import { columnSpanOf } from '../columnSpan';
import { loadCards } from '../cardItems/load';
import { ratioProp } from '../../../lib/crop.mjs';
import { blockMediaOf, mediaPlacementOf, opensOf } from '../cardItems/logic.mjs';
import { filterOf, type CardsView } from '../cardItems/view';
import shared from './shared';

export const load: Load<CardsView> = async (props, { texts }) => {
  const items = await loadCards(props.items ?? [], () => blockMediaOf(props.media), ratioProp(props));
  return {
    design: props.design || undefined,
    color: props.design === 'filled' ? props.color || undefined : undefined,
    more: texts.more ?? shared.values.more,
    ...columnSpanOf(props),
    ...mediaPlacementOf(props),
    opens: opensOf(props.imageOpensIn),
    ...filterOf(props, items),
    items,
  };
};
