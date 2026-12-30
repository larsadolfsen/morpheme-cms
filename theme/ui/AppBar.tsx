import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from '@morphemecms/cms/src/standard/view';
import trackOnScroll from '@theme/behaviors/on-scroll/onScroll';
import { LinearProgressIndicator } from '@theme/ui/ProgressIndicator';

export type AppBarKind = 'small' | 'medium-flexible' | 'large-flexible';
export type AppBarCenterAlignment = 'Leading' | 'Center' | 'Trailing';
export type AppBarScrollBehavior = 'Sticky' | 'Static' | 'HideOnScroll';

export type AppBarProgress = { label: string; value?: number; reading?: boolean };

export const appBarKinds: AppBarKind[] = ['small', 'medium-flexible', 'large-flexible'];

export const appBarClass = 'mo-app-bar';

const aligned = { Leading: false, Center: 'mo-app-bar--center-aligned', Trailing: 'mo-app-bar--trailing-aligned' } as const;

export const appBarClasses = (kind?: AppBarKind, centerAlignment: AppBarCenterAlignment = 'Leading') =>
  [appBarClass, kind && `mo-app-bar--${kind}`, kind && aligned[centerAlignment]].filter(Boolean).join(' ');

export function AppBarTitle({
  href,
  logo,
  headline,
  subtitle,
  className,
}: {
  href: string;
  logo?: { src: string; alt: string };
  headline?: string;
  subtitle?: string;
  className?: string;
}) {
  const line = subtitle && <div className="mo-app-bar__subtitle">{subtitle}</div>;
  if (!logo && !headline) return line && <div className={['mo-app-bar__headline-group', className].filter(Boolean).join(' ')}>{line}</div>;
  const name = headline && <div className="mo-truncate">{headline}</div>;
  const link = (
    <Link href={href} className="mo-app-bar__headline mo-row">
      {logo && <img className="mo-keep" src={logo.src} alt={logo.alt} width={32} height={32} />}
      {line ? (
        <div className="mo-fill">
          {name}
          {line}
        </div>
      ) : (
        name
      )}
    </Link>
  );
  return className ? <div className={className}>{link}</div> : link;
}

export default function AppBar({
  kind,
  centerAlignment,
  containerColor,
  leading,
  headline,
  subtitle,
  headingLevel,
  center,
  trailing,
  collapsed,
  progress,
  trackScroll,
  scrollBehavior,
  className,
  children,
  ...rest
}: {
  kind?: AppBarKind;
  centerAlignment?: AppBarCenterAlignment;
  containerColor?: string;
  leading?: ReactNode;
  headline?: ReactNode;
  subtitle?: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  center?: ReactNode;
  trailing?: ReactNode;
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
  const hasHeadline = headline !== undefined;
  return (
    <header
      ref={bar}
      className={[appBarClasses(kind, centerAlignment), className].filter(Boolean).join(' ')}
      data-container-color={containerColor}
      data-collapsed={(flexible && collapsed) || undefined}
      data-scroll-behavior={scrollBehavior}
      {...rest}
    >
      {kind && leading && <div className="mo-app-bar__leading">{leading}</div>}
      {kind && (hasHeadline || center) && (
        <div className="mo-app-bar__center">
          {hasHeadline && (
            <div className="mo-app-bar__headline-group">
              <Heading className="mo-app-bar__headline">{headline}</Heading>
              {subtitle && <p className="mo-app-bar__subtitle">{subtitle}</p>}
            </div>
          )}
          {center}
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
