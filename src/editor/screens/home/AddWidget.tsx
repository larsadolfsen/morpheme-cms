import { useEffect, useRef } from 'react';
import { siteText, t } from '../../../i18n';
import type { WidgetGroup } from '../../data/dashboard/widgets';
import { BottomSheet } from '../../components/BottomSheet';
import { SheetList } from '../../components/SheetList';
import { SheetTitle } from '../../components/SheetTitle';
import { ListItem } from '@theme/ui/List';

export function AddWidget({
  open,
  groups,
  onPick,
  onClose,
}: {
  open: boolean;
  groups: WidgetGroup[];
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (open && el && !el.open) el.showModal();
    if (!open && el?.open) el.close();
  }, [open]);

  return (
    <BottomSheet
      ref={dialog}
      aria-label={t.dashboard.addWidget}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <SheetTitle title={t.dashboard.addWidget} onClose={() => dialog.current?.close()} />
      <SheetList div>
        {groups.map((group) => (
          <section key={group.source} className="mo-editor-sheet-group">
            {groups.length > 1 && <h3 className="mo-typescale-label-large mo-editor-sheet-group-title">{group.label}</h3>}
            <SheetList>
              {group.items.map(({ id, definition }) => (
                <ListItem
                  key={id}
                  leadingIcon={<definition.icon />}
                  headline={group.source === 'cms' ? definition.label : siteText(definition.label)}
                  supporting={group.source === 'cms' ? definition.hint : siteText(definition.hint)}
                  onClick={() => {
                    dialog.current?.close();
                    onPick(id);
                  }}
                />
              ))}
            </SheetList>
          </section>
        ))}
      </SheetList>
    </BottomSheet>
  );
}
