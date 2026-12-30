import { useEffect, useId, useRef, useState } from 'react';
import Button from '@theme/ui/Button';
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

const zoneName = timeZone.split('/').at(-1)!.replaceAll('_', ' ');

/**
 * When a page is published and unpublished. Without `groups`, the page is a file, which has only a time to publish. `typed` is what was
 * filled in before and could not be saved.
 */
export function ScheduleDialog({
  times,
  typed,
  live,
  post,
  standard,
  groups,
  onSave,
  onClose,
}: {
  times: Times;
  typed?: Draft;
  live: boolean;
  post: boolean;
  standard: boolean;
  groups?: Group[];
  onSave: (changed: ChangedTimes, draft: Draft) => void;
  onClose: () => void;
}) {
  const v = t.forms.versions;
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [before] = useState(() => draftOf(times, timeZone));
  const [draft, setDraft] = useState(typed ?? before);
  const [problems, setProblems] = useState<{ publish?: string; unpublish?: string }>({});
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const set = (change: Partial<typeof draft>) => {
    setProblems({});
    setDraft({ ...draft, ...change });
  };
  function apply() {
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
    if (JSON.stringify(draft) === JSON.stringify(before)) return onClose();
    const discard = { value: 'discard', label: t.app.discard };
    if (await choose({ title: v.discardTitle, text: v.switchText, choices: [discard] })) onClose();
  }

  const fields = (
    <SheetBody inPane>
      <DateTimeField
        id={`${id}-publish`}
        label={v.publishDate}
        value={draft.publish}
        problem={problems.publish}
        onChange={(publish) => set({ publish })}
      />
      {groups && (
        <DateTimeField
          id={`${id}-unpublish`}
          label={v.unpublishDate}
          value={draft.unpublish}
          problem={problems.unpublish}
          onChange={(unpublish) => set({ unpublish })}
        />
      )}
      {groups && draft.unpublish && (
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
        headline={v.schedule}
        headlineId={`${id}-headline`}
        supportingText={<p>{groups ? v.scheduleText(post, zoneName) : v.scheduleFileText(post, zoneName)}</p>}
        closeLabel={t.common.cancel}
        dismiss={
          <Button kind="text" data-dialog-close>
            {t.common.cancel}
          </Button>
        }
        action={
          <Button kind="text" onClick={apply}>
            {v.schedule}
          </Button>
        }
      >
        {fields}
      </SiteDialog>
    </dialog>
  );
}
