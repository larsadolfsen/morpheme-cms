import { useEffect, useRef } from 'react';
import { siteName } from '@site/editor';
import { actions } from './editor/data/settings/actions';
import Screen from './editor/shell/Screen';
import {
  closeShortcuts,
  openShortcuts,
  setShortcutRows,
  useShortcutRows,
  useShortcutsOpen,
  type ShortcutRow,
} from './editor/shell/shortcutsOpen';
import { shortcutText } from './editor/shell/shortcuts';
import { t } from './i18n';
import { BottomSheet } from './editor/components/BottomSheet';
import { SheetList } from './editor/components/SheetList';
import { SheetTitle } from './editor/components/SheetTitle';
import { ListItem } from '@theme/ui/List';

const SEARCH_KEY = 'Mod+K';

export function shortcutRows(): ShortcutRow[] {
  const list: ShortcutRow[] = [{ id: 'search', label: t.palette.label, key: SEARCH_KEY }];
  for (const a of actions.all())
    if (a.shortcut && !list.some((r) => r.label === a.label && r.key === a.shortcut!.key))
      list.push({ id: a.id, label: a.label, key: a.shortcut.key });
  return list;
}

export function showShortcuts() {
  setShortcutRows(shortcutRows());
  if (matchMedia('(width < 37.5rem)').matches) location.hash = '#shortcuts';
  else openShortcuts();
}

const Rows = ({ rows }: { rows: ShortcutRow[] }) =>
  rows.map((r) => (
    <ListItem key={r.id} headline={r.label} trailing={<kbd className="mo-editor-shortcut-key">{shortcutText(r.key)}</kbd>} />
  ));

export function ShortcutsSheet() {
  const open = useShortcutsOpen();
  const rows = useShortcutRows();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (open && el && !el.open) {
      el.showModal();
      el.focus({ preventScroll: true });
    }
    if (!open && el?.open) el.close();
  }, [open]);
  return (
    <BottomSheet
      ref={dialog}
      aria-label={t.palette.shortcuts}
      className="mo-editor-shortcuts-dialog"
      tabIndex={-1}
      onClose={closeShortcuts}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <SheetTitle title={t.palette.shortcuts} onClose={() => dialog.current?.close()} />
      <SheetList>
        <Rows rows={rows} />
      </SheetList>
    </BottomSheet>
  );
}

export function ShortcutsPage() {
  const rows = useShortcutRows();
  return (
    <Screen title={t.palette.shortcuts} back={{ href: '#', label: siteName }}>
      <SheetList>
        <Rows rows={rows.length ? rows : shortcutRows()} />
      </SheetList>
    </Screen>
  );
}
