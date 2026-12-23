import { useState } from 'react';
import { savedTheme, setTheme, type Theme } from '../../../theme';
import { t } from '../../../i18n';
import ButtonGroup from '@theme/ui/ButtonGroup';
import Button from '@theme/ui/Button';

export function ThemePicker() {
  const [theme, pick] = useState(savedTheme);
  const choices: { value: Theme; label: string; icon: string }[] = [
    { value: 'light', label: t.library.themes.light, icon: 'light_mode' },
    { value: 'auto', label: t.library.themes.auto, icon: 'contrast' },
    { value: 'dark', label: t.library.themes.dark, icon: 'dark_mode' },
  ];
  return (
    <ButtonGroup
      kind="connected"
      label={t.library.theme}
      selection="required"
      value={[theme]}
      onChange={([value]) => {
        if (!value) return;
        pick(value as Theme);
        setTheme(value as Theme);
      }}
    >
      {choices.map(({ value, label, icon }) => (
        <Button key={value} kind="filled" value={value} icon={icon}>
          {label}
        </Button>
      ))}
    </ButtonGroup>
  );
}
