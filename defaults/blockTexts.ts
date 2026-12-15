import type { Part } from '../src/schema';
import { materialIcon } from '../src/icon';

const back = { href: '#blocks', label: 'Block templates' };

export const blockParts: Part[] = (
  [
    {
      id: 'booking',
      label: 'Book an appointment',
      icon: materialIcon('calendar_check'),
      file: 'src/data/booking.json',
      fields: [
        { name: 'heading', label: 'Heading', type: 'string', required: true },
        { name: 'text', label: 'Text', type: 'text', required: true },
        { name: 'book', label: 'Button label (book)', type: 'string', required: true, max: 30 },
        {
          name: 'call',
          label: 'Button label (call)',
          type: 'string',
          required: true,
          max: 20,
          hint: 'The phone number is shown after the text.',
        },
      ],
    },
  ] as Part[]
).map((p) => ({ ...p, back }));
