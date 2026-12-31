import type { ComponentProps, MouseEvent, ReactNode, Ref } from 'react';
import { t } from '../../i18n';
import { SiteCard, siteCardClass } from '../../themeUi';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import type { WidgetSize } from '../data/dashboard/widgets';

const slotClass = (size: WidgetSize) => `mo-editor-widget-slot mo-editor-widget-slot--${size}`;

export function WidgetGrid({ ref, children }: { ref?: Ref<HTMLDivElement>; children: ReactNode }) {
  return (
    <div ref={ref} className="mo-editor-widgets">
      {children}
    </div>
  );
}

export function WidgetSlot({ size = 'full', children }: { size?: WidgetSize; children: ReactNode }) {
  return <div className={slotClass(size)}>{children}</div>;
}

export function WidgetTile({ size = 'full', label, children }: { size?: WidgetSize; label: string; children: ReactNode }) {
  return (
    <section aria-label={label} className={`${siteCardClass('outlined')} mo-editor-widget ${slotClass(size)}`}>
      {children}
    </section>
  );
}

export function WidgetFrame({
  id,
  size = 'full',
  label,
  moved,
  dropTarget = false,
  handle,
  menuOpen = false,
  onMenu,
  children,
}: {
  id: string;
  size?: WidgetSize;
  label: string;
  moved?: { dx: number; dy: number };
  dropTarget?: boolean;
  handle?: Omit<ComponentProps<typeof IconButton>, 'icon' | 'label' | 'className'>;
  menuOpen?: boolean;
  onMenu?: (anchor: HTMLElement) => void;
  children: ReactNode;
}) {
  return (
    <SiteCard
      kind="elevated"
      dragged={moved !== undefined}
      role="group"
      aria-label={label}
      data-card={id}
      data-drop-target={dropTarget ? '' : undefined}
      style={moved && { transform: `translate(${moved.dx}px, ${moved.dy}px)` }}
      className={`mo-editor-widget-card mo-editor-widget-card--${size}`}
    >
      <div className="mo-row mo-row-between">
        <Tooltip text={t.dashboard.dragCard(label)}>
          <IconButton icon="drag_indicator" label={t.dashboard.dragCard(label)} className="mo-editor-grab" {...handle} />
        </Tooltip>
        <Tooltip text={t.dashboard.cardMenu(label)}>
          <IconButton
            icon="more_vert"
            label={t.dashboard.cardMenu(label)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            data-card-menu={id}
            onClick={(e: MouseEvent<HTMLButtonElement>) => onMenu?.(e.currentTarget)}
          />
        </Tooltip>
      </div>
      <WidgetTile size={size} label={label}>
        {children}
      </WidgetTile>
    </SiteCard>
  );
}
