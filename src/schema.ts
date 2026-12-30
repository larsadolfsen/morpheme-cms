import type { ComponentType, ReactNode } from 'react';
import type { BlockData } from './blocks';
import type { AppCategory } from './store';
import type { AppPageProps } from './apps';
import type { SiteData } from '@site/editor';
import { locale } from './i18n';
import type { IconComponent as Icon } from './icon';

export type Relation = string;

export type Only = {
  field: string;
  is: string[];
  not?: boolean;
  loose?: boolean;
  and?: Only;
  or?: Only;
};

export type Field = {
  name: string;
  label: string;
  type:
    | 'string'
    | 'text'
    | 'number'
    | 'date'
    | 'datetime'
    | 'boolean'
    | 'image'
    | 'readonly'
    | 'select'
    | 'relation'
    | 'object'
    | 'list'
    | 'blocks'
    | 'markdown';
  hint?: string;
  address?: 'page' | 'post';
  placeholder?: (site: SiteData) => string;
  libraryText?: string | string[];
  edit?: Edit;
  required?: boolean;
  max?: number;
  pattern?: [string, string];
  digitsInPairs?: number | true;
  phone?: string;
  chips?: 'one' | 'many';
  options?: {
    label: string;
    value: string;
    icon?: Icon;
    swatch?: string;
    hint?: string;
    onPage?: Relation;
    disabled?: boolean;
    stored?: boolean;
    only?: Only;
  }[];
  optionsFrom?: { app: string; tool: string; label: string; value: string };
  offered?: 'templates';
  secret?: boolean;
  iconColor?: boolean;
  icons?: boolean;
  iconsOpen?: boolean;
  segments?: boolean;
  sample?: 'button';
  dots?: boolean;
  cards?: boolean;
  narrow?: boolean;
  locked?: boolean;
  page?: ComponentType<FieldPageProps>;
  to?: Relation;
  multiple?: boolean;
  add?: string;
  fixed?: boolean;
  onPage?: boolean;
  maxItems?: number;
  fields?: Field[];
  field?: Field;
  heading?: { label: string; hint?: string };
  links?: boolean;
  summary?: string | string[];
  singular?: string;
  default?: unknown;
  defaultToken?: string;
  missing?: unknown;
  only?: Only;
  versions?: boolean;
  toggle?: [string, string];
  switchFor?: string;
  keep?: boolean;
  layout?: boolean;
  blocks?: Block[];
  pageBlocks?: boolean;
  intro?: string;
  leads?: Record<string, Lead>;
  template?: Template;
};

export type FieldPageProps = {
  field: Field;
  value: string;
  values: Record<string, unknown>;
  onChange: (value: string) => void;
};

export type Template = {
  blocks?: string[];
  max?: Record<string, number>;
  required?: string[];
  locked?: string[];
  start?: string[];
};

export type Opens = { label: string; as?: string };

export type Edit = {
  to: string;
  text: string;
  page?: string;
};

export type Block = {
  type: string;
  label: string;
  hint?: string;
  edit?: Edit;
  fields: Field[];
  lead?: Lead;
};

export type Lead = { heading?: string; body?: string; list?: boolean; image?: boolean };

type Base = {
  id: string;
  label: string;
  singular: string;
  create?: string;
};

export type MarkdownCollection = Base & {
  kind: 'markdown';
  folder: string;
  fields: Field[];
  deletable?: boolean;
  blocks?: boolean;
  template?: Template;
};

export type FolderCollection = Base & {
  kind: 'folder';
  folder: string;
  fields: Field[];
  deletable?: boolean;
  orderable?: boolean;
  slugFrom: string | string[];
  kinds?: string;
  summary: (data: Record<string, unknown>) => string;
  detail?: (data: Record<string, unknown>) => string;
  filters?: { field: string; all: string }[];
  shownOn?: { pages: string; tags?: string; everywhere?: { field: string; is: string } };
  opens?: Record<string, Opens>;
  onOff?: string;
  omit?: Record<string, string[]>;
  draws?: Record<string, (values: Record<string, any>, data: BlockData) => ReactNode>;
  drawPart?: (values: Record<string, any>, data: BlockData, part: KindPart) => ReactNode;
  fresh?: { field: string; heading: string; label: (data: Record<string, unknown>) => string; notice: string; approve: string };
  upgrade?: (data: Record<string, unknown>, files: { path: string; text: string }[]) => Record<string, unknown>;
};

export const entryData = (collection: FolderCollection, text: string, files: { path: string; text: string }[]) => {
  const data = JSON.parse(text) as Record<string, unknown>;
  return collection.upgrade ? collection.upgrade(data, files) : data;
};

export const entryName = (collection: FolderCollection, data: Record<string, unknown>) =>
  [collection.summary(data), collection.detail?.(data)].filter(Boolean).join(' · ');

export type KindPart = {
  View: ComponentType<{ view: any; button: ReactNode }>;
  viewOf: (values: Record<string, any>, data: BlockData) => unknown;
  surface?: 'dialog' | 'bottom-sheet';
};

export type OwnedList = FolderCollection & {
  icon: Icon;
  asRows?: { title: string; text?: string; icon?: string; href?: string; tags?: string };
  fieldKinds?: Record<string, string>;
  examples?: Record<string, unknown>[];
};

export type DataFile = {
  file: string;
  label: string;
  view: string;
  fields: Field[];
  root?: Field;
  byLabel?: boolean;
  optional?: boolean;
};

export function fixedName(file: DataFile, data?: string | Record<string, unknown>): string {
  if (file.byLabel) return file.label;
  try {
    const heading = (typeof data === 'string' ? JSON.parse(data) : data)?.heading;
    return typeof heading === 'string' && heading.trim() ? heading.trim() : file.label;
  } catch {
    return file.label;
  }
}

export type FilesCollection = Base & {
  kind: 'files';
  files: DataFile[];
  pages?: boolean;
};

export type Collection = MarkdownCollection | FolderCollection | FilesCollection;

export function collectionOf(collections: Collection[], path: string): { collection: Collection; dataFile?: DataFile } | null {
  for (const collection of collections) {
    if (collection.kind === 'files') {
      const dataFile = collection.files.find((f) => f.file === path);
      if (dataFile) return { collection, dataFile };
    } else if (path.startsWith(`${collection.folder}/`)) {
      return { collection };
    }
  }
  return null;
}

export const slugOf = (path: string, folder: string) => path.slice(folder.length + 1).replace(/(\/index)?\.(md|json)$/, '');

const sortable = (title: string) => title.replace(/^[^\p{L}\p{N}]+/u, '');
export const byText = (a: string, b: string) => sortable(a).localeCompare(sortable(b), locale);

export const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/\u00e6/g, 'ae')
    .replace(/\u00f8/g, 'oe')
    .replace(/\u00e5/g, 'aa')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export type Part = {
  id: string;
  label: string;
  icon: Icon;
  file?: string;
  at?: string;
  fields?: Field[];
  defaults?: Record<string, unknown>;
  upgrade?: (data: Record<string, unknown>) => Record<string, unknown>;
  upgradeValues?: (values: Record<string, unknown>) => Record<string, unknown>;
  preview?: {
    type: string;
    props?: Record<string, unknown>;
    shared?: boolean;
    variants?: PreviewVariant[];
  };
  href?: string;
  detail?: string;
  trailing?: ReactNode;
  back?: { href: string; label: string };
  commit?: string;
  changedTo?: (values: Record<string, unknown>, props: AppPageProps) => Promise<string | undefined>;
  parts?: Part[];
  apps?: AppCategory[];
  below?: 'keywords';
  opens?: 'consents';
  rows?: boolean;
};

export type PartScreen = { id: string; label: string; parts: Part[]; apps?: AppCategory[] };

export type PreviewVariant = { label: string; props: Record<string, unknown>; hint?: string };

export type SiteProps<P = Record<string, any>> = {
  props: P;
  index: number;
  path?: string;
  preview?: boolean;
  texts?: Record<string, any>;
  html?: string;
};
