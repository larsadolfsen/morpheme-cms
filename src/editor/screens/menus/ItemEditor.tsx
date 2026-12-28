import { useEffect, useId, useRef, useState } from 'react';
import Button from '@theme/ui/Button';
import ButtonGroup from '@theme/ui/ButtonGroup';
import { closeChanged } from '../../../ask';
import { t } from '../../../i18n';
import { iconOptions } from '../../../icon';
import { usePane } from '../../../PaneHost';
import { SiteDialog, siteDialogModalClass } from '../../../themeUi';
import { ProblemNote } from '../../../ui';
import { Fields } from '../../blocks/fields/context';
import { FieldList } from '../../blocks/fields/FieldList';
import { hrefOf } from '../../blocks/fields/LinkSheet';
import { atLeastNow } from '../../components/atLeastNow';
import type { Env } from '../../shell/App';
import type { MenuItem } from './menuItems.mjs';

export type MenuPage = { id: string; name: string; url?: string };

type Link = 'page' | 'url' | 'none';
type Draft = { link: Link; name: string; page: string; url: string; icon: string; newTab: boolean };

const draftOf = (item: MenuItem): Draft => ({
  link: item.about ? 'page' : item.url ? 'url' : item.name ? 'none' : 'page',
  name: item.name ?? '',
  page: item.about?.['@id'] ?? '',
  url: item.url ?? '',
  icon: item.icon ?? '',
  newTab: item.opensInNewTab ?? false,
});

function itemOf({ name, icon, about, url, opensInNewTab, hasPart, ...item }: MenuItem, draft: Draft): MenuItem {
  const { link } = draft;
  return {
    ...item,
    ...(draft.name.trim() ? { name: draft.name.trim() } : {}),
    ...(draft.icon ? { icon: draft.icon } : {}),
    ...(link === 'page' ? { about: { '@id': draft.page } } : {}),
    ...(link === 'url' ? { url: draft.url.trim() } : {}),
    ...(link !== 'none' && draft.newTab ? { opensInNewTab: true } : {}),
    ...(hasPart ? { hasPart } : {}),
  };
}

export default function ItemEditor({
  item,
  pages,
  env,
  opener,
  onApply,
  onClose,
}: {
  item: MenuItem;
  pages: MenuPage[];
  env: Env;
  opener: HTMLElement | null;
  onApply: (item: MenuItem) => Promise<boolean>;
  onClose: () => void;
}) {
  const say = t.common.menus;
  const [draft, setDraft] = useState(() => draftOf(item));
  const [problem, setProblem] = useState('');
  const [wide] = useState(() => atLeastNow('medium'));
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const { link } = draft;
  const pageName = pages.find((page) => page.id === draft.page)?.name;
  const headline = draft.name || (link === 'page' && pageName) || say.newItem;

  const close = async () => {
    if (wide) await pane.close();
    else dialog.current?.close();
    onClose();
  };
  const changed = () => JSON.stringify(itemOf(item, draft)) !== JSON.stringify(itemOf(item, draftOf(item)));
  const apply = async () => {
    if (!changed() && !item['@id'].startsWith('new-')) return close();
    const url = hrefOf(draft.url);
    const missing =
      link === 'page' && !draft.page
        ? say.missingPage
        : link === 'url' && !url
          ? say.missingAddress
          : link !== 'page' && !draft.name.trim()
            ? say.missingLabel
            : '';
    if (missing) return setProblem(missing);
    if (await onApply(itemOf(item, { ...draft, url }))) await close();
  };
  const leave = async () => {
    if (!changed()) return close();
    const choice = await closeChanged();
    if (choice === 'keep') await apply();
    else if (choice === 'discard') await close();
  };

  const set = (value: unknown) => {
    setProblem('');
    setDraft(value as Draft);
  };
  const form = (
    <Fields.Provider
      value={{
        relations: { ...env.relations, pages: pages.map((page) => ({ value: page.id, label: page.name })) },
        lists: env.lists,
        testimonials: env.testimonials,
        site: env.site,
      }}
    >
      <div className="mo-editor-field-item-fields">
        <FieldList
          fields={[{ name: 'name', label: say.label, type: 'string', hint: pageName ? say.labelHint(pageName) : undefined }]}
          value={draft}
          onChange={set}
        />
        <ButtonGroup
          kind="connected"
          label={say.linkTo}
          selection="required"
          value={[link]}
          onChange={([next]) => next && set({ ...draft, link: next })}
        >
          <Button kind="tonal" value="page">
            {say.page}
          </Button>
          <Button kind="tonal" value="url">
            {say.address}
          </Button>
          <Button kind="tonal" value="none">
            {say.none}
          </Button>
        </ButtonGroup>
        <FieldList
          fields={[
            ...(link === 'page'
              ? [{ name: 'page', label: say.page, type: 'relation' as const, to: 'pages' as const, required: true }]
              : []),
            ...(link === 'url' ? [{ name: 'url', label: say.address, type: 'string' as const }] : []),
            { name: 'icon', label: say.icon, type: 'select', icons: true, options: iconOptions(t.blocks.icons) },
            ...(link === 'none' ? [] : [{ name: 'newTab', label: say.newTab, type: 'boolean' as const }]),
          ]}
          value={draft}
          onChange={set}
        />
        {problem && <ProblemNote alert>{problem}</ProblemNote>}
      </div>
    </Fields.Provider>
  );

  const pane = usePane(
    wide
      ? {
          headline,
          headlineId: headingId,
          opener,
          beforeClose: async () => {
            await leave();
            return false;
          },
          onBack: () => void leave(),
          backLabel: t.common.back,
          actions: (
            <>
              <Button onClick={apply}>{say.apply}</Button>
              <Button kind="outlined" onClick={() => void leave()}>
                {t.common.cancel}
              </Button>
            </>
          ),
          children: form,
        }
      : null,
  );
  useEffect(() => {
    if (!wide && !dialog.current?.open) dialog.current?.showModal();
  }, []);

  if (wide) return pane.portal;
  return (
    <dialog
      ref={dialog}
      className={siteDialogModalClass}
      aria-labelledby={headingId}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        void leave();
      }}
      onClick={(e) => (e.target as Element).closest('[data-dialog-close]') && void leave()}
    >
      <SiteDialog
        kind="full-screen"
        headline={headline}
        headlineId={headingId}
        closeLabel={t.common.cancel}
        action={
          <Button kind="text" onClick={apply}>
            {say.apply}
          </Button>
        }
      >
        {form}
      </SiteDialog>
    </dialog>
  );
}
