import { defineBlock } from '@morphemecms/cms/src/blocks';
import { materialIcon } from '@morphemecms/cms/src/icon';

export default defineBlock({
  promotion: true,
  label: 'Event note',
  icon: materialIcon('event'),
  hint: 'Tell visitors about an event, over the page.',
  componentType: 'BasicDialog',
  fields: [
    { name: 'name', label: 'Headline', type: 'string', required: true },
    { name: 'description', label: 'Text', type: 'text' },
  ],
});
