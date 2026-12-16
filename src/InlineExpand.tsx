import InlineList, { type Row } from './InlineList';
import type { InlineViewProps } from './inlineViews';

export default function InlineExpand({
  items,
  props,
  active,
  focus,
  onChange,
  onSettings,
  onIcon,
  onPick,
  folds,
  onFold,
}: InlineViewProps) {
  return (
    <InlineList
      items={items as Row[]}
      props={props}
      active={active}
      focus={focus}
      onChange={onChange}
      onSettings={onSettings}
      onIcon={onIcon}
      fold
      folds={folds}
      onFold={onFold}
      onPick={onPick}
    />
  );
}
