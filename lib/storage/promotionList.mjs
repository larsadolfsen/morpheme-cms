import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { isPromotion, LAST_PUBLISHED, OPENED_ON, promotionBlockName, PROMOTIONS, showsByItself } from '../promotions.mjs';
import { lookupBy } from './liveLoader.mjs';
import { idMaker } from './markdownImport.mjs';
import { must, PageFileError, WRITER } from './pageFiles.mjs';

const VISITOR = { kind: 'visitor' };
const QUERY = { type: 'WebPageElement', filter: PROMOTIONS };
const ADDRESS = /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)[^\s\\\p{Cc}]*$/iu;
const refused = (message) => new PageFileError('refused', message);
const isLive = ({ creativeWorkStatus }) => creativeWorkStatus !== 'Archived';

const actionOf = (newId) => (action) => {
  const { '@id': id, target, copyText } = action;
  if ((target === undefined) === (copyText === undefined)) throw refused('A button needs an address or a text to copy, not both.');
  if (target !== undefined && !(typeof target === 'string' && ADDRESS.test(target)))
    throw refused(`A button can't open ${target}. Use a full address, or one that starts with /.`);
  return { ...action, '@id': id ?? newId() };
};

function refuseWithoutPlace({ componentType, openOn, openAt, isPartOf, filter }) {
  if (componentType === 'BasicDialog' && !Object.hasOwn(OPENED_ON, openOn)) throw refused('A pop-up needs a moment to show.');
  if (OPENED_ON[openOn]?.at && typeof openAt !== 'number') throw refused('The pop-up needs a number for when it shows.');
  if (showsByItself({ componentType }) && openOn !== 'button' && ![isPartOf ?? []].flat().length && !filter?.rules?.length)
    throw refused('Choose the pages the promotion is shown on.');
}

/**
 * The site's promotions: what the editor's Promotion screens show and do. Each action answers the whole list, with the promotions that are
 * live first, the one published last at the top.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage> & { schedule: ReturnType<typeof import('../gateway/schedule.mjs').gatewaySchedule> }} gateway
 * @param {{ writer?: { kind: 'account', id: string }, timed?: boolean }} [options] timed: whether the site can publish and unpublish at a set time
 */
export function promotionList(gateway, { writer = WRITER, timed = true } = {}) {
  const make = idMaker(new Set());
  const newId = () => make(randomUUID());

  const contentOf = ({ dateModified, creativeWorkStatus, ...content }) => content;
  const stateOf = (promotion, live) => {
    if (!live) return 'draft';
    return isDeepStrictEqual(contentOf(promotion), contentOf(live)) ? 'published' : 'waiting';
  };

  const pagesOf = async () => {
    const [pages, posts] = await Promise.all(['WebPage', 'BlogPosting'].map(async (type) => must(await gateway.list(writer, { type }))));
    return [...pages, ...posts]
      .filter(isLive)
      .map((page) => ({
        id: page['@id'],
        name: page.headline ?? page.name,
        url: page.url,
        tags: page['@type'] === 'BlogPosting' ? (page.keywords ?? []) : [],
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  const list = async () => {
    const [saved, shown, pages, times] = await Promise.all([
      gateway.list(writer, QUERY),
      gateway.list(VISITOR, { ...QUERY, sort: LAST_PUBLISHED }),
      pagesOf(),
      timed ? gateway.schedule.list(writer).then(must) : [],
    ]);
    const live = new Map(must(shown).map((promotion) => [promotion['@id'], promotion]));
    const order = [...live.keys()];
    const placeOf = (promotion) => (live.has(promotion['@id']) ? order.indexOf(promotion['@id']) : order.length);
    const promotions = must(saved).filter(promotionBlockName);
    const images = await lookupBy(gateway, writer)(promotions.flatMap(({ image }) => image?.['@id'] ?? []));
    return {
      timed,
      pages,
      promotions: promotions
        .sort((a, b) => placeOf(a) - placeOf(b))
        .map((promotion) => {
          const { publishTime, unpublishTime } = times.find(({ id }) => id === promotion['@id']) ?? {};
          const image = promotion.image && { ...promotion.image, contentUrl: images.get(promotion.image['@id'])?.contentUrl };
          return {
            promotion: image ? { ...promotion, image } : promotion,
            state: stateOf(promotion, live.get(promotion['@id'])),
            archived: !isLive(promotion),
            publishTime,
            unpublishTime,
          };
        }),
    };
  };

  const promotionOf = async (id) => {
    const promotion = typeof id === 'string' ? must(await gateway.get(writer, { id })) : null;
    if (!promotion || !isPromotion(promotion)) throw refused('There is no such promotion.');
    return promotion;
  };

  const imageOf = async (contentUrl) => {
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
      ...(potentialAction.length ? { potentialAction: potentialAction.map(actionOf(newId)) } : {}),
    };
    if (!isPromotion(document) || !promotionBlockName(document)) throw refused('The site has no block for this promotion.');
    refuseWithoutPlace(document);
    if (!image?.contentUrl) return [{ document, openedAt }];
    const { id, added } = await imageOf(image.contentUrl);
    return [
      { document: { ...document, image: { '@id': id } }, openedAt },
      ...(added ? [{ document: { ...added, '@id': id }, openedAt: null }] : []),
    ];
  };

  const answer = async (id) => ({ id, ...(await list()) });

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

  return {
    list,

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
