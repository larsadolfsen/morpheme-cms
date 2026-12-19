import { useEffect, useRef, type ReactNode } from 'react';
import trackOnScroll from '@theme/behaviors/on-scroll/onScroll';
import { LinearProgressIndicator } from '@theme/ui/ProgressIndicator';

export type TopAppBarKind = 'search' | 'small' | 'medium-flexible' | 'large-flexible';
export type TopAppBarAlign = 'start' | 'center';
export type TopAppBarScrollBehavior = 'Sticky' | 'Static' | 'HideOnScroll';

export type TopAppBarProgress = { label: string; value?: number; reading?: boolean };

export const topAppBarKinds: TopAppBarKind[] = ['search', 'small', 'medium-flexible', 'large-flexible'];

export const topAppBarClass = 'mo-top-app-bar';

export const topAppBarClasses = (kind?: TopAppBarKind, align: TopAppBarAlign = 'start') =>
  [
    topAppBarClass,
    kind && (kind === 'search' ? 'mo-top-app-bar__search' : `mo-is-${kind}`),
    kind && align === 'center' && 'mo-top-app-bar__center',
  ]
    .filter(Boolean)
    .join(' ');

export default function TopAppBar({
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
  kind?: TopAppBarKind;
  align?: TopAppBarAlign;
  leading?: ReactNode;
  headline?: ReactNode;
  subtitle?: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  trailing?: ReactNode;
  search?: ReactNode;
  collapsed?: boolean;
  progress?: TopAppBarProgress;
  trackScroll?: boolean;
  scrollBehavior?: TopAppBarScrollBehavior;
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
      className={[topAppBarClasses(kind, align), className].filter(Boolean).join(' ')}
      data-collapsed={(flexible && collapsed) || undefined}
      data-scroll-behavior={scrollBehavior}
      {...rest}
    >
      {kind && leading && <div className="mo-top-app-bar__leading">{leading}</div>}
      {kind === 'search'
        ? search && <div className="mo-top-app-bar__search-bar">{search}</div>
        : kind &&
          headline !== undefined && (
            <div className="mo-top-app-bar__headline-group">
              <Heading className="mo-top-app-bar__headline">{headline}</Heading>
              {subtitle && <p className="mo-top-app-bar__subtitle">{subtitle}</p>}
            </div>
          )}
      {kind && trailing && <div className="mo-top-app-bar__trailing">{trailing}</div>}
      {children}
      {progress && (
        <LinearProgressIndicator
          label={progress.label}
          value={progress.value}
          aria-hidden={progress.reading || undefined}
          className={['mo-top-app-bar__progress', progress.reading && 'mo-top-app-bar__reading'].filter(Boolean).join(' ')}
        />
      )}
    </header>
  );
}
