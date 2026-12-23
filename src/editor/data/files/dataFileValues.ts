import { entryData, type Collection, type DataFile, type Field } from '../../../schema';
import { clean, withDefaults } from '../save/check';
import type { RepoFile } from '../save/github';

export const fieldsOf = (dataFile: DataFile): Field[] => (dataFile.root ? [...dataFile.fields, dataFile.root] : dataFile.fields);

export const listOnly = (dataFile?: DataFile) => !!dataFile?.root && !dataFile.fields.length;

export function valuesOf(text: string, fields: Field[], dataFile: DataFile | undefined, collection: Collection, files: RepoFile[]) {
  if (listOnly(dataFile)) return { [dataFile!.root!.name]: JSON.parse(text) } as Record<string, unknown>;
  return withDefaults(fields, collection.kind === 'folder' && !dataFile ? entryData(collection, text, files) : JSON.parse(text));
}

export function dataOf(fields: Field[], values: Record<string, unknown>, dataFile?: DataFile): unknown {
  const data = clean(fields, values);
  return listOnly(dataFile) ? data[dataFile!.root!.name] : data;
}

export const dataFileIn = (files: RepoFile[], dataFile: DataFile): RepoFile | undefined =>
  files.find((f) => f.path === dataFile.file) ?? (dataFile.optional ? { path: dataFile.file, oid: '', text: '{}\n' } : undefined);
