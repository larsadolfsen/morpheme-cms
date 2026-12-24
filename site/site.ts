import contact from '@data/contact.json';
import booking from '@data/booking.json';
import menu from '@data/menu.json';
import blocks from '@data/blocks.json';
import standardPages from '@data/standard-pages.json';
import { config } from '@site/config';
import { settings } from './settings';
import { socialOf } from './social.mjs';
import { headerBars, headerBlocks, sortedNav } from './header.mjs';
import { sharedTexts, type SharedTexts } from '@morphemecms/cms/src/shared';
import { standardShared } from '@morphemecms/cms/src/standard/sharedTexts';

const phoneIntl = `${contact.phone.trim().startsWith('+') ? '+' : '+45'}${contact.phone.replace(/\D/g, '')}`;
const { cvr = '' } = contact as typeof contact & { cvr?: string };

const socialFile = Object.values(import.meta.glob<Record<string, unknown>>('/src/data/social.json', { eager: true, import: 'default' }))[0];

const headerFile = Object.values(import.meta.glob<Record<string, unknown>>('/src/data/header.json', { eager: true, import: 'default' }))[0];
export const headerSizes = headerBars(headerFile).map((bar) => ({ ...bar, parts: headerBlocks(bar.header.text) }));

export const site = {
  name: contact.name,
  role: contact.role,
  url: `https://${config.domain}`,
  locale: config.locale,
  description: config.siteDescription,
  phone: contact.phone,
  phoneHref: `tel:${phoneIntl}`,
  phoneIntl,
  email: contact.email,
  address: { street: contact.street, city: contact.city },
  cvr,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${`${contact.street}, ${contact.city}`.replace(/ /g, '+')}`,
  bookingPath: config.booking.path,
  thanks: config.booking.thanks,
  aboutPath: config.aboutPath,
  postEnd: config.postEnd,
  contactPath: standardPages.contact,
  contactAnchor: settings.contactAnchor,
  booking: { heading: booking.heading, text: booking.text },
  labels: { book: booking.book, call: booking.call },
  portrait: config.picture?.src ?? '',
  portraitAlt: config.picture?.alt ?? '',
  social: socialOf(socialFile),
  logo: config.logo || '/logo.svg',
};

export type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };
export const nav: NavItem[] = sortedNav(menu.items);
export const navShown = menu.enabled !== false;
const mobileMenu = Object.values(
  import.meta.glob<{ items?: NavItem[] }>('/src/data/mobile-menu.json', { eager: true, import: 'default' }),
)[0];
export const menus = { menu: menu.items as NavItem[], 'mobile-menu': mobileMenu?.items ?? [] };

const withLists = (texts: Record<string, Record<string, any>>): Record<string, Record<string, any>> => {
  const saved = blocks as Record<string, Record<string, unknown> | undefined>;
  const list = { ...texts.list, ...saved.segmented, ...saved.list };
  return { ...texts, list, expand: list, segmented: list };
};

export const blockTexts = withLists(
  sharedTexts(
    {
      ...standardShared,
      ...import.meta.glob<SharedTexts>('/src/apps/*/blocks/*/shared.ts', { eager: true, import: 'default' }),
    },
    blocks,
  ),
);
