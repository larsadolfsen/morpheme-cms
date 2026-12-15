import type { Part } from '../src/schema';
import { materialIcon } from '../src/icon';

export const internalLinks: Part = {
  id: 'internal-links',
  label: 'Internal links',
  icon: materialIcon('link'),
  file: 'src/data/internal-links.json',
  defaults: { enabled: true, maxPerPage: 8 },
  below: 'keywords',
  fields: [
    {
      name: 'enabled',
      label: 'Internal links',
      type: 'boolean',
      toggle: ['On', 'Off'],
      hint: 'The keywords of the pages and blog posts become links to them when the website is updated.',
    },
    {
      name: 'maxPerPage',
      label: 'Number of links (per page)',
      type: 'number',
      required: true,
      hint: 'At most this many automatic links on a page or in a post.',
    },
  ],
};
