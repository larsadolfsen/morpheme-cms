import type { ChoiceOption } from './ChoiceOption';
import { useRef } from 'react';
import { PickListItem } from './PickListItem';
import { ChoiceSheet } from './ChoiceSheet';

export function ChoiceListItem<T extends string>({
  title,
  value,
  options,
  search,
  onChange,
}: {
  title: string;
  value: T;
  options: ChoiceOption<T>[];
  search?: string;
  onChange: (v: T) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const chosen = options.find((o) => o.value === value);
  return (
    <PickListItem title={title} chosen={chosen?.label} lang={chosen?.lang} onClick={() => dialog.current?.showModal()}>
      <ChoiceSheet dialog={dialog} title={title} value={value} options={options} search={search} onChange={onChange} />
    </PickListItem>
  );
}
