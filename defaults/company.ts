import type { Part } from '../src/schema';
import { bankFields, contactFields, socialFields } from '@site/collections';
import { upgradeSocial } from '../site/social.mjs';
import { materialIcon } from '../src/icon';

export const companyParts: Part[] = [
  { id: 'contact', label: 'Contact', icon: materialIcon('contacts'), file: 'src/data/contact.json', fields: contactFields },
  {
    id: 'social-media',
    label: 'Social media',
    icon: materialIcon('share'),
    file: 'src/data/social.json',
    fields: socialFields,
    upgrade: upgradeSocial,
    defaults: { shareFacebook: true, shareX: true, shareLinkedin: true, sharePinterest: true, shareCopyLink: true },
  },
  {
    id: 'payment',
    label: 'Payment',
    icon: materialIcon('credit_card'),
    apps: ['payments'],
    parts: [{ id: 'bank', label: 'Bank', icon: materialIcon('account_balance'), file: 'src/data/payment.json', fields: bankFields }],
  },
];
