import { blockTypeOf } from '../itemList.mjs';
import { globalFile } from './globalFile.mjs';
import { blockDivOf } from './markdownExport.mjs';
import { documentsFromMarkdown } from './markdownImport.mjs';
import { must, PageFileError, savedIds, WRITER } from './pageFiles.mjs';
import { BLOCK_LINE } from './storage.mjs';

const SLUG = 'footer.json';

const imagesIn = (value) =>
  value && typeof value === 'object'
    ? Object.entries(value).flatMap(([key, each]) => (key === 'image' && each?.['@id'] ? [each['@id']] : imagesIn(each)))
    : [];

const markdownOf = (footer, rows, drawn) =>
  footer.text.replace(BLOCK_LINE, (_line, id) => {
    const row = rows.get(id);
    return row && (!drawn || blockTypeOf(row)) ? blockDivOf(id, rows, SLUG) : '';
  });

/**
 * The `WPFooter` row, and its Markdown as `footer.json` has it with the blocks it places. Setup makes the row without a `text`:
 * until one is saved, the text is `null`.
 * @param {(id: string) => Promise<Record<string, any> | null | undefined>} get reads a row by `@id`
 * @param {{ drawn?: boolean }} [options] drawn: for a page, which leaves out a block it can't draw
 * @returns {Promise<{ footer: Record<string, any> | null | undefined, text: string | null }>}
 */
export async function footerFromRows(get, { drawn = false } = {}) {
  const footer = await get('footer');
  if (footer?.text === undefined) return { footer, text: null };
  const rows = new Map();
  const add = (ids) =>
    Promise.all(
      ids.map(async (id) => {
        const row = await get(id);
        if (row) rows.set(id, row);
      }),
    );
  await add([...footer.text.matchAll(BLOCK_LINE)].map((match) => match[1]));
  await add([...rows.values()].flatMap(imagesIn));
  return { footer, text: markdownOf(footer, rows, drawn) };
}

const fileText = (text) => `${JSON.stringify({ text }, null, 2)}\n`;

/**
 * The database's footer as `src/data/footer.json`.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function footerFile(gateway, { writer = WRITER } = {}) {
  return globalFile({
    load: async () => {
      const { footer, text } = await footerFromRows(async (id) => must(await gateway.get(writer, { id })));
      return {
        footer,
        text: text === null ? null : fileText(text),
        at: footer?.dateModified,
        filled: text !== null || footer?.creativeWorkStatus === 'Archived',
      };
    },

    prepare: async ({ footer }, { text }) => {
      const rows = new Map(must(await gateway.list(writer, {})).map((row) => [row['@id'], row]));
      const { newId, ownBlocks, media, newMedia } = savedIds(rows, footer, `page:${SLUG}`);
      const made = documentsFromMarkdown(`---\n\n---\n${text}`, { kind: 'page', slug: SLUG, newId, media });
      if (made.problems.length || made.lost.length) throw new PageFileError('refused', [...made.problems, ...made.lost].join('\n'));
      const [page, ...blocks] = made.documents;
      const document = { '@type': 'WPFooter', ...footer, '@id': 'footer', text: page.text ?? '', creativeWorkStatus: 'Published' };
      const held = new Map([...blocks, ...media.values()].map((row) => [row['@id'], row]));
      return {
        text: fileText(markdownOf(document, held)),
        write: async () => {
          const documents = [document, ...blocks, ...newMedia()];
          must(
            await gateway.save(
              writer,
              documents.map((each) => ({
                document: each,
                openedAt: (each === document ? footer : rows.get(each['@id']))?.dateModified ?? null,
              })),
            ),
          );
          must(await gateway.publish(writer, 'footer'));
          for (const orphan of ownBlocks.filter((id) => !blocks.some((block) => block['@id'] === id)))
            must(await gateway.archive(writer, orphan));
        },
      };
    },
  });
}
