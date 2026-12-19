import type { Collection, Field } from '../src/schema';
import { fromContactBar } from '../lib/contactBar';
import { config } from '@site/config';
import { standardPaths } from '@site/standardPages';
import { materialIcon } from '../src/icon';

const barButtonLabel: Field = {
  name: 'label',
  label: 'Button label',
  type: 'string',
  max: 30,
  hint: "If the field is empty, the standard text or the page's name is used.",
};

const barButtonTo: Field = {
  name: 'to',
  label: 'Leads to',
  type: 'select',
  required: true,
  default: 'booking',
  options: [
    { label: 'Book an appointment', value: 'booking' },
    { label: 'Call', value: 'phone' },
    { label: 'Open promotion', value: 'promotion', onPage: 'promotions' },
    { label: 'A page', value: 'page' },
  ],
};

const barButtonOpen: Field = {
  name: 'open',
  label: 'Promotion',
  type: 'relation',
  to: 'promotions',
  onPage: true,
  required: true,
  only: { field: 'to', is: ['promotion'] },
};

const barButtonHref: Field = {
  name: 'href',
  label: 'Page',
  type: 'relation',
  to: 'pages',
  fixed: true,
  required: true,
  only: { field: 'to', is: ['page'] },
};

const canonical: Field = {
  name: 'canonical',
  label: 'Canonical URL',
  type: 'relation',
  to: 'pages',
  fixed: true,
  hint: 'The page Google should show instead of this one.',
};

const noindex: Field = {
  name: 'noindex',
  label: 'No index',
  type: 'boolean',
  hint: 'The page is not shown in Google.',
};

const nofollow: Field = {
  name: 'nofollow',
  label: 'No follow',
  type: 'boolean',
  hint: 'Google does not follow the links on the page.',
};

const unlisted: Field = {
  name: 'unlisted',
  label: 'Hidden',
  type: 'boolean',
  toggle: ['On', 'Off'],
  hint: 'Not shown on the blog or in lists of posts, but open at its URL and in Google.',
};

const topImageText: Field[] = [
  {
    name: 'imageDecorative',
    label: 'Decorative image',
    type: 'boolean',
    toggle: ['On', 'Off'],
    hint: 'Screen readers skip the image.',
  },
  { name: 'imageAlt', label: 'Alt text', type: 'string', only: { field: 'imageDecorative', is: ['', 'false'] } },
];

const status = (): Field[] => [
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    narrow: true,
    options: [
      { value: 'draft', label: 'Draft', hint: 'Not on the website yet. Not even at its URL.' },
      { value: '', label: 'Published', hint: 'On the website for everyone.' },
      { value: 'scheduled', label: 'Scheduled', hint: 'On the website from its time.', stored: true },
    ],
  },
];

const seo: Field[] = [
  {
    name: 'seoTitle',
    label: 'Meta title',
    type: 'string',
    hint: 'At most about 60 characters.',
    max: 70,
  },
  {
    name: 'seoDescription',
    label: 'Meta description',
    type: 'text',
    hint: 'About 140-155 characters.',
    max: 170,
  },
  {
    name: 'shareImage',
    label: 'Open Graph image',
    type: 'image',
    hint: 'Shown when the page is shared, for example on Facebook.',
  },
];

const shareTexts: Field[] = [
  {
    name: 'shareTitle',
    label: 'Open Graph title',
    type: 'string',
    hint: 'If the field is empty, the meta title is used.',
    max: 70,
  },
  {
    name: 'shareDescription',
    label: 'Open Graph description',
    type: 'text',
    hint: 'If the field is empty, the meta description is used.',
    max: 170,
  },
];

const keywords: Field[] = [
  {
    name: 'keyword',
    label: 'Primary keyword',
    type: 'string',
    chips: 'one',
    hint: 'The word becomes a link to here from other pages.',
  },
  {
    name: 'keywords',
    label: 'Other keywords',
    type: 'string',
    chips: 'many',
    hint: 'Each word becomes a link to here from other pages.',
  },
];

export const contactFields: Field[] = [
  { name: 'name', label: 'Name', type: 'string', required: true },
  { name: 'role', label: 'Title', type: 'string', required: true },
  {
    name: 'phone',
    label: 'Phone',
    type: 'string',
    required: true,
    digitsInPairs: 8,
    phone: '+45',
  },
  {
    name: 'email',
    label: 'Email',
    type: 'string',
    required: true,
    pattern: [
      '^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\\.[A-Za-z]{2,}$',
      'Write a valid email address',
    ],
  },
  {
    name: 'street',
    label: 'Street and number',
    type: 'string',
    required: true,
  },
  { name: 'city', label: 'Postcode and town', type: 'string', required: true },
  {
    name: 'cvr',
    label: 'Company registration number',
    type: 'string',
    hint: 'Shown at the bottom of every page. In Denmark, this is the CVR number.',
    pattern: ['^\\d{8}$', 'A Danish company registration number has eight digits'],
  },
];

export const socialFields: Field[] = [
  {
    name: 'profiles',
    label: 'Profiles',
    type: 'list',
    links: true,
    hint: "The site's profiles on social media. Shown in Google's data about the business.",
    summary: 'url',
    fields: [
      {
        name: 'url',
        label: 'URL',
        type: 'string',
        required: true,
        pattern: ['^https://\\S+$', 'Write a URL that starts with https://'],
      },
    ],
  },
  {
    name: 'shareFacebook',
    label: 'Facebook',
    type: 'boolean',
    heading: { label: 'Share buttons', hint: 'The buttons at the top of each blog post.' },
  },
  { name: 'shareX', label: 'X', type: 'boolean' },
  { name: 'shareLinkedin', label: 'LinkedIn', type: 'boolean' },
  { name: 'sharePinterest', label: 'Pinterest', type: 'boolean', hint: 'Shown only when the post has an image.' },
  { name: 'shareCopyLink', label: 'Copy link', type: 'boolean' },
];

export const bankFields: Field[] = [
  { name: 'bank', label: 'Bank', type: 'string', required: true },
  { name: 'reg', label: 'Registration number', type: 'string', required: true },
  { name: 'account', label: 'Account number', type: 'string', required: true },
];

const standardPageFields: Field[] = [
  {
    name: 'front',
    label: 'Home page',
    type: 'relation',
    to: 'standardPages',
    required: true,
    hint: 'The page is shown on the home page, and its own URL sends on there.',
  },
  {
    name: 'blog',
    label: 'Blog page',
    type: 'relation',
    to: 'standardPages',
    required: true,
    hint: 'The page is shown at /blog/, and its own URL sends on there.',
  },
  {
    name: 'notFound',
    label: '404 page',
    type: 'relation',
    to: 'standardPages',
    required: true,
    hint: 'The page is shown when a URL does not exist.',
  },
  {
    name: 'contact',
    label: 'Contact page',
    type: 'relation',
    to: 'standardPages',
    required: true,
    hint: 'The link to the directions goes here.',
  },
  {
    name: 'privacy',
    label: 'Privacy policy',
    type: 'relation',
    to: 'standardPages',
    required: true,
    hint: 'The page that tells what information is stored, and why.',
  },
  {
    name: 'cookies',
    label: 'Cookie policy',
    type: 'relation',
    to: 'standardPages',
    required: true,
    hint: "The cookie banner's link goes here; it may be the privacy policy.",
  },
];

export const standardPageFieldsOf = (...keys: string[]) => keys.map((key) => standardPageFields.find((f) => f.name === key)!);

export const bookingTexts: Field[] = [
  {
    name: 'heading',
    label: 'Heading',
    type: 'string',
    hint: 'If empty, the default text is used.',
    placeholder: (site) => site.booking.heading,
  },
  {
    name: 'text',
    label: 'Text',
    type: 'text',
    hint: 'If empty, the default text is used.',
    placeholder: (site) => site.booking.text,
  },
];

export const icons = [
  ['Diploma', 'workspace_premium'],
  ['Heart', 'favorite'],
  ['Hand with heart', 'volunteer_activism'],
  ['Three people', 'groups'],
  ['Two people', 'group'],
  ['Graduation cap', 'school'],
  ['Handshake', 'handshake'],
  ['Book', 'menu_book'],
  ['Book with text', 'auto_stories'],
  ['Medal', 'military_tech'],
  ['Conversation', 'forum'],
  ['Lotus flower', 'spa'],
  ['Leaf', 'eco'],
  ['Light bulb', 'lightbulb'],
  ['Train', 'train'],
  ['Bus', 'directions_bus'],
  ['Bicycle', 'pedal_bike'],
  ['Car', 'directions_car'],
  ['Door', 'door_open'],
  ['Video camera', 'videocam'],
  ['Lifebuoy', 'support'],
  ['Phone', 'call'],
  ['Clock', 'schedule'],
  ['Map pin', 'location_on'],
  ['Coffee', 'coffee'],
  ['Wheelchair', 'accessible'],
  ['Information', 'info'],
  ['Letter', 'mail'],
].map(([label, value]) => ({ label, value }));

const menuHref: Field = { name: 'href', label: 'Page', type: 'relation', to: 'pages', fixed: true, required: true };

export const collections: Collection[] = [
  {
    kind: 'markdown',
    id: 'blog',
    create: 'New blog post',
    label: 'Blog posts',
    singular: 'blog post',
    folder: 'src/content/blog',
    deletable: true,
    fields: [
      ...status(),
      unlisted,
      { name: 'title', label: 'Title', type: 'string', required: true },
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'path', label: 'URL', type: 'string', address: 'post' },
      { name: 'description', label: 'Excerpt', type: 'text' },
      {
        name: 'categories',
        label: 'Tags',
        type: 'relation',
        to: 'categories',
        multiple: true,
        add: 'Add tag',
        edit: { to: 'new/tags', text: 'Create a tag' },
      },
      { name: 'image', label: 'Image at the top', type: 'image' },
      ...topImageText,
      ...seo,
      ...shareTexts,
      ...keywords,
      canonical,
      noindex,
      nofollow,
    ],
  },
  {
    kind: 'markdown',
    id: 'pages',
    create: 'New page',
    label: 'Pages',
    singular: 'page',
    folder: 'src/content/pages',
    deletable: true,
    fields: [
      ...status(),
      { name: 'title', label: 'Title', type: 'string', required: true },
      { name: 'path', label: 'URL', type: 'string', address: 'page' },
      { name: 'description', label: 'Excerpt', type: 'text' },
      {
        name: 'categories',
        label: 'Tags',
        type: 'relation',
        to: 'categories',
        multiple: true,
        add: 'Add tag',
        edit: { to: 'new/tags', text: 'Create a tag' },
        hint: 'Not shown on the website.',
      },
      {
        name: 'template',
        label: 'Template',
        type: 'select',
        cards: true,
        layout: true,
        offered: 'templates',
        options: [
          { label: 'One column', value: 'single', icon: materialIcon('draft') },
          { label: 'Wide', value: 'full', icon: materialIcon('swap_horiz') },
          { label: 'Left sidebar', value: 'sidebar-left', icon: materialIcon('add_column_left') },
          { label: 'Right sidebar', value: 'sidebar-right', icon: materialIcon('add_column_right') },
        ],
        hint: 'The theme decides which templates there are.',
      },
      {
        name: 'review',
        label: 'For review',
        type: 'text',
        hint: 'Only shown on pages under /new/.',
      },
      ...seo,
      ...shareTexts,
      ...keywords,
      canonical,
      noindex,
      nofollow,
    ],
    blocks: true,
    template: { max: { booking: 1 } },
  },
  {
    kind: 'folder',
    id: 'tags',
    create: 'New tag',
    label: 'Tags',
    singular: 'tag',
    folder: 'src/data/categories',
    deletable: true,
    slugFrom: 'name',
    summary: (d) => String(d.name ?? ''),
    fields: [
      { name: 'name', label: 'Name', type: 'string', required: true },
      ...seo,
      {
        name: 'blogCategory',
        label: 'Blog category',
        type: 'boolean',
        toggle: ['Show', 'Hide'],
        default: true,
        hint: 'Show the tag on the blog with its own page.',
      },
    ],
  },
  {
    kind: 'folder',
    id: 'popups',
    create: 'New promotion',
    label: 'Promotion',
    singular: 'promotion',
    folder: 'src/data/popups',
    deletable: true,
    slugFrom: ['heading', 'name'],
    summary: (d) => String(d.heading ?? d.name ?? ''),
    shownOn: { pages: 'pages', tags: 'tags', everywhere: { field: 'where', is: 'all' } },
    onOff: 'enabled',
    kinds: 'type',
    omit: {
      bookingbar: ['image', 'heading', 'text', 'trigger', 'button'],
    },
    opens: { standard: { label: 'Pop-up' } },
    upgrade: (data, files) => fromContactBar(data, standardPaths(files.find((f) => f.path === config.standardPages)?.text).contact ?? ''),
    fields: [
      {
        name: 'type',
        label: 'Type',
        type: 'select',
        locked: true,
        default: 'standard',
        options: [
          { label: 'Pop-up', value: 'standard', icon: materialIcon('web_asset'), hint: 'With an image, text and a button.' },
          {
            label: 'Action bar',
            value: 'bookingbar',
            icon: materialIcon('splitscreen'),
            hint: 'Buttons or text at the bottom of the screen on a phone.',
          },
        ],
      },
      {
        name: 'enabled',
        label: 'Promotion',
        type: 'boolean',
        toggle: ['On', 'Off'],
        default: true,
      },
      { name: 'image', label: 'Image', type: 'image', hint: 'Shown at the top, cropped to 3:2.' },
      { name: 'heading', label: 'Heading', type: 'string', required: true, max: 80 },
      { name: 'text', label: 'Text', type: 'text' },
      {
        name: 'where',
        label: 'Shown on',
        type: 'select',
        default: 'some',
        options: [
          { label: 'All pages', value: 'all' },
          { label: 'Selected pages', value: 'some' },
          { label: 'Blog posts with tags', value: 'tags' },
        ],
      },
      {
        name: 'pages',
        label: 'Pages',
        type: 'relation',
        to: 'pages',
        fixed: true,
        multiple: true,
        required: true,
        add: 'Add page',
        hint: 'Only shown on these pages.',
        only: { field: 'where', is: ['some'] },
      },
      {
        name: 'tags',
        label: 'Tags',
        type: 'relation',
        to: 'categories',
        multiple: true,
        required: true,
        add: 'Add tag',
        hint: "Shown on blog posts with one of these tags and on the tags' pages.",
        only: { field: 'where', is: ['tags'] },
      },
      {
        name: 'trigger',
        label: 'Shown',
        type: 'select',
        required: true,
        default: 'time',
        hint: 'Each visitor sees it until they close it.',
        options: [
          { label: 'After a while', value: 'time' },
          { label: 'When the page is scrolled down', value: 'scroll' },
          {
            label: 'When the visitor is about to leave the page',
            value: 'exit',
            hint: 'On a phone: when the visitor scrolls up quickly.',
          },
        ],
      },
      {
        name: 'delay',
        label: 'Shown after',
        type: 'select',
        required: true,
        default: '5',
        only: { field: 'trigger', is: ['time'] },
        options: [
          { label: 'At once', value: '0' },
          { label: '5 seconds', value: '5' },
          { label: '10 seconds', value: '10' },
          { label: '30 seconds', value: '30' },
        ],
      },
      {
        name: 'scroll',
        label: 'Scrolled down',
        type: 'select',
        required: true,
        default: '25',
        options: [
          { label: '25% of the page', value: '25' },
          { label: '50% of the page', value: '50' },
          { label: '75% of the page', value: '75' },
          { label: 'The whole page', value: '100' },
        ],
        only: { field: 'trigger', is: ['scroll'] },
      },
      {
        name: 'button',
        label: 'Button',
        type: 'select',
        required: true,
        default: 'booking',
        options: [
          { label: 'Book an appointment', value: 'booking' },
          { label: 'Call', value: 'phone' },
          { label: 'A page', value: 'page' },
          { label: 'Download PDF', value: 'file' },
          { label: 'No button', value: 'none' },
        ],
      },
      {
        name: 'label',
        label: 'Button label',
        type: 'string',
        max: 30,
        hint: 'If empty, the default text is used.',
        only: { field: 'button', is: ['booking', 'phone', 'page', 'file'] },
      },
      {
        name: 'file',
        label: 'PDF',
        type: 'relation',
        to: 'files',
        required: true,
        edit: { to: 'files', text: 'Upload a PDF' },
        only: { field: 'button', is: ['file'] },
      },
      {
        name: 'href',
        label: 'Page (button)',
        type: 'relation',
        to: 'pages',
        fixed: true,
        required: true,
        only: { field: 'button', is: ['page'] },
      },
      {
        name: 'buttons',
        label: 'Buttons and text',
        singular: 'item',
        type: 'list',
        summary: ['label', 'heading'],
        required: true,
        maxItems: 2,
        hint: 'At most two items.',
        default: [{ type: 'button', label: '', to: 'booking' }],
        only: { field: 'type', is: ['bookingbar'] },
        fields: [
          {
            name: 'type',
            label: 'Type',
            type: 'select',
            segments: true,
            default: 'button',
            options: [
              { label: 'Button', value: 'button' },
              { label: 'Text', value: 'text' },
            ],
          },
          {
            name: 'heading',
            label: 'Heading',
            type: 'string',
            required: true,
            max: 30,
            only: { field: 'type', is: ['text'] },
          },
          {
            name: 'text',
            label: 'Text',
            type: 'string',
            max: 40,
            hint: 'Shown under the heading.',
            only: { field: 'type', is: ['text'] },
          },
          { ...barButtonLabel, only: { field: 'type', is: ['button'] } },
          { ...barButtonTo, only: { field: 'type', is: ['button'] } },
          barButtonOpen,
          barButtonHref,
        ],
      },
    ],
  },
  {
    kind: 'files',
    id: 'footer',
    label: 'Footer',
    singular: 'footer',
    files: [
      {
        file: 'src/data/footer.json',
        label: 'The footer',
        view: '/',
        fields: [
          {
            name: 'text',
            label: 'Text',
            type: 'markdown',
            required: true,
            hint: 'The text before the first heading goes under the name. Each heading starts a column, and a list of links under it is a link column. What follows a divider goes in the bottom row.',
            edit: { to: 'company/contact', text: 'Edit phone, email and address' },
            template: { blocks: ['list', 'buttons', 'image'] },
          },
        ],
      },
    ],
  },
  {
    kind: 'files',
    id: 'menu',
    label: 'Main menu',
    singular: 'main menu',
    files: [
      {
        file: 'src/data/menu.json',
        label: 'The main menu',
        view: '/',
        fields: [
          {
            name: 'enabled',
            label: 'The main menu',
            type: 'boolean',
            toggle: ['On', 'Off'],
            default: true,
            hint: 'When the menu is off, the header has neither menu nor menu button.',
          },
        ],
        root: {
          name: 'items',
          label: 'Menu items',
          singular: 'menu item',
          type: 'list',
          summary: 'label',
          fields: [
            { name: 'label', label: 'Text', type: 'string', required: true },
            menuHref,
            {
              name: 'children',
              label: 'Submenu',
              singular: 'item',
              type: 'list',
              summary: 'label',
              fields: [{ name: 'label', label: 'Text', type: 'string', required: true }, menuHref],
            },
          ],
        },
      },
    ],
  },
  {
    kind: 'files',
    id: 'mobile-menu',
    label: 'Mobile menu',
    singular: 'mobile menu',
    files: [
      {
        file: 'src/data/mobile-menu.json',
        label: 'The mobile menu',
        view: '/',
        fields: [
          {
            name: 'enabled',
            label: 'The mobile menu',
            type: 'boolean',
            toggle: ['On', 'Off'],
            default: false,
            hint: 'The items are on a line under the header on a phone and can be swiped sideways.',
          },
        ],
        root: {
          name: 'items',
          label: 'Menu items',
          singular: 'menu item',
          type: 'list',
          summary: 'label',
          fields: [{ name: 'label', label: 'Text', type: 'string', required: true }, menuHref],
        },
      },
    ],
  },
  {
    kind: 'files',
    id: 'header-button',
    label: 'Header button',
    singular: 'header button',
    files: [
      {
        file: 'src/data/header.json',
        label: 'The header',
        view: '/',
        optional: true,
        fields: [
          {
            name: 'button',
            label: 'Call to action',
            type: 'object',
            fields: [
              {
                name: 'enabled',
                label: 'Button',
                type: 'boolean',
                toggle: ['On', 'Off'],
                default: false,
                hint: 'The button is in the header and at the bottom of the menu.',
              },
              barButtonLabel,
              barButtonTo,
              barButtonOpen,
              barButtonHref,
              {
                name: 'phone',
                label: 'Phone number',
                type: 'boolean',
                toggle: ['On', 'Off'],
                default: true,
                hint: 'The phone number from the contact settings, before the button in the header and at the bottom of the menu.',
              },
            ],
          },
          {
            name: 'search',
            label: 'Search',
            type: 'object',
            fields: [
              {
                name: 'enabled',
                label: 'Search',
                type: 'boolean',
                toggle: ['On', 'Off'],
                default: false,
                hint: 'A search button at the end of the header. It opens a search of the pages and posts.',
              },
              {
                name: 'label',
                label: 'Hint text',
                type: 'text',
                hint: 'What the search says before anyone types. Without it: Search the site.',
              },
            ],
          },
          {
            name: 'menuSide',
            label: 'Menu button position',
            type: 'select',
            segments: true,
            default: 'start',
            options: [
              { label: 'Left', value: 'start' },
              { label: 'Right', value: 'end' },
            ],
          },
          {
            name: 'readingProgress',
            label: 'Reading progress',
            type: 'boolean',
            toggle: ['On', 'Off'],
            default: false,
            hint: 'A thin bar on the lower edge of the header fills as the page scrolls.',
          },
          {
            name: 'scrollBehavior',
            label: 'When the page scrolls',
            type: 'select',
            default: 'Sticky',
            options: [
              { label: 'Stays at the top', value: 'Sticky' },
              { label: 'Scrolls away with the page', value: 'Static' },
              { label: 'Hides when scrolling down', value: 'HideOnScroll' },
            ],
            hint: 'Hides and shows again when the page scrolls up, in browsers that support it. In others it stays at the top.',
          },
        ],
      },
    ],
  },
];
