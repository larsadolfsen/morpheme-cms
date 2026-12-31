import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useOnSite } from '@morphemecms/cms/src/standard/view';
import AppBar from '@theme/ui/AppBar';
import Button from '@theme/ui/Button';
import IconButton from '@theme/ui/IconButton';
import {
  aspectOf,
  carouselLayout,
  trackSteps,
  scriptedLayouts,
  scrollFor,
  shownItem,
  type CarouselAlignment,
  type CarouselLayout,
} from '@theme/ui/carouselLayout';

export type { CarouselAlignment, CarouselLayout };
export type CarouselSlide = { key: string; label: string; content: ReactNode; focusable?: boolean; aspect?: number };

export const carouselLayouts: CarouselLayout[] = ['multi-browse', 'uncontained', 'multi-aspect-ratio', 'hero', 'full-screen'];

export const carouselClass = (layout: CarouselLayout = 'uncontained', alignment: CarouselAlignment = 'start') =>
  [
    'mo-carousel',
    layout === 'multi-aspect-ratio' && 'mo-is-multi-aspect',
    layout !== 'uncontained' && layout !== 'multi-aspect-ratio' && `mo-is-contained mo-is-${layout}`,
    layout === 'hero' && alignment === 'center' && 'mo-carousel__center',
  ]
    .filter(Boolean)
    .join(' ');

export default function Carousel({
  items,
  layout = 'uncontained',
  alignment = 'start',
  label,
  labelledBy,
  roleDescription,
  itemRoleDescription,
  indicatorLabels,
  previousLabel,
  nextLabel,
  itemsFocusable,
  className,
}: {
  items: CarouselSlide[];
  layout?: CarouselLayout;
  alignment?: CarouselAlignment;
  label?: string;
  labelledBy?: string;
  roleDescription: string;
  itemRoleDescription: string;
  indicatorLabels?: string[];
  previousLabel?: string;
  nextLabel?: string;
  itemsFocusable?: boolean;
  className?: string;
}) {
  const onSite = useOnSite();
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [shown, setShown] = useState(0);
  const contained = layout !== 'uncontained';
  const multiAspect = layout === 'multi-aspect-ratio';
  useEffect(
    () => (root.current && scriptedLayouts.includes(layout) ? carouselLayout(root.current) : undefined),
    [layout, alignment, items.length],
  );
  useEffect(() => (root.current && previousLabel ? trackSteps(root.current) : undefined), [layout, items.length, previousLabel]);
  const [stop, setStop] = useState(!itemsFocusable);
  useEffect(() => {
    const el = row.current;
    if (!el || !itemsFocusable) return;
    const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
    const check = () =>
      setStop(![...el.querySelectorAll<HTMLElement>(FOCUSABLE)].some((c) => !c.hasAttribute('disabled') && !c.closest('[inert]')));
    check();
    const watch = new MutationObserver(check);
    watch.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'tabindex', 'href', 'inert'] });
    return () => watch.disconnect();
  }, [itemsFocusable, items.length]);
  const go = (i: number) => row.current?.scrollTo({ left: scrollFor(row.current, i), behavior: 'smooth' });
  return (
    <div
      ref={root}
      className={[carouselClass(layout, alignment), className].filter(Boolean).join(' ')}
      role="region"
      aria-roledescription={roleDescription}
      aria-labelledby={labelledBy}
      aria-label={label || undefined}
      data-carousel=""
      data-carousel-layout={layout === 'uncontained' ? undefined : layout}
      data-carousel-alignment={layout === 'hero' && alignment === 'center' ? alignment : undefined}
    >
      <ul
        ref={row}
        className="mo-carousel__items"
        data-carousel-items=""
        tabIndex={stop ? 0 : undefined}
        aria-labelledby={labelledBy}
        aria-label={label || undefined}
        style={
          multiAspect
            ? ({
                '--mo-comp-carousel-widest': Math.max(...items.map((item) => aspectOf(item.aspect)), aspectOf(undefined)),
              } as CSSProperties)
            : undefined
        }
        onScroll={(e) => setShown(shownItem(e.currentTarget))}
      >
        {items.map((item) => (
          <li
            key={item.key}
            className="mo-carousel__item"
            aria-roledescription={itemRoleDescription}
            aria-label={item.label}
            data-carousel-item=""
            tabIndex={item.focusable ? 0 : undefined}
            style={multiAspect ? ({ '--mo-comp-carousel-item-aspect': aspectOf(item.aspect) } as CSSProperties) : undefined}
          >
            {contained ? (
              <>
                <div className="mo-carousel__item-mask" data-carousel-mask="">
                  {item.content}
                </div>
                <span className="mo-carousel__item-ring" data-carousel-ring="" aria-hidden="true" />
              </>
            ) : (
              item.content
            )}
          </li>
        ))}
      </ul>

      {previousLabel && nextLabel && (
        <div className="mo-carousel__nav">
          <IconButton
            icon="chevron_left"
            label={previousLabel}
            kind="tonal"
            className="mo-carousel__previous"
            data-carousel-previous=""
            hidden
          />
          <IconButton icon="chevron_right" label={nextLabel} kind="tonal" className="mo-carousel__next" data-carousel-next="" hidden />
        </div>
      )}

      {indicatorLabels && !multiAspect && (
        <div className="mo-carousel__indicator" data-carousel-indicator="" hidden={onSite}>
          {items.map((item, i) => (
            <button
              key={item.key}
              type="button"
              className="mo-carousel__indicator-dot"
              aria-label={indicatorLabels[i]}
              aria-current={onSite ? undefined : i === shown}
              data-carousel-dot=""
              onClick={() => go(i)}
            >
              <span />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CarouselItem({
  href,
  media,
  icon,
  title,
  subhead,
  text,
  more,
  ...rest
}: {
  href?: string;
  media?: ReactNode;
  icon?: ReactNode;
  title?: string;
  subhead?: string;
  text?: string;
  more?: string;
  [data: `data-${string}`]: string | number | undefined;
}) {
  const content = (
    <>
      {media && <span className="mo-carousel-item__media">{media}</span>}
      {icon && <span className="mo-carousel-item__icon">{icon}</span>}
      {(title || subhead || text || href) && (
        <span className="mo-carousel-item__label" data-carousel-fade="0.5 8" data-carousel-inset="1rem">
          <span className="mo-carousel-item__title" data-carousel-fade="0.1 10">
            {title}
          </span>
          {subhead && <span className="mo-carousel-item__subhead">{subhead}</span>}
          {text && <span className="mo-carousel-item__text">{text}</span>}
          {href && more && <span className="mo-visually-hidden">{more}</span>}
        </span>
      )}
    </>
  );
  const className = ['mo-carousel-item', !media && 'mo-has-no-media'].filter(Boolean).join(' ');
  return href ? (
    <Link href={href} className={className} {...rest}>
      {content}
    </Link>
  ) : (
    <div className={className} {...rest}>
      {content}
    </div>
  );
}

export function CarouselFrame({
  header,
  showAllLabel,
  backLabel,
  cards,
  className,
  children,
}: {
  header?: string;
  showAllLabel: string;
  backLabel: string;
  cards?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={['mo-carousel__frame', header && 'mo-has-header', cards && 'mo-has-cards', className].filter(Boolean).join(' ')}
      data-carousel-frame=""
    >
      <AppBar
        kind="small"
        className="mo-carousel__bar"
        leading={<IconButton icon="arrow_back" label={backLabel} data-carousel-back="" />}
        headline={header || showAllLabel}
        data-carousel-bar=""
      />
      {header && (
        <div className="mo-carousel__header">
          <span className="mo-carousel__heading">{header}</span>
          <IconButton
            icon="arrow_forward"
            label={showAllLabel}
            className="mo-carousel__arrow"
            data-carousel-show-all=""
            data-carousel-arrow=""
          />
        </div>
      )}
      {children}
      {!header && (
        <div className="mo-carousel__show-all">
          <Button kind="text" data-carousel-show-all="">
            {showAllLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
