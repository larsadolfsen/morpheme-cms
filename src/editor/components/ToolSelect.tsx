import { useEffect, useState } from 'react';
import { Select } from './Select';
import { SupportingText } from '../../ui';
import type { InField } from './InField';
import type { Field } from '../../schema';
import { t } from '../../i18n';

type Option = { label: string; value: string };

export function ToolSelect({
  field,
  id,
  inField,
  value,
  onChange,
}: {
  field: Field & { optionsFrom: NonNullable<Field['optionsFrom']> };
  id: string;
  inField: InField;
  value: string;
  onChange: (value: string) => void;
}) {
  const { app, tool, label, value: key } = field.optionsFrom;
  const [loaded, setLoaded] = useState<Option[] | 'failed' | null>(null);
  useEffect(() => {
    let current = true;
    const query = new URLSearchParams({ tool, label, value: key });
    fetch(`/api/mcp-client/${app}/options?${query}`, { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<Option[]>) : Promise.reject(new Error(String(res.status)))))
      .then((list) => current && setLoaded(list))
      .catch(() => current && setLoaded('failed'));
    return () => {
      current = false;
    };
  }, [app, tool, label, key]);
  const options = Array.isArray(loaded) ? loaded : [];
  const shown = value && !options.some((o) => o.value === value) ? [{ label: value, value }, ...options] : options;
  return (
    <>
      <Select
        id={id}
        {...inField}
        title={field.label}
        value={value}
        options={[...(field.required ? [] : [{ value: '', label: t.forms.noChoice }]), ...shown]}
        empty={loaded === null ? t.apps.mcpLoading : t.forms.choose}
        onChange={onChange}
      />
      {loaded === 'failed' && <SupportingText className="mo-editor-supporting-tight">{t.apps.mcpNotLoaded(tool)}</SupportingText>}
    </>
  );
}
