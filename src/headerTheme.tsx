import HeaderSearch from '@theme/components/HeaderSearch';
import { LinearProgressIndicator } from '@theme/ui/ProgressIndicator';
import { tabClass } from '@theme/ui/Tabs';
import { headerMenuClass, mobileNavClass, mobileNavListClass } from '@theme/components/headerParts';
import { htmlOf } from './pagePreview';
import { siteT } from './i18n';
import type { HeaderDraft, HeaderTheme } from './headerPreview.mjs';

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

export function headerThemeOf({ search }: HeaderDraft): HeaderTheme {
  return {
    menuClass: { start: headerMenuClass('start'), end: headerMenuClass('end') },
    search: search === undefined ? undefined : htmlOf(<HeaderSearch label={search} />),
    readingProgress: htmlOf(
      <LinearProgressIndicator label="" value={0} aria-hidden="true" className="mo-top-app-bar__progress mo-top-app-bar__reading" />,
    ),
    mobileNav: mobileNavHtml(),
    subpagesOf: siteT.theme.subpagesOf,
    current: '/',
  };
}
