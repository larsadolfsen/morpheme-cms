import { entryData, type Collection, type DataFile, type Field } from '../../../schema';
import { clean, withDefaults } from '../save/check';
import type { RepoFile } from '../save/github';

export const fieldsOf = (dataFile: DataFile): Field[] => (dataFile.root ? [...dataFile.fields, dataFile.root] : dataFile.fields);

export function valuesOf(text: string, fields: Field[], dataFile: DataFile | undefined, collection: Collection, files: RepoFile[]) {
  return withDefaults(fields, collection.kind === 'folder' && !dataFile ? entryData(collection, text, files) : JSON.parse(text));
}

export const dataOf = (fields: Field[], values: Record<string, unknown>): unknown => clean(fields, values);

export const dataFileIn = (files: RepoFile[], dataFile: DataFile): RepoFile | undefined =>
  files.find((f) => f.path === dataFile.file) ?? (dataFile.optional ? { path: dataFile.file, oid: '', text: '{}\n' } : undefined);
