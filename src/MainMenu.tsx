import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { config, header } from '@site/editor';
import { currentPlace, menuTree } from '../lib/menu.mjs';
import { STORE_ROUTE } from './store';
import { collectionOf } from './schema';
import { collectionsFor, companyParts, groups, icons, lists, partScreens, settings } from './site';
import { partOf } from './Library';
import { AccountRow } from './AccountRow';
import { childrenOf } from './menuChildren';
import { t } from './i18n';
import { useMenuOpen } from './menuOpen';
import {
  MainDrawer,
  MainDrawerBack,
  MainDrawerFold,
  MainDrawerItem,
  MainDrawerLevel,
  MainDrawerSection,
  MainDrawerSectionItem,
  MainDrawerSubitem,
  MainRailItem,
  MainRailSectionItem,
  useMenuLayout,
} from './ui';
import type { RepoFile, Viewer } from './github';
import { materialIcon } from './icon';

const iconOf = (section: string, id: string) => (section === 'company' && companyParts.find((p) => p.id === id)?.icon) || icons[id];

export function MainMenu({ route, files, user }: { route: string; files: RepoFile[] | null; user: Viewer | null }) {
  const { open, setOpen } = useMenuOpen();
  const tree = useMemo(
    () =>
      menuTree(
        groups,
        (id: string) => partOf(id, files ?? []),
        (id: string) => childrenOf(id, files ?? []),
      ),
    [files],
  );
  const collection = collectionOf(collectionsFor(files ?? []), route)?.collection;
  const place = currentPlace(route, tree, {
    open: collection?.id,
    lists,
    header,
    partScreens: partScreens.map((s) => s.id),
    cookies: config.lists.cookies,
    store: STORE_ROUTE,
    settings,
  });
  const flat = groups.filter((g) => g.flat).map((g) => g.id);
  const sectionOf = place.section && !flat.includes(place.section) ? place.section : null;
  const [shown, setShown] = useState<string | null>(sectionOf);
  const [focus, setFocus] = useState<'list' | 'top' | undefined>();
  const [from, setFrom] = useState<string | undefined>();
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const asked = useRef<string | null>(null);
  useEffect(() => {
    setShown(asked.current ?? sectionOf);
    setFocus(asked.current ? 'list' : undefined);
    asked.current = null;
  }, [sectionOf, open]);
  const openAt = (section: string) => {
    asked.current = section;
    setOpen(true);
  };
  const show = (section: string | null) => {
    setFrom(section === null ? (shownRef.current ?? undefined) : undefined);
    setFocus(section === null ? 'top' : 'list');
    setShown(section);
  };
  const onEscape = useCallback(() => {
    if (shownRef.current === null) return false;
    setFrom(shownRef.current);
    setFocus('top');
    setShown(null);
    return true;
  }, []);
  const modal = useMenuLayout().expanded !== 'standard';
  useEffect(() => {
    if (!modal || !open) return;
    const close = () => setOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, [modal, open, setOpen]);
  const backLabel = tree.find((entry) => entry.id === shown)?.label ?? t.library.back;
  const sections = tree.filter((entry) => entry.href === undefined && !flat.includes(entry.id));
  return (
    <MainDrawer
      label={t.library.navigation}
      open={open}
      onOpenChange={setOpen}
      onEscape={onEscape}
      header={
        shown === null ? (
          (close) => (user ? <AccountRow user={user} supporting={config.domain} href="#account" actions={close} /> : close)
        ) : (
          <MainDrawerBack label={backLabel} name={`${t.common.backTo(t.library.mainMenu)}: ${backLabel}`} onClick={() => show(null)} />
        )
      }
      footer={
        shown === null ? (
          <MainDrawerItem href="#settings" icon={materialIcon('settings')} label={t.common.parts.settings} selected={!!place.settings} />
        ) : undefined
      }
      railFooter={
        <MainRailItem href="#settings" icon={materialIcon('settings')} label={t.common.parts.settings} selected={!!place.settings} />
      }
      rail={tree.flatMap((entry) =>
        flat.includes(entry.id) ? (
          entry.items.map((item) => (
            <MainRailItem
              key={item.id}
              href={item.href}
              icon={iconOf(entry.id, item.id)}
              label={item.label}
              selected={place.section === entry.id && place.item === item.id}
            />
          ))
        ) : entry.href !== undefined ? (
          <MainRailItem key={entry.id} href={entry.href} icon={icons[entry.id]} label={entry.label} selected={route === ''} />
        ) : (
          <MainRailSectionItem
            key={entry.id}
            icon={icons[entry.id]}
            label={entry.label}
            selected={place.section === entry.id}
            onClick={() => openAt(entry.id)}
          />
        ),
      )}
    >
      <MainDrawerLevel shown={shown === null} focus={focus} from={from}>
        <MainDrawerSection>
          {tree
            .filter((entry) => !flat.includes(entry.id))
            .map((entry) =>
              entry.href !== undefined ? (
                <MainDrawerItem key={entry.id} href={entry.href} icon={icons[entry.id]} label={entry.label} selected={route === ''} />
              ) : (
                <MainDrawerSectionItem
                  key={entry.id}
                  icon={icons[entry.id]}
                  label={entry.label}
                  selected={place.section === entry.id}
                  section={entry.id}
                  onClick={() => show(entry.id)}
                />
              ),
            )}
        </MainDrawerSection>
        {tree
          .filter((entry) => flat.includes(entry.id))
          .map((entry) => (
            <MainDrawerSection key={entry.id} label={entry.label}>
              {entry.items.map((item) => (
                <MainDrawerItem
                  key={item.id}
                  href={item.href}
                  icon={iconOf(entry.id, item.id)}
                  label={item.label}
                  selected={place.section === entry.id && place.item === item.id}
                />
              ))}
            </MainDrawerSection>
          ))}
      </MainDrawerLevel>
      {sections.map((section) => (
        <MainDrawerLevel key={section.id} shown={shown === section.id} focus={focus}>
          {section.items.map(({ id, label, href, count, children }) => {
            const here = place.section === section.id && place.item === id;
            const shownCount = files ? count : null;
            const icon = iconOf(section.id, id);
            return children ? (
              <MainDrawerFold key={id} href={href} icon={icon} label={label} count={shownCount} selected={here && !place.child} open={here}>
                {children.map((child) => (
                  <MainDrawerSubitem key={child.id} href={child.href} label={child.label} selected={here && place.child === child.id} />
                ))}
              </MainDrawerFold>
            ) : (
              <MainDrawerItem key={id} href={href} icon={icon} label={label} count={shownCount} selected={here} />
            );
          })}
        </MainDrawerLevel>
      ))}
    </MainDrawer>
  );
}
