import { standard } from '@site/standard';
import { cookieListSource } from '../../../site/content';
import { siteT } from '../../i18n';
import type { Load } from '../view';
import shared from './shared';
import { rowsOf, type CookiesTexts, type CookiesView } from './view';

export const load: Load<CookiesView> = async (_, { texts, built }) => ({
  cookies: rowsOf(await standard.cookies()),
  texts: { ...shared.values, ...texts } as CookiesTexts,
  label: siteT.blocks.cookies.label,
  source: cookieListSource(built),
});
