import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { config } from '@site/editor';
import { atLeastNow } from './editor/components/atLeastNow';
import Button from '@theme/ui/Button';
import TextField from '@theme/ui/TextField';
import { SiteDialog, siteDialogModalClass } from './themeUi';
import { usePane } from './PaneHost';
import type { RepoFile } from './editor/data/save/github';
import { t } from './i18n';
import { collectionsFor } from './editor/data/settings/site';
import { DEFINITION_VERSION, idOf } from '../lib/ownList.mjs';
import { definitionText } from '../lib/ownListEdit.mjs';
import { editListDraft, listDraftIds } from './editor/data/lists/listDraft';

export default function NewListDialog({ files, open, onClose }: { files: RepoFile[]; open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [label, setLabel] = useState('');
  const [problem, setProblem] = useState('');
  const [inPane, setInPane] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const headingId = useId();
  useEffect(() => {
    const el = dialog.current;
    if (open) {
      setLabel('');
      setProblem('');
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const wide = atLeastNow('medium');
      setInPane(wide);
      if (!wide && el && !el.open) {
        el.showModal();
      }
    } else {
      if (el?.open) el.close();
      setInPane(false);
    }
  }, [open]);
  const closeIt = () => {
    if (inPane) {
      pane.close();
      onClose();
    } else dialog.current?.close();
  };

  const taken = () => {
    const prefix = `${config.folders.data}/`;
    const folders = files.filter((f) => f.path.startsWith(prefix)).map((f) => f.path.slice(prefix.length).split('/')[0]);
    return [...collectionsFor(files).map((c) => c.id), ...folders, ...listDraftIds()];
  };

  function create() {
    const named = idOf(label, taken());
    if (!named.id) return setProblem(named.suggestion ? t.ownList.nameTaken : t.ownList.nameNeeded);
    const text = definitionText({ version: DEFINITION_VERSION, label: label.trim(), fields: [], dropped: [] });
    editListDraft(named.id, text);
    closeIt();
    location.hash = `#list/${named.id}`;
  }

  const nameField = (
    <TextField
      id="new-list-name"
      label={t.ownList.name}
      value={label}
      error={problem || undefined}
      onChange={(e: ChangeEvent<HTMLInputElement>) => (setLabel(e.target.value), setProblem(''))}
    />
  );
  const pane = usePane(
    inPane && open
      ? {
          headline: t.ownList.new,
          headlineId: headingId,
          beforeClose: async () => {
            closeIt();
            return false;
          },
          opener: opener.current,
          onBack: () => closeIt(),
          backLabel: t.common.back,
          actions: (
            <>
              <Button kind="filled" onClick={create}>
                {t.ownList.make}
              </Button>
              <Button kind="outlined" onClick={() => closeIt()}>
                {t.common.cancel}
              </Button>
            </>
          ),
          children: (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                create();
              }}
            >
              {nameField}
            </form>
          ),
        }
      : null,
  );

  return (
    <>
      <dialog
        ref={dialog}
        tabIndex={-1}
        aria-label={t.ownList.new}
        onClose={onClose}
        className={`${siteDialogModalClass} mo-editor-quiet-focus`}
      >
        {!inPane && (
          <form
            method="dialog"
            onSubmit={(e) => {
              e.preventDefault();
              create();
            }}
          >
            <SiteDialog
              headline={t.ownList.new}
              actions={
                <>
                  <Button kind="text" type="button" onClick={() => closeIt()}>
                    {t.common.cancel}
                  </Button>
                  <Button kind="text" type="submit">
                    {t.ownList.make}
                  </Button>
                </>
              }
            >
              {nameField}
            </SiteDialog>
          </form>
        )}
      </dialog>
      {pane.portal}
    </>
  );
}
