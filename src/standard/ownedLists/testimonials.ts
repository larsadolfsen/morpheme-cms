import { config } from '@site/config';
import type { Messages } from '../../i18n';
import type { OwnedList } from '../../schema';
import { materialIcon } from '../../icon';

export default function testimonialsList(say: Messages): OwnedList {
  const own = say.blocks.testimonials;
  return {
    kind: 'folder',
    id: config.lists.testimonials,
    icon: materialIcon('format_quote'),
    create: own.entries.create,
    label: own.entries.label,
    singular: own.entries.singular,
    folder: `${config.folders.data}/testimonials`,
    deletable: true,
    orderable: true,
    slugFrom: 'name',
    summary: (d) => String(d.name ?? ''),
    fields: [
      { name: 'name', label: own.entries.name, type: 'string', required: true },
      { name: 'image', label: own.entries.image, type: 'image' },
      { name: 'alt', label: say.blocks.picture.alt, type: 'string', hint: say.blocks.picture.altHint, libraryText: 'image' },
      { name: 'context', label: own.entries.context, type: 'text' },
      { name: 'quote', label: own.entries.quote, type: 'text', required: true },
      {
        name: 'categories',
        label: own.tags,
        type: 'relation',
        to: 'categories',
        multiple: true,
        add: own.addTag,
        edit: { to: `new/${config.lists.tags}`, text: own.entries.createTag },
      },
      { name: 'frontPage', label: own.entries.frontPage, type: 'boolean', default: true },
    ],
  };
}
