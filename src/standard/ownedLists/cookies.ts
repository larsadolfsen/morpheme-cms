import { config } from '@site/config';
import { COOKIE_CATEGORIES } from '../../../lib/cookieCategories.mjs';
import type { Messages } from '../../i18n';
import type { OwnedList } from '../../schema';
import { materialIcon } from '../../icon';

export default function cookiesList(say: Messages): OwnedList {
  const own = say.blocks.cookies.entries;
  return {
    kind: 'folder',
    id: config.lists.cookies,
    icon: materialIcon('cookie'),
    create: own.create,
    label: own.label,
    singular: own.singular,
    folder: config.cookieList,
    deletable: true,
    slugFrom: 'name',
    summary: (d) => String(d.provider ?? ''),
    detail: (d) => String(d.name ?? ''),
    fresh: {
      field: 'new',
      heading: own.fresh,
      label: (d) => (String(d.purpose ?? '').trim() ? own.freshLabel : own.noPurpose),
      notice: own.freshNotice,
      approve: own.approve,
    },
    filters: [
      { field: 'provider', all: own.allProviders },
      { field: 'category', all: own.allCategories },
    ],
    fields: [
      { name: 'provider', label: own.provider, type: 'string', required: true },
      { name: 'name', label: own.name, type: 'string', required: true, hint: own.nameHint },
      { name: 'purpose', label: own.purpose, type: 'text' },
      { name: 'duration', label: own.lasts, type: 'string' },
      {
        name: 'category',
        label: own.category,
        type: 'select',
        required: true,
        default: 'marketing',
        hint: own.categoryHint,
        options: COOKIE_CATEGORIES.map((value) => ({ label: own.categories[value], value })),
      },
    ],
  };
}
