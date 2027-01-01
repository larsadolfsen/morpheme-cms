import type { KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { transitionDocument } from '@theme/ui/transitions';
import { destinationOf } from '../../../lib/menu.mjs';
import { moveDirection } from '../../../lib/moves.mjs';
import { menuPlaceOf, menuTreeOf } from './menuPlace';
import { collectionsFor } from '../data/settings/site';
import { atLeastNow } from '../components/atLeastNow';
import type { RepoFile } from '../data/save/github';

export type Move = 'top-level' | 'forward' | 'backward';

export function betweenDestinations(from: string, to: string, files: RepoFile[] | null, tree: ReturnType<typeof menuTreeOf>): boolean {
  const a = destinationOf(from, menuPlaceOf(from, tree, files));
  const b = destinationOf(to, menuPlaceOf(to, tree, files));
  return a !== null && b !== null && a !== b;
}

export function moveOf(from: string, to: string, files: RepoFile[] | null, back = false): Move | null {
  const tree = menuTreeOf(files);
  if (betweenDestinations(from, to, files, tree)) return 'top-level';
  if (atLeastNow('medium')) return null;
  const lists = collectionsFor(files ?? []).flatMap((c) => (c.kind === 'markdown' ? [{ id: c.id, folder: c.folder }] : []));
  const inSettings = (route: string) => !!menuPlaceOf(route, tree, files).settings;
  return moveDirection(from, to, { lists, inSettings }, back);
}

export function moveScreen(from: string, to: string, files: RepoFile[] | null, back: boolean, update: (move: Move | null) => void): void {
  const move = moveOf(from, to, files, back);
  if (!move) return update(null);
  transitionDocument(move, () => flushSync(() => update(move)))?.finished.catch(() => {});
}

const TAB_WAIT = 300;
let arrive: (() => void) | null = null;

export function moveTab<T extends string>(values: T[], from: T, to: T, change: (to: T) => void): void {
  const a = values.indexOf(from);
  const b = values.indexOf(to);
  if (a < 0 || b < 0 || a === b) return change(to);
  const update = () =>
    new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(timer);
        if (arrive === done) arrive = null;
        resolve();
      };
      const timer = setTimeout(done, TAB_WAIT);
      arrive = done;
      change(to);
    });
  transitionDocument(b > a ? 'tab-next' : 'tab-previous', update)?.finished.catch(() => {});
}

export function tabKeys<T extends string>(values: T[], value: T, change: (to: T) => void, slow?: boolean) {
  return (e: KeyboardEvent<HTMLElement>) => {
    const focused = (e.target as HTMLElement).dataset.tab as T;
    const at = values.indexOf(slow ? focused : value);
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: values.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = values[(to + values.length) % values.length];
    if (!slow) change(next);
    e.currentTarget.querySelector<HTMLElement>(`[data-tab="${next}"]`)?.focus();
  };
}

export function tabArrived(): void {
  arrive?.();
}
