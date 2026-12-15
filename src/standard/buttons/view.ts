import type { BlockData } from '../../blocks';
import { sharedIn } from '../../shared';
import { blockButtonKinds, type BlockButtonKind, type ButtonKind, type ViewOf } from '../view';
import { textOf, type Button } from './fields';
import shared from './shared';

export type ButtonView = { href: string; text: string; label?: string; open?: string; kind: ButtonKind; icon?: string };

export type ButtonsView = { buttons: ButtonView[] };

export const kindOf = (b: Button): BlockButtonKind =>
  b.kind === 'elevated' ? 'tonal' : (blockButtonKinds.find((k) => k === b.kind) ?? 'filled');

export const buttonsOf = (items: Button[] | undefined, data: BlockData): ButtonView[] =>
  (items?.length ? items : ((sharedIn(data.site, 'buttons', shared.values).items ?? []) as Button[])).map((b) => ({
    href: b.href ?? '',
    text: textOf(b, data),
    kind: kindOf(b),
    icon: b.icon,
  }));

export const viewOf: ViewOf<ButtonsView> = (props, data) => ({ buttons: buttonsOf(props.items, data) });
