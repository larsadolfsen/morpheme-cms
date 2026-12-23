import { useState, useEffect, type ChangeEvent, type KeyboardEvent } from 'react';
import { SiteTextField } from '../../../themeUi';
import { t } from '../../../i18n';

function colorOf(typed: string): string {
  const hex = typed.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  if (/^[0-9a-f]{3}$/.test(hex)) return `#${[...hex].map((c) => c + c).join('')}`;
  return '';
}

export function ColorText({
  id,
  value,
  label,
  onChange,
}: {
  id: string;
  value: string;
  label?: string;
  onChange: (value: string) => void;
}) {
  const [typed, setTyped] = useState(value);
  const [wrong, setWrong] = useState(false);
  useEffect(() => {
    if (colorOf(typed) !== value) setTyped(value);
    setWrong(false);
  }, [value]);
  return (
    <SiteTextField
      id={id}
      aria-label={label}
      className="mo-fill mo-editor-hex-input"
      error={wrong ? t.common.notAColor : undefined}
      value={typed}
      spellCheck={false}
      autoCapitalize="off"
      onChange={(e: ChangeEvent<HTMLInputElement>) => {
        setTyped(e.target.value);
        const color = colorOf(e.target.value);
        if (color) {
          setWrong(false);
          if (color !== value) onChange(color);
        }
      }}
      onKeyDown={(e: KeyboardEvent) => e.key === 'Enter' && e.preventDefault()}
      onBlur={() => {
        const color = colorOf(typed);
        if (color) setTyped(color);
        setWrong(!color);
      }}
    />
  );
}
