import type { ReactNode } from 'react';
import { Group } from './ui';
import { ScreenshotCarousel } from './editor/components/ScreenshotCarousel';
import { locale, t } from './i18n';
import { categoryOf } from '../lib/cookieCategories.mjs';
import { connectionsOf } from './editor/data/store/sectionChoice.mjs';
import { permissionRows } from './editor/data/store/permissionRows';
import type { AppCookie, AppNeeds } from './store';
import { DeveloperRow } from './AppList';
import AppPlaces from './AppPlaces';
import AppProblems from './AppProblems';
import type { IconComponent as Icon, IconRef } from './icon';
import { ListItem } from '@theme/ui/List';

const row = (glyph: IconRef, text: string, more?: string) => (
  <ListItem key={`${text} ${more}`} leadingIcon={glyph} headline={text} supporting={more} />
);

type Connects = { service: string; name: string; connector: boolean; mcp?: { host: string; tools: string[] } };

export function needRows(needs: AppNeeds, connects?: Connects | null, all = needs.permissions) {
  const { service, hosts } = connectionsOf(needs.hosts, connects, t.apps.otherService);
  return [
    ...permissionRows(needs.permissions ?? [], t.apps.permissions, locale, all).map(({ icon, text, more }) =>
      row(icon, text, more || undefined),
    ),
    connects?.connector && service && row('globe', t.apps.connectsTo(service)),
    connects?.mcp &&
      row(
        'globe',
        t.apps.mcpConnectsTo(connects.mcp.host),
        connects.mcp.tools.length ? t.apps.mcpUses(connects.mcp.tools.join(', ')) : undefined,
      ),
    ...hosts.map((host) => row('globe', t.apps.connectsTo(host))),
    connects && !connects.connector && !needs.loads.length && !needs.sends.length && row('verified_user', t.apps.noOutsideAccess),
    needs.pages && row('code', t.apps.needsPages),
    needs.loads.length > 0 && row('globe', t.apps.needsLoads, needs.loads.join(', ')),
    needs.sends.length > 0 && row('send', t.apps.needsSends, needs.sends.join(', ')),
    !!needs.reads?.length && row('visibility', t.apps.needsReads, needs.reads.map((r) => t.apps.readScopes[r] ?? r).join(', ')),
    needs.server && row('storage', t.apps.needsServer),
    needs.build && row('hardware', t.apps.needsBuild),
    ...(needs.changes ?? []).map((hook) => row('palette', t.apps.changes[hook])),
  ].filter((x) => !!x);
}

export default function AppInfoTab({
  id,
  images,
  description,
  news = [],
  needs,
  connects,
  notifies = [],
  cookies,
  consent,
  publisher,
  licenses,
  uses,
  children,
}: {
  id?: string;
  images: { src: string; label: string }[];
  description?: string;
  news?: { version: string; text: string }[];
  needs?: AppNeeds;
  connects?: Connects | null;
  notifies?: { label: string }[];
  cookies: AppCookie[];
  consent: boolean;
  publisher: string;
  licenses?: ReactNode;
  uses?: { href: string; title: string; icon: Icon }[];
  children?: ReactNode;
}) {
  const needed = needs ? needRows(needs, connects) : [];
  const lasts = (c: AppCookie) => c.duration && t.apps.cookieLasts(c.duration);
  const category = (c: AppCookie) => t.blocks.cookies.entries.categories[categoryOf(c)];
  return (
    <>
      {images.length > 0 && (
        <section className="mo-editor-group">
          <h2 className="mo-typescale-label-large mo-editor-group-title">{t.apps.screenshots}</h2>
          <ScreenshotCarousel label={t.apps.screenshots} images={images} />
        </section>
      )}
      {description && (
        <section className="mo-editor-group">
          <h2 className="mo-typescale-label-large mo-editor-group-title">{t.apps.about}</h2>
          {description.split(/\n\s*\n/).map((p) => (
            <p key={p} className="mo-editor-app-text">
              {p}
            </p>
          ))}
        </section>
      )}
      {news.length > 0 && (
        <section className="mo-editor-group">
          <h2 className="mo-typescale-label-large mo-editor-group-title">{t.apps.news}</h2>
          {news.map((n) => (
            <div key={n.version} className="mo-editor-app-text">
              <h3 className="mo-typescale-title-small">{t.apps.version(n.version)}</h3>
              {n.text.split(/\n\s*\n/).map((p) => (
                <p key={p} className="mo-editor-muted">
                  {p}
                </p>
              ))}
            </div>
          ))}
        </section>
      )}
      {children}
      {id && <AppProblems id={id} />}
      {needs && (
        <Group title={t.apps.needs}>
          {needed.length || needs.places ? needed : row('check_circle', t.apps.needsNothing)}
          {needs.places && <AppPlaces places={needs.places} />}
        </Group>
      )}
      <Group title={t.apps.notifications}>
        {notifies.length ? notifies.map((n) => row('notifications', n.label)) : row('notifications', t.apps.notifiesNone)}
      </Group>
      <Group title={t.apps.cookies}>
        {consent && row('verified_user', t.apps.cookiesAsk)}
        {cookies.map((c) =>
          c.name
            ? row('cookie', c.name, [category(c), c.purpose, lasts(c)].filter(Boolean).join(' · '))
            : row('cookie', c.purpose, lasts(c) || undefined),
        )}
        {!consent && !cookies.length && row('cookie', t.apps.noCookies)}
      </Group>
      {licenses}
      <DeveloperRow name={publisher} />
      {uses && uses.length > 0 && (
        <Group title={t.apps.used}>
          {uses.map((u) => (
            <ListItem key={u.href} href={u.href} leadingIcon={<u.icon />} headline={u.title} trailingIcon="keyboard_arrow_right" />
          ))}
        </Group>
      )}
    </>
  );
}
