// "Events", a block of the demo's made-up app "event-notes": a layout choice and events with a name, a date and a description.
import { defineBlock } from '@morphemecms/cms/src/blocks';
import { materialIcon } from '@morphemecms/cms/src/icon';

export default defineBlock({
  group: 'lists',
  label: 'Events',
  icon: materialIcon('event'),
  hint: 'Upcoming events, each with a title, a date and a text.',
  componentType: 'StandardList',
  itemType: 'Event',
  fields: [
    {
      name: 'componentType',
      label: 'Layout',
      type: 'select',
      required: true,
      default: 'StandardList',
      options: [
        { label: 'List', value: 'StandardList' },
        { label: 'Cards', value: 'OutlinedCard' },
      ],
    },
    {
      name: 'itemListElement',
      label: 'Events',
      singular: 'Event',
      type: 'list',
      summary: 'item.name',
      required: true,
      fields: [
        {
          name: 'item',
          label: 'Event',
          type: 'object',
          fields: [
            { name: 'name', label: 'Title', type: 'string' },
            { name: 'startDate', label: 'Date', type: 'date' },
            { name: 'description', label: 'Text', type: 'text' },
          ],
        },
      ],
    },
  ],
  example: {
    componentType: 'StandardList',
    itemListElement: [{ item: { name: 'Open house', startDate: '2026-12-05', description: 'Come and see the demo.' } }],
  },
  detail: (p) => [((p.itemListElement ?? []) as { item?: { name?: string } }[]).map((e) => e.item?.name ?? '').join(' · ')],
});
