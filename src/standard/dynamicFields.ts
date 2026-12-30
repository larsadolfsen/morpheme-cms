import { t } from '../i18n';
import { materialIcon } from '../icon';
import type { Field } from '../schema';

export const whenDynamic = { field: 'entryMode', is: ['dynamic'] };

export const whenStatic: Field['only'] = { ...whenDynamic, not: true };

export const hasEntryMode = (fields: Field[] | undefined) => !!fields?.some((f) => f.name === 'entryMode');

export const entryModeField: Field = {
  name: 'entryMode',
  label: t.blocks.dynamicBlock.mode,
  type: 'select',
  segments: true,
  default: 'static',
  hint: t.blocks.dynamicBlock.modeHint,
  options: [
    { label: t.blocks.dynamicBlock.modeStatic, value: 'static', icon: materialIcon('edit') },
    { label: t.blocks.dynamicBlock.modeDynamic, value: 'dynamic', icon: materialIcon('database') },
  ],
};

export const dynamicFields: Field[] = [
  entryModeField,
  {
    name: 'from',
    label: t.blocks.dynamicBlock.from,
    type: 'relation',
    to: 'contentTypes',
    required: true,
    hint: t.blocks.dynamicBlock.fromHint,
    only: whenDynamic,
    keep: true,
  },
  {
    name: 'tags',
    label: t.blocks.dynamicBlock.tags,
    type: 'relation',
    to: 'categories',
    multiple: true,
    add: t.blocks.dynamicBlock.addTag,
    hint: t.blocks.dynamicBlock.tagsHint,
    only: whenDynamic,
    keep: true,
  },
  {
    name: 'howMany',
    label: t.blocks.dynamicBlock.howMany,
    type: 'number',
    hint: t.blocks.dynamicBlock.howManyHint,
    only: whenDynamic,
    keep: true,
  },
];
