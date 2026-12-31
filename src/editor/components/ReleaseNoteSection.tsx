import type { ReleaseNote } from '../../../lib/releaseNotes.mjs';

export function ReleaseNoteSection({ note }: { note: Extract<ReleaseNote, { kind: 'paragraph' }> }) {
  return (
    <div className="mo-editor-stack-50">
      <h4 className="mo-typescale-title-medium">{note.title}</h4>
      <p className="mo-typescale-body-large">{note.text}</p>
    </div>
  );
}
