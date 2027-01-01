import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { blockIdsOf } from '../blocks.mjs';
import { blockTypeOf } from '../itemList.mjs';
import { isOpened, isPromotion, LAST_PUBLISHED, promotionBlockName, PROMOTIONS } from '../promotions.mjs';
import { lookupBy } from './liveLoader.mjs';
import { idMaker } from './markdownImport.mjs';
import { must, PageFileError, WRITER } from './pageFiles.mjs';
import { isLive, pagesToChoose } from './pageList.mjs';

const VISITOR = { kind: 'visitor' };
const QUERY = { type: 'WebPageElement', filter: PROMOTIONS };
const refused = (message) => new PageFileError('refused', message);

/**
 * The site's promotions: what the editor's Promotion screens show and do. Each action answers with all of them, those that are
 * live first and the one published last at the top. `list` answers with the pages they can be shown on too.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage> & { schedule: ReturnType<typeof import('../gateway/schedule.mjs').gatewaySchedule> }} gateway
 * @param {{ writer?: { kind: 'account', id: string }, timed?: boolean }} [options] timed: whether the site can publish and unpublish at a set time
 */
export function promotionList(gateway, { writer = WRITER, timed = true } = {}) {
  const make = idMaker(new Set());
  const newId = () => make(randomUUID());

  const contentOf = ({ dateModified, creativeWorkStatus, publication, ...content }) => content;
  const stateOf = (promotion, live) => {
    if (!live) return 'draft';
    return isDeepStrictEqual(contentOf(promotion), contentOf(live)) ? 'published' : 'waiting';
  };

  const entries = async () => {
    const [saved, shown, times] = await Promise.all([
      gateway.list(writer, QUERY),
      gateway.list(VISITOR, { ...QUERY, sort: LAST_PUBLISHED }),
      timed ? gateway.schedule.list(writer).then(must) : [],
    ]);
    const live = new Map(must(shown).map((promotion) => [promotion['@id'], promotion]));
    const order = [...live.keys()];
    const placeOf = (promotion) => (live.has(promotion['@id']) ? order.indexOf(promotion['@id']) : order.length);
    const promotions = must(saved).filter(promotionBlockName);
    const images = await lookupBy(gateway, writer)(promotions.flatMap(({ image }) => image?.['@id'] ?? []));
    return {
      timed,
      promotions: promotions
        .sort((a, b) => placeOf(a) - placeOf(b))
        .map((promotion) => {
          const { publishTime, unpublishTime } = times.find(({ id }) => id === promotion['@id']) ?? {};
          const image = promotion.image && { ...promotion.image, contentUrl: images.get(promotion.image['@id'])?.contentUrl };
          const state = stateOf(promotion, live.get(promotion['@id']));
          return {
            promotion: image ? { ...promotion, image } : promotion,
            state,
            ...(state === 'waiting' ? { live: live.get(promotion['@id']) } : {}),
            archived: !isLive(promotion),
            publishTime,
            unpublishTime,
          };
        }),
    };
  };

  const list = async () => {
    const [found, pages] = await Promise.all([entries(), pagesToChoose(gateway, writer)]);
    return { ...found, pages };
  };

  const promotionOf = async (id) => {
    const promotion = typeof id === 'string' ? must(await gateway.get(writer, { id })) : null;
    if (!promotion || !isPromotion(promotion)) throw refused('There is no such promotion.');
    return promotion;
  };

  const imageOf = async (contentUrl, id) => {
    if (id && (await lookupBy(gateway, writer)([id])).get(id)?.contentUrl === contentUrl) return { id };
    const filter = { match: 'all', rules: [{ field: 'contentUrl', comparison: 'equals', value: contentUrl }] };
    const [found] = must(await gateway.list(writer, { type: 'ImageObject', filter })).filter(isLive);
    return found ? { id: found['@id'] } : { id: newId(), added: { '@type': 'ImageObject', contentUrl } };
  };

  const changesOf = async ({ promotion = {}, openedAt = null }, status) => {
    const existing = promotion['@id'] === undefined ? null : await promotionOf(promotion['@id']);
    if (existing && !isLive(existing)) throw refused('This promotion is deleted. Restore it first.');
    const { dateModified, image, potentialAction = [], ...sent } = promotion;
    const document = {
      ...sent,
      '@type': 'WebPageElement',
      '@id': existing?.['@id'] ?? newId(),
      creativeWorkStatus: status ?? existing?.creativeWorkStatus ?? 'Draft',
      ...(potentialAction.length
        ? { potentialAction: potentialAction.map((action) => ({ ...action, '@id': action['@id'] ?? newId() })) }
        : {}),
    };
    if (!isPromotion(document) || !promotionBlockName(document)) throw refused('The site has no block for this promotion.');
    if (!image?.contentUrl) return [{ document: image ? { ...document, image } : document, openedAt }];
    const { id, added } = await imageOf(image.contentUrl, existing?.image?.['@id']);
    return [
      { document: { ...document, image: { '@id': id } }, openedAt },
      ...(added ? [{ document: { ...added, '@id': id }, openedAt: null }] : []),
    ];
  };

  const answer = async (id) => ({ id, ...(await entries()) });

  const store = async (change, status) => {
    const changes = await changesOf(change, status);
    must(await gateway.save(writer, changes));
    return changes[0].document['@id'];
  };

  const act =
    (operation) =>
    async (/** @type {{ id: string }} */ { id }) => {
      await promotionOf(id);
      must(await gateway[operation](writer, id));
      return answer(id);
    };

  const versionsFor = async (reader) => {
    const promotions = must(await gateway.list(reader, QUERY)).filter((each) => isLive(each) && promotionBlockName(each));
    const held = await lookupBy(gateway, reader)([...new Set(promotions.flatMap(blockIdsOf))]);
    return promotions.map((promotion) => ({
      promotion,
      blocks: [promotionBlockName(promotion), ...blockIdsOf(promotion).map((id) => blockTypeOf(held.get(id) ?? {}))].filter(Boolean),
    }));
  };

  return {
    list,

    /** The promotions that aren't deleted, each with the types of the blocks it uses: its own and those inside it, on the site and as last saved. */
    async uses() {
      const [saved, shown] = await Promise.all([versionsFor(writer), versionsFor(VISITOR)]);
      const onSite = new Map(shown.map(({ promotion, blocks }) => [promotion['@id'], blocks]));
      return {
        promotions: saved.map(({ promotion, blocks }) => ({
          promotion,
          blocks: [...new Set([...blocks, ...(onSite.get(promotion['@id']) ?? [])])],
        })),
      };
    },

    /** The promotions a button can open. */
    links: async () => ({
      promotions: must(await gateway.list(writer, QUERY)).filter((each) => isLive(each) && promotionBlockName(each) && isOpened(each)),
    }),

    /** Saves a promotion, a new one when it has no `@id`. The site shows it once it is published. @param {{ promotion: Record<string, any>, openedAt: string | null }} change */
    save: async (change) => answer(await store(change)),

    /** Saves a promotion and publishes it. @param {{ promotion: Record<string, any>, openedAt: string | null }} change */
    async publish(change) {
      const id = await store(change, 'Published');
      must(await gateway.publish(writer, id));
      return answer(id);
    },

    /** Saves a promotion that has been saved before, with the times it is published and unpublished. @param {{ promotion: Record<string, any>, openedAt: string | null, times: { publishTime?: string | null, unpublishTime?: string | null } }} change */
    async schedule({ times, ...change }) {
      if (change.promotion?.['@id'] === undefined) throw refused('Save the promotion before you give it a time.');
      const changes = await changesOf(change);
      const id = changes[0].document['@id'];
      must(await gateway.schedule.save(writer, id, times, changes));
      return answer(id);
    },

    unpublish: act('unpublish'),
    archive: act('archive'),
    restore: act('restore'),
  };
}
