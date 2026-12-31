import { blockTypeOf } from '../itemList.mjs';
import { globalFile } from './globalFile.mjs';
import { blockDivOf } from './markdownExport.mjs';
import { asShown, must, PageFileError, revisionsFrom, savedIds, VISITOR, WRITER } from './pageFiles.mjs';
import { BLOCK_LINE } from './storage.mjs';

const SLUG = 'footer.json';

const markdownOf = (footer, rows) => footer.text.replace(BLOCK_LINE, (_line, id) => (rows.has(id) ? blockDivOf(id, rows, SLUG) : ''));

const fileText = (text) => `${JSON.stringify({ text }, null, 2)}\n`;

/** A footer and its blocks as `src/data/footer.json`. @param {Record<string, any>} footer @param {Map<string, Record<string, any>>} rows */
export const footerFileText = (footer, rows) => fileText(markdownOf(footer, rows));

/**
 * The database's footer as `src/data/footer.json`.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function footerFile(gateway, { writer = WRITER } = {}) {
  const row = async () => must(await gateway.get(writer, { id: 'footer' }));
  const allRows = async (reader = writer) => new Map(must(await gateway.list(reader, {})).map((each) => [each['@id'], asShown(each)]));
  const filled = (footer) => footer?.text !== undefined || footer?.creativeWorkStatus === 'Archived';

  return globalFile({
    filled: async () => filled(await row()),

    load: async () => {
      const footer = await row();
      const rows = footer?.text === undefined ? undefined : await allRows();
      return { footer, rows, text: rows ? footerFileText(footer, rows) : null, at: footer?.dateModified };
    },

    prepare: async (found, { text }) => {
      const { footer } = found;
      const [rows, live] = await Promise.all([found.rows ?? allRows(), allRows(VISITOR)]);
      const { documentsOf, media, newMedia, orphans } = savedIds(rows, footer, `page:${SLUG}`, live, revisionsFrom(gateway, writer));
      const made = await documentsOf(`---\n\n---\n${text}`, { kind: 'page', slug: SLUG });
      if (made.problems.length || made.lost.length) throw new PageFileError('refused', [...made.problems, ...made.lost].join('\n'));
      const [page, ...blocks] = made.documents;
      const document = { '@type': 'WPFooter', ...footer, '@id': 'footer', text: page.text ?? '', creativeWorkStatus: 'Published' };
      const held = new Map([...blocks, ...media.values()].map((each) => [each['@id'], each]));
      return {
        text: footerFileText(document, held),
        write: async () => {
          const documents = [document, ...blocks, ...newMedia()];
          must(
            await gateway.save(
              writer,
              documents.map((each) => ({ document: each, openedAt: rows.get(each['@id'])?.dateModified ?? null })),
            ),
          );
          must(await gateway.publish(writer, 'footer'));
          for (const orphan of orphans(blocks)) must(await gateway.archive(writer, orphan));
        },
      };
    },
  });
}
