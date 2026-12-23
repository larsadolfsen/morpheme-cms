import type { Ref, ReactNode } from 'react';
import { ListItem } from '@theme/ui/List';

export function PickListItem({
  title,
  chosen,
  lang,
  ref,
  onClick,
  children,
}: {
  title: string;
  chosen?: string;
  lang?: string;
  ref?: Ref<HTMLButtonElement>;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <ListItem
      ref={ref}
      onClick={onClick}
      aria-haspopup="dialog"
      headline={title}
      trailing={
        <span lang={lang} className="mo-truncate mo-editor-trailing-text">
          {chosen}
        </span>
      }
      trailingIcon="keyboard_arrow_right"
    >
      {children}
    </ListItem>
  );
}
