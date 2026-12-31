import type { DataFile, Field } from '../../../schema';
import { withDefaults } from '../save/check';
import type { RepoFile } from '../save/github';

export const fieldsOf = (dataFile: DataFile): Field[] => (dataFile.root ? [...dataFile.fields, dataFile.root] : dataFile.fields);

export const valuesOf = (text: string, fields: Field[]) => withDefaults(fields, JSON.parse(text));

export const dataFileIn = (files: RepoFile[], dataFile: DataFile): RepoFile | undefined =>
  files.find((f) => f.path === dataFile.file) ?? (dataFile.optional ? { path: dataFile.file, oid: '', text: '{}\n' } : undefined);
