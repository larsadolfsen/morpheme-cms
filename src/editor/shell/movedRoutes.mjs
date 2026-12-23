export const MOVED = /** @type {Record<string, string>} */ ({
  farver: 'style/color',
  'virksomheden/logo': 'company/logo',
  'tema/blokvalg': 'block-settings',
  dele: 'developer/parts',
  tema: 'appearance',
  'tema/farver': 'style/color',
  'tema/logo': 'company/logo',
  'tema/dele': 'developer/parts',
  'tema/dele/editor': 'developer/parts/editor',
  advanced: 'developer/caching',
  developer: 'settings',
  'virksomheden/bank': 'company/payment/bank',
  videresendelser: 'seo/redirects',
  'videresendelser/alle': 'seo/redirects/all',
  'videresendelser/ikke-fundet': 'seo/redirects/not-found',
  promovering: 'apps',
  'promovering/calendly': 'apps/app_a030dfba69793996',
  'promovering/mailchimp': 'apps/app_5c4b6ba067ef127f',
  header: 'global/header',
  'src/data/footer.json': 'global/footer',
  'appearance/logo': 'company/logo',
  'udseende/logo': 'company/logo',
  'settings/appstore/themes': 'appearance/theme-store',
});

export const RENAMED = /** @type {Record<string, string>} */ ({
  indstillinger: 'settings',
  'indstillinger/appstore/temaer': 'appearance/theme-store',
  'apps/*/indstillinger': 'apps/*/settings',
  'apps/*/om': 'apps/*/about',
  'apps/udvikler': 'apps/developer',
  'apps/butik': 'settings/appstore',
  'apps/butik/temaer': 'appearance/theme-store',
  udseende: 'appearance',
  'udseende/temaer': 'appearance/themes',
  'udseende/ikonpakker': 'appearance/icon-packs',
  'udseende/bevaegelse': 'style/motion',
  'udseende/sidekolonne': 'global/side-column',
  'udseende/farver': 'style/color',
  'udseende/farver/reservefarver': 'style/color/fallback-colors',
  'appearance/colors': 'style/color',
  'appearance/header': 'global/header',
  'appearance/footer': 'global/footer',
  'appearance/side-column': 'global/side-column',
  'appearance/parts': 'developer/parts',
  'udseende/dele': 'developer/parts',
  'udseende/dele/blokke': 'developer/parts/blocks',
  'udseende/dele/liste': 'developer/parts/list',
  'udseende/dele/vaerdier': 'style/color',
  'udseende/standardsider': 'appearance/default-pages',
  maaling: 'analytics',
  privatliv: 'privacy',
  'privatliv/cookiebanner': 'privacy/cookie-banner',
  'privatliv/samtykker': 'privacy/consents',
  'privatliv/privatlivssider': 'privacy/privacy-pages',
  lister: 'lists',
  liste: 'list',
  'liste/kategorier': 'list/tags',
  'liste/udtalelser': 'list/testimonials',
  'liste/mobilmenu': 'list/mobile-menu',
  ny: 'new',
  'ny/kategorier': 'new/tags',
  'ny/udtalelser': 'new/testimonials',
  slettet: 'deleted',
  'slettet/kategorier': 'deleted/tags',
  'slettet/udtalelser': 'deleted/testimonials',
  'slettet/mobilmenu': 'deleted/mobile-menu',
  'slettet/filer': 'deleted/files',
  virksomheden: 'company',
  'virksomheden/kontakt': 'company/contact',
  'virksomheden/sociale-medier': 'company/social-media',
  'virksomheden/betaling': 'company/payment',
  blokke: 'blocks',
  filer: 'files',
  'seo/videresendelser': 'seo/redirects',
  'seo/videresendelser/alle': 'seo/redirects/all',
  'seo/videresendelser/ikke-fundet': 'seo/redirects/not-found',
  'seo/interne-links': 'seo/internal-links',
  'seo/vurdering': 'seo/rating',
  blokvalg: 'block-settings',
  avanceret: 'developer/caching',
  licenser: 'licenses',
  'licenses/ikoner': 'licenses/icons',
  'company/colors': 'style/color',
  'appearance/motion': 'style/motion',
  'developer/parts/values': 'style/color',
  konto: 'account',
  notifikationer: 'notifications',
});

/**
 * The address a screen is at now: where it moved to (`more` first, then MOVED), else the address with its longest old
 * prefix in `renamed` replaced and the rest as it is, else the same address.
 * @param {string} route
 * @param {Record<string, string>} [more]
 * @param {Record<string, string>} [renamed]
 * @returns {string}
 */
export const movedRoute = (route, more = {}, renamed = RENAMED) => {
  const moved = more[route] ?? MOVED[route];
  if (moved !== undefined) return moved;
  const parts = route.split('/');
  let best = null;
  for (const key of Object.keys(renamed)) {
    const old = key.split('/');
    if (old.length > parts.length || (best && old.length <= best.old.length)) continue;
    if (old.every((segment, n) => segment === '*' || segment === parts[n])) best = { key, old };
  }
  if (!best) return route;
  const kept = parts.slice(0, best.old.length);
  let n = 0;
  const now = renamed[best.key].split('/').map((segment) => {
    if (segment !== '*') return segment;
    while (best.old[n] !== '*') n += 1;
    return kept[n++];
  });
  return [...now, ...parts.slice(best.old.length)].join('/');
};
