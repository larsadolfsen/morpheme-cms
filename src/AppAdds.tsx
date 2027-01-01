import { useId, useRef, useState, type ChangeEvent } from 'react';
import { BlockSwitch, useOnOff } from './BlockSettings';
import type { useBlockUses } from './blockUses';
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
import type { SiteBlock } from './blocks';
import { siteBlocks } from './editor/data/blocks/registry';
import { t } from './i18n';
import { ListItem } from '@theme/ui/List';

type Uses = ReturnType<typeof useBlockUses>;

function SwitchedRow({
  block,
  uses,
  env,
  files,
  busy,
  onBusy,
  onOpen,
}: {
  block: SiteBlock;
  uses: Uses;
  env: Env;
  files: RepoFile[];
  busy: boolean;
  onBusy: (busy: boolean) => void;
  onOpen: () => void;
}) {
  const { on, saving, turn } = useOnOff(block, uses.uses.get(block.type)?.length ?? 0, env, files);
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
          disabled={busy || saving || !uses.known}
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

export default function AppAdds({ app, uses, env, files, on }: { app: SiteApp; uses: Uses; env: Env; files: RepoFile[]; on: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [inPane, setInPane] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const headingId = useId();
  const [switching, setSwitching] = useState(false);
  const blocks = siteBlocks.filter((b) => b.app === app.id);
  const open = blocks.find((b) => b.type === openKey);
  const openUses = (open && uses.uses.get(open.type)) ?? [];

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
      <BlockSwitch block={open} count={openUses.length} known={uses.known} env={env} files={files} />
      <div>
        <p className="mo-typescale-title-small">{t.apps.used}</p>
        {openUses.length ? (
          <ul className={listClass}>
            {openUses.map(({ href, title }) => (
              <ListItem key={href} href={href} onClick={() => closeIt()} headline={title} />
            ))}
          </ul>
        ) : (
          <SupportingText medium>{uses.problem || (uses.known && t.apps.notUsed)}</SupportingText>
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
          children: details,
        }
      : null,
  );

  return (
    <>
      {blocks.length > 0 && (
        <Group title={t.apps.blocks}>
          {blocks.map((b) =>
            on ? (
              <SwitchedRow
                key={b.type}
                block={b}
                uses={uses}
                env={env}
                files={files}
                busy={switching}
                onBusy={setSwitching}
                onOpen={() => {
                  setOpenKey(b.type);
                  opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                  const wide = atLeastNow('medium');
                  setInPane(wide);
                  if (!wide) dialog.current?.showModal();
                }}
              />
            ) : (
              <ListItem key={b.type} leadingIcon={<b.icon />} headline={b.label} supporting={b.hint} />
            ),
          )}
        </Group>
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
