import { containerColorOf } from '../../containerColor';
import { sharedIn } from '../../shared';
import type { ViewOf } from '../view';
import { columnSpanOf } from '../columnSpan';
import { ratioProp } from '../../../lib/crop.mjs';
import { blockMediaOf, mediaPlacementOf, opensOf } from '../cardItems/logic.mjs';
import { filterOf, postCards, shownCards, type CardsView } from '../cardItems/view';
import shared from './shared';

export const viewOf: ViewOf<CardsView> = (props, data) => {
  const cards = props.entryMode === 'dynamic' ? postCards(props, data) : (props.items ?? []);
  const items = shownCards(cards, data, () => blockMediaOf(props.media), ratioProp(props));
  return {
    design: props.design || undefined,
    color: props.design === 'filled' ? containerColorOf(props.color) : undefined,
    more: sharedIn(data.site, 'cards', shared.values).more,
    ...columnSpanOf(props),
    ...mediaPlacementOf(props),
    opens: opensOf(props.imageOpensIn),
    ...filterOf(props, items),
    items,
  };
};
