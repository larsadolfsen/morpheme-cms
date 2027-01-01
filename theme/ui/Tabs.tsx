import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Glyph, type IconRef } from '@morphemecms/cms/src/icon';
import { Link, useOnSite } from '@morphemecms/cms/src/standard/view';
import Badge from '@theme/ui/Badge';

export type TabsKind = 'primary' | 'secondary';

export const tabsKinds: TabsKind[] = ['primary', 'secondary'];

export const tabsClass = 'mo-tabs';
export const tabClass = 'mo-tabs__tab';

export const tabsClasses = (kind?: TabsKind, scrollable = true, inline = false) =>
  [tabsClass, kind && `mo-is-${kind}`, !scrollable && 'mo-is-fixed', inline && 'mo-is-inline'].filter(Boolean).join(' ');

export function Tabs({
  kind,
  scrollable = true,
  inline,
  label,
  className,
  children,
  ...rest
}: {
  kind?: TabsKind;
  scrollable?: boolean;
  inline?: boolean;
  label?: string;
  className?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  const onSite = useOnSite();
  return (
    <ul
      className={[tabsClasses(kind, scrollable, inline), className].filter(Boolean).join(' ')}
      role={label ? 'tablist' : undefined}
      aria-label={label}
      tabIndex={!onSite && scrollable && !label ? 0 : undefined}
      {...rest}
    >
      {children}
    </ul>
  );
}

export function Tab({
  href,
  controls,
  selected,
  icon,
  badge,
  after,
  children,
  ...rest
}: {
  href?: string;
  controls?: string;
  selected?: boolean;
  icon?: IconRef;
  badge?: true | number;
  after?: ReactNode;
  children: ReactNode;
} & Record<string, unknown>) {
  const mark = badge !== undefined && <Badge count={badge === true ? undefined : badge} className="mo-tabs__tab-badge" />;
  const content = (
    <span className="mo-tabs__tab-content">
      {icon && (
        <span className="mo-tabs__tab-icon">
          <Glyph icon={icon} size={24} />
          {mark}
        </span>
      )}
      <span className="mo-tabs__tab-label">
        {children}
        {!icon && mark}
      </span>
    </span>
  );
  return href === undefined && !after ? (
    <li role="presentation">
      <button
        type="button"
        role="tab"
        className={tabClass}
        aria-selected={!!selected}
        aria-controls={controls}
        tabIndex={selected ? 0 : -1}
        {...rest}
      >
        {content}
      </button>
    </li>
  ) : (
    <li className={after && href !== undefined ? 'mo-row' : undefined}>
      {href === undefined ? (
        <button type="button" className={tabClass} aria-current={selected || undefined} {...rest}>
          {content}
        </button>
      ) : (
        <Link href={href} className={tabClass} aria-current={selected ? 'page' : undefined} {...rest}>
          {content}
        </Link>
      )}
      {after}
    </li>
  );
}

const focusable = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

export function TabPanel({ id, value, className, children }: { id: string; value?: string; className?: string; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const [stop, setStop] = useState(false);
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const check = () =>
      setStop(
        ![...el.querySelectorAll<HTMLElement>(focusable)].some(
          (c) => !c.hasAttribute('disabled') && !c.closest('[inert], [hidden], dialog:not([open])'),
        ),
      );
    check();
    const watch = new MutationObserver(check);
    watch.observe(el, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'tabindex', 'href', 'inert', 'hidden', 'open'],
    });
    return () => watch.disconnect();
  }, [value]);
  return (
    <div
      ref={panel}
      {...(value && { role: 'tabpanel', id: `${id}-panel`, 'aria-labelledby': `${id}-tab-${value}`, tabIndex: stop ? 0 : undefined })}
      className={className}
    >
      {children}
    </div>
  );
}
