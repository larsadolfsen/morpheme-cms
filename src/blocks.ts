import type { ComponentType, ReactNode } from 'react';
import type { InlineViewProps } from './inlineViews';
import type { Block, Edit, Field, Lead, Relation } from './schema';
import type { ListRows, Option, TestimonialRow } from './editor/blocks/fields/context';
import type { SiteData } from '@site/editor';
import type { StandardSiteData } from './standard/site';
import { HTML } from './markdown.mjs';
import { withoutColors } from '../lib/text-colors.mjs';
import { hasStoredForm } from '../lib/storage/pageFileBlocks.mjs';
import { t } from './i18n';
import { materialIcon, type IconComponent as Icon } from './icon';

export type BlockProps = Record<string, unknown>;

export type Warning = { title: string; text: string };

export type DrawBlock = (type: string, props: BlockProps) => ReactNode;

export type BlockGroup = 'cards' | 'lists' | 'buttons' | 'media' | 'content' | 'developer';
export const blockGroups: BlockGroup[] = ['cards', 'lists', 'buttons', 'media', 'content', 'developer'];

export type SiteBlock = {
  type: string;
  label: string;
  hint?: string;
  group?: BlockGroup;
  edit?: Edit;
  fields: Field[];
  detail?: (props: BlockProps, data: BlockData) => string[];
  nameOf?: (props: BlockProps) => string;
  warnings?: (was: BlockProps, now: BlockProps, data: BlockData) => Warning[];
  written?: boolean;
  former?: boolean;
  headerOnly?: boolean;
  componentType?: string;
  itemType?: string;
  lead?: Lead;
  inline?: InlineSpec;
  shown?: boolean;
  preview?: boolean;
  example?: BlockProps;
  icon: Icon;
  draw?: (props: Record<string, any>, data: BlockData, headingId?: string) => ReactNode;
  inlineView?: ComponentType<InlineViewProps>;
  over?: (props: BlockProps) => boolean;
  standard?: boolean;
  app?: string;
};

export type InlineSpec = {
  item: string;
  single?: boolean;
  fields: string[];
  icon?: string;
  link?: string;
  media?: string[];
  blockMedia?: string[];
  itemMedia?: string;
  onItem?: string[];
  typed?: string[];
  kept?: string[];
  settings?: string[];
  barLink?: boolean;
  max?: number;
  blockSettings?: boolean | ((props: BlockProps) => boolean);
  grid?: {
    addColumnBefore: string;
    addColumnAfter: string;
    deleteRow: string;
    deleteColumn: string;
    alignLeft: string;
    alignCenter: string;
    alignRight: string;
    alignAuto: string;
  };
  texts: {
    addAbove: string;
    addBelow: string;
    link?: string;
    row: string;
    settings?: string;
    icon?: string;
    changeLink?: string;
    type?: string;
  };
};

export type BlockDefinition = Omit<SiteBlock, 'type' | 'standard' | 'app' | 'draw'>;
export const defineBlock = (block: BlockDefinition) => block;

export type BlockData = {
  lists: ListRows;
  testimonials: TestimonialRow[];
  relations: Record<Relation, Option[]>;
  site: SiteData & StandardSiteData;
  path?: string;
  page?: { file: string; values: Record<string, unknown> };
  libraryAlt?: (src: string) => { alt?: string; decorative?: boolean } | undefined;
  pickImages?: () => Promise<string[] | null>;
};

function exampleFields(fields: Field[], data: BlockData): BlockProps {
  return Object.fromEntries(
    fields.map((f): [string, unknown] => {
      if (f.default !== undefined && f.default !== '') return [f.name, f.default];
      switch (f.type) {
        case 'string':
        case 'text':
        case 'markdown':
          return [f.name, f.label];
        case 'number':
          return [f.name, 1];
        case 'select':
          return [f.name, f.options?.[0]?.value ?? ''];
        case 'relation': {
          const values = (data.relations[f.to!] ?? []).map((o) => o.value);
          return [f.name, f.multiple ? values.slice(0, 3) : (values[0] ?? '')];
        }
        case 'object':
          return [f.name, exampleFields(f.fields!, data)];
        case 'list':
          return [f.name, Array.from({ length: Math.min(3, f.maxItems ?? 3) }, () => exampleFields(f.fields!, data))];
        case 'boolean':
          return [f.name, false];
        case 'blocks':
          return [f.name, []];
        default:
          return [f.name, ''];
      }
    }),
  );
}

export const exampleOf = (block: SiteBlock, data: BlockData): BlockProps => block.example ?? exampleFields(block.fields, data);

export const plain = (s: unknown) =>
  withoutColors(String(s))
    .replace(/<div data-block="[^"]+"[^>]*><\/div>/g, ' ')
    .replace(/!\[(?:\\.|[^\\\]])*\]\([^)]*\)/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/[*_`#>[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
export const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export function valueText(f: Field, v: unknown, data: BlockData, n = 140): string {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
  switch (f.type) {
    case 'string':
    case 'text':
    case 'markdown':
      return cut(plain(v), n);
    case 'number':
      return `${f.label}: ${v}`;
    case 'select':
      return f.options?.find((o) => o.value === v)?.label ?? String(v);
    case 'relation': {
      const options = [...(data.relations[f.to!] ?? []), ...(f.fixed ? data.relations.fixed : [])];
      const name = (x: unknown) => options.find((o) => o.value === x)?.label ?? String(x);
      return Array.isArray(v) ? v.map(name).join(', ') : name(v);
    }
    case 'object':
      return f.fields!.map((g) => valueText(g, (v as BlockProps)[g.name], data, n)).find(Boolean) ?? '';
    case 'list': {
      const one = (item: unknown) =>
        f.field
          ? valueText(f.field, item, data, 60)
          : (f
              .fields!.filter((g) => !f.summary || [f.summary].flat().some((path) => path.split('.')[0] === g.name))
              .map((g) => valueText(g, (item as BlockProps)[g.name], data, 60))
              .find(Boolean) ?? '');
      return `${f.label}: ${(v as unknown[]).map(one).filter(Boolean).join(' · ')}`;
    }
    default:
      return '';
  }
}

export function describe(block: SiteBlock, props: BlockProps, data: BlockData): string[] {
  const lines = block.detail
    ? block.detail(props, data)
    : block.fields.map((f) => valueText(f, props[f.name], data)).filter((line) => line && line !== block.label);
  return lines.filter(Boolean).slice(0, 8);
}

/** What the editor says in the place of a block it can't draw: one of an app the site doesn't have, or of a kind the editor doesn't know. */
export function aboutUnknown(type: string): string {
  if (!hasStoredForm(type)) return t.blocks.gone(type);
  return type.includes('/') ? t.blocks.unknown.app(type.split('/')[0]) : t.blocks.unknown.kind;
}

export const sectionBlocks = (blocks: Block[], leads: Record<string, Lead> = {}): SiteBlock[] =>
  blocks.map((b) => {
    if ('draw' in b) {
      const lead = leads[b.type];
      return lead ? { ...(b as SiteBlock), lead, fields: b.fields.filter((f) => !inLead(f.name, lead)) } : (b as SiteBlock);
    }
    return sectionBlock(
      b,
      b.fields.filter((f) => !inLead(f.name, b.lead)),
    );
  });

const inLead = (name: string, lead?: Lead) =>
  !!lead && (name === lead.heading || name === lead.body || (!!lead.image && ['image', 'imageAlt', 'imageDecorative'].includes(name)));

const sectionIcons: Record<string, Icon> = {
  text: materialIcon('format_align_left'),
  booking: materialIcon('calendar_check'),
  posts: materialIcon('newspaper'),
};

const sectionBlock = (b: Block, fields: Field[]): SiteBlock => ({
  type: b.type,
  label: b.label,
  icon: sectionIcons[b.type] ?? materialIcon('grid_view'),
  hint: b.hint,
  edit: b.edit,
  fields,
  lead: b.lead,
  written: b.type === 'text',
});

function htmlLines(code: string): string[] {
  const src = /<iframe[^>]*\ssrc="([^"]*)"/i.exec(code)?.[1] ?? '';
  const title = /\stitle="([^"]*)"/i.exec(code)?.[1];
  const what = /youtube\.com|youtu\.be/.test(src)
    ? t.blocks.html.youtube
    : /vimeo\.com/.test(src)
      ? t.blocks.html.vimeo
      : code.includes('calendly')
        ? t.blocks.html.calendly
        : /^<table/i.test(code.trim())
          ? t.blocks.html.table
          : '';
  const start = code.trim().replace(/\s+/g, ' ');
  return [what && title ? `${what}: ${title}` : what, start.length > 120 ? `${start.slice(0, 120)}…` : start];
}

export const htmlBlock: SiteBlock = {
  type: HTML,
  group: 'developer',
  label: t.blocks.html.label,
  icon: materialIcon('code'),
  hint: t.blocks.html.hint,
  fields: [{ name: 'code', label: t.blocks.html.code, type: 'text', required: true }],
  detail: (p) => htmlLines(String(p.code ?? '')),
  shown: true,
  standard: true,
};
