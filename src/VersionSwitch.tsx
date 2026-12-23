import type { Version } from '../lib/versions.mjs';
import { Notice } from './ui';
import type { TabChoice } from './editor/components/TabChoice';
import Button from '@theme/ui/Button';
import ButtonGroup from '@theme/ui/ButtonGroup';
import { t } from './i18n';

export type VersionSwitchProps = {
  entry: { path: string; collection: string; title: string; post: boolean };
  versions: Version[];
  editing: string;
  busy: boolean;
  onEdit: (id: string) => void;
  publish: (id?: string) => Promise<unknown>;
  schedule: (at: string | null, id?: string) => Promise<unknown>;
  unpublish: () => Promise<unknown>;
  discard: (id?: string) => Promise<unknown>;
};

export function versionTabs({
  versions,
  editing,
  busy,
  onEdit,
}: Pick<VersionSwitchProps, 'versions' | 'editing' | 'busy' | 'onEdit'>): TabChoice<string> | undefined {
  const waiting = versions.find((v) => v.id !== 'live');
  if (!waiting) return undefined;
  return {
    label: t.forms.versions.switchLabel,
    kind: 'secondary',
    value: editing === 'live' ? 'live' : waiting.id,
    options: [
      { value: 'live', label: t.forms.versions.live },
      {
        value: waiting.id,
        label: waiting.publishAt ? t.forms.versions.scheduled : t.forms.versions.draft,
      },
    ],
    onChange: (id) => {
      if (!busy) onEdit(id);
    },
  };
}

export default function VersionSwitch({ versions, editing, busy, onEdit }: VersionSwitchProps) {
  const waiting = versions.find((v) => v.id !== 'live');
  if (!waiting) return null;
  return (
    <ButtonGroup
      kind="connected"
      label={t.forms.versions.switchLabel}
      selection="required"
      value={[editing === 'live' ? 'live' : waiting.id]}
      onChange={([next]) => next && onEdit(next)}
    >
      <Button kind="filled" value="live" disabled={busy}>
        {t.forms.versions.live}
      </Button>
      <Button kind="filled" value={waiting.id} disabled={busy}>
        {waiting.publishAt ? t.forms.versions.scheduled : t.forms.versions.draft}
      </Button>
    </ButtonGroup>
  );
}

export function WaitingNotice({ editsLive, when }: { editsLive: boolean; when?: string }) {
  const v = t.forms.versions;
  return editsLive ? (
    <Notice title={v.noticeLiveTitle}>{v.noticeLive}</Notice>
  ) : (
    <Notice title={v.noticeWaitingTitle}>{when ? v.noticeScheduled(when) : v.noticeWaiting}</Notice>
  );
}
