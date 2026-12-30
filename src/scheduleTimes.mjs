import { isOver, localTime, momentOf } from '../lib/notice.mjs';

/** @typedef {{ publishTime?: string, unpublishTime?: string, redirect?: string }} Times when a page is published and unpublished, and the file of the page its visitors are sent to after that */
/** @typedef {{ publish: string, unpublish: string, redirect: string }} Draft the times as the dialog's fields hold them, in the site's time zone */
/** @typedef {{ publishTime?: string | null, unpublishTime?: string | null, redirect?: string | null }} ChangedTimes what to save: only what changed, and `null` where a time or the page is removed */
/** @typedef {'needsDate' | 'needsFuture' | 'needsAfter' | 'needsPublish'} Problem */

/** @param {Times} times @param {string} zone @returns {Draft} */
export const draftOf = ({ publishTime, unpublishTime, redirect = '' }, zone) => ({
  publish: publishTime ? localTime(publishTime, zone) : '',
  unpublish: unpublishTime ? localTime(unpublishTime, zone) : '',
  redirect,
});

/**
 * What to save, or what is wrong, by field. A page that isn't live has no time to unpublish without one to publish.
 * @param {Draft} draft @param {Times} times @param {{ zone: string, live: boolean, now?: number }} page
 * @returns {{ problems: { publish?: Problem, unpublish?: Problem } } | { changed: ChangedTimes }}
 */
export function timesFrom(draft, times, { zone, live, now = Date.now() }) {
  const before = draftOf(times, zone);
  const isNew = { publish: draft.publish !== before.publish, unpublish: draft.unpublish !== before.unpublish };
  const publishTime = isNew.publish ? momentOf(draft.publish, zone) : (times.publishTime ?? null);
  const kept = isNew.unpublish ? momentOf(draft.unpublish, zone) : (times.unpublishTime ?? null);
  const cancelled = !live && isNew.publish && !publishTime && !isNew.unpublish;
  const unpublishTime = cancelled ? null : kept;
  const redirect = unpublishTime ? draft.redirect : '';
  if (!publishTime && !unpublishTime && !isNew.publish && !isNew.unpublish) return { problems: { publish: 'needsDate' } };
  if (unpublishTime && !live && !publishTime) return { problems: { publish: 'needsPublish' } };
  /** @type {{ publish?: Problem, unpublish?: Problem }} */
  const problems = {};
  if (isNew.publish && isOver(publishTime, now)) problems.publish = 'needsFuture';
  if (isNew.unpublish && isOver(unpublishTime, now)) problems.unpublish = 'needsFuture';
  else if (publishTime && unpublishTime && unpublishTime <= publishTime) problems.unpublish = 'needsAfter';
  if (problems.publish || problems.unpublish) return { problems };
  return {
    changed: {
      ...(isNew.publish && { publishTime }),
      ...(unpublishTime !== (times.unpublishTime ?? null) && { unpublishTime }),
      ...(redirect !== before.redirect && { redirect: redirect || null }),
    },
  };
}
