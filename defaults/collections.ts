import type { Collection, Field } from '../src/schema';
import { config } from '@site/config';
import { materialIcon } from '../src/icon';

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
  { name: 'imageAlt', label: 'Alt text', type: 'string', libraryText: 'image', only: { field: 'imageDecorative', is: ['', 'false'] } },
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
            name: 'componentType',
            label: 'App bar',
            type: 'select',
            default: 'SmallAppBar',
            options: [
              { label: 'Small', value: 'SmallAppBar' },
              { label: 'Medium flexible', value: 'MediumFlexibleAppBar' },
              { label: 'Large flexible', value: 'LargeFlexibleAppBar' },
            ],
            hint: 'Small keeps the menu items in the bar. The others have the menu button at every width.',
          },
          {
            name: 'text',
            label: 'Search and buttons',
            type: 'markdown',
            hint: 'The Search block is a search button at the end of the header. At most two buttons in the header and at the bottom of the menu. A button that leads to Call dials the phone number from the contact settings.',
            edit: { to: 'company/contact', text: 'Edit phone, email and address' },
            template: { blocks: ['search', 'buttons'] },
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
