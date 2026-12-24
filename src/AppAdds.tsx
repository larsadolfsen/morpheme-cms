import { useId, useRef, useState, type ChangeEvent } from 'react';
import { BlockSwitch, blockSwitchTexts, KindSwitch, kindSwitchTexts, pagesWith, useOnOff } from './BlockSettings';
import { BottomSheet } from './editor/components/BottomSheet';
import { Group, listClass, SupportingText } from './ui';
import { ArrowLink } from './editor/components/ArrowLink';
import { SheetBody } from './editor/components/SheetBody';
import { SheetTitle } from './editor/components/SheetTitle';
import { atLeastNow } from './editor/components/atLeastNow';
import Switch from '@theme/ui/Switch';
import { usePane } from './PaneHost';
import type { RepoFile } from './editor/data/save/github';
import type { Env } from './editor/shell/App';
import { kindKey, type SiteApp } from './apps';
import { offBlocks, siteBlocks } from './editor/data/blocks/registry';
import { t } from './i18n';
import { entriesOf, kindsOf, listsOf } from './AppList';
import { ListItem } from '@theme/ui/List';

function addsOf(app: SiteApp, files: RepoFile[]) {
  return [
    ...siteBlocks
      .filter((b) => b.app === app.id)
      .map((b) => ({
        key: b.type,
        icon: b.icon,
        label: b.label,
        hint: b.hint,
        block: b,
        create: undefined,
        uses: pagesWith(b.type, files).map((p) => ({ href: `#${p.path}`, title: p.title })),
      })),
    ...kindsOf(app).map((k) => ({
      ...k,
      block: undefined,
      create: k.create ? { href: `#new/${k.key}/${app.id}`, label: k.create } : undefined,
      uses: entriesOf(app, k.key, files),
    })),
  ];
}

type Add = ReturnType<typeof addsOf>[number];

function SwitchedRow({
  app,
  add,
  env,
  files,
  busy,
  onBusy,
  onOpen,
}: {
  app: SiteApp;
  add: Add;
  env: Env;
  files: RepoFile[];
  busy: boolean;
  onBusy: (busy: boolean) => void;
  onOpen: () => void;
}) {
  const count = add.uses.length;
  const id = add.block ? add.block.type : kindKey(add.key, app.id);
  const texts = add.block ? blockSwitchTexts(add.block, count) : kindSwitchTexts(app, add.key, count);
  const { on, saving, turn } = useOnOff(id, count, texts, env, files);
  return (
    <ListItem
      aria-haspopup="dialog"
      onClick={onOpen}
      leadingIcon={<add.icon />}
      headline={add.label}
      supporting={add.hint}
      actions={
        <span className="mo-editor-app-add-actions">
          <Switch
            label={add.label}
            hideLabel
            icons="both"
            checked={on}
            disabled={busy || saving}
            onChange={async (e: ChangeEvent<HTMLInputElement>) => {
              onBusy(true);
              try {
                await turn(e.target.checked);
              } finally {
                onBusy(false);
              }
            }}
          />
        </span>
      }
    />
  );
}

export default function AppAdds({ app, env, files, on }: { app: SiteApp; env: Env; files: RepoFile[]; on: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [inPane, setInPane] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const headingId = useId();
  const [switching, setSwitching] = useState(false);
  const adds = addsOf(app, files);
  const lists = listsOf(app, files);
  const open = adds.find((a) => a.key === openKey);

  const addsGroup = (title: string, items: typeof adds) =>
    items.length > 0 && (
      <Group key={title} title={title}>
        {items.map((a) =>
          on ? (
            <SwitchedRow
              key={a.key}
              app={app}
              add={a}
              env={env}
              files={files}
              busy={switching}
              onBusy={setSwitching}
              onOpen={() => {
                setOpenKey(a.key);
                opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                const wide = atLeastNow('medium');
                setInPane(wide);
                if (!wide) dialog.current?.showModal();
              }}
            />
          ) : (
            <ListItem key={a.key} leadingIcon={<a.icon />} headline={a.label} supporting={a.hint} />
          ),
        )}
      </Group>
    );

  const closeIt = () => {
    if (inPane) {
      pane.close();
      setOpenKey(null);
      setInPane(false);
    } else dialog.current?.close();
  };
  const details = open && (
    <>
      <ul className={listClass}>
        <ListItem leadingIcon={<open.icon />} headline={open.label} supporting={open.hint} />
      </ul>
      {open.block ? (
        <BlockSwitch block={open.block} env={env} files={files} />
      ) : (
        <KindSwitch app={app} list={open.key} env={env} files={files} />
      )}
      {open.create && !offBlocks(files).includes(kindKey(open.key, app.id)) && (
        <ArrowLink href={open.create.href} onClick={() => closeIt()}>
          {open.create.label}
        </ArrowLink>
      )}
      <div>
        <p className="mo-typescale-title-small">{t.apps.used}</p>
        {open.uses.length ? (
          <ul className={listClass}>
            {open.uses.map((u) => (
              <ListItem key={u.href} href={u.href} onClick={() => closeIt()} headline={u.title} />
            ))}
          </ul>
        ) : (
          <SupportingText medium>{t.apps.notUsed}</SupportingText>
        )}
      </div>
    </>
  );
  const pane = usePane(
    inPane && open
      ? {
          headline: open.label,
          headlineId: headingId,
          beforeClose: async () => {
            closeIt();
            return false;
          },
          opener: opener.current,
          onBack: () => closeIt(),
          backLabel: t.common.back,
          children: <div className="mo-editor-stack-250">{details}</div>,
        }
      : null,
  );

  return (
    <>
      {addsGroup(
        t.apps.blocks,
        adds.filter((a) => a.block),
      )}
      {lists.length > 0 && (
        <Group title={t.apps.lists}>
          {lists.map((l) => (
            <ListItem
              key={l.key}
              href={on ? l.href : undefined}
              leadingIcon={<l.icon />}
              headline={l.label}
              trailingSupporting={l.count}
              trailingIcon={on ? 'keyboard_arrow_right' : undefined}
            />
          ))}
        </Group>
      )}
      {[...new Set(adds.flatMap((a) => (a.block ? [] : [a.more])))].map((title) =>
        addsGroup(
          title,
          adds.filter((a) => !a.block && a.more === title),
        ),
      )}
      <BottomSheet
        ref={dialog}
        aria-label={open?.label}
        onClose={(e) => e.target === e.currentTarget && setOpenKey(null)}
        onClick={(e) => e.target === dialog.current && closeIt()}
      >
        <SheetTitle title={open?.label ?? ''} onClose={() => closeIt()} />
        {open && !inPane && <SheetBody>{details}</SheetBody>}
      </BottomSheet>
      {pane.portal}
    </>
  );
}
