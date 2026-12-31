import { useId, useRef, useState, type ChangeEvent } from 'react';
import { BlockSwitch, blockSwitchTexts, pagesWith, useOnOff } from './BlockSettings';
import { BottomSheet } from './editor/components/BottomSheet';
import { Group, listClass, SupportingText } from './ui';
import { SheetBody } from './editor/components/SheetBody';
import { SheetTitle } from './editor/components/SheetTitle';
import { atLeastNow } from './editor/components/atLeastNow';
import Switch from '@theme/ui/Switch';
import { usePane } from './editor/shell/PaneHost';
import type { RepoFile } from './editor/data/save/github';
import type { Env } from './editor/shell/App';
import type { SiteApp } from './apps';
import { siteBlocks } from './editor/data/blocks/registry';
import { t } from './i18n';
import { ListItem } from '@theme/ui/List';

const addsOf = (app: SiteApp, files: RepoFile[]) =>
  siteBlocks
    .filter((b) => b.app === app.id)
    .map((block) => ({ block, uses: pagesWith(block.type, files).map((p) => ({ href: `#${p.path}`, title: p.title })) }));

type Add = ReturnType<typeof addsOf>[number];

function SwitchedRow({
  add: { block, uses },
  env,
  files,
  busy,
  onBusy,
  onOpen,
}: {
  add: Add;
  env: Env;
  files: RepoFile[];
  busy: boolean;
  onBusy: (busy: boolean) => void;
  onOpen: () => void;
}) {
  const { on, saving, turn } = useOnOff(block.type, uses.length, blockSwitchTexts(block, uses.length), env, files);
  return (
    <ListItem
      aria-haspopup="dialog"
      onClick={onOpen}
      leadingIcon={<block.icon />}
      headline={block.label}
      supporting={block.hint}
      actions={
        <Switch
          label={block.label}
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
  const open = adds.find((a) => a.block.type === openKey);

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
        <ListItem leadingIcon={<open.block.icon />} headline={open.block.label} supporting={open.block.hint} />
      </ul>
      <BlockSwitch block={open.block} env={env} files={files} />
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
          headline: open.block.label,
          headlineId: headingId,
          beforeClose: async () => {
            closeIt();
            return false;
          },
          opener: opener.current,
          onBack: () => closeIt(),
          backLabel: t.common.back,
          children: details,
        }
      : null,
  );

  return (
    <>
      {adds.length > 0 && (
        <Group title={t.apps.blocks}>
          {adds.map((a) =>
            on ? (
              <SwitchedRow
                key={a.block.type}
                add={a}
                env={env}
                files={files}
                busy={switching}
                onBusy={setSwitching}
                onOpen={() => {
                  setOpenKey(a.block.type);
                  opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                  const wide = atLeastNow('medium');
                  setInPane(wide);
                  if (!wide) dialog.current?.showModal();
                }}
              />
            ) : (
              <ListItem key={a.block.type} leadingIcon={<a.block.icon />} headline={a.block.label} supporting={a.block.hint} />
            ),
          )}
        </Group>
      )}
      <BottomSheet
        ref={dialog}
        aria-label={open?.block.label}
        onClose={(e) => e.target === e.currentTarget && setOpenKey(null)}
        onClick={(e) => e.target === dialog.current && closeIt()}
      >
        <SheetTitle title={open?.block.label ?? ''} onClose={() => closeIt()} />
        {open && !inPane && <SheetBody>{details}</SheetBody>}
      </BottomSheet>
      {pane.portal}
    </>
  );
}
