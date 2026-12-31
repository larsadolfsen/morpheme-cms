import { locale, t } from '../../i18n';
import { isParagraph, notesFor } from '../../../lib/releaseNotes.mjs';
import type { Edition, ReleaseNote } from '../../../lib/releaseNotes.mjs';
import { ReleaseNoteSection } from './ReleaseNoteSection';
import { ReleaseNoteLines } from './ReleaseNoteLines';
import { SupportingText } from '../../ui';
import { SiteDivider } from '../../themeUi';

export type VersionNotes = {
  version: string;
  text: string;
  date?: string;
  edition?: Edition;
  notes?: Record<string, ReleaseNote[]>;
};

const dayOf = (date: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));

type Paragraph = Extract<ReleaseNote, { kind: 'paragraph' }>;

function VersionEntry({ entry, photo, first }: { entry: VersionNotes; photo: boolean; first: boolean }) {
  const notes = notesFor(entry.notes, locale) ?? [];
  const paragraphs = notes.filter((note): note is Paragraph => isParagraph(note));
  const lines = notes.filter((note) => note.kind === 'line');
  const version = entry.version.split('-')[0];
  const name = entry.edition?.name ? t.library.cmsEdition(entry.edition.name, version) : t.library.cmsVersion(version);
  return (
    <section className="mo-editor-note-section">
      {!first && <SiteDivider />}
      <div className="mo-editor-flow-3">
        <div>
          <h3 className="mo-typescale-title-large">{t.cms.newIn(name)}</h3>
          {entry.date && (
            <p>
              <SupportingText medium>
                <time dateTime={entry.date}>{dayOf(entry.date)}</time>
              </SupportingText>
            </p>
          )}
        </div>
        {photo && entry.edition && (
          <img
            src={entry.edition.image}
            alt={entry.edition.place[locale] ?? entry.edition.place['en-US'] ?? entry.edition.name}
            className="mo-editor-note-image"
          />
        )}
      </div>
      {!notes.length && entry.text && <p className="mo-typescale-body-large">{entry.text}</p>}
      {paragraphs.map((note) => (
        <ReleaseNoteSection key={note.id} note={note} />
      ))}
      {lines.length > 0 && <ReleaseNoteLines lines={lines} />}
    </section>
  );
}

export function ReleaseNotes({ title, entries }: { title?: string; entries: VersionNotes[] }) {
  return (
    <article className="mo-editor-note-article">
      {title && <h2 className="mo-typescale-headline-small">{title}</h2>}
      {entries.map((entry, i) => (
        <VersionEntry key={entry.version} entry={entry} photo={entry.edition?.line !== entries[i - 1]?.edition?.line} first={i === 0} />
      ))}
    </article>
  );
}
