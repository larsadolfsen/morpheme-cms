import { Document, isMap, isScalar, parseDocument } from 'yaml';
import { BLOCK_LINE, isBlockRow } from '../blocks.mjs';
import { BUILD_YAML, fileBlock, fileBodyOf, frontOf, PatchRefused } from './markdownExport.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { PAGE_BLOCK } from './pageFileBlocks.mjs';
import { withPageId } from './pageFileIds.mjs';

const FILE = /^(---\r?\n)([\s\S]*?)(\r?\n---\r?\n?)([\s\S]*)$/;

/** `text` with only the lines of the `keys` changed to the values in `values`; a key whose value is missing there is taken out. */
function withKeys(text, map, keys, values) {
  const edits = [];
  let added = '';
  for (const key of keys) {
    const pair = map?.items.find((item) => isScalar(item.key) && item.key.value === key);
    const doc = new Document({ [key]: values[key] }, BUILD_YAML);
    const node = doc.get(key, true);
    if (isScalar(pair?.value) && typeof values[key] === 'string' && pair.value.type) node.type = pair.value.type;
    if (pair?.value && 'flow' in pair.value && Array.isArray(values[key])) node.flow = pair.value.flow;
    const line = key in values ? doc.toString(BUILD_YAML).replace(/\n$/, '') : null;
    if (pair) {
      const from = pair.key.range[0];
      const end = pair.value?.range ? pair.value.range[1] : pair.key.range[1];
      const to = text[end - 1] === '\n' ? end - 1 : end;
      edits.push(line === null ? { from, to: text[to] === '\n' ? to + 1 : to, line: '' } : { from, to, line });
    } else if (line !== null) added += `${text || added ? '\n' : ''}${line}`;
  }
  let out = text;
  for (const { from, to, line } of edits.sort((a, b) => b.from - a.from)) out = out.slice(0, from) + line + out.slice(to);
  return out + added;
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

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
  if (made.broken) throw new PatchRefused(made.problems.join(' '));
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

  const sources = [...body.matchAll(PAGE_BLOCK)].reverse().map(([source, id]) => /** @type {const} */ ([id, source]));
  const blockChanged = (id) => !same(fileBlock(beforeRows.get(id) ?? {}, beforeRows), fileBlock(rows.get(id) ?? {}, rows));
  const placed = [...new Set([...(page.text ?? '').matchAll(BLOCK_LINE)].map((match) => match[1]))];
  const isBlock = (id) => isBlockRow(rows.get(id));
  const gone = beforeBlocks.map((row) => row['@id']).find((id) => placed.includes(id) && blockChanged(id) && !isBlock(id));
  if (gone) throw new PatchRefused(`${slug}: there is no block ${gone}`);
  const touched = placed.filter((id) => isBlock(id) && (!beforeRows.has(id) || blockChanged(id)));

  if (page.text === before.text && !touched.length && !changed.length) return source;
  const kept = new Map(sources.filter(([id]) => beforeRows.has(id) && !touched.includes(id)));
  const text = `${body.match(/^\s*\n/)?.[0] ?? ''}${fileBodyOf(page.text ?? '', rows, kept)}${body.match(/\s*$/)[0]}`;
  return withPageId(`${open}${front}${close}${text}`, page['@id']);
}
