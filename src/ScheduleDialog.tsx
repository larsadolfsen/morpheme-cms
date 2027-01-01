import { useEffect, useId, useRef, useState } from 'react';
import Button from '@theme/ui/Button';
import ButtonGroup from '@theme/ui/ButtonGroup';
import { choose } from './ask';
import PagePicker, { type Group } from './editor/blocks/fields/PagePicker';
import { DateTimeField } from './editor/components/DateTimeField';
import { SheetBody } from './editor/components/SheetBody';
import type { RepoFile } from './editor/data/save/github';
import { readFields, splitFrontmatter } from '../lib/frontmatter.mjs';
import { PAGES, POSTS } from '../lib/storage/pagePaths.mjs';
import { published } from '../lib/versions.mjs';
import { t } from './i18n';
import { draftOf, timesFrom, type ChangedTimes, type Draft, type Times } from './scheduleTimes.mjs';
import { SiteDialog, siteDialogModalClass } from './themeUi';
import { timeZone } from './when';

/** The live pages and posts of the database that `path` can send its visitors to. */
export const redirectGroups = (files: RepoFile[], path: string): Group[] =>
  [
    { title: t.forms.pages, folder: PAGES },
    { title: t.text.linkPosts, folder: POSTS },
  ]
    .map(({ title, folder }) => ({
      title,
      options: files
        .filter((file) => file.times && file.path.startsWith(folder) && file.path !== path && published(file.text))
        .map((file) => ({ value: file.path, label: String(readFields(splitFrontmatter(file.text).yaml).title ?? '') })),
    }))
    .filter((group) => group.options.length);

export type PublishWay = 'publish' | 'schedule' | 'unpublish';

/**
 * When a page is published and unpublished. With `publishOnly`, it has only a time to publish, like a page that is a file.
 * `groups` are the pages its visitors can be sent to afterwards. `typed` is what was filled in before and could not be saved.
 * With `now`, it can also publish now, unless `isLatest` is on the site, and asks which when there is more than one of `ways`.
 * To unpublish has a page of its own, which a button opens when there are others.
 * It waits for `groups` before it unpublishes.
 */
export function ScheduleDialog({
  times,
  typed,
  live,
  text,
  standard,
  publishOnly,
  groups,
  now,
  onSave,
  onClose,
}: {
  times: Times;
  typed?: Draft;
  live: boolean;
  text: string;
  standard?: boolean;
  publishOnly?: boolean;
  groups?: Group[];
  now?: { ways: PublishWay[]; isLatest: boolean; unpublishText: string; onPublish: () => void; onUnpublish: (redirect: string) => void };
  onSave: (changed: ChangedTimes, draft: Draft) => void;
  onClose: () => void;
}) {
  const v = t.forms.versions;
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [before] = useState(() => draftOf(times, timeZone));
  const [draft, setDraft] = useState(typed ?? before);
  const asksWay = !!now && now.ways.length > 1;
  const [way, setWay] = useState<PublishWay>(!now || (asksWay && times.publishTime) ? 'schedule' : now.ways[0]);
  const wayText = {
    publish: now?.isLatest ? v.isLatest : v.publishText,
    schedule: text,
    unpublish: standard ? v.standardPage : now?.unpublishText,
  };
  const [problems, setProblems] = useState<{ publish?: string; unpublish?: string }>({});
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const discards = () => choose({ title: v.discardTitle, text: v.switchText, choices: [{ value: 'discard', label: t.app.discard }] });
  const unpublishes = way === 'unpublish' || (way === 'schedule' && !!draft.unpublish);
  const waits = unpublishes && !publishOnly && !groups;
  const isOff = waits || (way === 'unpublish' && standard) || (way === 'publish' && now?.isLatest);

  const set = (change: Partial<typeof draft>) => {
    setProblems({});
    setDraft({ ...draft, ...change });
  };
  const withoutDate = (field: 'publish' | 'unpublish') =>
    !draft[field] && !before[field] && !!dialog.current?.querySelector<HTMLInputElement>(`[id="${id}-${field}-time"]`)?.value;
  const wrongInput = () => dialog.current?.querySelector<HTMLInputElement>('input[aria-invalid="true"]');
  const isTimed = () =>
    draft.publish !== before.publish ||
    draft.unpublish !== before.unpublish ||
    withoutDate('publish') ||
    withoutDate('unpublish') ||
    !!wrongInput()?.value;
  async function apply() {
    if (now && way !== 'schedule') {
      if (isTimed() && !(await discards())) return setWay('schedule');
      onClose();
      return way === 'publish' ? now.onPublish() : now.onUnpublish(draft.redirect);
    }
    const wrong = wrongInput();
    if (wrong) return wrong.focus();
    if (standard && draft.unpublish) return setProblems({ unpublish: v.standardPage });
    if (withoutDate('publish')) return setProblems({ publish: v.needsDate });
    if (withoutDate('unpublish')) return setProblems({ unpublish: v.needsDate });
    const answer = timesFrom(draft, times, { zone: timeZone, live });
    if ('problems' in answer) {
      const { publish, unpublish } = answer.problems;
      return setProblems({ publish: publish && v[publish], unpublish: unpublish && v[unpublish] });
    }
    onClose();
    onSave(answer.changed, draft);
  }
  async function leave() {
    if ((!isTimed() && draft.redirect === before.redirect) || (await discards())) onClose();
  }

  const cancel = (
    <Button kind="text" data-dialog-close>
      {t.common.cancel}
    </Button>
  );
  const fields = (
    <SheetBody inPane>
      {asksWay && way !== 'unpublish' && (
        <ButtonGroup
          kind="connected"
          label={v.publishWay}
          selection="required"
          value={[way]}
          onChange={([next]) => setWay(next as PublishWay)}
        >
          {now.ways
            .filter((each) => each !== 'unpublish')
            .map((each) => (
              <Button key={each} kind="tonal" value={each}>
                {v[each]}
              </Button>
            ))}
        </ButtonGroup>
      )}
      {now && <p>{wayText[way]}</p>}
      {way === 'publish' && now?.ways.includes('unpublish') && (
        <div>
          <Button kind="outlined" onClick={() => setWay('unpublish')}>
            {v.unpublish}
          </Button>
        </div>
      )}
      {(!now || now.ways.includes('schedule')) && (
        <div hidden={way !== 'schedule'}>
          <SheetBody inPane>
            <DateTimeField
              id={`${id}-publish`}
              label={v.publishDate}
              value={draft.publish}
              problem={problems.publish}
              onChange={(publish) => set({ publish })}
            />
            {!publishOnly && (
              <DateTimeField
                id={`${id}-unpublish`}
                label={v.unpublishDate}
                value={draft.unpublish}
                problem={problems.unpublish}
                onChange={(unpublish) => set({ unpublish })}
              />
            )}
          </SheetBody>
        </div>
      )}
      {!!groups?.length && unpublishes && !(way === 'unpublish' && standard) && (
        <PagePicker
          id={`${id}-redirect`}
          title={v.redirectTo}
          groups={groups}
          value={draft.redirect}
          inField={{ label: v.redirectTo, hint: v.redirectHint }}
          onChange={(redirect) => set({ redirect })}
        />
      )}
    </SheetBody>
  );
  return (
    <dialog
      ref={dialog}
      className={siteDialogModalClass}
      aria-labelledby={`${id}-headline`}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        void leave();
      }}
      onClose={(e) => {
        if (e.target !== e.currentTarget) return;
        e.currentTarget.showModal();
        void leave();
      }}
      onClick={(e) => (e.target as Element).closest('[data-dialog-close]') && void leave()}
    >
      <SiteDialog
        kind="full-screen"
        headline={v[asksWay && way !== 'unpublish' ? 'publish' : way]}
        headlineId={`${id}-headline`}
        supportingText={!now && <p>{text}</p>}
        closeLabel={t.common.cancel}
        {...(now
          ? {
              actions: (
                <>
                  {cancel}
                  <Button kind="filled" disabled={isOff} onClick={() => void apply()}>
                    {v[way]}
                  </Button>
                </>
              ),
            }
          : {
              dismiss: cancel,
              action: (
                <Button kind="text" onClick={() => void apply()}>
                  {v.schedule}
                </Button>
              ),
            })}
      >
        {fields}
      </SiteDialog>
    </dialog>
  );
}
