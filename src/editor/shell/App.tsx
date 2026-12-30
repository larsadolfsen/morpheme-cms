import '../../editor.css';
import type { Relation, Collection, FolderCollection } from '../../schema';
import type { Option, ListRows, TestimonialRow } from '../blocks/fields/context';
import { type SiteData, config, whatIsAt } from '@site/editor';
import type { RepoFile, Change, Version, DeletedFile, keepsPages, schedulePage, unpublishPage } from '../data/save/github';
import type { Status } from './FormFrame';
import type { AppNeeds, ShownApp, ShownTheme, ShownIconPack, StoreFile, StoreApp, StoreTheme } from '../../store';
import type { Missing } from './notFound';
import { t } from '../../i18n';
import { readAll, lookup, endOf, entriesOf } from '../data/lists/redirectData';
import { useEffect } from 'react';
import { trackPopupButtons } from '../data/notifications/popupState';
import { ensureAnnouncer } from '../../../lib/announce';
import { InEditor, EditorOwn } from '../../standard/view';
import { Editor } from './Editor';

export type Env = {
  relations: Record<Relation, Option[]>;
  lists: ListRows;
  testimonials: TestimonialRow[];
  site: SiteData;
  media: RepoFile[];
  files: RepoFile[];
  notify: (status: Status) => void;
  commit: (message: string, changes: Change[], change: string, onSite?: boolean) => Promise<Record<string, string>>;
  savedAt: (paths: string[]) => Promise<Record<string, Date>>;
  pages: {
    inDatabase: typeof keepsPages;
    schedule: typeof schedulePage;
    unpublish: typeof unpublishPage;
  };
  versions: (path: string, after?: string) => Promise<{ versions: Version[]; more: string | null }>;
  versionText: (version: Version, path: string) => Promise<string | null>;
  deleted: (folder: string, options?: { text?: boolean }) => Promise<DeletedFile[]>;
  taken: (address: string, redirects: RepoFile[]) => Taken | null;
  load: (paths: string[]) => Promise<RepoFile[]>;
  folder: (path: string) => Promise<RepoFile[]>;
  store: {
    connected: () => Promise<boolean>;
    catalog: () => Promise<ShownApp[]>;
    themes: () => Promise<ShownTheme[]>;
    iconPacks: () => Promise<ShownIconPack[]>;
    files: (of: { files: StoreFile[]; label?: string; name?: string }) => Promise<{ path: string; content: string | Uint8Array }[]>;
    needs: (app: StoreApp) => Promise<AppNeeds | undefined>;
    screenshots: (app: StoreApp) => Promise<{ src: string; label: string }[]>;
    themeScreenshots: (theme: Pick<StoreTheme, 'screenshots' | 'files'>) => Promise<{ key: string; src: string }[]>;
  };
  bytes: (oid: string, address?: string) => Promise<Uint8Array>;
  notFound: { list: () => Promise<Missing[] | null>; forget: (paths: string[]) => Promise<void> };
  appApi: (app: string, path?: string, init?: RequestInit) => Promise<Response>;
  forget: (paths: string[]) => void;
  onUploaded: (files: RepoFile[]) => void;
  onSaved: (file: RepoFile, more?: { files: RepoFile[]; removed: string[] }) => void;
  remove: (collection: Collection & { folder: string }, file: RepoFile, deleting: (b: boolean) => void) => void;
  removeMany: (collection: Collection & { folder: string }, files: RepoFile[]) => Promise<boolean>;
  nextOrder: (collection: FolderCollection) => number;
  reorder: (collection: Collection, files: RepoFile[]) => Promise<string>;
};

const RESERVED = config.reserved;

export type Taken = { text: string; redirect?: { end: string; name: string; via: number } };

export function taken(address: string, relations: Record<Relation, Option[]>, redirects: RepoFile[]): Taken | null {
  const pages = [...relations.pages, ...relations.fixed].map((o) => o.value);
  const posts = relations.blog.map((o) => `/${o.value}/`);
  if (pages.includes(address) || posts.includes(address) || RESERVED.includes(address)) return { text: t.app.addressTaken(address) };
  const all = readAll(redirects);
  const look = lookup(all);
  if (look(address) === undefined) return null;
  const { end } = endOf(address, look);
  const via = entriesOf(all).filter((e) => e.from !== address && e.to.split('#')[0] === address).length;
  const name = whatIsAt(end, relations);
  return { text: t.app.addressRedirects(address, name), redirect: { end, name, via } };
}

export default function App() {
  useEffect(() => trackPopupButtons(), []);
  useEffect(() => {
    ensureAnnouncer();
  }, []);
  return (
    <InEditor>
      <EditorOwn>
        <Editor />
      </EditorOwn>
    </InEditor>
  );
}
