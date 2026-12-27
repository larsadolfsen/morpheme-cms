import { useRef } from 'react';
import { config } from '@site/editor';
import type { Env } from '../../shell/App';
import { kindAndName, savedText } from '../../data/save/deploy';
import { kindOf } from '../../blocks/preview/FileView';
import { recordFor, recordsIn, writeRecords, type StoredRecord } from '../../../fileRecords.mjs';
import type { FileRecord } from '../../../fileTags.mjs';
import type { RepoFile } from '../../data/save/github';
import { siteT, t } from '../../../i18n';

type Edit = { apply: (record: FileRecord | undefined) => FileRecord; commit: 'alt' | 'tags'; failed: (record?: FileRecord) => void };

export type HeldRecord = { record: FileRecord | undefined; request: (edit: Edit) => void };

const fileName = (src: string) => src.split('/').pop() ?? '';

/** The record of a file, saved by every field that edits it: one save at a time, each on top of the one before it. */
export function useFileRecord(src: string, files: RepoFile[], env: Env): HeldRecord {
  const stored = useRef<StoredRecord | undefined>(recordFor(recordsIn(files, config.fileRecords), src));
  const running = useRef(false);
  const waiting = useRef(new Map<Edit['commit'], Edit>());

  async function save({ apply, commit }: Edit) {
    const record = apply(stored.current?.record);
    const [change] = writeRecords(stored.current ? [stored.current] : [], config.fileRecords, [{ src, next: record }]);
    if (!change) return;
    const kind = kindOf(src);
    const text = t.app.changes.edited(kindAndName(t.media.kinds[kind].word, fileName(src)));
    const oids = await env.commit(siteT.media.commit[commit](siteT.media.kinds[kind].word, fileName(src)), [change], text);
    if (change.content === null) {
      stored.current = undefined;
      env.forget([change.path]);
    } else {
      stored.current = { path: change.path, oid: oids[change.path], record };
      env.onSaved({ path: change.path, oid: oids[change.path], text: change.content });
    }
    env.notify({ text: savedText(text), kind: 'saved' });
  }

  async function drain() {
    running.current = true;
    for (const [name, edit] of waiting.current) {
      waiting.current.delete(name);
      try {
        await save(edit);
      } catch (e) {
        waiting.current.delete(name);
        edit.failed(stored.current?.record);
        env.notify({ text: t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
      }
    }
    running.current = false;
  }

  return {
    record: stored.current?.record,
    request(edit) {
      waiting.current.set(edit.commit, edit);
      if (!running.current) void drain();
    },
  };
}
