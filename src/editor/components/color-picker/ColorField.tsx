import { useRef, useState } from 'react';
import { t } from '../../../i18n';
import { swatchEdge } from './color';
import { ColorText } from './ColorText';
import { BottomSheet } from '../BottomSheet';
import { ColorSheet } from './ColorSheet';

export function ColorField({
  id,
  value,
  label,
  swatches,
  onChange,
}: {
  id: string;
  value: string;
  label: string;
  swatches?: string[];
  onChange: (value: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(0);
  const close = () => dialog.current?.close();
  return (
    <div className="mo-row mo-row-start mo-editor-color-row">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t.common.pickColor(label)}
        title={t.common.pickColor(label)}
        className={`mo-editor-color-button ${swatchEdge}`}
        style={{ background: value }}
        onClick={() => {
          setOpened((n) => n + 1);
          dialog.current?.showModal();
          dialog.current?.focus();
        }}
      />
      <ColorText id={id} value={value} onChange={onChange} />
      <BottomSheet ref={dialog} tabIndex={-1} aria-label={label} onClick={(e) => e.target === dialog.current && close()}>
        {opened > 0 && (
          <ColorSheet key={opened} id={id} title={label} value={value} swatches={swatches} onChange={onChange} onClose={close} />
        )}
      </BottomSheet>
    </div>
  );
}
