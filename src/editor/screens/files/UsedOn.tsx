import { ListItem } from '@theme/ui/List';
import { Group, SupportingText } from '../../../ui';
import { t } from '../../../i18n';
import { collectionsFor } from '../../data/settings/site';
import type { RepoFile } from '../../data/save/github';
import { DRAFTS } from '../../../../lib/versions.mjs';
import { itemsOf, type Item } from '../lists/listItems';
import { hiddenIcon, pictureOf, versionLine } from '../lists/TreeRows';

export function UsedOn({
  usedBy,
  design,
  files,
  onOpen,
}: {
  usedBy: { path: string; name: string }[];
  design: boolean;
  files: RepoFile[];
  onOpen?: () => void;
}) {
  const names = new Map(usedBy.map((f) => [`#${f.path}`, f.name]));
  const own = files.filter((f) => names.has(`#${f.path}`) || f.path.startsWith(`${DRAFTS}/`));
  const types = collectionsFor(files)
    .filter((c) => c.kind !== 'files')
    .map((c) => ({ id: c.id, label: c.label, items: itemsOf(c, own) }))
    .filter(({ items }) => items.length);
  const typed = new Set(types.flatMap(({ items }) => items.map((item) => item.href)));
  const website = [...names].filter(([href]) => !typed.has(href)).map(([href, title]) => ({ href, title, detail: '' }));
  const row = (item: Item) => (
    <ListItem
      key={item.href}
      href={item.href}
      onClick={onOpen}
      {...(item.versions ? pictureOf(item) : {})}
      headline={names.get(item.href)}
      supporting={versionLine(item)}
      truncate
      trailing={hiddenIcon(item)}
      trailingIcon="keyboard_arrow_right"
    />
  );

  return (
    <Group title={t.media.usedOn} groups>
      {!names.size && !design && (
        <Group text>
          <SupportingText medium>{t.media.noPages}</SupportingText>
        </Group>
      )}
      {types.map(({ id, label, items }) => (
        <Group key={id} title={label}>
          {items.map(row)}
        </Group>
      ))}
      {(website.length > 0 || design) && (
        <Group title={t.media.website}>
          {website.map(row)}
          {design && <ListItem disabled headline={t.media.siteDesign} />}
        </Group>
      )}
    </Group>
  );
}
