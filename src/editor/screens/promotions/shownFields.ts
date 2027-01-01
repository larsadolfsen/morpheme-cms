import type { Field } from '../../../schema';
import { t } from '../../../i18n';

const say = t.promotions;
const byItself = { field: 'openOn', is: ['button'], not: true };

const numbers = (shown: number[], stored: string | undefined, label: (n: number) => string) =>
  [...new Set([...shown, ...(stored === undefined ? [] : [Number(stored)])])]
    .sort((a, b) => a - b)
    .map((n) => ({ label: label(n), value: String(n) }));

/** The fields for when and where a promotion is shown. Only a pop-up has a moment to open, and `stored` keeps a number that isn't among the choices. */
export const shownFields = (opens: boolean, stored: { delay?: string; scroll?: string }): Field[] => [
  ...(opens
    ? ([
        {
          name: 'openOn',
          label: say.openOn,
          type: 'select',
          required: true,
          default: 'time',
          hint: say.openOnHint,
          options: [
            { label: say.openOnTime, value: 'time' },
            { label: say.openOnScroll, value: 'scroll' },
            { label: say.openOnExit, value: 'exit', hint: say.openOnExitHint },
            { label: say.openOnButton, value: 'button' },
          ],
        },
        {
          name: 'delay',
          label: say.delay,
          type: 'select',
          required: true,
          default: '5',
          options: numbers([0, 5, 10, 30], stored.delay, (n) => (n ? say.seconds(n) : say.atOnce)),
          only: { field: 'openOn', is: ['time'] },
        },
        {
          name: 'scroll',
          label: say.scroll,
          type: 'select',
          required: true,
          default: '25',
          options: numbers([25, 50, 75, 100], stored.scroll, say.percent),
          only: { field: 'openOn', is: ['scroll'] },
        },
      ] satisfies Field[])
    : []),
  {
    name: 'where',
    label: say.where,
    type: 'select',
    required: true,
    default: 'some',
    options: [
      { label: say.everywhere, value: 'all' },
      { label: say.some, value: 'some' },
      { label: say.tagged, value: 'tags' },
    ],
    only: byItself,
  },
  {
    name: 'pages',
    label: say.pages,
    type: 'relation',
    to: 'pages',
    multiple: true,
    required: true,
    add: say.addPage,
    only: { field: 'where', is: ['some'] },
  },
  {
    name: 'tags',
    label: say.tags,
    type: 'relation',
    to: 'categories',
    multiple: true,
    required: true,
    add: say.addTag,
    only: { field: 'where', is: ['tags'] },
  },
  { name: 'showOnTarget', label: say.showOnTarget, type: 'boolean', toggle: say.toggle, default: false, only: byItself },
  ...(opens
    ? ([
        { name: 'reopens', label: say.reopens, type: 'boolean', toggle: say.toggle, default: false, hint: say.reopensHint, only: byItself },
        { name: 'reopenLabel', label: say.reopenLabel, type: 'string', required: true, only: { field: 'reopens', is: ['true'] } },
      ] satisfies Field[])
    : []),
];
