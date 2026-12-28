import { useState, type ReactElement } from 'react';
import type { Env } from './editor/shell/App';
import type { HeldRecord } from './editor/screens/files/useFileRecord';
import { leaveTo } from './editor/shell/FormFrame';
import { setTags } from './fileTags.mjs';
import { t } from './i18n';
import { MultiChoice } from './editor/components/MultiChoice';
import { SheetLink } from './editor/components/SheetLink';

export default function MediaTags({ src, held, env }: { src: string; held: HeldRecord; env: Env }): ReactElement {
  const [value, setValue] = useState<string[]>(held.record?.categories ?? []);

  function change(next: string[]) {
    setValue(next);
    held.request({
      commit: 'tags',
      apply: (record) => setTags(record, src, next),
      failed: (record) => setValue(record?.categories ?? []),
    });
  }

  return (
    <div>
      <MultiChoice
        label={t.media.tags}
        options={env.relations.categories}
        value={value}
        add={t.media.addTag}
        keep="categories"
        footer={(close) => (
          <SheetLink
            href="#new/tags"
            onClick={(e) => {
              e.preventDefault();
              close();
              leaveTo('#new/tags');
            }}
          >
            {t.media.createTag}
          </SheetLink>
        )}
        onChange={change}
      />
    </div>
  );
}
