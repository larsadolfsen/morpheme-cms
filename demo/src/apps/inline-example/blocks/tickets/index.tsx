// "Tickets", the demo's block of an app that is typed in place: a heading and a text per row, drawn by Inline.tsx where it stands in the
// text (`inline` and its view, lib/app-contract.md, "Blocks typed in place"); a block with `inline` and no Inline.tsx keeps its sheet.
import { defineBlock } from '@morphemecms/cms/src/blocks';
import { materialIcon } from '@morphemecms/cms/src/icon';

export default defineBlock({
  group: 'lists',
  label: 'Tickets',
  icon: materialIcon('confirmation_number'),
  hint: 'Rows with a heading and a text, typed where they stand.',
  componentType: 'StandardList',
  itemType: 'Offer',
  inline: {
    item: 'itemListElement',
    fields: ['item.name', 'item.description'],
    texts: {
      addAbove: 'Add above',
      addBelow: 'Add below',
      link: 'Link',
      row: 'Ticket',
      settings: 'Ticket settings',
      icon: 'Icon',
    },
  },
  fields: [
    {
      name: 'itemListElement',
      label: 'Tickets',
      singular: 'Ticket',
      type: 'list',
      summary: 'item.name',
      required: true,
      fields: [
        {
          name: 'item',
          label: 'Ticket',
          type: 'object',
          fields: [
            { name: 'name', label: 'Heading', type: 'string' },
            { name: 'description', label: 'Text', type: 'text' },
          ],
        },
      ],
    },
  ],
  example: { itemListElement: [{ item: { name: 'Early bird', description: 'Until the end of the month.' } }] },
  detail: (p) => [((p.itemListElement ?? []) as { item?: { name?: string } }[]).map((e) => e.item?.name ?? '').join(' · ')],
});
