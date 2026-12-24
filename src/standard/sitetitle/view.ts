import type { SiteIdentity } from '../site';
import type { ViewOf } from '../view';

export type SiteTitleView = { logo?: string; logoAlt: string; name?: string; subtitle?: string };

export const siteTitleViewOf = (props: Record<string, any>, site: SiteIdentity): SiteTitleView | null => {
  const shown = (on: unknown, value: string) => (on === false ? undefined : value.trim() || undefined);
  const logo = shown(props.showLogo, site.logo);
  const name = shown(props.showName, site.name);
  const subtitle = shown(props.showSubtitle, site.alternativeHeadline);
  return logo || name || subtitle ? { logo, logoAlt: name ? '' : site.name, name, subtitle } : null;
};

export const viewOf: ViewOf<SiteTitleView> = (props, data) => siteTitleViewOf(props, data.site.identity);
