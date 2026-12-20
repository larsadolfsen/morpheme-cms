import type { ChangeEvent } from 'react';
import IconButton from '@theme/ui/IconButton';
import TextField from '@theme/ui/TextField';
import Tooltip from '@theme/ui/Tooltip';

type EditableTitleProps = {
  id: string;
  label: string;
  suffix?: string;
  value: string;
  editing: boolean;
  draft: string;
  busy?: boolean;
  commitDisabled?: boolean;
  editLabel: string;
  cancelLabel: string;
  commitLabel: string;
  onDraftChange: (draft: string) => void;
  onEdit?: () => void;
  onCancel: () => void;
};

export default function EditableTitle({
  id,
  label,
  suffix,
  value,
  editing,
  draft,
  busy,
  commitDisabled,
  editLabel,
  cancelLabel,
  commitLabel,
  onDraftChange,
  onEdit,
  onCancel,
}: EditableTitleProps) {
  return (
    <TextField
      id={id}
      label={label}
      suffix={suffix}
      autoComplete="off"
      {...(editing
        ? { value: draft, autoFocus: true, onChange: (e: ChangeEvent<HTMLInputElement>) => onDraftChange(e.target.value) }
        : { value, readOnly: true })}
      trailing={
        editing ? (
          <>
            <Tooltip text={cancelLabel}>
              <IconButton icon="close" label={cancelLabel} onClick={onCancel} />
            </Tooltip>
            <Tooltip text={commitLabel}>
              <IconButton type="submit" icon="check" label={commitLabel} kind="filled" busy={busy} disabled={busy || commitDisabled} />
            </Tooltip>
          </>
        ) : onEdit ? (
          <Tooltip text={editLabel}>
            <IconButton icon="edit" label={editLabel} onClick={onEdit} />
          </Tooltip>
        ) : undefined
      }
    />
  );
}
