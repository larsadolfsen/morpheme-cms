import { tabsClass } from '@theme/ui/Tabs';

export const headerEdge = { start: 'mo-is-start', end: 'mo-is-end' } as const;

export const headerMenuClass = (side: 'start' | 'end') => `mo-header__menu ${headerEdge[side]}`;

export const headerCtaClass = 'mo-header__cta';

export const mobileNavClass = 'mo-mobile-nav';
export const mobileNavListClass = `${tabsClass} mo-mobile-nav__list`;
