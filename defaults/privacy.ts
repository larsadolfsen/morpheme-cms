import type { CookieCategory } from '../lib/cookieCategories.mjs';
import type { Field, PartScreen } from '../src/schema';
import { standardPageFieldsOf } from '@site/collections';
import { config } from '@site/config';
import { materialIcon } from '../src/icon';

function categoryFields(category: CookieCategory, place: string, hint = 'Shown when an app asks for it.'): Field[] {
  return [
    { name: category, label: `Name (${place})`, type: 'string', required: true, max: 30, hint },
    { name: `${category}Text`, label: `Text (${place})`, type: 'text', required: true },
  ];
}

export const privacy: PartScreen = {
  id: 'privacy',
  label: 'Privacy',
  parts: [
    {
      id: 'cookie-banner',
      label: 'Cookie banner',
      icon: materialIcon('cookie'),
      file: 'src/data/cookies.json',
      fields: [
        {
          name: 'enabled',
          label: 'Cookie banner',
          type: 'boolean',
          toggle: ['On', 'Off'],
          hint: 'When the banner is off, there is no analytics or ads.',
          edit: { page: 'privacy', to: config.standardPages, text: 'Edit privacy policy' },
        },
        { name: 'heading', label: 'Heading', type: 'string', required: true },
        { name: 'text', label: 'Text', type: 'text', required: true },
        {
          name: 'more',
          label: 'Link text',
          type: 'string',
          required: true,
          hint: 'The link goes to the cookie policy.',
          edit: { to: 'privacy/privacy-pages', text: 'Edit privacy pages' },
        },
        { name: 'no', label: 'Button label (no)', type: 'string', required: true, max: 20 },
        { name: 'yes', label: 'Button label (yes)', type: 'string', required: true, max: 20 },
        { name: 'choose', label: 'Button label (advanced)', type: 'string', required: true, max: 30 },
        { name: 'save', label: 'Button label (save choice)', type: 'string', required: true, max: 30 },
        {
          name: 'consentId',
          label: 'Text (consent ID)',
          type: 'string',
          required: true,
          max: 30,
          hint: 'Shown with the visitor’s ID after an answer.',
        },
        ...categoryFields('necessary', 'necessary', 'Always shown; they cannot be switched off.'),
        ...categoryFields('preferences', 'preferences'),
        ...categoryFields('statistics', 'statistics'),
        ...categoryFields('marketing', 'marketing'),
        ...categoryFields('targeting', 'targeted ads'),
      ],
    },
    { id: 'cookies', label: 'Cookies', icon: materialIcon('cookie'), href: `#list/${config.lists.cookies}` },
    {
      id: 'privacy-pages',
      label: 'Privacy pages',
      icon: materialIcon('description'),
      file: config.standardPages,
      fields: standardPageFieldsOf('privacy', 'cookies'),
      rows: true,
    },
    { id: 'consents', label: 'Consents', icon: materialIcon('checklist'), opens: 'consents' },
  ],
};
