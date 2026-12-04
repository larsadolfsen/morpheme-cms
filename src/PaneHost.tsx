// The editor's one pane: the theme's standard side sheet (SiteSideSheet, kind 'standard') beside the page from medium (600 dp), where what
// is shown is fed in (owner, 15 Nov 2026: settings are a pane, not a dialog; docs/superpowers/specs/2026-11-15-section-settings-pane.md).
// This is editor state only: the markup and the look are the theme's side sheet and `.mo-editor-side-sheet` (editor.css), as BlockDialog's own
// slot had them. <PaneHost /> in App.tsx is the place (an empty slot). A screen feeds its content with usePane(entry) on each render (entry
// null: nothing) and puts the returned `portal` in what it renders: the content is drawn into the slot with a portal, so it stays in the screen's own React
// context (the form's fields, for one). The pane fed last is shown (one opened from inside another is on top of it; when it goes, the first
// shows again). While one is open the root has [data-side-panel] (the page makes room for it) and setPanelOpen(true) (sidePanel.ts). The
// theme's standardSideSheet() opens it (the pane itself has the focus, no control shows a ring) and asks `beforeClose` before the close button
// or Escape closes it. A pane that goes slides out first (the theme's side-sheet.css): close() takes effect at once (the focus is back, nothing waits), and
// the pane is drawn, leaving and taking no input, until its exit has ended (siteSheetLeft). Exposes PaneHost, usePane, type PaneEntry.
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { SiteSideSheet, siteSheetLeft, siteStandardSideSheet } from './themeUi';
import { setPanelOpen } from './sidePanel';
import { t } from './i18n';

export type PaneEntry = {
  headline: string;
  /** The id of the headline, which names the pane (aria-labelledby). */
  headlineId: string;
  /** Buttons at the bottom, none when the pane changes what it shows at once. */
  actions?: ReactNode;
  children: ReactNode;
  /** Asked before the close button or Escape closes the pane; false keeps it open. */
  beforeClose?: () => boolean | Promise<boolean>;
  /** What had the focus before, which has it back when the pane closes. */
  opener?: HTMLElement | null;
  /** The cursor stays where it is when the pane opens (the settings of a row beside the row being typed in). */
  keepFocus?: boolean;
  /** The focus leaves the pane. */
  onBlur?: () => void;
  /** A back icon button before the headline, for a pane opened from inside another: it shows the other again (the theme's SideSheet
   * `onBack`); `backLabel` names it. */
  onBack?: () => void;
  backLabel?: string;
};

// The slot, the ids of the panes that are open (the last is on top) and how to close each: outside React, so every screen sees the same.
let slot: HTMLElement | null = null;
let open: string[] = [];
const closers = new Map<string, () => void>();
// The panes that are sliding out: the page keeps the room for them until they have gone.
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

function add(id: string) {
  // Fed again while it slides out: it is open again.
  leaving.delete(id);
  if (open.includes(id)) return;
  open = [...open, id];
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
/** The pane is no longer fed: it is not one of the open ones (the one below shows again) but stays drawn until its exit has ended. */
function leave(id: string) {
  if (!open.includes(id)) return;
  leaving.add(id);
  open = open.filter((o) => o !== id);
  publish();
}

/** Feeds the pane (entry) or takes it away (null). Call it on every render with what is to be shown now, and put the returned `portal` in what the
 * component renders. close() hides the pane (the focus goes back to its opener, at once); the caller then stops feeding it, and the pane slides out
 * with what it showed last. A pane on top of another (opened from inside it) shows its `onBack`, as a back icon button. */
export function usePane(entry: PaneEntry | null) {
  const id = useId();
  useSyncExternalStore(subscribe, snapshot, snapshot);
  const has = !!entry;
  // What was shown last, which a pane that is leaving still draws. It is leaving from the render that stops feeding it until its exit has ended.
  const last = useRef<PaneEntry | null>(null);
  if (entry) last.current = entry;
  const going = !has && !!last.current && (open.includes(id) || leaving.has(id));
  useLayoutEffect(() => {
    if (has) add(id);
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
  // The theme's controls, made once for this pane.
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
  // It opens (and has the focus) once it is the one shown: not before, as a pane that is not shown cannot take the focus. One shown again
  // (the pane opened from inside it has gone) takes the focus back.
  const shownBefore = useRef(false);
  useEffect(() => {
    if (going || !top || !controls.current) return;
    if (shownBefore.current) {
      box.current?.querySelector<HTMLElement>('[data-side-sheet-container]')?.focus({ preventScroll: true });
      return;
    }
    shownBefore.current = true;
    // The settings of a row are beside the row being typed in: the cursor stays where it is. Only a text field keeps it: opened from a button
    // (an item's media or icon), by keyboard or not, the focus goes into the pane, to its first control, so Escape there closes it and the
    // focus goes back to the button (M3 Side sheets, Accessibility).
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
  // Its exit: the sheet slides out (hidden, below) and takes no input; the pane is gone when that has ended. Nothing else waits for it.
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
        closeLabel={t.common.close}
        hidden={going}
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

// Known to the screens as soon as it is in the page: they draw into it from the next render. A stable function, so React does not take the
// slot away and give it back on every render.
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
    setPanelOpen(true);
    return () => {
      document.documentElement.removeAttribute('data-side-panel');
      setPanelOpen(false);
    };
  }, [shown]);
  return <div ref={place} className="mo-contents" />;
}
