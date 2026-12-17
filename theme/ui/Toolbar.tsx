import { Children, Fragment, type ReactNode } from 'react';

export type ToolbarKind = 'docked' | 'floating';
export type ToolbarColor = 'standard' | 'vibrant';

export const toolbarClass = (
  kind: ToolbarKind = 'docked',
  color: ToolbarColor = 'standard',
  vertical = false,
  expanded = true,
  primary = false,
) =>
  `mo-toolbar mo-is-${kind} mo-is-${color}${vertical && kind === 'floating' ? ' mo-is-vertical' : ''}${expanded ? '' : ' mo-is-collapsed'}${primary && kind === 'docked' ? ` ${toolbarPrimaryClass}` : ''}`;

export const toolbarPrimaryClass = 'mo-is-with-primary';

export const toolbarWithFabClass = (vertical = false) => `mo-is-with-fab${vertical ? ' mo-is-with-fab-vertical' : ''}`;

export default function Toolbar({
  label,
  kind,
  color,
  vertical,
  fab,
  primary,
  page,
  allSizes,
  hideOnScroll = true,
  expanded = true,
  className,
  children,
  ...rest
}: {
  label: string;
  kind?: ToolbarKind;
  color?: ToolbarColor;
  vertical?: boolean;
  fab?: ReactNode;
  primary?: ReactNode;
  page?: boolean;
  allSizes?: boolean;
  hideOnScroll?: boolean;
  expanded?: boolean;
  className?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  const floating = kind === 'floating';
  const across = !(vertical && floating);
  const paired = floating && fab;
  const embedded = !floating && primary;
  const actions = Children.toArray(children);
  const middle = Math.ceil(actions.length / 2);
  const bar = (
    <div
      role="toolbar"
      aria-label={label}
      aria-orientation={across ? undefined : 'vertical'}
      className={[toolbarClass(kind, color, vertical, !paired || expanded, !!embedded), !paired && className].filter(Boolean).join(' ')}
      inert={paired && !expanded ? true : undefined}
      data-page-toolbar={page && !floating ? '' : undefined}
      data-all-sizes={page && allSizes ? '' : undefined}
      data-keep-on-scroll={page && !hideOnScroll ? '' : undefined}
      {...rest}
    >
      {embedded ? [...actions.slice(0, middle), <Fragment key="primary">{primary}</Fragment>, ...actions.slice(middle)] : children}
    </div>
  );
  if (!paired) return bar;
  return (
    <div className={[toolbarWithFabClass(!across), className].filter(Boolean).join(' ')}>
      {bar}
      {fab}
    </div>
  );
}
