import { useEffect, useState } from 'react';
import { config } from '@site/config';
import { deleteAutosave, loadAutosave } from '../save/autosave.mjs';
import { isListDraftPath } from '../../../../lib/autosave.mjs';
import { draftText, LIST_DRAFT_ID, parseDraft, pendingChanges } from '../../../../lib/ownListDraft.mjs';
import { DEFINITION_FILE, parseDefinition } from '../../../../lib/ownList.mjs';
import type { RepoFile } from '../save/github';

export type KeptState = 'saving' | 'saved' | 'notSaved';
type Draft = { definition: string; without: string[] };

const drafts = new Map<string, Draft>();
const kept = new Map<string, KeptState>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((fn) => fn());
const KEEP_AFTER = 1500;

export const definitionPath = (id: string) => `${config.folders.data}/${id}/${DEFINITION_FILE}`;
const folderOf = (id: string) => `${config.folders.data}/${id}`;

export const listDraftOf = (id: string) => drafts.get(id);
export const listDraftIds = () => [...drafts.keys()];

export function editListDraft(id: string, definition: string, without: string[] = drafts.get(id)?.without ?? []) {
  drafts.set(id, { definition, without });
  kept.set(id, 'saving');
  clearTimeout(timers.get(id));
  const text = draftText({ definition, without });
  timers.set(
    id,
    setTimeout(async () => {
      timers.delete(id);
      if (!drafts.has(id)) return;
      kept.set(id, await keepListDraft(id, text));
      changed();
    }, KEEP_AFTER),
  );
  changed();
}

export function discardListDraft(id: string) {
  clearTimeout(timers.get(id));
  timers.delete(id);
  kept.delete(id);
  if (!drafts.delete(id)) return;
  void dropKeptListDraft(id);
  changed();
}

function restoreListDraft(id: string, text: string) {
  const draft = parseDraft(text);
  if (!draft || drafts.has(id)) return;
  drafts.set(id, draft);
  kept.set(id, 'saved');
  changed();
}

export function useListDrafts() {
  const [, tick] = useState(0);
  useEffect(() => {
    const fn = () => tick((n) => n + 1);
    listeners.add(fn);
    return () => void listeners.delete(fn);
  }, []);
  return [...drafts.entries()].map(([id, d]) => ({
    id,
    label: parseDefinition(d.definition).definition?.label ?? id,
    state: kept.get(id) ?? ('saving' as KeptState),
  }));
}

export function withListDrafts(files: RepoFile[]): RepoFile[] {
  if (!drafts.size) return files;
  const paths = new Set([...drafts.keys()].map(definitionPath));
  return [
    ...files.filter((f) => !paths.has(f.path)),
    ...[...drafts.entries()].map(([id, d]) => ({
      path: definitionPath(id),
      oid: files.find((f) => f.path === definitionPath(id))?.oid ?? '',
      text: d.definition,
    })),
  ];
}

export function pendingOf(id: string, files: RepoFile[]) {
  const draft = drafts.get(id);
  return draft
    ? (pendingChanges({ path: definitionPath(id), folder: folderOf(id), draft, files }) as {
        path: string;
        content: string;
        oid: string | null;
      }[])
    : [];
}

export function settleListDrafts(files: RepoFile[]) {
  for (const [id, d] of [...drafts]) {
    if (d.without.length) continue;
    if (files.find((f) => f.path === definitionPath(id))?.text === d.definition) discardListDraft(id);
  }
}

async function keepListDraft(id: string, text: string): Promise<KeptState> {
  try {
    const res = await fetch('/api/autosave', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ path: definitionPath(id), id: LIST_DRAFT_ID, text }),
      cache: 'no-store',
    });
    return res.ok ? 'saved' : 'notSaved';
  } catch {
    return 'notSaved';
  }
}

const dropKeptListDraft = (id: string) => deleteAutosave(definitionPath(id), LIST_DRAFT_ID);

export async function restoreKeptLists() {
  try {
    const res = await fetch('/api/autosave', { cache: 'no-store' });
    if (!res.ok) return;
    const { drafts: all } = (await res.json()) as { drafts?: { path: string; id: string }[] };
    const prefix = `${config.folders.data}/`;
    for (const d of all ?? []) {
      if (
        d.id !== LIST_DRAFT_ID ||
        !isListDraftPath(d.path) ||
        !d.path.startsWith(prefix) ||
        d.path.split('/').length !== prefix.split('/').length + 1
      )
        continue;
      const id = d.path.slice(prefix.length, -`/${DEFINITION_FILE}`.length);
      if (drafts.has(id)) continue;
      const stored = await loadAutosave(d.path, LIST_DRAFT_ID);
      if (stored?.text) restoreListDraft(id, stored.text);
    }
  } catch {}
}
