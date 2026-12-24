import { useEffect, useId, useRef, useState } from 'react';
import { ask } from './ask';
import Screen from './editor/shell/Screen';
import { Choice, EmptyNote, Group, listClass, ProblemNote, SearchRow, SupportingText, useKept } from './ui';
import { SheetBody } from './editor/components/SheetBody';
import { SheetTitle } from './editor/components/SheetTitle';
import { BottomSheet } from './editor/components/BottomSheet';
import { atLeastNow } from './editor/components/atLeastNow';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import Button from '@theme/ui/Button';
import { usePane } from './PaneHost';
import type { Env } from './editor/shell/App';
import { CONSENT_API, deleteConsents, loadConsents, type ConsentAnswer } from './editor/data/lists/consentData';
import { CONSENT_CATEGORIES } from '../lib/cookieCategories.mjs';
import { when } from './when';
import { t } from './i18n';
import { materialIcon } from './icon';
import { ListItem } from '@theme/ui/List';

type Sort = 'newest' | 'oldest';
const SORTS: Sort[] = ['newest', 'oldest'];
const SORT_KEY = 'editor-sort-consents';

function summary(answer: ConsentAnswer) {
  const names = t.blocks.cookies.entries.categories;
  const asked = CONSENT_CATEGORIES.filter((c) => c in answer.choices);
  const yes = asked.filter((c) => answer.choices[c]).map((c) => names[c]);
  const no = asked.filter((c) => !answer.choices[c]).map((c) => names[c]);
  return [yes.length && `${t.consents.yes}: ${yes.join(', ')}`, no.length && `${t.consents.no}: ${no.join(', ')}`]
    .filter(Boolean)
    .join(' · ');
}

export default function Consents({ env, back }: { env: Env; back: { href: string; label: string } }) {
  const [query, setQuery] = useKept('consents-search', '');
  const [sort, setSort] = useState<Sort>(() => {
    try {
      const saved = localStorage.getItem(SORT_KEY);
      if (SORTS.some((s) => s === saved)) return saved as Sort;
    } catch {}
    return 'newest';
  });
  const [found, setFound] = useState<{ entries: ConsentAnswer[]; total: number } | null>();
  const [problem, setProblem] = useState('');
  const [open, setOpen] = useState<ConsentAnswer | null>(null);
  const [deleting, setDeleting] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const q = query.trim().toLowerCase();

  useEffect(() => {
    let current = true;
    const timer = setTimeout(
      () =>
        loadConsents(q)
          .then((result) => current && (setFound(result), setProblem('')))
          .catch((e) => current && setProblem(t.consents.notLoaded((e as Error).message))),
      q ? 300 : 0,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [q]);

  const [inPane, setInPane] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const headingId = useId();
  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const wide = atLeastNow('medium');
    setInPane(wide);
    if (!wide) dialog.current?.showModal();
  }, [open]);
  const closeSheet = () => {
    if (inPane) {
      pane.close();
      setOpen(null);
      setInPane(false);
    } else dialog.current?.close();
  };

  function pickSort(next: Sort) {
    setSort(next);
    try {
      localStorage.setItem(SORT_KEY, next);
    } catch {}
  }

  async function remove(id: string) {
    if (!(await ask(t.consents.deleteAsk(id), t.common.delete, true))) return;
    setDeleting(true);
    try {
      const n = await deleteConsents(id);
      setFound((was) => was && { entries: was.entries.filter((e) => e.id !== id), total: was.total - n });
      closeSheet();
      env.notify({ text: t.consents.deleted, kind: 'saved' });
    } catch (e) {
      env.notify({ text: t.consents.notDeleted((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setDeleting(false);
    }
  }

  const shown = [...(found?.entries ?? [])].sort((a, b) => (sort === 'newest' ? b.at.localeCompare(a.at) : a.at.localeCompare(b.at)));
  const details = open && (
    <>
      <SupportingText>{t.consents.answered(when(new Date(open.at)))}</SupportingText>
      <SupportingText>{summary(open)}</SupportingText>
      {open.version && <SupportingText>{t.consents.version(open.version.slice(0, 7))}</SupportingText>}
      <Button kind="outlined" icon="delete" disabled={deleting} onClick={() => remove(open.id)}>
        {t.consents.deleteAll}
      </Button>
    </>
  );
  const pane = usePane(
    inPane && open
      ? {
          headline: open.id,
          headlineId: headingId,
          beforeClose: async () => {
            closeSheet();
            return false;
          },
          opener: opener.current,
          onBack: () => closeSheet(),
          backLabel: t.common.back,
          children: <div className="mo-editor-stack-250">{details}</div>,
        }
      : null,
  );

  return (
    <Screen
      title={t.consents.title}
      wide
      back={back}
      status={found ? t.consents.count(found.total) : undefined}
      actions={
        found && (
          <Tooltip text={t.consents.download}>
            <IconButton icon="download" label={t.consents.download} href={`${CONSENT_API}?format=csv`} download />
          </Tooltip>
        )
      }
    >
      <p className="mo-typescale-body-medium mo-editor-note">{t.consents.intro}</p>
      <SearchRow
        value={query}
        onChange={setQuery}
        label={t.consents.searchLabel}
        sort={
          <Choice
            title={t.library.sort}
            icon={materialIcon('swap_vert')}
            value={sort}
            options={SORTS.map((s) => ({ value: s, label: t.consents.sorts[s] }))}
            onChange={pickSort}
          />
        }
        className="mo-editor-list-lead"
      />
      {problem && <ProblemNote>{problem}</ProblemNote>}
      {found === undefined && !problem && <EmptyNote busy>{t.consents.loading}</EmptyNote>}
      {found === null && <EmptyNote>{t.consents.notKept}</EmptyNote>}
      {found &&
        (shown.length ? (
          <Group>
            {shown.map((a) => (
              <ListItem
                key={`${a.id}-${a.at}`}
                onClick={() => setOpen(a)}
                headline={a.id}
                supporting={
                  <>
                    {when(new Date(a.at))} · {summary(a)}
                  </>
                }
              />
            ))}
          </Group>
        ) : (
          <ul className={listClass}>
            <EmptyNote item>{t.consents.none(q)}</EmptyNote>
          </ul>
        ))}
      <BottomSheet
        ref={dialog}
        onClose={(e) => e.target === e.currentTarget && setOpen(null)}
        onClick={(e) => e.target === dialog.current && closeSheet()}
      >
        <SheetTitle title={open?.id ?? ''} onClose={() => closeSheet()} />
        {open && !inPane && <SheetBody onSubmit={(e) => e.preventDefault()}>{details}</SheetBody>}
      </BottomSheet>
      {pane.portal}
    </Screen>
  );
}
