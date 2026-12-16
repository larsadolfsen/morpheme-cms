import { useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { SiteSideSheet, siteStandardSideSheet } from './themeUi';
import { setPanelOpen } from './sidePanel';
import { t } from './i18n';

export type PaneEntry = {
  headline: string;
  headlineId: string;
  actions?: ReactNode;
  children: ReactNode;
  beforeClose?: () => boolean | Promise<boolean>;
  opener?: HTMLElement | null;
  keepFocus?: boolean;
  onBlur?: () => void;
  onBack?: () => void;
  backLabel?: string;
};

let slot: HTMLElement | null = null;
let open: string[] = [];
const closers = new Map<string, () => Promise<void>>();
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

function add(id: string) {
  if (open.includes(id)) return;
  open = [...open, id];
  publish();
}
function drop(id: string) {
  if (!open.includes(id)) return;
  open = open.filter((o) => o !== id);
  closers.delete(id);
  publish();
}

export function usePane(entry: PaneEntry | null) {
  const id = useId();
  useSyncExternalStore(subscribe, snapshot, snapshot);
  const has = !!entry;
  useLayoutEffect(() => {
    if (has) add(id);
    else drop(id);
  }, [has, id]);
  useLayoutEffect(() => () => drop(id), [id]);
  const portal =
    entry && slot
      ? createPortal(<Pane id={id} entry={entry} top={open.at(-1) === id} nested={open.length > 1 && open.at(-1) === id} />, slot)
      : null;
  return { portal, close: () => closers.get(id)?.() ?? Promise.resolve() };
}

function Pane({ id, entry, top, nested }: { id: string; entry: PaneEntry; top: boolean; nested: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef(entry);
  latest.current = entry;
  const controls = useRef<ReturnType<typeof siteStandardSideSheet> | null>(null);
  useEffect(() => {
    const sheet = box.current?.querySelector<HTMLElement>('[data-side-sheet-container]');
    if (!sheet) return;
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
    if (!top || !controls.current) return;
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
  }, [top]);
  return (
    <div
      ref={box}
      className={top ? 'mo-contents' : 'mo-hidden'}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && latest.current.onBlur?.()}
    >
      <SiteSideSheet
        headline={entry.headline}
        headlineId={entry.headlineId}
        closeLabel={t.common.close}
        className="mo-editor-side-sheet"
        onBack={nested ? entry.onBack : undefined}
        backLabel={entry.backLabel}
        actions={entry.actions}
      >
        {entry.children}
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
  const shown = open.length > 0;
  useEffect(() => {
    if (!shown) return;
    document.documentElement.setAttribute('data-side-panel', '');
    setPanelOpen(true);
    return () => {
      document.documentElement.removeAttribute('data-side-panel');
      setPanelOpen(false);
    };
  }, [shown]);
  return <div ref={place} className="mo-contents" />;
}
