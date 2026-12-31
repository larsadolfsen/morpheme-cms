import type { ComponentType, ReactNode } from 'react';
import { activeApps, appIdOf } from '../../../apps';
import { blockNameOf } from '../../../../lib/appId.mjs';
import { appShapes, isUnknownType } from '../../../../lib/blocks.mjs';
import { htmlBlock, type BlockData, type BlockDefinition, type BlockProps, type DrawBlock, type SiteBlock } from '../../../blocks';
import { check, templateProblems } from '../save/check';
import { slugOf, type Field, type Lead, type Template } from '../../../schema';
import { config, everyFixedPage, fixedPages, standardPages, standardPaths, Texts, type Props, type StandardPage } from '@site/editor';
import { readFields, splitFrontmatter } from '../../../../lib/frontmatter.mjs';
import { partsOfMarkdown, sectionsFromParts } from '../../../sections.mjs';
import { blockViews } from '../../../standard/themeBlocks';
import { InEditor, OnSite, type View, type ViewOf } from '../../../standard/view';
import { appBlocks, appInlines, appViewOfs, appViews } from '../files/appFiles';
import { inlineViews } from '../../../inlineViews';
import { blocksIn, splitBlocks } from '../../../../lib/blocks.mjs';
import { hasStoredForm } from '../../../../lib/storage/pageFileBlocks.mjs';
import { t } from '../../../i18n';
import { localSiteBlock } from '../settings/site';
import { scoped } from '../../../standard/appScope';
import { whenStatic } from '../../../standard/dynamicFields';

export { apps } from '../settings/site';

const standard = import.meta.glob<{ default: BlockDefinition }>('../../../standard/*/index.tsx', { eager: true });
const views = import.meta.glob<{ viewOf: ViewOf<unknown> }>('../../../standard/*/view.ts', { eager: true });
const fromApps = appBlocks;

function drawn(View: View<unknown> | undefined, viewOf: ViewOf<unknown> | undefined): SiteBlock['draw'] {
  if (!View || !viewOf) return undefined;
  return (props, data, headingId) => {
    const view = viewOf(props, data);
    return view === null ? null : <View view={view} headingId={headingId} />;
  };
}

const scopedOf = <P extends object>(path: string, Component: ComponentType<P> | undefined) => Component && scoped(appIdOf(path), Component);

const beside = (path: string, file: string) => `${path.slice(0, path.lastIndexOf('/'))}/${file}`;

export const standardTypes = new Set(Object.keys(standard).map(blockNameOf));

export const siteBlocks: SiteBlock[] = [
  ...Object.entries(standard).map(([path, m]) => ({
    ...m.default,
    draw: drawn(blockViews[blockNameOf(path)], views[beside(path, 'view.ts')]?.viewOf),
    inlineView: inlineViews[blockNameOf(path)],
    type: blockNameOf(path),
    standard: true,
  })),
  ...Object.entries(fromApps).map(([path, m]) => {
    const { componentType, itemType } = m.default;
    appShapes.set(blockNameOf(path), { componentType, itemType });
    return localSiteBlock({
      ...m.default,
      fields: m.default.fields.map((f) => (f.name === 'itemListElement' ? { only: whenStatic, keep: true, ...f } : f)),
      draw: drawn(scopedOf(path, appViews[beside(path, 'View.tsx')]?.default), appViewOfs[beside(path, 'viewOf.ts')]?.viewOf),
      inlineView: scopedOf(path, appInlines[beside(path, 'Inline.tsx')]?.default),
      type: blockNameOf(path),
      app: appIdOf(path),
    });
  }),
  htmlBlock,
];

export function offBlocks(files: { path: string; text: string }[]): string[] {
  try {
    const off = JSON.parse(files.find((f) => f.path === config.blockSettings)?.text ?? '{}').off;
    return Array.isArray(off) ? off.map(String) : [];
  } catch {
    return [];
  }
}

export function notOffered(files: { path: string; text: string }[]): string[] {
  const installed = activeApps(files);
  return [...offBlocks(files), ...siteBlocks.filter((b) => b.app && !installed.includes(b.app)).map((b) => b.type)];
}

export const withPageBlocks = (fields: Field[]): Field[] =>
  fields.map((f) =>
    f.type === 'blocks' && f.pageBlocks
      ? {
          ...f,
          blocks: [
            ...(f.blocks ?? []),
            ...siteBlocks.filter((b) => b.type !== htmlBlock.type && !f.blocks?.some((own) => own.type === b.type)),
          ],
        }
      : f,
  );

export function standardPageOf(file: { path: string; text: string }, files: { path: string; text: string }[]): StandardPage | undefined {
  if (!config.standardPages || !file.path.startsWith(`${config.folders.pages}/`)) return undefined;
  const own = String(readFields(splitFrontmatter(file.text).yaml).path ?? `/${slugOf(file.path, config.folders.pages)}/`);
  const paths = standardPaths(files.find((f) => f.path === config.standardPages)?.text);
  return standardPages.find((p) => paths[p.key] === own);
}

export const asStandardTemplate = (template: Template | undefined, standard: StandardPage | undefined): Template | undefined => {
  const own = standard?.template;
  if (!own) return template;
  return {
    ...template,
    ...own,
    max: { ...template?.max, ...own.max },
    required: [...(template?.required ?? []), ...(own.required ?? [])],
    locked: [...(template?.locked ?? []), ...(own.locked ?? [])],
  };
};

export function aboutUnknown(type: string): string {
  if (!hasStoredForm(type)) return t.blocks.gone(type);
  const app = type.includes('/') && type.split('/')[0];
  return app && !siteBlocks.some((b) => b.app === app) ? t.blocks.unknown.app(app) : t.blocks.unknown.kind;
}

export function blockProblems(text: string, template?: Template, leads?: Record<string, Lead>): string[] {
  const name = (type: string) => siteBlocks.find((b) => b.type === type)?.label ?? type;
  const rules = template
    ? templateProblems(
        template,
        blocksIn(text).map((b) => ({ type: b.type, hidden: b.props.hidden })),
        name,
      )
    : [];
  const parts = leads
    ? (sectionsFromParts(partsOfMarkdown(splitFrontmatter(text).body), leads) as { type: string; hidden?: boolean }[])
        .filter((s) => s.type !== 'text' && !s.hidden)
        .map(({ type, ...props }) => ({ type, props }))
    : splitBlocks(text, null);
  const own = parts.flatMap((part) => {
    if (!('type' in part)) return [];
    const block = siteBlocks.find((b) => b.type === part.type);
    if (!block) return isUnknownType(part.type) ? [] : [t.blocks.gone(part.type)];
    const problem = check(block.fields, part.props, block.label);
    return problem ? [problem] : [];
  });
  return [...own, ...rules];
}

export function preview(type: string, props: BlockProps, data: BlockData, onSite = false, headingId?: string) {
  const file = data.page?.file;
  const drawOf = (t: string) => siteBlocks.find((b) => b.type === t)?.draw;
  const block: DrawBlock = (t, p) => drawOf(t)?.(p, data) ?? null;
  const fixed = file ? (fixedPages[file]?.[type] ?? everyFixedPage[type]) : undefined;
  const own = drawOf(type);
  const Where = onSite ? OnSite : InEditor;
  return fixed || own ? (
    <Where>
      <Texts.Provider value={data.site}>
        <Drawn draw={() => (fixed ? fixed(props as Props, data, block) : own!(props, data, headingId))} />
      </Texts.Provider>
    </Where>
  ) : null;
}

function Drawn({ draw }: { draw: () => ReactNode }) {
  return draw();
}
