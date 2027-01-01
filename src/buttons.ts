import { config } from '@site/config';
import { siteText, t } from './i18n';
import { iconOptions } from './icon';
import type { Field } from './schema';
import type { Option } from './editor/blocks/fields/context';
import type { BlockData } from './blocks';
import type { ButtonTargetName } from './standard/site';
import { blockButtonKinds, type BlockButtonKind, type ButtonKind } from './standard/view';

export type Button = {
  label?: string;
  to?: string;
  href?: string;
  promotion?: string;
  copyText?: string;
  kind?: string;
  icon?: string;
};

export type ButtonView = {
  href?: string;
  copyText?: string;
  opens?: string;
  text: string;
  kind: ButtonKind;
  icon?: string;
};

export const targets: ButtonTargetName[] = config.buttonTargets ?? [];

export const buttonList: Field = {
  name: 'items',
  label: t.blocks.buttons.items,
  singular: t.blocks.buttons.item,
  type: 'list',
  summary: 'label',
  fields: [
    {
      name: 'label',
      label: t.blocks.buttons.text,
      type: 'string',
      max: 30,
      hint: [
        t.blocks.buttons.textHint(targets.map((o) => siteText(o.label))),
        ...targets.flatMap((o) => (o.note ? [siteText(o.note)] : [])),
      ].join(' '),
    },
    {
      name: 'to',
      label: t.blocks.buttons.to,
      type: 'select',
      required: true,
      default: targets[0]?.value ?? 'page',
      options: [
        ...targets.map((o) => ({ label: siteText(o.label), value: o.value })),
        { label: t.blocks.buttons.page, value: 'page' },
        { label: t.blocks.buttons.promotion, value: 'promotion' },
        { label: t.blocks.buttons.copy, value: 'copy' },
      ],
    },
    {
      name: 'promotion',
      label: t.blocks.buttons.promotionLabel,
      type: 'relation',
      to: 'promotions',
      required: true,
      only: { field: 'to', is: ['promotion'] },
    },
    {
      name: 'copyText',
      label: t.blocks.buttons.copyText,
      type: 'string',
      required: true,
      hint: t.blocks.buttons.copyTextHint,
      only: { field: 'to', is: ['copy'] },
    },
    {
      name: 'href',
      label: t.blocks.buttons.href,
      type: 'relation',
      to: 'pages',
      fixed: true,
      hint: t.blocks.buttons.hrefHint,
      only: { field: 'to', is: ['copy', 'promotion'], not: true },
    },
    {
      name: 'kind',
      label: t.blocks.buttons.kind,
      type: 'select',
      segments: true,
      sample: 'button',
      required: true,
      default: 'filled',
      options: blockButtonKinds.map((k) => ({ label: t.blocks.buttons.kinds[k], value: k })),
    },
    {
      name: 'icon',
      label: t.blocks.buttons.icon,
      type: 'select',
      icons: true,
      hint: t.blocks.buttons.iconHint,
      options: [
        { label: t.blocks.buttons.arrow, value: 'arrow_forward' },
        { label: t.blocks.buttons.calendar, value: 'calendar_today' },
        ...iconOptions(t.blocks.icons),
      ],
    },
  ],
};

const fieldOf = (name: string) => buttonList.fields!.find((field) => field.name === name)!;

/** The buttons of a promotion: each is stored with a plain address or a text to copy. */
export const actionList: Field = {
  ...buttonList,
  name: 'potentialAction',
  fields: [
    { ...fieldOf('label'), hint: undefined, required: true },
    {
      ...fieldOf('to'),
      default: 'page',
      options: [
        { label: t.blocks.buttons.page, value: 'page' },
        { label: t.blocks.buttons.address, value: 'address' },
        { label: t.blocks.buttons.promotion, value: 'promotion' },
        { label: t.blocks.buttons.copy, value: 'copy' },
      ],
    },
    { ...fieldOf('href'), hint: undefined, required: true, only: { field: 'to', is: ['page'] } },
    {
      name: 'address',
      label: t.blocks.buttons.addressLabel,
      type: 'string',
      required: true,
      hint: t.text.linkAddressHint,
      only: { field: 'to', is: ['address'] },
    },
    fieldOf('promotion'),
    fieldOf('copyText'),
  ],
};

/** The one action of an action button, which has an icon and always opens something. */
export const actionButtonList: Field = {
  ...actionList,
  required: true,
  maxItems: 1,
  fields: [
    ...actionList.fields!.flatMap((field) => {
      if (field.name === 'copyText') return [];
      if (field.name === 'to') return [{ ...field, options: field.options!.filter(({ value }) => value !== 'copy') }];
      return [field.name === 'address' ? { ...field, hint: t.blocks.actionButton.addressHint } : field];
    }),
    { ...fieldOf('icon'), required: true, hint: undefined },
  ],
};

export const promotionOf = ({ to = 'page', href, promotion }: Button, promotions: Option[] = []) => {
  if (to === 'promotion') return promotion;
  return to === 'page' ? promotions.find((o) => `#${o.value}` === href)?.value : undefined;
};

export const textOf = (b: Button, data: BlockData) => {
  const own = b.label?.trim();
  if (b.to === 'copy') return copyViewOf(b).text;
  const opens = promotionOf(b, data.relations.promotions);
  if (opens) return own || data.relations.promotions?.find((o) => o.value === opens)?.label || '';
  if (b.to === 'page') return own || data.site.pages.find((p) => p.path === b.href)?.title || b.href || '';
  const target = data.site.buttons[b.to ?? ''];
  return [own || target?.text, target?.after].filter(Boolean).join(' ');
};

export const kindOf = (b: Button): BlockButtonKind =>
  b.kind === 'elevated' ? 'tonal' : (blockButtonKinds.find((k) => k === b.kind) ?? 'filled');

export const copyViewOf = ({ label, copyText = '', ...b }: Button): ButtonView => ({
  copyText,
  text: label?.trim() || copyText,
  kind: kindOf(b),
  icon: b.icon,
});

export const buttonViewOf = (b: Button, data: BlockData): ButtonView => {
  if (b.to === 'copy') return copyViewOf(b);
  const opens = promotionOf(b, data.relations.promotions);
  const leads = opens ? { opens } : { href: b.href ?? '' };
  return { ...leads, text: textOf(b, data), kind: kindOf(b), icon: b.icon };
};
