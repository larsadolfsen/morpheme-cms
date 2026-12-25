import { useEffect, useRef, useSyncExternalStore, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { t } from '../../i18n';
import { materialIcon, type IconComponent as Icon } from '../../icon';
import { SiteFab, SiteFabMenu, SiteLoadingIndicator, setUpFabMenu } from '../../themeUi';
import { useAtLeast } from '../hooks/useAtLeast';
import { getFabSlot, watchFabSlot } from './fabSlot';

export type FabAction = { icon: Icon; label: string; href?: string; onClick?: (event: MouseEvent<HTMLElement>) => void; busy?: boolean };

const iconOf = ({ icon: Item, busy }: FabAction) =>
  busy ? <SiteLoadingIndicator label="" aria-hidden className="mo-editor-fab__busy" /> : <Item />;

const fabProps = ({ href, onClick, busy }: FabAction) => ({
  href,
  onClick: busy ? undefined : onClick,
  ...(href === undefined ? { 'aria-busy': busy || undefined } : {}),
});

export function ScreenFab({ icon: Glyph, label, items }: { icon: Icon; label: string; items: FabAction[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const slot = useSyncExternalStore(watchFabSlot, getFabSlot);
  const inSlot = useAtLeast('expanded') && slot !== null;
  const menu = items.length > 1;
  useEffect(() => {
    const root = ref.current?.querySelector<HTMLElement>('[data-fab-menu]');
    return root ? setUpFabMenu(root) : undefined;
  }, [menu, inSlot]);
  if (items.length === 0) return null;
  return createPortal(
    <div ref={ref} className="mo-editor-fab" data-fab={inSlot ? undefined : ''}>
      {menu ? (
        <SiteFabMenu
          icon={<Glyph />}
          label={label}
          closeLabel={t.common.close}
          items={items.map((item) => ({ label: item.label, icon: iconOf(item), ...fabProps(item) }))}
        />
      ) : (
        <SiteFab icon={iconOf(items[0])} label={items[0].label} title={items[0].label} {...fabProps(items[0])} />
      )}
    </div>,
    inSlot ? slot : document.body,
  );
}
