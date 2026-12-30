import type { BlockData } from '../../blocks';
import { buttonViewOf, type Button, type ButtonView } from '../../buttons';
import { sharedIn } from '../../shared';
import type { ViewOf } from '../view';
import shared from './shared';

export type ButtonsView = { buttons: ButtonView[] };

export const buttonsOf = (items: Button[] | undefined, data: BlockData): ButtonView[] =>
  (items?.length ? items : ((sharedIn(data.site, 'buttons', shared.values).items ?? []) as Button[])).map((b) => buttonViewOf(b, data));

export const viewOf: ViewOf<ButtonsView> = (props, data) => ({ buttons: buttonsOf(props.items, data) });
