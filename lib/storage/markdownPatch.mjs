import { Document, isMap, isScalar, parseDocument } from 'yaml';
import { BLOCK_NAME, blockDiv, unescape } from '../blocks.mjs';
import { blockDivOf, frontOf } from './markdownExport.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { BLOCK_LINE } from './storage.mjs';

const FILE = /^(---\r?\n)([\s\S]*?)(\r?\n---\r?\n?)([\s\S]*)$/;
const DIV = new RegExp(`<div data-block="${BLOCK_NAME}"(?: data-props="[^"]*")?\\s*></div>`, 'g');
const ROW_FIELDS = ['dateModified', 'dateCreated', 'creativeWorkStatus'];

export class PatchRefused extends Error {}

const FLOW = { lineWidth: 0, flowCollectionPadding: false };

/** `text` with only the lines of the `keys` changed to the values in `values`; a key whose value is missing there is taken out. */
function withKeys(text, map, keys, values) {
  const edits = [];
  let first = '';
  let added = '';
  for (const key of keys) {
    const pair = map?.items.find((item) => isScalar(item.key) && item.key.value === key);
    const node = new Document(values[key]);
    if (isScalar(pair?.value) && typeof values[key] === 'string' && pair.value.type) node.contents.type = pair.value.type;
    if (pair?.value && 'flow' in pair.value && Array.isArray(values[key])) node.contents.flow = pair.value.flow;
    const line = key in values ? `${key}: ${node.toString(FLOW).trimEnd()}` : null;
    if (pair) {
      const from = pair.key.range[0];
      const to = pair.value?.range ? pair.value.range[1] : pair.key.range[1];
      edits.push(line === null ? { from, to: text[to] === '\n' ? to + 1 : to, line: '' } : { from, to, line });
    } else if (key === 'id') first = line;
    else if (line !== null) added += `${text || added ? '\n' : ''}${line}`;
  }
  let out = text;
  for (const { from, to, line } of edits.sort((a, b) => b.from - a.from)) out = out.slice(0, from) + line + out.slice(to);
  return [first, out + added].filter(Boolean).join('\n');
}

const DIV_PARTS = new RegExp(`<div data-block="(${BLOCK_NAME})"(?: data-props="([^"]*)")?`);

/** `div` with `id` as its block's `@id`, its other props as they are. */
function withId(div, id) {
  const [, type, json] = div.match(DIV_PARTS);
  const props = json ? JSON.parse(unescape(json)) : {};
  if (props['@id'] === id) return div;
  const { '@id': _id, ...rest } = props;
  return blockDiv(type, { '@id': id, ...rest });
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const withoutDates = (row) => Object.fromEntries(Object.entries(row).filter(([key]) => !ROW_FIELDS.includes(key)));

/**
 * `source` with the changes of `page` and its block rows written into it, and nothing else but their `@id`s, which the first
 * change writes. A front matter key the document has
 * no place for (`template`, `updated`) and a block the document did not change stay as the file has them, byte for byte; a
 * document equal to the file's own gives the file back unchanged. Keywords stay under the key the file already uses. Throws
 * PatchRefused for a change that could not be kept lossless.
 *
 * @param {string} source the file as it is
 * @param {Record<string, any>} page the WebPage or BlogPosting as it should be
 * @param {Map<string, Record<string, any>>} rows its block rows and media records by `@id`
 * @param {{ kind: 'page' | 'post', slug: string, taken?: Set<string> }} context taken: the ids other files keep
 * @returns {string}
 */
export function patchMarkdown(source, page, rows, { kind, slug, taken }) {
  const media = new Map();
  const made = documentsFromMarkdown(source, { kind, slug, newId: idMaker(new Set(taken)), media });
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

  const originals = [...body.matchAll(DIV)].map((match) => match[0]);
  const blockIds = made.documents.slice(1).map((row) => row['@id']);
  const original = new Map(blockIds.map((id, index) => [id, originals[index]]));
  const blockChanged = (id) => !same(withoutDates(beforeRows.get(id) ?? {}), withoutDates(rows.get(id) ?? {}));
  const touched = [...new Set([...(page.text ?? '').matchAll(BLOCK_LINE)].map((match) => match[1]))].filter(
    (id) => !original.has(id) || blockChanged(id),
  );
  if (touched.some((id) => original.has(id)) && made.lost.some((line) => line.includes('image in a block')))
    throw new PatchRefused(made.lost.filter((line) => line.includes('image in a block')).join(' '));

  if (!changed.length && page.text === before.text && !touched.length) return source;
  const lead = body.match(/^\s*/)[0];
  const trail = body.match(/\s*$/)[0];
  const core = (page.text ?? '').replace(BLOCK_LINE, (_line, id) =>
    original.has(id) && !touched.includes(id) ? withId(original.get(id), id) : blockDivOf(id, rows, slug, true),
  );
  const written = String(frontMap?.get('id') ?? '') === page['@id'] ? [] : ['id'];
  const front = withKeys(frontText, frontMap, [...changed, ...written], { ...nowFront, id: page['@id'] });
  return `${open}${front}${close}${lead}${core}${trail}`;
}
