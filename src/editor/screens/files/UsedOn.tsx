import { useMemo } from 'react';
import { ListItem } from '@theme/ui/List';
import { Group, SupportingText } from '../../../ui';
import { t } from '../../../i18n';
import { collectionsFor } from '../../data/settings/site';
import type { RepoFile } from '../../data/save/github';
import { pageOf } from '../../../../lib/versions.mjs';
import { itemsOf } from '../lists/listItems';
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
  const { types, website } = useMemo(() => {
    const paths = new Set(usedBy.map((f) => f.path));
    const all = files.map((f) => f.path);
    const own = files.filter((f) => paths.has(pageOf(f.path, all)?.path ?? f.path));
    const types = collectionsFor(files)
      .filter((c) => c.kind !== 'files' && usedBy.some((f) => f.path.startsWith(`${c.folder}/`)))
      .map((c) => ({ id: c.id, label: c.label, items: itemsOf(c, own) }))
      .filter(({ items }) => items.length);
    const typed = new Set(types.flatMap(({ items }) => items.map((item) => item.href)));
    return { types, website: usedBy.filter((f) => !typed.has(`#${f.path}`)) };
  }, [usedBy, files]);

  return (
    <section className="mo-stack">
      <h2 className="mo-typescale-title-large">{t.media.usedOn}</h2>
      <div>
        {!usedBy.length && !design && (
          <Group text>
            <SupportingText medium>{t.media.noPages}</SupportingText>
          </Group>
        )}
        {types.map(({ id, label, items }) => (
          <Group key={id} title={label}>
            {items.map((item) => (
              <ListItem
                key={item.href}
                href={item.href}
                onClick={onOpen}
                {...pictureOf(item)}
                headline={item.title}
                supporting={versionLine(item)}
                truncate
                trailing={hiddenIcon(item)}
                trailingIcon="keyboard_arrow_right"
              />
            ))}
          </Group>
        ))}
        {(website.length > 0 || design) && (
          <Group title={t.media.website}>
            {website.map((f) => (
              <ListItem key={f.path} href={`#${f.path}`} onClick={onOpen} headline={f.name} trailingIcon="keyboard_arrow_right" />
            ))}
            {design && <ListItem disabled headline={t.media.siteDesign} />}
          </Group>
        )}
      </div>
    </section>
  );
}
