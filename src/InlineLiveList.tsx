import type { ReactNode } from 'react';
import type { InlineViewProps } from './inlineViews';

export default function InlineLiveList({
  props,
  onChange,
  drawn,
}: Pick<InlineViewProps, 'props' | 'active' | 'focus' | 'onChange'> & {
  drawn: (props: InlineViewProps['props']) => ReactNode;
}) {
  return (
    <div
      className="mo-editor-inline-live-list"
      onClick={(e) => {
        if ((e.target as Element).closest('a')) e.preventDefault();
        onChange({ active: 0 });
      }}
    >
      {drawn(props)}
    </div>
  );
}
