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
 * With `ways`, it also asks whether to publish now, schedule or unpublish, and it waits for `groups` before it unpublishes.
 */
export function ScheduleDialog({
  times,
  typed,
  live,
  text,
  standard,
  publishOnly,
  groups,
  ways,
  unpublishText,
  onSave,
  onPublish,
  onUnpublish,
  onClose,
}: {
  times: Times;
  typed?: Draft;
  live: boolean;
  text: string;
  standard?: boolean;
  publishOnly?: boolean;
  groups?: Group[];
  ways?: PublishWay[];
  unpublishText?: string;
  onSave: (changed: ChangedTimes, draft: Draft) => void;
  onPublish?: () => void;
  onUnpublish?: (redirect: string) => void;
  onClose: () => void;
}) {
  const v = t.forms.versions;
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [before] = useState(() => draftOf(times, timeZone));
  const [draft, setDraft] = useState(typed ?? before);
  const [way, setWay] = useState<PublishWay>((!times.publishTime && ways?.[0]) || 'schedule');
  const wayText = { publish: v.publishText, schedule: text, unpublish: unpublishText };
  const [problems, setProblems] = useState<{ publish?: string; unpublish?: string }>({});
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const discards = () => choose({ title: v.discardTitle, text: v.switchText, choices: [{ value: 'discard', label: t.app.discard }] });
  const unpublishes = way === 'unpublish' || (way === 'schedule' && !!draft.unpublish);

  const set = (change: Partial<typeof draft>) => {
    setProblems({});
    setDraft({ ...draft, ...change });
  };
  async function apply() {
    if (way !== 'schedule') {
      const isTimed = draft.publish !== before.publish || draft.unpublish !== before.unpublish;
      if (isTimed && !(await discards())) return setWay('schedule');
      onClose();
      return way === 'publish' ? onPublish?.() : onUnpublish?.(draft.redirect);
    }
    const wrong = dialog.current?.querySelector<HTMLElement>('input[aria-invalid="true"]');
    if (wrong) return wrong.focus();
    if (standard && draft.unpublish) return setProblems({ unpublish: v.standardPage });
    const withoutDate = (field: 'publish' | 'unpublish') =>
      !draft[field] && !before[field] && !!dialog.current?.querySelector<HTMLInputElement>(`[id="${id}-${field}-time"]`)?.value;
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
    if (JSON.stringify(draft) === JSON.stringify(before) || (await discards())) onClose();
  }

  const fields = (
    <SheetBody inPane>
      {ways && (
        <>
          <ButtonGroup
            kind="connected"
            label={v.publishWay}
            selection="required"
            value={[way]}
            onChange={([next]) => setWay(next as PublishWay)}
          >
            {ways.map((each) => (
              <Button key={each} kind="tonal" value={each}>
                {v[each]}
              </Button>
            ))}
          </ButtonGroup>
          <p>{wayText[way]}</p>
        </>
      )}
      {way === 'schedule' && (
        <DateTimeField
          id={`${id}-publish`}
          label={v.publishDate}
          value={draft.publish}
          problem={problems.publish}
          onChange={(publish) => set({ publish })}
        />
      )}
      {way === 'schedule' && !publishOnly && (
        <DateTimeField
          id={`${id}-unpublish`}
          label={v.unpublishDate}
          value={draft.unpublish}
          problem={problems.unpublish}
          onChange={(unpublish) => set({ unpublish })}
        />
      )}
      {!!groups?.length && unpublishes && (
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
        headline={ways ? v.publish : v.schedule}
        headlineId={`${id}-headline`}
        supportingText={!ways && <p>{text}</p>}
        closeLabel={t.common.cancel}
        actionBar={!!ways}
        dismiss={
          <Button kind="text" data-dialog-close>
            {t.common.cancel}
          </Button>
        }
        action={
          <Button kind={ways ? 'filled' : 'text'} disabled={!!ways && unpublishes && !publishOnly && !groups} onClick={() => void apply()}>
            {v[way]}
          </Button>
        }
      >
        {fields}
      </SiteDialog>
    </dialog>
  );
}
