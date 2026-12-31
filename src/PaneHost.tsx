import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { SiteSideSheet, siteSheetLeft, siteStandardSideSheet } from './themeUi';
import { SheetBody } from './editor/components/SheetBody';
import { holdPanelOpen } from './editor/shell/sidePanel';
import { t } from './i18n';

export type PaneEntry = {
  headline: string;
  headlineId: string;
  actions?: ReactNode;
  children: ReactNode;
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  beforeClose?: () => boolean | Promise<boolean>;
  opener?: HTMLElement | null;
  keepFocus?: boolean;
  permanent?: boolean;
  onBlur?: () => void;
  onBack?: () => void;
  backLabel?: string;
};

let slot: HTMLElement | null = null;
let open: string[] = [];
const closers = new Map<string, () => void>();
const leaving = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;
const publish = () => {
  version++;
  listeners.forEach((l) => l());
};
const subscribe = (changed: () => void) => {
  listeners.add(changed);
  return () => listeners.delete(changed);
};
const snapshot = () => version;

function add(id: string, under?: boolean) {
  leaving.delete(id);
  if (open.includes(id)) return;
  open = under ? [id, ...open] : [...open, id];
  publish();
}
function drop(id: string) {
  const was = leaving.delete(id);
  const isOpen = open.includes(id);
  if (!was && !isOpen) return;
  open = open.filter((o) => o !== id);
  closers.delete(id);
  publish();
}
function leave(id: string) {
  if (!open.includes(id)) return;
  leaving.add(id);
  open = open.filter((o) => o !== id);
  publish();
}

export function usePane(entry: PaneEntry | null) {
  const id = useId();
  useSyncExternalStore(subscribe, snapshot, snapshot);
  const has = !!entry;
  const last = useRef<PaneEntry | null>(null);
  if (entry) last.current = entry;
  const going = !has && !!last.current && (open.includes(id) || leaving.has(id));
  useLayoutEffect(() => {
    if (has) add(id, entry?.permanent);
    else if (open.includes(id) && slot) leave(id);
    else drop(id);
  }, [has, id]);
  useLayoutEffect(() => () => drop(id), [id]);
  const shown = entry ?? (going ? last.current : null);
  const portal =
    shown && slot
      ? createPortal(
          <Pane
            id={id}
            entry={shown}
            leaving={going}
            top={going || open.at(-1) === id}
            nested={!going && open.length > 1 && open.at(-1) === id}
            gone={() => {
              if (!leaving.has(id)) return;
              last.current = null;
              drop(id);
            }}
          />,
          slot,
        )
      : null;
  return { portal, close: () => closers.get(id)?.() };
}

function Pane({
  id,
  entry,
  leaving: going,
  top,
  nested,
  gone,
}: {
  id: string;
  entry: PaneEntry;
  leaving: boolean;
  top: boolean;
  nested: boolean;
  gone: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef(entry);
  latest.current = entry;
  const ended = useRef(gone);
  ended.current = gone;
  const controls = useRef<ReturnType<typeof siteStandardSideSheet> | null>(null);
  useEffect(() => {
    const sheet = box.current?.querySelector<HTMLElement>('[data-side-sheet-container]');
    if (!sheet || latest.current.permanent) return;
    const made = siteStandardSideSheet(sheet, { beforeClose: () => latest.current.beforeClose?.() ?? true });
    controls.current = made;
    closers.set(id, made.close);
    return () => {
      controls.current = null;
      closers.delete(id);
    };
  }, [id]);
  const shownBefore = useRef(false);
  useEffect(() => {
    if (going || !top || !controls.current) return;
    if (shownBefore.current) {
      box.current?.querySelector<HTMLElement>('[data-side-sheet-container]')?.focus({ preventScroll: true });
      return;
    }
    shownBefore.current = true;
    const at = document.activeElement;
    const typing =
      latest.current.keepFocus && at instanceof HTMLElement && at.matches('input, textarea, select, [contenteditable]') ? at : null;
    controls.current.open(latest.current.opener ?? undefined);
    if (typing) typing.focus({ preventScroll: true });
    else if (latest.current.keepFocus) {
      const sheet = box.current?.querySelector<HTMLElement>('[data-side-sheet-container]');
      sheet
        ?.querySelector<HTMLElement>(
          '.mo-sheet__content :is(button, a[href], input, textarea, select, [tabindex]:not([tabindex="-1"])):not(:disabled)',
        )
        ?.focus({ preventScroll: true });
    }
  }, [top, going]);
  useEffect(() => {
    if (!going) return;
    const sheet = box.current?.querySelector<HTMLElement>('[data-side-sheet-container]');
    if (!sheet) return ended.current();
    sheet.inert = true;
    void siteSheetLeft(sheet).then(() => ended.current());
    return () => {
      sheet.inert = false;
    };
  }, [going]);
  return (
    <div
      ref={box}
      className={top ? 'mo-contents' : 'mo-hidden'}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && latest.current.onBlur?.()}
    >
      <SiteSideSheet
        headline={entry.headline}
        headlineId={entry.headlineId}
        closeLabel={entry.permanent ? undefined : t.common.close}
        hidden={going}
        className="mo-editor-side-sheet"
        onBack={nested ? entry.onBack : undefined}
        backLabel={entry.backLabel}
        actions={entry.actions}
      >
        <SheetBody inPane onSubmit={entry.onSubmit}>
          {entry.children}
        </SheetBody>
      </SiteSideSheet>
    </div>
  );
}

function place(el: HTMLElement | null) {
  if (el === slot) return;
  slot = el;
  queueMicrotask(publish);
}

export default function PaneHost() {
  useSyncExternalStore(subscribe, snapshot, snapshot);
  const shown = open.length > 0 || leaving.size > 0;
  useEffect(() => {
    if (!shown) return;
    document.documentElement.setAttribute('data-side-panel', '');
    const release = holdPanelOpen();
    return () => {
      document.documentElement.removeAttribute('data-side-panel');
      release();
    };
  }, [shown]);
  return <div ref={place} className="mo-contents" />;
}
