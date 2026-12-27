import { useState, type ReactElement, type ChangeEvent } from 'react';
import type { HeldRecord } from '../../screens/files/useFileRecord';
import { withAltText, type FileRecord } from '../../../fileTags.mjs';
import { isUploadPath } from '../../../../lib/storage/pagePaths.mjs';
import { t } from '../../../i18n';
import Switch from '@theme/ui/Switch';
import TextField from '@theme/ui/TextField';

type Values = { alt: string; decorative: boolean; caption: string };

const valuesOf = (record?: FileRecord): Values => ({
  alt: record?.alt ?? '',
  decorative: !!record?.decorative,
  caption: record?.caption ?? '',
});

export default function MediaAlt({ src, held }: { src: string; held: HeldRecord }): ReactElement {
  const [values, setValues] = useState<Values>(() => valuesOf(held.record));

  const request = (next: Values) =>
    held.request({
      commit: 'alt',
      apply: (record) => withAltText(record, src, next),
      failed: (record) => setValues(valuesOf(record)),
    });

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
