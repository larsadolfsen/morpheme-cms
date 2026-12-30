import { useMemo } from 'react';
import Screen from './editor/shell/Screen';
import { PartGroup, Part, PartsShown } from './PartsShown';
import { CoverageSummary } from './CoverageSummary';
import { ComponentGallery, galleryGroups } from './ComponentGallery';
import { Preview } from './editor/components/Preview';
import { exampleOf, type BlockData, type BlockProps, type SiteBlock } from './blocks';
import { apps, preview, siteBlocks, standardTypes } from './editor/data/blocks/registry';
import { exampleImage, exampleData, kindExample } from './editor/screens/developer/examples';
import type { Field, FolderCollection, PreviewVariant } from './schema';
import { kindDraw } from './apps';
import { defaultOf } from './editor/blocks/fields/defaultOf';
import { collections } from './editor/data/settings/site';
import { t } from './i18n';

const { screens } = t.parts;
const back = { href: '#developer/parts', label: t.common.parts.editorParts };

function imaged(fields: Field[], props: BlockProps): BlockProps {
  const filled = { ...props };
  for (const f of fields) {
    const v = filled[f.name];
    if (f.type === 'image' && !v) filled[f.name] = exampleImage;
    else if (f.type === 'object' && f.fields) filled[f.name] = imaged(f.fields, (v ?? {}) as BlockProps);
    else if (f.type === 'list' && f.fields && Array.isArray(v)) filled[f.name] = v.map((item) => imaged(f.fields!, item as BlockProps));
  }
  return filled;
}

function versionsOf(block: SiteBlock): PreviewVariant[] {
  const [first, ...rest] = block.fields.filter((f) => f.type === 'select' && f.segments && !f.only);
  if (!first?.options) return [{ label: '', props: {} }];
  return [
    ...first.options.map((o) => ({ label: o.label, props: { [first.name]: o.value }, hint: o.hint })),
    ...rest.flatMap((c) => {
      const byDefault = defaultOf(c);
      return (c.options ?? [])
        .filter((o) => o.value !== byDefault)
        .map((o) => ({ label: o.label, props: { [c.name]: o.value }, hint: o.hint }));
    }),
    ...block.fields
      .filter((f) => f.type === 'select' && f.versions && f.only)
      .flatMap((c) => {
        const gate = block.fields.find((g) => g.name === c.only!.field);
        const on = gate?.options?.find((o) => o.value === c.only!.is[0]);
        const byDefault = defaultOf(c);
        return (c.options ?? [])
          .filter((o) => o.value !== byDefault)
          .map((o) => ({
            label: on ? `${on.label} · ${o.label}` : o.label,
            props: { [c.only!.field]: c.only!.is[0], ...(o.only ? { [o.only.field]: o.only.is[0] } : {}), [c.name]: o.value },
            hint: o.hint,
          }));
      }),
  ];
}

function BlockShown({ block, data }: { block: SiteBlock; data: BlockData }) {
  const example = exampleOf(block, data);
  return versionsOf(block).map((v) => (
    <Part key={v.label} name={v.label ? `${block.label} · ${v.label}` : block.label} use={v.hint ?? block.hint}>
      <Preview>{preview(block.type, imaged(block.fields, { ...example, ...v.props }), data)}</Preview>
    </Part>
  ));
}

const standardBlocks = siteBlocks.filter((b) => standardTypes.has(b.type));

export function ComponentParts() {
  return (
    <Screen title={screens.components} back={back}>
      <div className="mo-editor-parts-sections">
        <div className="mo-editor-parts-intro">
          <p className="mo-editor-parts-intro-text">{screens.componentsIntro}</p>
          <CoverageSummary />
        </div>
        <PartsShown groups={galleryGroups(true)} keep="parts-components" search={screens.search} none={screens.none} styleFilter>
          <ComponentGallery editor />
        </PartsShown>
      </div>
    </Screen>
  );
}

export function BlocksParts() {
  const data = useMemo(exampleData, []);
  const blocks = [...standardBlocks, ...apps.flatMap((app) => siteBlocks.filter((b) => b.app === app.id))];
  return (
    <Screen title={screens.blocks} back={back}>
      <div className="mo-editor-parts-sections">
        <p className="mo-editor-parts-intro-text">{screens.blocksIntro}</p>
        <PartsShown
          groups={blocks.map((b) => ({ id: b.type, title: b.label }))}
          keep="parts-blocks"
          search={screens.search}
          none={screens.none}
        >
          {blocks.map((b) => (
            <PartGroup key={b.type} group={b.type}>
              <BlockShown block={b} data={data} />
            </PartGroup>
          ))}
        </PartsShown>
      </div>
    </Screen>
  );
}

export const kindLists = () => collections.filter((c): c is FolderCollection => c.kind === 'folder' && !!c.kinds && !!c.fields?.length);

export function KindParts({ id }: { id: string }) {
  const data = useMemo(exampleData, []);
  const list = kindLists().find((c) => c.id === id);
  const kindField = list?.fields.find((f) => f.name === list.kinds);
  if (!list || !kindField) return null;
  const own = (kindField.options ?? []).flatMap((o) => {
    const draw = list.draws?.[o.value];
    return draw ? [{ id: o.value, label: o.label, hint: o.hint, variants: [{ label: '', props: {} }], draw }] : [];
  });
  const added = apps.flatMap((app) => {
    const kind = app.kinds?.[list.id];
    const draw = kind && kindDraw(kind, list);
    return kind && draw
      ? [{ id: app.id, label: kind.label, hint: kind.hint, variants: kind.variants ?? [{ label: '', props: {} }], draw }]
      : [];
  });
  const kinds = [...own, ...added];
  return (
    <Screen title={list.label} back={back}>
      <div className="mo-editor-parts-sections">
        <p className="mo-editor-parts-intro-text">{screens.kindsIntro(list.singular)}</p>
        <PartsShown
          groups={kinds.map((k) => ({ id: k.id, title: k.label }))}
          keep={`parts-list-${list.id}`}
          search={screens.search}
          none={screens.none}
        >
          {kinds.map((k) => (
            <PartGroup key={k.id} group={k.id}>
              {k.variants.map((v) => (
                <Part key={v.label} name={v.label ? `${k.label} · ${v.label}` : k.label} use={k.hint}>
                  <Preview>{k.draw({ ...kindExample(list, k.id), ...v.props }, data)}</Preview>
                </Part>
              ))}
            </PartGroup>
          ))}
        </PartsShown>
      </div>
    </Screen>
  );
}
