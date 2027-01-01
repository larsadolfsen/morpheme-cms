import { ListItem } from '@theme/ui/List';
import { Group, SupportingText } from '../../../ui';
import { t } from '../../../i18n';
import { collections } from '../../data/settings/site';
import type { RepoFile } from '../../data/save/github';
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
  const uses = (kinds: typeof collections) => kinds.flatMap((c) => itemsOf(c, files).filter((item) => names.has(item.href)));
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
  const settings = uses(collections.filter((c) => c.kind === 'files'));

  return (
    <section className="mo-stack">
      <h2 className="mo-typescale-title-large mo-editor-inset">{t.media.usedOn}</h2>
      {!names.size && !design && (
        <div className="mo-editor-inset">
          <SupportingText medium>{t.media.noPages}</SupportingText>
        </div>
      )}
      {collections
        .filter((c) => c.kind !== 'files')
        .map((c) => ({ id: c.id, label: c.label, items: uses([c]) }))
        .filter(({ items }) => items.length)
        .map(({ id, label, items }) => (
          <Group key={id} title={label}>
            {items.map(row)}
          </Group>
        ))}
      {(settings.length > 0 || design) && (
        <Group title={t.media.website}>
          {settings.map(row)}
          {design && <ListItem disabled headline={t.media.siteDesign} />}
        </Group>
      )}
    </section>
  );
}
