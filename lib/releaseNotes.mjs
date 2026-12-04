// Pure helpers for release notes: checks pending notes (paragraphs with title and text, lines with text, no screenshots), groups them per version and locale,
// picks a locale's notes and those new since a version, builds the notes of the running minor line from the package files and reads a version's notes and screenshots from its tar.
// Also builds the Worker's screenshot address and KV key, parses the address and adds the address to a version's paragraphs.
// Exposes MARKS, markCounts, markProblems, problemsOf, changesetProblems, released, imagePath, notesFor, notesSince, notesOfVersion, bundledNotes, staleImageDirs, notesFromTar, imageUrl, imageKey,
// parseImagePath, withImageUrls, editionOf, testVersionDate, changelogSections, minorOf and versionLines. Depends on ./cms-version.mjs and ./changelog.mjs; no node: imports.
import { compareVersions } from './cms-version.mjs';
import { bytesFromTar, fileFromTar } from './changelog.mjs';

/** @typedef {'feature' | 'improvement'} ReleaseMark  feature: something new (a capability or a part); improvement: something made better (faster, fixed, tidier, safer; a bug fix is an improvement) */
/** @typedef {{ id: string, kind: 'paragraph', mark: ReleaseMark, title: string, text: string, image?: string } | { id: string, kind: 'line', mark: ReleaseMark, text: string }} ReleaseNote */
/** @typedef {{ version: string, date?: string, notes: ReleaseNote[] }} ReleasedNotes  date: the day it was released (YYYY-MM-DD) */
/** @typedef {{ note: object, imageBytes: number | null }} PendingEntry  imageBytes: size of a leftover <id>.webp in bytes, null when there is none (the normal case) */
/** @typedef {Record<string, Record<string, PendingEntry>>} Pending  locale -> id -> entry */

/** The locales every pending note must exist in. */
const LOCALES = ['en-US', 'da-DK'];

/** The kinds of note. */
const KINDS = ['paragraph', 'line'];

/** The marks of a note: what the start screen's card counts. */
export const MARKS = ['feature', 'improvement'];

/**
 * How many features and how many improvements `notes` have. A note without a valid mark counts as an improvement (the
 * lines of the changelog, from before the marks, have none of their own).
 * @param {{ mark?: string }[]} notes
 * @returns {{ features: number, improvements: number }}
 */
export function markCounts(notes) {
  const features = notes.filter((note) => note?.mark === 'feature').length;
  return { features, improvements: notes.length - features };
}

/** Whether a note is a paragraph (not a line). */
export const isParagraph = (note) => note?.kind === 'paragraph';

const pathOf = (locale, id) => `release-notes/i18n/${locale}/pending/${id}.json`;
const isFilled = (value) => typeof value === 'string' && value.trim() !== '';

/**
 * The problems of one pending note: its id, its kind, its text, for a paragraph its title, and a leftover screenshot.
 * @param {string} locale
 * @param {string} id
 * @param {PendingEntry} entry
 * @returns {string[]}
 */
function entryProblems(locale, id, { note, imageBytes }) {
  const path = pathOf(locale, id);
  const fields = note ?? {};
  const problems = [];
  if (fields.id !== id) problems.push(`${path}: id "${fields.id}" does not match the file name`);
  if (!KINDS.includes(fields.kind)) return [...problems, `${path}: kind must be "paragraph" or "line"`];
  if (!MARKS.includes(fields.mark))
    problems.push(
      `${path}: add "mark": "feature" (something new) or "improvement" (better, faster, fixed) after "kind" (see .claude/skills/release-notes/SKILL.md)`,
    );
  if (!isFilled(fields.text)) problems.push(`${path}: text is empty`);
  if (fields.kind === 'paragraph' && !isFilled(fields.title)) problems.push(`${path}: title is empty`);
  // Notes are written like 0.14.0: no screenshots. A leftover file is reported so it gets deleted.
  if (imageBytes !== null)
    problems.push(`${pathOf(locale, id).replace(/\.json$/, '.webp')}: delete this screenshot, release notes have none`);
  return problems;
}

/**
 * The problems in the pending notes: a note missing in a locale, a kind that differs between locales, and each problem of
 * entryProblems. Names the file and the locale of each problem.
 * @param {Pending} pending
 * @returns {string[]} empty when all good
 */
export function problemsOf(pending) {
  const problems = [];
  const locales = [...new Set([...LOCALES, ...Object.keys(pending)])];
  const ids = [...new Set(locales.flatMap((locale) => Object.keys(pending[locale] ?? {})))];
  for (const id of ids) {
    const kinds = new Set();
    const marks = new Set();
    for (const locale of locales) {
      const entry = pending[locale]?.[id];
      if (!entry) {
        problems.push(`${pathOf(locale, id)} is missing`);
        continue;
      }
      problems.push(...entryProblems(locale, id, entry));
      kinds.add(entry.note?.kind);
      marks.add(entry.note?.mark);
    }
    if (kinds.size > 1) problems.push(`${id}: kind differs between locales`);
    if (marks.size > 1) problems.push(`${id}: mark differs between locales`);
  }
  return problems;
}

/** The minimum number of words in the reason of a `release-note: none: <reason>` line. */
const REASON_WORDS = 3;

/** The line of a changeset's body that says why the change has no note of its own. */
const NOTE_LINE = /^[ \t]*<!--[ \t]*release-note:[ \t]*(.*?)[ \t]*-->[ \t]*$/m;

/**
 * Splits a changeset into the package lines of its front matter and its body.
 * @param {string} text
 * @returns {{ packages: string[], body: string }}
 */
function splitChangeset(text) {
  const match = /^---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)([\s\S]*)$/m.exec(text.replace(/^\uFEFF/, ''));
  if (!match || match.index !== 0) return { packages: [], body: text };
  return { packages: match[1].split(/\r?\n/).filter((row) => row.trim() !== ''), body: match[2] };
}

/**
 * The problems of the changesets against the pending notes: a changeset that names a package (a non-empty one) passes only when
 * it has its own note in every locale (`pending/<file name without .md>.json`), or a line `<!-- release-note: <id> -->` whose
 * note exists in every locale (one note covers several changes), or a line `<!-- release-note: none: <reason> -->` with a reason of
 * at least three words (a change no site owner sees). An empty changeset (no package) is skipped.
 * @param {{ file: string, text: string }[]} changesets file: the path shown in a problem (`.changeset/<id>.md`); text: the whole file
 * @param {Pending} pending
 * @returns {string[]} one line per changeset with a problem; empty when all good
 */
export function changesetProblems(changesets, pending) {
  const hasNote = (id) => LOCALES.every((locale) => Boolean(pending[locale]?.[id]));
  const ways = `add release-notes/i18n/en-US/pending/<id>.json and da-DK/pending/<id>.json (<id> is the file name without .md), or a line <!-- release-note: <other-id> --> when a note of both locales already covers it, or <!-- release-note: none: <reason of at least ${REASON_WORDS} words> --> for a change no site owner sees (skills changesets and release-notes)`;
  const problems = [];
  for (const { file, text } of changesets) {
    const { packages, body } = splitChangeset(text);
    if (packages.length === 0) continue;
    const id = file.replace(/^.*\//, '').replace(/\.md$/, '');
    const said = NOTE_LINE.exec(body)?.[1];
    if (said === undefined) {
      if (!hasNote(id)) problems.push(`${file}: no release note in both locales and no release-note line; ${ways}`);
      continue;
    }
    const none = /^none(?::|$)/.exec(said);
    if (none) {
      const reason = said.slice(none[0].length).trim();
      if (reason.split(/\s+/).filter(Boolean).length < REASON_WORDS)
        problems.push(
          `${file}: "release-note: none" needs a reason of at least ${REASON_WORDS} words, as in <!-- release-note: none: CLI internals, no site change -->`,
        );
    } else if (!hasNote(said))
      problems.push(`${file}: release-note names "${said}", which has no note in release-notes/i18n/en-US/pending/ and da-DK/pending/`);
  }
  return problems;
}

/** Danish letters (ae-ligature, o-slash, a-ring) sort after z, in that order; case-insensitive; everything else by code point. */
const sortKey = (text) =>
  String(text ?? '')
    .toLowerCase()
    .replace(/\u00e6/g, '{1')
    .replace(/\u00f8/g, '{2')
    .replace(/\u00e5/g, '{3');

/** Compares two texts in the release notes' alphabet (see sortKey). */
export const compareText = (a, b) => (sortKey(a) < sortKey(b) ? -1 : sortKey(a) > sortKey(b) ? 1 : 0);

/**
 * A locale's notes in the order of a version's notes: the paragraphs by title, then the lines by text, each in the
 * locale's own alphabet (the Danish letters ae-ligature, o-slash, a-ring after z; case-insensitive). Ties keep their order. Does not change `notes`.
 * @param {ReleaseNote[]} notes
 * @returns {ReleaseNote[]}
 */
export function sortedNotes(notes) {
  const sorted = (list, field) => [...list].sort((a, b) => compareText(a[field], b[field]));
  return [
    ...sorted(notes.filter(isParagraph), 'title'),
    ...sorted(
      notes.filter((note) => !isParagraph(note)),
      'text',
    ),
  ];
}

/**
 * The problems of a version's notes file: notes that are not in the order of sortedNotes.
 * @param {string} path the file, for the message
 * @param {ReleaseNote[]} notes
 * @returns {string[]}
 */
export function orderProblems(path, notes) {
  const want = sortedNotes(notes);
  const at = notes.findIndex((note, i) => note !== want[i]);
  return at === -1
    ? []
    : [`${path}: notes are not in alphabetical order (paragraphs by title, then lines by text); first wrong: "${notes[at].id}"`];
}

/**
 * The problems of the notes of released versions: a note without a valid mark, and a note whose mark differs between locales.
 * @param {Record<string, Record<string, ReleaseNote[]>>} versions version -> locale -> its notes (the version's files)
 * @returns {string[]}
 */
export function markProblems(versions) {
  const problems = [];
  for (const [version, byLocale] of Object.entries(versions)) {
    const marks = {};
    for (const [locale, notes] of Object.entries(byLocale)) {
      for (const note of notes) {
        if (!MARKS.includes(note?.mark))
          problems.push(
            `release-notes/i18n/${locale}/${version}.json: "${note?.id}" has no valid mark: add "mark": "feature" or "improvement" (see .claude/skills/release-notes/SKILL.md)`,
          );
        (marks[note?.id] ??= new Set()).add(note?.mark);
      }
    }
    for (const [id, set] of Object.entries(marks))
      if (set.size > 1) problems.push(`${version}: "${id}" has a different mark in the locales`);
  }
  return problems;
}

/**
 * The pending notes of each locale as one release of `version`: the notes as they are in their files, in the order of sortedNotes (alphabetical per locale), and the
 * ids of the paragraphs that have a screenshot. A locale without notes is left out.
 * @param {Pending} pending
 * @param {string} version
 * @param {string} [date] the day it is released (YYYY-MM-DD)
 * @returns {Record<string, { file: ReleasedNotes, images: string[] }>}
 */
export function released(pending, version, date) {
  const result = {};
  for (const [locale, entries] of Object.entries(pending)) {
    const ids = Object.keys(entries).sort();
    if (ids.length === 0) continue;
    result[locale] = {
      file: { version, ...(date ? { date } : {}), notes: sortedNotes(ids.map((id) => entries[id].note)) },
      images: ids.filter((id) => entries[id].note.kind === 'paragraph' && entries[id].imageBytes != null),
    };
  }
  return result;
}

/**
 * The repository path of a released screenshot.
 * @param {string} version
 * @param {string} locale
 * @param {string} id
 * @returns {string}
 */
export function imagePath(version, locale, id) {
  return `release-notes/i18n/${locale}/${version}/${id}.webp`;
}

/**
 * The notes for a locale, else the en-US notes, else undefined.
 * @param {Record<string, ReleaseNote[]> | undefined} notes
 * @param {string} locale
 * @returns {ReleaseNote[] | undefined}
 */
export function notesFor(notes, locale) {
  return notes?.[locale] ?? notes?.['en-US'];
}

const PLAIN = /^\d+\.\d+\.\d+$/;
/** A version without its pre-release (0.14.3-next-20261107145215 → 0.14.3). */
const baseOf = (version) => String(version ?? '').split('-')[0];

/**
 * The day a test version was made, from its snapshot id (0.14.3-next-20261107145215 → 2026-11-07); undefined for another
 * version.
 * @param {string} version
 * @returns {string | undefined}
 */
export function testVersionDate(version) {
  const m = /-next-(\d{4})(\d{2})(\d{2})\d*$/.exec(String(version ?? ''));
  return m ? `${m[1]}-${m[2]}-${m[3]}` : undefined;
}

/**
 * The notes that are new since `from` (the version seen last), in `locale` (else English): those of the entries newer than
 * it, the newest version first, its paragraphs before its lines. A test version (0.14.1-next.2) has not had the notes of its
 * own version yet. An entry of a test version (its merged, not yet released notes) counts as its version without the
 * pre-release. Nothing when `from` is not a version.
 * @param {{ version: string, notes?: Record<string, ReleaseNote[]> }[]} entries
 * @param {string | undefined} from
 * @param {string} locale
 * @returns {ReleaseNote[]}
 */
export function notesSince(entries, from, locale) {
  const [base, pre] = String(from ?? '').split('-');
  if (!PLAIN.test(base)) return [];
  const notes = entries
    .filter((entry) => PLAIN.test(baseOf(entry.version)) && compareVersions(baseOf(entry.version), base) >= (pre === undefined ? 1 : 0))
    .sort((a, b) => compareVersions(baseOf(b.version), baseOf(a.version)))
    .flatMap((entry) => notesFor(entry.notes, locale) ?? []);
  return [...notes.filter(isParagraph), ...notes.filter((note) => note.kind === 'line')];
}
/**
 * The notes of one version only (the start screen's update card names that version in its headline), in `locale` (else
 * English), its paragraphs before its lines. An entry of a test version counts as its version without the pre-release.
 * Nothing when `version` is not a version.
 * @param {{ version: string, notes?: Record<string, ReleaseNote[]> }[]} entries
 * @param {string | undefined} version
 * @param {string} locale
 * @returns {ReleaseNote[]}
 */
export function notesOfVersion(entries, version, locale) {
  const base = baseOf(version);
  if (!PLAIN.test(base)) return [];
  const notes = entries.filter((entry) => baseOf(entry.version) === base).flatMap((entry) => notesFor(entry.notes, locale) ?? []);
  return [...notes.filter(isParagraph), ...notes.filter((note) => note.kind === 'line')];
}
/**
 * The changelog's versions (CHANGELOG.md, as Changesets writes it), each with its changes as lines: a bullet's text
 * without its commit ("- 3fbb65f: The start screen …" → "The start screen …", its id the commit) and code marks, with the
 * lines it runs on to. Newest first; a version that is not x.y.z is left out.
 * @param {string} changelog
 * @returns {{ version: string, lines: ReleaseNote[] }[]}
 */
export function changelogSections(changelog) {
  // Markdown's code marks are not shown: the page writes plain text.
  const plain = (text) => text.replace(/`([^`]*)`/g, '$1').trim();
  const sections = [];
  let current = null;
  let last = null;
  for (const raw of String(changelog ?? '').split(/\r?\n/)) {
    if (raw.startsWith('## ')) {
      const version = raw.slice(3).trim();
      current = PLAIN.test(version) ? { version, lines: [] } : null;
      if (current) sections.push(current);
      last = null;
    } else if (current && /^- /.test(raw)) {
      const m = /^- (?:([0-9a-f]{7,40}): )?(.*)$/.exec(raw);
      last = { id: `${current.version}-${m[1] ?? current.lines.length}`, kind: 'line', mark: 'improvement', text: plain(m[2]) };
      current.lines.push(last);
    } else if (last && /^\s+\S/.test(raw)) {
      last.text = `${last.text} ${plain(raw)}`;
    } else if (raw.trim() === '' || raw.startsWith('#')) {
      last = null;
    }
  }
  return sections.sort((a, b) => compareVersions(b.version, a.version));
}

const sameMinor = (a, b) => a.split('.').slice(0, 2).join('.') === b.split('.').slice(0, 2).join('.');

/**
 * The notes of every released version up to `version`, from the files the package carries
 * (release-notes/i18n/<locale>/<version>.json), and before them from its changelog, newest first. A paragraph gets the address
 * of its screenshot (<locale>/<version>/<id>.webp) when that file exists. Newer versions and versions without notes are left out.
 * A test version (0.14.2-next.0, the npm tag next) has not had the notes of its own version yet: the line up to the one before,
 * then, first, its merged notes (`pending`). Each released version has the day it was released (its file's `date`).
 * It runs as the editor loads (bundledNotes.ts), so it never throws: nothing when `version` is not a version.
 * @param {Record<string, ReleasedNotes>} files path -> parsed notes file, e.g. '../release-notes/i18n/en-US/0.14.0.json'
 * @param {Record<string, string>} images path -> address, e.g. '../release-notes/i18n/en-US/0.14.0/<id>.webp'
 * @param {string} version the running version
 * @param {Record<string, ReleaseNote>} [pending] path -> a note not released yet, e.g. '../release-notes/i18n/en-US/pending/<id>.json':
 *   on a test version, the notes merged since the last release, as the first entry, under the running version, dated by
 *   its snapshot id (testVersionDate); a paragraph's screenshot <locale>/pending/<id>.webp
 * @param {string} [changelog] the package's CHANGELOG.md: the versions without a notes file (those before the notes),
 *   with their changes as lines, in English (changelogSections)
 * @returns {{ version: string, text: string, date?: string, notes: Record<string, ReleaseNote[]> }[]}
 */
export function bundledNotes(files, images, version, pending = {}, changelog = '') {
  const [base, pre] = String(version ?? '').split('-');
  if (!PLAIN.test(base)) return [];
  const byVersion = {};
  const dates = {};
  const withImage = (note, locale, folder) => {
    if (!isParagraph(note)) return note;
    const image = Object.entries(images).find(([imagePath]) => imagePath.endsWith(`/i18n/${locale}/${folder}/${note.id}.webp`));
    return image ? { ...note, image: image[1] } : note;
  };
  for (const [path, file] of Object.entries(files)) {
    const match = /\/i18n\/([^/]+)\/([^/]+)\.json$/.exec(path);
    if (!match || !Array.isArray(file?.notes)) continue;
    const [, locale, v] = match;
    if (!PLAIN.test(v) || compareVersions(v, base) >= (pre === undefined ? 1 : 0)) continue;
    byVersion[v] ??= {};
    byVersion[v][locale] = file.notes.map((note) => withImage(note, locale, v));
    if (typeof file.date === 'string') dates[v] ??= file.date;
  }
  // The versions from before the notes files: their changelog lines, in English.
  for (const section of changelogSections(changelog)) {
    const v = section.version;
    if (byVersion[v] || compareVersions(v, base) >= (pre === undefined ? 1 : 0) || !section.lines.length) continue;
    byVersion[v] = { 'en-US': section.lines };
  }
  const entries = Object.keys(byVersion)
    .sort((a, b) => compareVersions(b, a))
    .map((v) => ({ version: v, text: '', ...(dates[v] ? { date: dates[v] } : {}), notes: byVersion[v] }));
  if (pre === undefined) return entries;
  // A test version: the notes merged since the last release, by locale, in the alphabetical order release:version will use.
  const merged = {};
  for (const [path, note] of Object.entries(pending)) {
    const locale = /\/i18n\/([^/]+)\/pending\/[^/]+\.json$/.exec(path)?.[1];
    if (!locale || !note?.kind) continue;
    (merged[locale] ??= []).push(withImage(note, locale, 'pending'));
  }
  if (!Object.keys(merged).length) return entries;
  for (const locale of Object.keys(merged)) merged[locale] = sortedNotes(merged[locale]);
  const date = testVersionDate(version);
  return [{ version, text: '', ...(date ? { date } : {}), notes: merged }, ...entries];
}

/**
 * A version's minor line, as its page names it (0.14.3-next-… → "0.14").
 * @param {string} version
 * @returns {string}
 */
export const minorOf = (version) => baseOf(version).split('.').slice(0, 2).join('.');

/**
 * The entries grouped by minor line, newest line first, each line's entries in their order (bundledNotes'): one page each.
 * @template {{ version: string }} T
 * @param {T[]} entries
 * @returns {{ line: string, entries: T[] }[]}
 */
export function versionLines(entries) {
  const lines = new Map();
  for (const entry of entries) {
    const line = minorOf(entry.version);
    if (!lines.has(line)) lines.set(line, []);
    lines.get(line).push(entry);
  }
  return [...lines].map(([line, list]) => ({ line, entries: list })).sort((a, b) => compareVersions(`${b.line}.0`, `${a.line}.0`));
}

/** @typedef {{ line: string, name: string, place: Record<string, string>, by: string | null, image: string }} Edition  line: its minor line ("0.14"); name: the place its photo is from, short ("Braies"), or ''; place: in full, per locale; by: its photographer, or null (Unsplash); image: the photo's address */

/**
 * The edition of a version's minor line: one photo per line (release-notes/editions/<line>.json with its photo
 * <line>.webp, e.g. 0.14.json for every 0.14 version, a test version 0.14.3-next-… too).
 * @param {Record<string, { name?: string, place?: Record<string, string>, photo?: { by?: string } }>} files path -> the edition's file
 * @param {Record<string, string>} images path -> the photo's address
 * @param {string} version
 * @returns {Edition | undefined} undefined when its line has none or no photo; `name` is '' and `by` null when the edition
 *   has no place name or no photographer (a photo from Unsplash credited to Unsplash)
 */
export function editionOf(files, images, version) {
  if (!PLAIN.test(baseOf(version))) return undefined;
  const line = minorOf(version);
  const file = Object.entries(files).find(([path]) => path.endsWith(`/editions/${line}.json`))?.[1];
  const image = Object.entries(images).find(([path]) => path.endsWith(`/editions/${line}.webp`))?.[1];
  if (!file || !image) return undefined;
  const name = isFilled(file.name) ? file.name.trim() : '';
  return { line, name, place: file.place ?? {}, by: isFilled(file.photo?.by) ? file.photo.by.trim() : null, image };
}

/**
 * The screenshot folders of older minor lines: each x.y.z name whose major and minor differ from `version`'s. Never
 * `pending` or any other name.
 * @param {string[]} dirs names of the folders under release-notes/i18n/<locale>/
 * @param {string} version the running version
 * @returns {string[]}
 */
export const staleImageDirs = (dirs, version) => dirs.filter((name) => PLAIN.test(name) && !sameMinor(name, version));

/**
 * The release notes and screenshots of `version` from an unzipped npm tar. Notes: package/release-notes/i18n/<locale>/<version>.json
 * per locale. Screenshots: one per paragraph, at imagePath(). A missing or unreadable notes file leaves its locale out; a missing
 * screenshot is left out. Returns undefined when no locale has notes.
 * @param {Uint8Array} tar
 * @param {string} version
 * @returns {{ notes: Record<string, ReleaseNote[]>, images: { locale: string, id: string, bytes: Uint8Array }[] } | undefined}
 */
export function notesFromTar(tar, version) {
  const notes = {};
  const images = [];
  for (const locale of LOCALES) {
    const text = fileFromTar(tar, `package/release-notes/i18n/${locale}/${version}.json`);
    if (text === null) continue;
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      continue; // Bad JSON: this locale has no notes.
    }
    if (!Array.isArray(parsed?.notes)) continue;
    notes[locale] = parsed.notes;
    for (const note of notes[locale]) {
      if (note?.kind !== 'paragraph') continue;
      const bytes = bytesFromTar(tar, `package/${imagePath(version, locale, note.id)}`);
      if (bytes !== null) images.push({ locale, id: note.id, bytes });
    }
  }
  return Object.keys(notes).length > 0 ? { notes, images } : undefined;
}

/**
 * The address the editor loads a paragraph's screenshot from (served by the Worker).
 * @param {string} version
 * @param {string} locale
 * @param {string} id
 * @returns {string}
 */
export function imageUrl(version, locale, id) {
  return `/api/cms/note-image/${version}/${locale}/${id}`;
}

/**
 * The KV key of a paragraph's screenshot.
 * @param {string} version
 * @param {string} locale
 * @param {string} id
 * @returns {string}
 */
export const imageKey = (version, locale, id) => `cms:note-image:${version}:${locale}:${id}`;

/**
 * The parts of a screenshot address, or null when the path is not one or a part is not valid: version x.y.z, locale en-US or
 * da-DK, id of a-z, 0-9 and "-". Keeps any other text out of the KV key.
 * @param {string} pathname
 * @returns {{ version: string, locale: string, id: string } | null}
 */
export function parseImagePath(pathname) {
  const match = /^\/api\/cms\/note-image\/(\d+\.\d+\.\d+)\/(en-US|da-DK)\/([a-z0-9-]+)$/.exec(pathname);
  return match ? { version: match[1], locale: match[2], id: match[3] } : null;
}

/**
 * The notes of a version with the screenshot address set on each paragraph. Does not change `notes`; lines stay as they are.
 * @param {string} version
 * @param {Record<string, ReleaseNote[]> | undefined} notes locale -> notes
 * @returns {Record<string, ReleaseNote[]> | undefined}
 */
export function withImageUrls(version, notes) {
  if (!notes) return notes;
  return Object.fromEntries(
    Object.entries(notes).map(([locale, list]) => [
      locale,
      list.map((note) => (isParagraph(note) ? { ...note, kind: 'paragraph', image: imageUrl(version, locale, note.id) } : note)),
    ]),
  );
}
