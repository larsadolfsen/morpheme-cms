import HeaderCta from '@theme/components/HeaderCta';
import { tabClass } from '@theme/ui/Tabs';
import { headerMenuClass, mobileNavClass, mobileNavListClass } from '@theme/components/headerParts';
import { buttonsOf } from './standard/buttons/view';
import type { BlockData } from './blocks';
import { htmlOf } from './pagePreview';
import { siteT } from './i18n';
import type { HeaderCta as Cta, HeaderTheme } from './headerPreview.mjs';

function ctaOf({ button, phone }: Cta, data: BlockData) {
  const number = data.site.contact.phone;
  return (
    <HeaderCta
      button={button ? buttonsOf([{ ...button, kind: 'filled' }], data)[0] : undefined}
      phone={
        phone && number ? { number, href: `tel:${number.replace(/\s/g, '')}`, label: `${data.site.labels.call} ${number}` } : undefined
      }
    />
  );
}

const mobileNavHtml = () =>
  htmlOf(
    <nav aria-label={siteT.theme.mobileMenu} data-mobile-nav data-editor="mobile-nav" className={mobileNavClass}>
      <ul className={mobileNavListClass}>
        <li>
          <a href="/" className={tabClass} />
        </li>
      </ul>
    </nav>,
  );

export function headerThemeOf(cta: Cta | undefined, data: BlockData): HeaderTheme {
  return {
    menuClass: { start: headerMenuClass('start'), end: headerMenuClass('end') },
    cta: cta === undefined ? undefined : htmlOf(ctaOf(cta, data)),
    mobileNav: mobileNavHtml(),
    subpagesOf: siteT.theme.subpagesOf,
    current: '/',
  };
}
