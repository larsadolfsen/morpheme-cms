import type { ViewOf } from '../view';
import { columnSpanOf } from '../columnSpan';
import { entryMediaOf, mediaPlacementOf, opensOf } from '../cardItems/logic.mjs';
import { postCards, shownCards, type CardsView, type LinkCardProps } from '../cardItems/view';

const FULL_WIDTH = 12;

export const settingsOf = (props: Record<string, any>): Omit<CardsView, 'items'> => ({
  more: props.moreText ?? '',
  columnSpan: FULL_WIDTH,
  ...columnSpanOf(props),
  ...mediaPlacementOf(props),
  opens: opensOf(props.imageOpensIn),
});

export const mediaFor = (props: Record<string, any>) => (card: LinkCardProps) => entryMediaOf(card, props.media);

export const viewOf: ViewOf<CardsView> = (props, data) => ({
  ...settingsOf(props),
  items: shownCards(props.entryMode === 'dynamic' ? postCards(props, data) : (props.items ?? []), data, mediaFor(props), ''),
});
