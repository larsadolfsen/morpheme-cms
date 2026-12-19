import { useEffect, useMemo } from 'react';
import { config } from '@site/editor';
import NavigationRailBlock, { type NavigationRailEntry } from '@theme/blocks/NavigationRail';
import { NavigationRailItem } from '@theme/ui/NavigationRail';
import { menuPlaceOf, menuTreeOf } from '../../menuPlace';
import { companyParts, groups, icons } from '../../site';
import { AccountRow } from '../../AccountRow';
import { t } from '../../i18n';
import { useMenuOpen } from '../../menuOpen';
import { useFocus } from '../../focus';
import { useMenuLayout } from '../../ui';
import { materialIcon, type IconComponent } from '../../icon';
import type { RepoFile, Viewer } from '../../github';
import { fabSlotRef } from './fabSlot';

const iconOf = (section: string, id: string) => (section === 'company' && companyParts.find((p) => p.id === id)?.icon) || icons[id];

const filled = (Icon: IconComponent, fill: boolean) => <Icon weight={fill ? 'fill' : 'regular'} />;

const SettingsIcon = materialIcon('settings');

export function MainMenu({ route, files, user }: { route: string; files: RepoFile[] | null; user: Viewer | null }) {
  const { open, setOpen } = useMenuOpen();
  const layout = useMenuLayout();
  const focus = useFocus();
  const tree = useMemo(() => menuTreeOf(files), [files]);
  const place = menuPlaceOf(route, tree, files);
  const flat = groups.filter((g) => g.flat).map((g) => g.id);
  const modal = layout.expanded !== 'standard';

  useEffect(() => {
    if (!modal || !open) return;
    const close = () => setOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, [modal, open, setOpen]);

  const entries: NavigationRailEntry[] = tree.map((entry) => {
    const inside = place.section === entry.id;
    if (entry.href !== undefined) {
      return { id: entry.id, name: entry.label, url: entry.href, icon: filled(icons[entry.id], route === ''), selected: route === '' };
    }
    const items = entry.items.map((item): NavigationRailEntry => {
      const here = inside && place.item === item.id;
      return {
        id: `${entry.id}/${item.id}`,
        name: item.label,
        url: item.href,
        icon: filled(iconOf(entry.id, item.id), here),
        selected: here && !place.child,
        within: here && !!place.child,
        count: files ? item.count : null,
        hasPart: flat.includes(entry.id)
          ? undefined
          : item.children?.map((child) => ({
              id: `${entry.id}/${item.id}/${child.id}`,
              name: child.label,
              url: child.href,
              selected: here && place.child === child.id,
            })),
      };
    });
    return flat.includes(entry.id)
      ? { id: entry.id, name: entry.label, section: true, hasPart: items }
      : { id: entry.id, name: entry.label, icon: filled(icons[entry.id], inside), within: inside, hasPart: items };
  });

  if (focus) return null;
  return (
    <aside className="mo-editor-main-rail-frame">
      <NavigationRailBlock
        label={t.library.navigation}
        labels={{
          back: (name) => `${t.common.backTo(t.library.mainMenu)}: ${name}`,
          fold: (name, shown) => (shown ? t.library.hideSubpagesOf(name) : t.library.showSubpagesOf(name)),
        }}
        entries={entries}
        expanded={open}
        modality={layout.expanded}
        expandedBehavior={layout.rail ? 'collapse' : 'hide'}
        menuLabel={open ? t.library.closeMenu : t.library.openMenu}
        menuIcon="left_panel_open"
        onExpandedChange={setOpen}
        fabSlot={fabSlotRef}
        className="mo-editor-main-rail"
        header={user ? <AccountRow user={user} supporting={config.domain} href="#account" /> : undefined}
        footer={
          <div className="mo-editor-main-footer">
            <NavigationRailItem
              href="#settings"
              icon={filled(SettingsIcon, !!place.settings)}
              label={t.common.parts.settings}
              selected={!!place.settings}
            />
          </div>
        }
      />
    </aside>
  );
}
