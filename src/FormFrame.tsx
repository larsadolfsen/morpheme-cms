import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Screen, { type Back } from './editor/shell/Screen';
import type { TopAppBarScrollBehavior } from '@theme/ui/TopAppBar';
import { ScreenHidden } from './editor/shell/screenHidden';
import { ActionSheet } from './editor/components/ActionSheet';
import { Group, LoadingIndicator } from './ui';
import type { TabChoice } from './editor/components/TabChoice';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import Button from '@theme/ui/Button';
import { hasUnsaved, setUnsaved } from './editor/data/save/deploy';
import { useBuildState } from './editor/data/save/buildState';
import { askToNotify } from './editor/data/notifications/notificationData';
import { choose } from './ask';
import { when } from './when';
import type { Env } from './editor/shell/App';
import { t } from './i18n';

import type { Edit } from './schema';
import type { EditorType } from './editor/data/notifications/notificationData';
import { ListItem } from '@theme/ui/List';

export type Status = { text: string; error?: boolean; edit?: Edit; kind?: EditorType } | null;

export type Publish = {
  label?: string;
  onPublish: () => Promise<unknown>;
  actions?: { label: string; onClick: () => void }[];
};

type Props<T extends string> = {
  title: string;
  back?: Back;
  status?: ReactNode;
  view?: string;
  actions?: ReactNode;
  pageActions?: ReactNode;
  drawer?: ReactNode;
  tabs?: TabChoice<T>;
  dirty: boolean;
  saving: boolean;
  deleting?: boolean;
  onSave: () => Promise<unknown>;
  onDelete?: () => void;
  deleteLabel?: string;
  saveLabel?: string;
  publish?: Publish;
  panel?: boolean;
  wide?: boolean;
  appBar?: TopAppBarScrollBehavior;
  children: ReactNode;
};

export function useSavedAt(env: Env, path: string) {
  const [savedAt, setSavedAt] = useState<Date | null | undefined>(path ? undefined : null);
  useEffect(() => {
    if (path)
      env.savedAt([path]).then(
        (t) => setSavedAt(t[path] ?? null),
        () => setSavedAt(null),
      );
  }, []);
  return [savedAt, setSavedAt] as const;
}

export function savedStatus({
  savedAt,
  saving,
  deleting,
  isNew,
}: {
  savedAt?: Date | null;
  saving: boolean;
  deleting?: boolean;
  isNew?: boolean;
}) {
  if (deleting) return <LoadingIndicator>{t.app.busy.deleting}</LoadingIndicator>;
  if (saving) return <LoadingIndicator>{t.app.busy.saving}</LoadingIndicator>;
  if (savedAt) return t.app.lastSaved(when(savedAt));
  return isNew ? t.app.notSavedYet : undefined;
}

let saveOpen: (() => Promise<boolean>) | null = null;
let discardOpen: (() => void) | null = null;

export async function mayLeave() {
  if (!hasUnsaved()) return true;
  const answer = await choose({
    title: t.app.unsavedTitle,
    text: t.app.unsaved,
    choices: [...(saveOpen ? [{ value: 'save', label: t.common.save }] : []), { value: 'discard', label: t.app.discard }],
    cancel: false,
  });
  if (!answer) return false;
  if (answer.choice === 'save' && !(await saveOpen?.())) return false;
  if (answer.choice === 'discard') discardOpen?.();
  setUnsaved(false);
  return true;
}

let formPages: string[] = [];

export function useFormPages(pages: string[]) {
  const key = pages.join('\n');
  useEffect(() => {
    formPages = key.split('\n');
    return () => {
      formPages = [];
    };
  }, [key]);
}

export const inForm = (from: string, to: string) => from !== to && formPages.includes(from) && formPages.includes(to);

export function leaveTo(to: string | (() => void)) {
  const go = typeof to === 'string' ? () => (location.hash = to) : to;
  void mayLeave().then((yes) => yes && go());
}

export function useUnsavedGuard(dirty: boolean, save: () => Promise<unknown>, discard?: () => void) {
  const latest = useRef(save);
  latest.current = save;
  const dropping = useRef(discard);
  dropping.current = discard;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    setUnsaved(true);
    saveOpen = async () => {
      askToNotify();
      return (await latest.current()) === true;
    };
    discardOpen = () => dropping.current?.();
    return () => {
      window.removeEventListener('beforeunload', warn);
      setUnsaved(false);
      saveOpen = null;
      discardOpen = null;
    };
  }, [dirty]);
}

export function SaveBar({ saving, onSave }: { saving: boolean; onSave: () => Promise<unknown> }) {
  return (
    <ActionSheet label={t.common.saveChanges} className="mo-editor-save-bar">
      <div className="mo-editor-form-actions">
        <Button
          kind="filled"
          disabled={saving}
          busy={saving}
          onClick={() => {
            askToNotify();
            void onSave();
          }}
        >
          {t.common.saveChanges}
        </Button>
      </div>
    </ActionSheet>
  );
}

export default function FormFrame<T extends string>({
  title,
  back,
  status,
  view,
  actions,
  pageActions,
  drawer,
  tabs,
  dirty,
  saving,
  deleting,
  onSave,
  onDelete,
  deleteLabel,
  saveLabel,
  publish,
  panel,
  wide,
  appBar,
  children,
}: Props<T>) {
  const save = useRef(onSave);
  save.current = onSave;
  const lastPublishLabel = useRef<string | undefined>(undefined);
  if (publish?.label) lastPublishLabel.current = publish.label;
  const hidden = useContext(ScreenHidden);
  const publishing = useBuildState() === 'updating' && !!lastPublishLabel.current && !dirty;
  useUnsavedGuard(dirty, () => save.current());
  const wasSaving = useRef(false);
  useEffect(() => {
    const done = wasSaving.current && !saving;
    wasSaving.current = !!saving;
    if (!done) return;
    requestAnimationFrame(() => {
      const at = document.activeElement;
      if (at && at !== document.body) return;
      const back =
        document.querySelector<HTMLElement>('[role=textbox][aria-label="Text"]') ??
        document.querySelector<HTMLElement>('h1[tabindex="-1"]');
      back?.focus({ preventScroll: true });
    });
  }, [saving]);

  return (
    <Screen
      title={title}
      status={status}
      panel={panel}
      appBar={appBar}
      wide={wide}
      drawer={drawer}
      tabs={tabs}
      back={back && { guard: leaveTo, ...back }}
      actions={
        <>
          {actions}
          {(dirty || saving) && (
            <Tooltip text={saveLabel ?? t.common.saveChanges}>
              <IconButton
                icon="save"
                label={saveLabel ?? t.common.saveChanges}
                kind={publish?.label || publishing ? 'standard' : 'filled'}
                disabled={saving}
                busy={saving && !deleting}
                onClick={() => {
                  askToNotify();
                  void onSave();
                }}
              />
            </Tooltip>
          )}
          {(publish?.label || publishing) && (
            <Tooltip text={publish?.label ?? lastPublishLabel.current ?? ''}>
              <IconButton
                icon="publish"
                label={publish?.label ?? lastPublishLabel.current ?? ''}
                kind="filled"
                disabled={saving}
                busy={publishing}
                onClick={() => {
                  askToNotify();
                  void publish?.onPublish();
                }}
              />
            </Tooltip>
          )}
        </>
      }
      pageActions={
        pageActions || view ? (
          <>
            {pageActions}
            {view && (
              <Tooltip text={t.app.viewOnSite}>
                <IconButton href={view} target="_blank" rel="noopener" label={t.app.viewOnSite} icon="open_in_new" />
              </Tooltip>
            )}
          </>
        ) : undefined
      }
    >
      <div className="mo-editor-stack-300">{children}</div>
      {(onDelete || publish?.actions?.length) && (
        <div className="mo-editor-form-more mo-editor-stack-200">
          {!!publish?.actions?.length && (
            <Group>
              {publish.actions.map((a) => (
                <ListItem key={a.label} disabled={saving} onClick={a.onClick} headline={a.label} />
              ))}
            </Group>
          )}
          {onDelete && (
            <div className="mo-editor-danger-buttons">
              <Button kind="filled" tone="error" icon="delete" disabled={saving} onClick={onDelete}>
                {deleting ? <LoadingIndicator>{t.app.busy.deleting}</LoadingIndicator> : (deleteLabel ?? t.common.delete)}
              </Button>
            </div>
          )}
        </div>
      )}
    </Screen>
  );
}
