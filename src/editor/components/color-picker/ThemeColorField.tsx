import { useRef } from 'react';
import type { InField } from '../InField';
import { SiteTextFieldButton } from '../../../themeUi';
import { BottomSheet } from '../BottomSheet';
import { SheetTitle } from '../SheetTitle';
import { SheetBody } from '../SheetBody';
import { swatchEdge } from './color';
import { ThemeColors, type ThemeColorOption } from './ThemeColors';

export function ThemeColorField({
  id,
  title,
  value,
  options,
  defaultColor,
  onChange,
  label,
  hint,
  problem,
}: InField & {
  id?: string;
  title: string;
  value: string;
  options: ThemeColorOption[];
  defaultColor: string;
  onChange: (value: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <SiteTextFieldButton
        id={id}
        label={label ?? title}
        supporting={hint}
        error={problem}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          dialog.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' });
        }}
      >
        <span
          className={`mo-keep mo-editor-swatch ${swatchEdge}`}
          style={{ background: `var(--mo-sys-color-${value || defaultColor})` }}
          aria-hidden="true"
        />
        <span className="mo-fill mo-truncate">{options.find((o) => o.value === value)?.label}</span>
      </SiteTextFieldButton>
      <BottomSheet ref={dialog} aria-label={title} onClick={(e) => e.target === dialog.current && close()}>
        <SheetTitle title={title} onClose={close} />
        <SheetBody>
          <ThemeColors
            label={title}
            value={value}
            options={options}
            defaultColor={defaultColor}
            onChange={(color) => {
              onChange(color);
              close();
            }}
          />
        </SheetBody>
      </BottomSheet>
    </>
  );
}
