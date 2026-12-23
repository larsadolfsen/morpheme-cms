import { LinearProgressIndicator } from '@theme/ui/ProgressIndicator';
import { headerMenuClass } from '@theme/components/headerParts';
import { htmlOf } from '../../pagePreview';
import { siteT } from '../../i18n';
import type { HeaderTheme } from '../data/settings/headerPreview.mjs';

export function headerThemeOf(): HeaderTheme {
  return {
    menuClass: { start: headerMenuClass('start'), end: headerMenuClass('end') },
    readingProgress: htmlOf(
      <LinearProgressIndicator label="" value={0} aria-hidden="true" className="mo-top-app-bar__progress mo-top-app-bar__reading" />,
    ),
    subpagesOf: siteT.theme.subpagesOf,
    current: '/',
  };
}
