import type { IconComponent as Icon } from '../../icon';
import { useRef } from 'react';
import { SiteTooltip, SiteIconButton } from '../../themeUi';
import { BottomSheet } from './BottomSheet';
import { SheetTitle } from './SheetTitle';
import { SheetList } from './SheetList';
import { ListItem } from '@theme/ui/List';

export function NewChoice<T extends string>({
  title,
  options,
  onChange,
}: {
  title: string;
  options: { value: T; label: string; hint?: string; icon?: Icon }[];
  onChange: (v: T) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <SiteTooltip text={title}>
        <SiteIconButton icon="add" label={title} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} />
      </SiteTooltip>
      <BottomSheet ref={dialog} aria-label={title} onClick={(e) => e.target === dialog.current && close()}>
        <SheetTitle title={title} onClose={close} />
        <SheetList>
          {options.map((o) => (
            <ListItem
              key={o.value}
              leadingIcon={o.icon && <o.icon />}
              headline={o.label}
              supporting={o.hint}
              onClick={() => {
                close();
                onChange(o.value);
              }}
            />
          ))}
        </SheetList>
      </BottomSheet>
    </>
  );
}
