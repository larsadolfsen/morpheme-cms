import { useEffect, useRef, type ReactNode } from 'react';
import trackOnScroll from '@theme/behaviors/on-scroll/onScroll';
import { LinearProgressIndicator } from '@theme/ui/ProgressIndicator';

export type AppBarKind = 'search' | 'small' | 'medium-flexible' | 'large-flexible';
export type AppBarAlign = 'start' | 'center';
export type AppBarScrollBehavior = 'Sticky' | 'Static' | 'HideOnScroll';

export type AppBarProgress = { label: string; value?: number; reading?: boolean };

export const appBarKinds: AppBarKind[] = ['search', 'small', 'medium-flexible', 'large-flexible'];

export const appBarClass = 'mo-app-bar';

export const appBarClasses = (kind?: AppBarKind, align: AppBarAlign = 'start') =>
  [appBarClass, kind && `mo-app-bar--${kind === 'search' ? 'small' : kind}`, kind && align === 'center' && 'mo-app-bar--center-aligned']
    .filter(Boolean)
    .join(' ');

export default function AppBar({
  kind,
  align,
  leading,
  headline,
  subtitle,
  headingLevel,
  trailing,
  search,
  collapsed,
  progress,
  trackScroll,
  scrollBehavior,
  className,
  children,
  ...rest
}: {
  kind?: AppBarKind;
  align?: AppBarAlign;
  leading?: ReactNode;
  headline?: ReactNode;
  subtitle?: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  trailing?: ReactNode;
  search?: ReactNode;
  collapsed?: boolean;
  progress?: AppBarProgress;
  trackScroll?: boolean;
  scrollBehavior?: AppBarScrollBehavior;
  className?: string;
  children?: ReactNode;
} & Record<string, unknown>) {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => (trackScroll && bar.current ? trackOnScroll(bar.current) : undefined), [trackScroll]);
  const Heading = headingLevel ? (`h${headingLevel}` as const) : 'p';
  const flexible = kind === 'medium-flexible' || kind === 'large-flexible';
  return (
    <header
      ref={bar}
      className={[appBarClasses(kind, align), className].filter(Boolean).join(' ')}
      data-collapsed={(flexible && collapsed) || undefined}
      data-scroll-behavior={scrollBehavior}
      {...rest}
    >
      {kind && leading && <div className="mo-app-bar__leading">{leading}</div>}
      {kind === 'search'
        ? search && <div className="mo-app-bar__search-bar">{search}</div>
        : kind &&
          headline !== undefined && (
            <div className="mo-app-bar__headline-group">
              <Heading className="mo-app-bar__headline">{headline}</Heading>
              {subtitle && <p className="mo-app-bar__subtitle">{subtitle}</p>}
            </div>
          )}
      {kind && trailing && <div className="mo-app-bar__trailing">{trailing}</div>}
      {children}
      {progress && (
        <LinearProgressIndicator
          label={progress.label}
          value={progress.value}
          aria-hidden={progress.reading || undefined}
          className={['mo-app-bar__progress', progress.reading && 'mo-app-bar__reading'].filter(Boolean).join(' ')}
        />
      )}
    </header>
  );
}
