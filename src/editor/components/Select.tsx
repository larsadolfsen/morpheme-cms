import type { InField } from './InField';
import type { ChoiceOption } from './ChoiceOption';
import { useRef } from 'react';
import { useAtLeast } from '../hooks/useAtLeast';
import { SiteTextFieldMenu, SiteTextFieldButton } from '../../themeUi';
import { ChoiceSheet } from './ChoiceSheet';

export function Select<T extends string>({
  id,
  title,
  value,
  options,
  empty,
  search,
  href,
  onChange,
  label,
  hint,
  problem,
}: InField & {
  id?: string;
  title: string;
  value: T;
  options: ChoiceOption<T>[];
  empty?: string;
  search?: string;
  href?: string;
  onChange: (v: T) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const wide = useAtLeast('medium');
  const chosen = options.find((o) => o.value === value);
  if (wide && !href && !search && !options.some((o) => o.group || o.detail))
    return (
      <SiteTextFieldMenu
        id={id}
        label={label ?? title}
        supporting={hint}
        error={problem}
        options={options}
        value={value}
        onChange={(v) => onChange(v as T)}
      />
    );
  const shown = (
    <span lang={chosen?.lang} className={`mo-fill mo-truncate ${chosen ? '' : 'mo-editor-placeholder-value'}`}>
      {chosen ? chosen.label : empty}
    </span>
  );
  if (href)
    return (
      <SiteTextFieldButton id={id} href={href} trailingIcon="keyboard_arrow_right" label={label} supporting={hint} error={problem}>
        {shown}
      </SiteTextFieldButton>
    );
  return (
    <>
      <SiteTextFieldButton
        id={id}
        label={label}
        supporting={hint}
        error={problem}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          dialog.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' });
        }}
      >
        {shown}
      </SiteTextFieldButton>
      <ChoiceSheet dialog={dialog} title={title} value={value} options={options} search={search} onChange={onChange} />
    </>
  );
}
