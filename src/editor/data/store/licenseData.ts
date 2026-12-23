import { PACKAGE } from '../../../../lib/cms-version.mjs';

export type LicenseKind = 'font' | 'icons' | 'library' | 'image';

export type ThirdParty =
  | { package: string; kind: LicenseKind; author?: string; file?: string }
  | { name: string; version?: string; author: string; license: string; file: string; kind: LicenseKind };

export const UNLICENSED = 'UNLICENSED';

export type LicenseWhere = 'editor' | 'site' | `app/${string}` | `theme/${string}`;

export type LicensedWork = {
  id: string;
  name: string;
  version: string | null;
  author: string;
  license: string;
  text: string;
  standard?: boolean;
  kind: LicenseKind;
  where: LicenseWhere[];
  via?: string[];
  shipped?: false;
};

export type LicenseOwner = {
  id: `app/${string}` | `theme/${string}`;
  kind: 'app' | 'theme';
  key: string;
  name: string;
  version: string | null;
  author: string;
  license: string;
  text: string | null;
  works: string[];
  inUse: boolean;
};

export type LicensesFile = { works: LicensedWork[]; owners: LicenseOwner[] };

export type StoreLicense = Pick<LicensedWork, 'name' | 'version' | 'author' | 'license' | 'kind'>;

export type StoreLicenses = { license: string; works: StoreLicense[] };

let loaded: Promise<LicensesFile | null> | undefined;

export function loadLicenses(): Promise<LicensesFile | null> {
  loaded ??= fetch('/editor/licenses.json', { cache: 'no-store' })
    .then((res) => (res.ok ? (res.json() as Promise<LicensesFile>) : null))
    .catch(() => null);
  return loaded;
}

export function splitCms<W extends Pick<LicensedWork, 'id'>>(works: W[]): { cms: W | null; rest: W[] } {
  return { cms: works.find((w) => w.id === PACKAGE) ?? null, rest: works.filter((w) => w.id !== PACKAGE) };
}

export const CMS_NAME = 'Morpheme CMS';
