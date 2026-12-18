import type { ReactNode } from 'react';
import { GroupTitle, Group, ListItem } from './ui';
import { ScreenshotCarousel } from './editor/components/ScreenshotCarousel';
import { t } from './i18n';
import { categoryOf } from '../lib/cookieCategories.mjs';
import type { AppCookie, AppNeeds } from './store';
import { DeveloperRow } from './AppList';
import AppPlaces from './AppPlaces';
import AppProblems from './AppProblems';
import { materialIcon, type IconComponent as Icon } from './icon';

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
  connects?: { service: string; connector: boolean; mcp?: { host: string; tools: string[] } } | null;
  notifies?: { label: string }[];
  cookies: AppCookie[];
  consent: boolean;
  publisher: string;
  licenses?: ReactNode;
  uses?: { href: string; title: string; icon: Icon }[];
  children?: ReactNode;
}) {
  const row = (glyph: Icon, text: string, more?: string) => <ListItem key={text} icon={glyph} headline={text} supporting={more} />;
  const needed = needs
    ? [
        connects?.connector && row(materialIcon('globe'), t.apps.connectsTo(connects.service || t.apps.otherService)),
        connects?.mcp &&
          row(
            materialIcon('globe'),
            t.apps.mcpConnectsTo(connects.mcp.host),
            connects.mcp.tools.length ? t.apps.mcpUses(connects.mcp.tools.join(', ')) : undefined,
          ),
        connects &&
          !connects.connector &&
          !needs.loads.length &&
          !needs.sends.length &&
          row(materialIcon('verified_user'), t.apps.noOutsideAccess),
        needs.pages && row(materialIcon('code'), t.apps.needsPages),
        needs.loads.length > 0 && row(materialIcon('globe'), t.apps.needsLoads, needs.loads.join(', ')),
        needs.sends.length > 0 && row(materialIcon('send'), t.apps.needsSends, needs.sends.join(', ')),
        connects?.connector &&
          !!needs.reads?.length &&
          row(materialIcon('visibility'), t.apps.needsReads, needs.reads.map((r) => t.apps.readScopes[r] ?? r).join(', ')),
        needs.server && row(materialIcon('storage'), t.apps.needsServer),
        needs.build && row(materialIcon('hardware'), t.apps.needsBuild),
        ...(needs.changes ?? []).map((hook) => row(materialIcon('palette'), t.apps.changes[hook])),
      ].filter((x) => !!x)
    : [];
  const lasts = (c: AppCookie) => c.lasts && t.apps.cookieLasts(c.lasts);
  const category = (c: AppCookie) => t.blocks.cookies.entries.categories[categoryOf(c)];
  return (
    <>
      {images.length > 0 && (
        <section className="mo-editor-group">
          <GroupTitle>{t.apps.screenshots}</GroupTitle>
          <ScreenshotCarousel label={t.apps.screenshots} images={images} />
        </section>
      )}
      {description && (
        <section className="mo-editor-group">
          <GroupTitle>{t.apps.about}</GroupTitle>
          {description.split(/\n\s*\n/).map((p) => (
            <p key={p} className="mo-editor-app-text">
              {p}
            </p>
          ))}
        </section>
      )}
      {news.length > 0 && (
        <section className="mo-editor-group">
          <GroupTitle>{t.apps.news}</GroupTitle>
          {news.map((n) => (
            <div key={n.version} className="mo-editor-app-text">
              <h3 className="mo-type-title-small">{t.apps.version(n.version)}</h3>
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
          {needed.length || needs.places ? needed : row(materialIcon('check_circle'), t.apps.needsNothing)}
          {needs.places && <AppPlaces places={needs.places} />}
        </Group>
      )}
      <Group title={t.apps.notifications}>
        {notifies.length
          ? notifies.map((n) => row(materialIcon('notifications'), n.label))
          : row(materialIcon('notifications'), t.apps.notifiesNone)}
      </Group>
      <Group title={t.apps.cookies}>
        {consent && row(materialIcon('verified_user'), t.apps.cookiesAsk)}
        {cookies.map((c) =>
          c.name
            ? row(materialIcon('cookie'), c.name, [category(c), c.purpose, lasts(c)].filter(Boolean).join(' · '))
            : row(materialIcon('cookie'), c.purpose, lasts(c) || undefined),
        )}
        {!consent && !cookies.length && row(materialIcon('cookie'), t.apps.noCookies)}
      </Group>
      {licenses}
      <DeveloperRow name={publisher} />
      {uses && uses.length > 0 && (
        <Group title={t.apps.used}>
          {uses.map((u) => (
            <ListItem key={u.href} href={u.href} icon={u.icon} headline={u.title} arrow />
          ))}
        </Group>
      )}
    </>
  );
}
