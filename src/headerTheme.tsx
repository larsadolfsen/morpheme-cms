import HeaderCta from '@theme/components/HeaderCta';
import HeaderSearch from '@theme/components/HeaderSearch';
import { LinearProgressIndicator } from '@theme/ui/ProgressIndicator';
import { tabClass } from '@theme/ui/Tabs';
import { headerMenuClass, mobileNavClass, mobileNavListClass } from '@theme/components/headerParts';
import { buttonsOf } from './standard/buttons/view';
import type { BlockData } from './blocks';
import { htmlOf } from './pagePreview';
import { siteT } from './i18n';
import type { HeaderDraft, HeaderTheme } from './headerPreview.mjs';

function ctaOf({ button, phone }: NonNullable<HeaderDraft['cta']>, data: BlockData) {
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

export function headerThemeOf({ cta, search }: HeaderDraft, data: BlockData): HeaderTheme {
  return {
    menuClass: { start: headerMenuClass('start'), end: headerMenuClass('end') },
    cta: cta === undefined ? undefined : htmlOf(ctaOf(cta, data)),
    search: search === undefined ? undefined : htmlOf(<HeaderSearch label={search} />),
    readingProgress: htmlOf(
      <LinearProgressIndicator label="" value={0} aria-hidden="true" className="mo-top-app-bar__progress mo-top-app-bar__reading" />,
    ),
    mobileNav: mobileNavHtml(),
    subpagesOf: siteT.theme.subpagesOf,
    current: '/',
  };
}
