import { t } from '../../i18n';
import type { ReleaseNote } from '../../../lib/releaseNotes.mjs';

export function ReleaseNoteLines({ lines }: { lines: ReleaseNote[] }) {
  return (
    <div className="mo-editor-stack-100">
      <h4 className="mo-typescale-title-medium">{t.cms.alsoInThisVersion}</h4>
      <ul className="mo-editor-release-list mo-typescale-body-large mo-editor-stack-50">
        {lines.map((note) => (
          <li key={note.id} className="mo-editor-wrap-anywhere">
            {note.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
