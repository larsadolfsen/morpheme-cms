import type { Field } from '../../../schema';
import { useState, useContext } from 'react';
import { useAllIconNames, Icon } from '../../../icon';
import { t } from '../../../i18n';
import { AroundHere } from './context';
import { IconPicker } from '../../components/IconPicker';
import { iconColorOf } from '../../../iconColor';

export function IconField({ id, field, text, onChange }: { id?: string; field: Field; text: string; onChange: (value: string) => void }) {
  const [wanted, setWanted] = useState(false);
  const all = useAllIconNames(wanted);
  const choices = [...(field.required ? [] : [{ label: t.forms.noIcon, value: '' }]), ...field.options!];
  const around = useContext(AroundHere);
  return (
    <IconPicker
      iconColor={field.name === 'icon' ? iconColorOf(around?.value?.iconColor) : undefined}
      id={id}
      label={field.label}
      value={text}
      options={choices}
      all={all}
      onSearch={() => setWanted(true)}
      startOpen={field.iconsOpen}
      icon={(name, size) => <Icon name={name} size={size} />}
      onChange={onChange}
    />
  );
}
