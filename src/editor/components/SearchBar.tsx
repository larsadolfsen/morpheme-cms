import { type Ref, type ReactNode, useRef, type MouseEvent, type ChangeEvent } from 'react';
import { SiteIconButton, SiteSearchBar } from '../../themeUi';
import { t } from '../../i18n';

export function SearchBar({
  value,
  onChange,
  label,
  className = '',
  inputRef,
  leading,
  trailing,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  className?: string;
  inputRef?: Ref<HTMLInputElement>;
  leading?: ReactNode;
  trailing?: ReactNode;
}) {
  const own = useRef<HTMLInputElement | null>(null);
  const clear = value ? (
    <SiteIconButton
      icon="close"
      label={t.common.clearSearch}
      onMouseDown={(e: MouseEvent) => e.preventDefault()}
      onClick={() => {
        onChange('');
        own.current?.focus();
      }}
    />
  ) : undefined;
  const tools = [clear, trailing].filter(Boolean);
  return (
    <SiteSearchBar
      label={label}
      leading={leading}
      trailing={tools.length ? tools : undefined}
      placeholder={t.common.search}
      className={`mo-editor-search-field ${className}`}
      ref={(node: HTMLInputElement | null) => {
        own.current = node;
        if (typeof inputRef === 'function') inputRef(node);
        else if (inputRef) inputRef.current = node;
      }}
      value={value}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
    />
  );
}
