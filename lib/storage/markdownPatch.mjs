import { Document, isMap, isScalar, parseDocument } from 'yaml';
import { BUILD_YAML, fileBodyOf, frontOf } from './markdownExport.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { PAGE_BLOCK } from './pageFileBlocks.mjs';
import { withPageId } from './pageFileIds.mjs';
import { BLOCK_LINE } from './storage.mjs';

const FILE = /^(---\r?\n)([\s\S]*?)(\r?\n---\r?\n?)([\s\S]*)$/;
const ROW_FIELDS = ['dateModified', 'dateCreated', 'creativeWorkStatus'];

export class PatchRefused extends Error {}

const FLOW = { lineWidth: 0, flowCollectionPadding: false };

/** `text` with only the lines of the `keys` changed to the values in `values`; a key whose value is missing there is taken out. */
function withKeys(text, map, keys, values) {
  const edits = [];
  let added = '';
  for (const key of keys) {
    const pair = map?.items.find((item) => isScalar(item.key) && item.key.value === key);
    const node = new Document(values[key], BUILD_YAML);
    if (isScalar(pair?.value) && typeof values[key] === 'string' && pair.value.type) node.contents.type = pair.value.type;
    if (pair?.value && 'flow' in pair.value && Array.isArray(values[key])) node.contents.flow = pair.value.flow;
    const line = key in values ? `${key}: ${node.toString(FLOW).trimEnd()}` : null;
    if (pair) {
      const from = pair.key.range[0];
      const to = pair.value?.range ? pair.value.range[1] : pair.key.range[1];
      edits.push(line === null ? { from, to: text[to] === '\n' ? to + 1 : to, line: '' } : { from, to, line });
    } else if (line !== null) added += `${text || added ? '\n' : ''}${line}`;
  }
  let out = text;
  for (const { from, to, line } of edits.sort((a, b) => b.from - a.from)) out = out.slice(0, from) + line + out.slice(to);
  return out + added;
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const withoutDates = (row) => Object.fromEntries(Object.entries(row).filter(([key]) => !ROW_FIELDS.includes(key)));

/**
 * `source` with the changes of `page` and its block rows written into it, and nothing else. A front matter key the document has
 * no place for (`template`, `updated`) and a block the document did not change stay as the file has them, byte for byte; a
 * document equal to the file's own gives the file back unchanged. A change also writes the page's ID and turns `data-block` divs into
 * `:::block{#id}` sections. Keywords stay under the key the file already uses. Throws
 * PatchRefused for a change that could not be kept lossless.
 *
 * @param {string} source the file as it is
 * @param {Record<string, any>} page the WebPage or BlogPosting as it should be
 * @param {Map<string, Record<string, any>>} rows its block rows and media records by `@id`
 * @param {Omit<Parameters<typeof documentsFromMarkdown>[1], 'media' | 'newId'> & { newId?: (key: string) => string }} context
 * @returns {string}
 */
export function patchMarkdown(source, page, rows, { slug, newId = idMaker(new Set()), ...context }) {
  const media = new Map();
  const made = documentsFromMarkdown(source, { ...context, slug, newId, media });
  if (made.problems.length) throw new PatchRefused(made.problems.join(' '));
  const [before, ...beforeBlocks] = made.documents;
  const beforeRows = new Map([...beforeBlocks, ...media.values()].map((row) => [row['@id'], row]));
  const found = source.match(FILE);
  const [, open, frontText, close, body] = found ?? ['', '---\n', '', '\n---\n\n', source];
  const frontDoc = parseDocument(frontText);
  const frontMap = isMap(frontDoc.contents) ? frontDoc.contents : null;
  if (frontDoc.errors.length) throw new PatchRefused(`${slug}: the front matter is not valid YAML`);

  const hasCategories = frontMap?.has('categories') ?? false;
  const hasKeywords = frontMap?.has('keywords') ?? false;
  const keywordKey = hasCategories ? 'categories' : hasKeywords ? 'keywords' : undefined;
  const wasFront = frontOf(before, beforeRows, { slug, keywordKey });
  const nowFront = frontOf(page, rows, { slug, keywordKey });
  if (hasCategories && hasKeywords && !same(before.keywords, page.keywords))
    throw new PatchRefused(
      `${slug}: "categories" and "keywords" are one list in the data model, so a change to it cannot be kept in both keys`,
    );

  const changed = [...new Set([...Object.keys(wasFront), ...Object.keys(nowFront)])].filter((key) => !same(wasFront[key], nowFront[key]));
  const front = changed.length ? withKeys(frontText, frontMap, changed, nowFront) : frontText;

  const originals = [...body.matchAll(PAGE_BLOCK)].map(([source, id]) => ({ source, id }));
  const original = new Map(beforeBlocks.map((row, index) => [row['@id'], originals[index]]));
  const blockChanged = (id) => !same(withoutDates(beforeRows.get(id) ?? {}), withoutDates(rows.get(id) ?? {}));
  const touched = [...new Set([...(page.text ?? '').matchAll(BLOCK_LINE)].map((match) => match[1]))].filter(
    (id) => !original.has(id) || blockChanged(id),
  );
  if (touched.some((id) => original.has(id)) && made.lost.some((line) => line.includes('image in a block')))
    throw new PatchRefused(made.lost.filter((line) => line.includes('image in a block')).join(' '));

  if (page.text === before.text && !touched.length && !changed.length) return source;
  const kept = new Map([...original].flatMap(([id, was]) => (was.id === id && !touched.includes(id) ? [[id, was.source]] : [])));
  const text = `${body.match(/^\s*/)[0]}${fileBodyOf(page.text ?? '', rows, slug, kept)}${body.match(/\s*$/)[0]}`;
  return withPageId(`${open}${front}${close}${text}`, page['@id']);
}
