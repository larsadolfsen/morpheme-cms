import { useEffect, useState } from 'react';
import Screen from './editor/shell/Screen';
import { EmptyNote, Group, SearchRow, SupportingText, useKept } from './ui';
import { backFrom } from './editor/data/settings/site';
import { apps } from './editor/data/blocks/registry';
import { themes } from './editor/data/store/themes';
import { byText } from './schema';
import { PACKAGE } from '../lib/cms-version.mjs';
import { editionPhotos } from './editor/data/save/bundledNotes';
import { locale, t } from './i18n';
import {
  CMS_NAME,
  loadLicenses,
  splitCms,
  UNLICENSED,
  type LicensedWork,
  type LicenseKind,
  type LicenseOwner,
  type LicensesFile,
  type LicenseWhere,
  type StoreLicenses,
  type ThirdParty,
} from './editor/data/store/licenseData';
import type { IconRef } from './icon';
import { ListItem } from '@theme/ui/List';

export const LICENSES_ROUTE = 'licenses';

const KIND_ICONS: Record<LicenseKind, IconRef> = {
  font: 'text_fields',
  icons: 'shapes',
  library: 'code',
  image: 'image',
};

export const licenseName = (license: string | null | undefined) => (license === UNLICENSED ? t.licenses.unlicensed : (license ?? ''));

const ownerName = (o: Pick<LicenseOwner, 'kind' | 'key' | 'name'>) =>
  (o.kind === 'app' ? apps.find((a) => a.id === o.key)?.label : themes.find((x) => x.id === o.key)?.name) ?? o.name;

function placesOf(where: LicenseWhere[], owners: LicenseOwner[]) {
  const rank = (w: LicenseWhere) => (w === 'editor' ? 0 : w === 'site' ? 1 : w.startsWith('theme/') ? 2 : 3);
  const named = [...where]
    .sort((a, b) => rank(a) - rank(b))
    .map((w) => {
      if (w === 'editor') return t.licenses.inEditor;
      if (w === 'site') return t.licenses.onSite;
      const owner = owners.find((o) => o.id === w);
      const name = owner ? ownerName(owner) : w.split('/')[1];
      return w.startsWith('app/') ? t.licenses.inApp(name) : t.licenses.inTheme(name);
    });
  return new Intl.ListFormat(locale, { type: 'conjunction' }).format(named);
}

function usageOf(work: LicensedWork, owners: LicenseOwner[], places: boolean) {
  const parts = [t.licenses.kinds[work.kind]];
  if (places && work.where.length) parts[0] += ` ${placesOf(work.where, owners)}`;
  if (work.kind === 'icons' && !work.where.length && !work.via) parts.push(t.licenses.offered);
  if (work.shipped === false) parts.push(t.licenses.notShipped);
  if (work.via?.length) parts.push(t.licenses.via(work.via.join(', ')));
  return parts.join(', ');
}

function LicenseRow({
  icon,
  name,
  lines,
  version,
  href,
}: {
  icon: IconRef;
  name: string;
  lines: string[];
  version?: string | null;
  href?: string;
}) {
  const under = [[version && t.licenses.version(version), lines[0]].filter(Boolean).join(' · '), ...lines.slice(1)].filter(Boolean);
  return (
    <ListItem
      href={href}
      leadingIcon={icon}
      headline={name}
      supporting={
        under.length > 0 &&
        under.map((line) => (
          <span key={line} className="mo-editor-settings-block">
            {line}
          </span>
        ))
      }
      trailingIcon={href ? 'keyboard_arrow_right' : undefined}
    />
  );
}

const byline = (license: string | null | undefined, author: string | null | undefined) =>
  [licenseName(license), author].filter(Boolean).join(' · ');
const hrefOf = (id: string) => `#${LICENSES_ROUTE}/${id}`;

function WorkRow({ work, owners, places, open = true }: { work: LicensedWork; owners: LicenseOwner[]; places: boolean; open?: boolean }) {
  return (
    <LicenseRow
      icon={KIND_ICONS[work.kind]}
      name={work.name}
      lines={[byline(work.license, work.author), usageOf(work, owners, places)]}
      version={work.version}
      href={open && work.text ? hrefOf(work.id) : undefined}
    />
  );
}

function OwnRow({
  owner,
  name,
  open = true,
}: {
  open?: boolean;
  name: string;
  owner: Pick<LicenseOwner, 'author' | 'license' | 'version'> & { id: string; text?: string | null };
}) {
  return (
    <LicenseRow
      icon="workspace_premium"
      name={t.licenses.own(name)}
      lines={[byline(owner.license, owner.author)]}
      version={owner.version}
      href={open && owner.text ? hrefOf(owner.id) : undefined}
    />
  );
}

function useLicenses() {
  const [file, setFile] = useState<LicensesFile | null>();
  useEffect(() => {
    let on = true;
    loadLicenses().then((x) => on && setFile(x));
    return () => {
      on = false;
    };
  }, []);
  return file;
}

const worksOf = (owner: LicenseOwner, file: LicensesFile) =>
  owner.works.map((id) => file.works.find((w) => w.id === id)).filter((w): w is LicensedWork => !!w);

export default function Licenses() {
  const file = useLicenses();
  const [query, setQuery] = useKept('licenses-search', '');
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (...texts: (string | null | undefined)[]) => {
    const all = texts.filter(Boolean).join(' ').toLowerCase();
    return words.every((w) => all.includes(w));
  };
  const fits = (w: LicensedWork) => matches(w.name, w.author, w.license, licenseName(w.license));
  const sorted = (works: LicensedWork[]) => [...works].sort((a, b) => byText(a.name, b.name));

  const owners = file?.owners ?? [];
  const packs = file ? sorted(file.works.filter((w) => w.kind === 'icons' && !w.where.some((x) => x.startsWith('theme/')))) : [];
  const { cms, rest: system } = splitCms(
    file ? sorted(file.works.filter((w) => w.kind !== 'icons' && w.where.some((x) => x === 'editor' || x === 'site'))) : [],
  );
  const ownCms = cms && (fits(cms) || matches(CMS_NAME)) ? cms : null;
  const inUse = owners
    .filter((o) => o.inUse)
    .sort((a, b) => (a.kind === b.kind ? byText(ownerName(a), ownerName(b)) : a.kind === 'theme' ? -1 : 1));
  const groups = [
    { key: 'icons', title: t.licenses.icons, own: null, ownName: '', works: packs.filter(fits) },
    { key: 'system', title: t.licenses.system, own: ownCms, ownName: CMS_NAME, works: system.filter(fits) },
    ...inUse.map((o) => ({
      key: o.id,
      title: o.kind === 'app' ? t.licenses.app(ownerName(o)) : t.licenses.theme(ownerName(o)),
      own: matches(ownerName(o), o.author, o.license, licenseName(o.license)) ? o : null,
      ownName: ownerName(o),
      works: file ? worksOf(o, file).filter(fits) : [],
    })),
  ].filter((g) => g.own || g.works.length);

  return (
    <Screen title={t.common.parts.licenses} wide back={backFrom(LICENSES_ROUTE)}>
      {file === undefined ? (
        <EmptyNote busy>{t.licenses.loading}</EmptyNote>
      ) : file === null ? (
        <EmptyNote>{t.licenses.missing}</EmptyNote>
      ) : (
        <>
          <SearchRow
            value={query}
            onChange={setQuery}
            label={t.common.searchIn(t.common.parts.licenses)}
            className="mo-editor-settings-group"
          />
          {groups.length ? (
            groups.map((g) => (
              <Group key={g.key} title={g.title}>
                {g.own && <OwnRow owner={g.own} name={g.ownName} />}
                {g.works.map((w) => (
                  <WorkRow key={w.id} work={w} owners={owners} places={g.key === 'system' || g.key === 'icons'} />
                ))}
              </Group>
            ))
          ) : (
            <EmptyNote>{t.common.noMatch}</EmptyNote>
          )}
        </>
      )}
    </Screen>
  );
}

const paragraphsOf = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) =>
      p
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line && !/^[-=_*~]+$/.test(line))
        .join(' '),
    )
    .filter(Boolean);

export function LicensePage({ id }: { id: string }) {
  const file = useLicenses();
  const work = file?.works.find((w) => w.id === id);
  const owner = file?.owners.find((o) => o.id === id);
  const isCms = work?.id === PACKAGE;
  const name = isCms ? t.licenses.own(CMS_NAME) : (work?.name ?? (owner ? t.licenses.own(ownerName(owner)) : t.common.parts.licenses));
  const text = work?.text ?? owner?.text;
  const photo = work?.id.startsWith('editions/') ? editionPhotos[work.id.slice('editions/'.length)] : undefined;
  const back = { href: `#${LICENSES_ROUTE}`, label: t.common.parts.licenses };
  return (
    <Screen title={name} wide back={back}>
      {file === undefined ? (
        <EmptyNote busy>{t.licenses.loading}</EmptyNote>
      ) : !work && !owner ? (
        <EmptyNote>{file === null ? t.licenses.missing : t.licenses.notFound}</EmptyNote>
      ) : (
        <>
          <Group>
            {work && !isCms ? (
              <WorkRow work={work} owners={file?.owners ?? []} places open={false} />
            ) : (
              <OwnRow owner={(work ?? owner)!} name={isCms ? CMS_NAME : ownerName(owner!)} open={false} />
            )}
          </Group>
          {photo && <img src={photo} alt={work!.name} className="mo-editor-license-photo" />}
          <section className="mo-editor-settings-section">
            <h2 className="mo-typescale-label-large mo-editor-group-title">{t.licenses.text}</h2>
            {work?.standard && <SupportingText>{t.licenses.standardText(work.license)}</SupportingText>}
            {text ? (
              paragraphsOf(text).map((p, i) => (
                <p key={i} className="mo-editor-license-paragraph">
                  {p}
                </p>
              ))
            ) : (
              <EmptyNote>{t.licenses.noText}</EmptyNote>
            )}
          </section>
        </>
      )}
    </Screen>
  );
}

export function OwnerLicenses({
  id,
  name,
  author,
  version,
  declared,
}: {
  id: LicenseOwner['id'];
  name: string;
  author: string;
  version?: string | null;
  declared: { license?: string; thirdParty?: ThirdParty[] };
}) {
  const file = useLicenses();
  const owner = file?.owners.find((o) => o.id === id);
  const [kind, key] = id.split('/') as ['app' | 'theme', string];
  const self = owner ?? {
    id,
    kind: kind === 'app' ? ('app' as const) : ('theme' as const),
    key,
    name,
    author,
    version: version ?? null,
    license: declared.license ?? '',
    text: null,
  };
  return (
    <Group title={t.common.parts.licenses}>
      <OwnRow owner={self} name={ownerName(self)} />
      {owner && file
        ? worksOf(owner, file).map((w) => <WorkRow key={w.id} work={w} owners={file.owners} places={false} />)
        : (declared.thirdParty ?? []).map((x, i) =>
            'package' in x ? (
              <LicenseRow key={i} icon={KIND_ICONS[x.kind]} name={x.package} lines={[t.licenses.kinds[x.kind]]} />
            ) : (
              <LicenseRow key={i} icon={KIND_ICONS[x.kind]} name={x.name} lines={[byline(x.license, x.author)]} version={x.version} />
            ),
          )}
    </Group>
  );
}

export function StoreLicenseRows({
  licenses,
  name,
  author,
  version,
}: {
  licenses?: StoreLicenses;
  name: string;
  author: string;
  version?: string;
}) {
  if (!licenses) return null;
  return (
    <Group title={t.common.parts.licenses}>
      <LicenseRow icon="workspace_premium" name={t.licenses.own(name)} lines={[byline(licenses.license, author)]} version={version} />
      {licenses.works.map((w, i) => (
        <LicenseRow
          key={i}
          icon={KIND_ICONS[w.kind]}
          name={w.name}
          lines={[byline(w.license, w.author), t.licenses.kinds[w.kind]]}
          version={w.version}
        />
      ))}
    </Group>
  );
}
