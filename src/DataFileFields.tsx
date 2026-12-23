import type { DataFile } from './schema';
import { FieldList } from './editor/blocks/fields/FieldList';
import { MenuList } from './editor/blocks/fields/MenuList';

export function DataFileFields({
  dataFile,
  value,
  onChange,
  add,
}: {
  dataFile: DataFile;
  value: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
  add?: boolean;
}) {
  const root = dataFile.root;
  return (
    <>
      {dataFile.fields.length > 0 && (
        <FieldList fields={dataFile.fields} value={value} onChange={(v) => onChange(v as Record<string, unknown>)} />
      )}
      {root && (
        <MenuList
          field={root}
          value={(value[root.name] ?? []) as unknown[]}
          onChange={(v) => onChange({ ...value, [root.name]: v })}
          add={add}
        />
      )}
    </>
  );
}
