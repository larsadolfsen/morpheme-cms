import { useRef, useState, type ReactElement, type ChangeEvent } from 'react';
import { config } from '@site/editor';
import type { Env } from '../../shell/App';
import { kindAndName, savedText } from '../../data/save/deploy';
import { kindOf } from '../preview/FileView';
import { recordFor, recordsIn, writeRecords, type StoredRecord } from '../../../fileRecords.mjs';
import { withAltText } from '../../../fileTags.mjs';
import type { RepoFile } from '../../data/save/github';
import { isUploadPath } from '../../../../lib/storage/pagePaths.mjs';
import { siteT, t } from '../../../i18n';
import Switch from '@theme/ui/Switch';
import TextField from '@theme/ui/TextField';

const fileName = (src: string) => src.split('/').pop() ?? '';

type Values = { alt: string; decorative: boolean; caption: string };

export default function MediaAlt({ src, files, env }: { src: string; files: RepoFile[]; env: Env }): ReactElement {
  const stored = useRef<StoredRecord | undefined>(recordFor(recordsIn(files, config.fileRecords), src));
  const valuesOf = (record?: StoredRecord['record']): Values => ({
    alt: record?.alt ?? '',
    decorative: !!record?.decorative,
    caption: record?.caption ?? '',
  });
  const [values, setValues] = useState<Values>(() => valuesOf(stored.current?.record));
  const running = useRef(false);
  const waiting = useRef<Values | null>(null);

  async function save(next: Values) {
    const record = withAltText(stored.current?.record, src, next);
    const [change] = writeRecords(stored.current ? [stored.current] : [], config.fileRecords, [{ src, next: record }]);
    if (!change) return;
    const word = t.media.kinds[kindOf(src)].word;
    const text = t.app.changes.edited(kindAndName(word, fileName(src)));
    const oids = await env.commit(siteT.media.commit.alt(siteT.media.kinds[kindOf(src)].word, fileName(src)), [change], text);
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
    while (waiting.current) {
      const next = waiting.current;
      waiting.current = null;
      try {
        await save(next);
      } catch (e) {
        waiting.current = null;
        setValues(valuesOf(stored.current?.record));
        env.notify({ text: t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
      }
    }
    running.current = false;
  }

  function request(next: Values) {
    waiting.current = next;
    if (!running.current) void drain();
  }

  return (
    <div className="mo-editor-fields">
      <TextField
        label={t.media.alt}
        supporting={t.media.altHint}
        value={values.alt}
        autoComplete="off"
        disabled={values.decorative}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setValues({ ...values, alt: e.target.value })}
        onBlur={() => request(values)}
      />
      <Switch
        label={t.media.decorative}
        supporting={t.media.decorativeHint}
        icons="both"
        checked={values.decorative}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          const next = { ...values, decorative: e.target.checked };
          setValues(next);
          request(next);
        }}
      />
      {!isUploadPath(`public${src}`) && (
        <TextField
          label={t.media.caption}
          value={values.caption}
          autoComplete="off"
          onChange={(e: ChangeEvent<HTMLInputElement>) => setValues({ ...values, caption: e.target.value })}
          onBlur={() => request(values)}
        />
      )}
    </div>
  );
}
