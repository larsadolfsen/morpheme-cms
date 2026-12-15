import { useEffect, useRef } from 'react';
import { siteText, t } from './i18n';
import type { WidgetGroup } from './widgets';
import { BottomSheet, ListItem, SheetGroupTitle, SheetList, SheetTitle } from './ui';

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
            {groups.length > 1 && <SheetGroupTitle>{group.label}</SheetGroupTitle>}
            <SheetList>
              {group.items.map(({ id, definition }) => (
                <ListItem
                  key={id}
                  icon={definition.icon}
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
