import { buttonClass } from '@theme/ui/Button';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { arrangement, aspectOf, FULL_SCREEN_AS_HERO, lengthOf } from '@theme/ui/carouselLayout';
import { Icon, materialIcon } from './icon';
import { t } from './i18n';
import { SiteButton, SiteCard } from './themeUi';
import InlineItems, { InlineField, InlineSlot, type Item } from './InlineItems';
import type { InlineViewProps } from './inlineViews';
import { sharedIn } from './shared';
import ButtonMenu, { type ButtonPatch } from './editor/components/ButtonMenu';
import { buttonList, type Button } from './standard/buttons/fields';
import { buttonsOf as resolveButtons } from './standard/buttons/view';
import shared from './standard/carousel/shared';
import { cardLayouts, layoutOf, ratioProp, shownItems, type CarouselItem, type CarouselItemProps } from './standard/carousel/view';
import { CardMedia, cardKinds, type CardKind } from '@theme/ui/Card';
import { ratioOf } from '@theme/blocks/carousel/View';
import Buttons from '@theme/blocks/Buttons';
import Divider from '@theme/ui/Divider';
import Video from '@theme/ui/Video';
import { Svg } from './icon';

const hasMedia = (item: CarouselItem) => !!(item.icon || item.image || item.video);

function widen(img: HTMLImageElement) {
  if (!img.naturalWidth || !img.naturalHeight) return;
  const item = img.closest<HTMLElement>('li');
  item?.style.setProperty('--mo-comp-carousel-item-aspect', String(aspectOf(img.naturalWidth / img.naturalHeight)));
  const row = item?.parentElement;
  row?.style.setProperty(
    '--mo-comp-carousel-widest',
    String(
      Math.max(
        1,
        ...[...row.children].map((li) => Number((li as HTMLElement).style.getPropertyValue('--mo-comp-carousel-item-aspect')) || 1),
      ),
    ),
  );
}

function Media({ item, own }: { item: CarouselItem; own?: boolean }) {
  if (item.media === 'image' && item.image)
    return (
      <span className="mo-block-carousel__item-media">
        <img
          src={item.image.src}
          srcSet={item.image.srcset}
          width={item.image.width}
          height={item.image.height}
          alt={item.image.alt ?? ''}
          onLoad={own ? (e) => widen(e.currentTarget) : undefined}
        />
      </span>
    );
  if (item.media === 'video' && item.video)
    return (
      <span className="mo-block-carousel__item-media">
        <Video {...item.video} titleHidden={!!(item.title || item.subhead || item.text || item.href)} />
      </span>
    );
  if (item.media === 'icon' && item.icon)
    return <Svg name={item.icon} size={24} className="mo-block-carousel__card-icon" iconColor={item.iconColor} />;
  return null;
}

function siteFrame(ul: HTMLElement, layout: string, count: number, widest: number) {
  const column = Math.max(1, window.innerWidth - 32);
  const height = lengthOf(ul, '--mo-comp-carousel-height', 320);
  const gap = lengthOf(ul, '--mo-comp-carousel-gap', 16);
  const tokens = {
    large: lengthOf(ul, '--mo-comp-carousel-large-item-width', 200),
    smallMin: lengthOf(ul, '--mo-comp-carousel-small-item-min-width', 40),
    smallMax: lengthOf(ul, '--mo-comp-carousel-small-item-max-width', 56),
    height,
  };
  const n = Math.max(1, count);
  if (layout === 'full-screen' && !matchMedia(FULL_SCREEN_AS_HERO).matches) return null;
  if (layout === 'uncontained') {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const width = column < 35.5 * rem ? column * 0.85 : column < 49.5 * rem ? (column - gap) / 2 : (column - 2 * gap) / 3;
    return { width, height };
  }
  if (layout === 'multi-aspect-ratio') {
    return { height: Math.min(height, column / widest), width: 0 };
  }
  const contained = lengthOf(ul, '--mo-comp-carousel-contained-gap', 8);
  const sizes = arrangement(
    layout === 'full-screen' ? 'hero' : layout === 'hero-center' ? 'hero' : (layout as 'multi-browse' | 'hero'),
    layout === 'hero-center' ? 'center' : 'start',
    n,
    column,
    contained,
    tokens,
  );
  return { width: Math.max(...sizes), height };
}

export default function InlineCarousel({
  items,
  props,
  data,
  active,
  focus,
  onChange,
  onSettings,
  onIcon,
  onProps,
  onRow,
  onPick,
}: InlineViewProps) {
  const [menu, setMenu] = useState<{ card: number; row: number; at: HTMLElement } | null>(null);
  const change = (card: number, row: number, patch: ButtonPatch) =>
    onChange({
      items: items.map((r, j) =>
        j === card ? { ...r, buttons: ((r.buttons ?? []) as Button[]).map((x, m) => (m === row ? { ...x, ...patch } : x)) } : r,
      ),
      active: card,
      focus: null,
    });
  const pickIcon = (card: number, row: number) => {
    const f = buttonList.fields!.find((x) => x.name === 'icon')!;
    const buttons = (items[card]?.buttons ?? []) as Button[];
    onRow?.({
      headline: t.blocks.buttons.icon,
      fields: [f],
      value: { icon: buttons[row]?.icon ?? '' },
      closes: true,
      onChange: (v) => change(card, row, { icon: v.icon as string }),
    });
  };
  const layout = layoutOf(props);
  const cardsHere = cardLayouts.includes(layout);
  const shown = shownItems(items as CarouselItemProps[], data, layout, ratioProp(props));
  const aspectAt = (i: number) => aspectOf(shown[i]?.aspect ?? (shown[i]?.video ? 16 / 9 : undefined));
  const widest = Math.max(1, ...shown.map((s, i) => (s?.aspect || s?.video ? aspectAt(i) : 1)));
  const listRef = useRef<HTMLUListElement>(null);
  const [frame, setFrame] = useState<{ width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const read = () => listRef.current && setFrame(siteFrame(listRef.current, layout, items.length, widest));
    read();
    addEventListener('resize', read);
    return () => removeEventListener('resize', read);
  }, [layout, items.length, widest]);
  const type: CardKind = cardKinds.find((k) => k === props.design) ?? 'outlined';
  const colored = type === 'filled' && props.color ? `mo-block-carousel__${props.color} mo-is-colored` : undefined;
  const more = String(sharedIn(data.site, 'carousel', shared.values).more);
  const patch = (i: number, p: Item) =>
    onChange({
      items: i >= items.length ? [...items, { title: '', ...p }] : items.map((r, j) => (j === i ? { ...r, ...p } : r)),
      active: i,
      focus: null,
    });

  const buttonsOf = (i: number, row: Item) => {
    const list = (Array.isArray(row.buttons) ? row.buttons : []) as Button[];
    const page = typeof row.href === 'string' && row.href !== '';
    const set = (buttons: object[], focus?: number) =>
      onChange({
        items: items.map((r, j) => (j === i ? (buttons.length ? { ...r, buttons } : (({ buttons: _, ...rest }) => rest)(r)) : r)),
        active: i,
        focus: focus === undefined ? null : { row: i, field: `button-${focus}` },
      });
    const made = () => ({ label: '', to: 'page', kind: 'filled' });
    return (
      <span className="mo-block-carousel__card-actions mo-editor-inline-card-buttons">
        {list.map((b, n) => (
          <span
            key={n}
            role="group"
            aria-label={t.blocks.buttons.buttonOf(n + 1, list.length)}
            className={[buttonClass(resolveButtons([b], data)[0]?.kind), 'mo-editor-inline-button', 'mo-editor-inline-card-button'].join(
              ' ',
            )}
          >
            <InlineField
              name={`button-${n}`}
              value={b.label ?? ''}
              label={t.blocks.cards.buttonText}
              placeholder={t.blocks.cards.buttonText}
              onType={(v) => set(list.map((x, m) => (m === n ? { ...x, label: v } : x)))}
              onFocus={() => {}}
              onKeys={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  if (b.label?.trim()) set([...list.slice(0, n + 1), made(), ...list.slice(n + 1)], n + 1);
                }
                if (e.key === 'Backspace' && !b.label) {
                  e.preventDefault();
                  set(
                    list.filter((_, m) => m !== n),
                    Math.max(0, n - 1),
                  );
                }
              }}
            />
            {onPick && (
              <span onClickCapture={(e) => setMenu({ card: i, row: n, at: e.currentTarget })}>
                <InlineSlot label={t.blocks.buttons.options} onClick={() => {}}>
                  <Icon name="more_vert" size={18} />
                </InlineSlot>
              </span>
            )}
          </span>
        ))}
        <SiteButton
          kind="text"
          data-add-button=""
          className="mo-editor-inline-card-next-button"
          disabled={page}
          onClick={() => !page && set([...list, made()], list.length)}
        >
          {page ? t.blocks.cards.noButtons : t.blocks.cards.addButton}
        </SiteButton>
        {list.length > 0 && (
          <InlineSlot
            label={t.blocks.cards.dividerOn}
            pressed={row.divider === true}
            onClick={() => patch(i, { divider: row.divider !== true })}
          >
            <Icon name="horizontal_rule" size={24} />
          </InlineSlot>
        )}
      </span>
    );
  };

  const kinds = [
    ...(cardsHere ? [{ kind: 'icon', label: t.blocks.cards.mediaIcon, Icon: materialIcon('shapes') }] : []),
    { kind: '', label: t.blocks.cards.mediaImage, Icon: materialIcon('image') },
    { kind: 'video', label: t.blocks.cards.mediaVideo, Icon: materialIcon('videocam') },
  ] as const;

  return (
    <>
      <span className="mo-editor-inline-cards-chip">{t.blocks.carousel.label}</span>
      <div className="mo-block-carousel__header mo-editor-inline-cards-header">
        <span className="mo-block-carousel__heading">
          <InlineField
            name="header"
            value={typeof props.header === 'string' ? props.header : ''}
            label={t.blocks.carousel.header}
            placeholder={t.blocks.carousel.headerPlaceholder}
            onType={(v) => onProps({ header: v })}
            onFocus={() => onChange({ active: Math.max(active ?? 0, 0), focus: null })}
            onKeys={(e) => {
              if (e.key === 'Enter') e.preventDefault();
            }}
          />
        </span>
      </div>
      <InlineItems
        items={items}
        active={active}
        focus={focus}
        fields={['title', 'subhead', 'text']}
        start={3}
        add={t.blocks.carousel.addItem}
        onChange={onChange}
        paste="text"
        wrap={(list) => (
          <ul
            className={['mo-block-carousel', 'mo-editor-inline-carousel', `mo-is-${layout}`, colored].filter(Boolean).join(' ')}
            ref={listRef}
            style={
              {
                '--mo-comp-carousel-widest': String(widest),
                ...(frame && layout !== 'multi-aspect-ratio'
                  ? {
                      '--mo-editor-carousel-item-width': `${frame.width}px`,
                      '--mo-editor-carousel-item-ratio': String(frame.width / frame.height),
                    }
                  : {}),
                ...(frame && layout === 'multi-aspect-ratio' ? { '--mo-editor-carousel-row-height': `${frame.height}px` } : {}),
              } as CSSProperties
            }
          >
            {list}
          </ul>
        )}
        renderItem={({ item, index: i, here, next, field }) => {
          const one = shown[i];
          const card = !!one?.card;
          const rowClass = [
            'mo-editor-inline-list-row',
            here && 'mo-editor-inline-list-row-active',
            next && 'mo-editor-inline-list-row-next',
          ];
          const label = next ? t.blocks.carousel.newItem : t.blocks.carousel.itemOf(i + 1, items.length);
          const slots = here && (
            <span className="mo-editor-inline-card-slots">
              {kinds.map(({ kind, label, Icon }) => (
                <InlineSlot
                  key={kind || 'image'}
                  label={label}
                  pressed={(item.media ?? '') === kind}
                  onClick={() => {
                    patch(i, { media: kind });
                    onIcon(i);
                  }}
                >
                  <Icon size={24} />
                </InlineSlot>
              ))}
              {cardsHere && (
                <InlineSlot label={t.blocks.carousel.card} pressed={card} onClick={() => patch(i, { card: !card })}>
                  <Icon name="cards" size={24} />
                </InlineSlot>
              )}
            </span>
          );
          const cardMedia =
            one?.media === 'image' && one.image ? (
              <CardMedia kind={type} ratio={ratioOf(one.ratio)}>
                <img
                  src={one.image.src}
                  srcSet={one.image.srcset}
                  width={one.image.width}
                  height={one.image.height}
                  alt={one.image.alt ?? ''}
                />
              </CardMedia>
            ) : one?.media === 'video' && one.video ? (
              <Video {...one.video} />
            ) : (
              <Media item={one!} />
            );
          const mediaOf = one && hasMedia(one) && (
            <div className="mo-editor-inline-card-media-box">
              <div className="mo-editor-inline-card-media-view" inert>
                {card ? cardMedia : <Media item={one} own={layout === 'multi-aspect-ratio' && !one.aspect} />}
              </div>
              <button
                type="button"
                className="mo-editor-inline-card-media"
                aria-label={t.blocks.carousel.media}
                onClick={(e) => {
                  e.currentTarget.focus();
                  onIcon(i);
                }}
              />
            </div>
          );
          const itemFrame =
            layout === 'multi-aspect-ratio'
              ? ({ '--mo-comp-carousel-item-aspect': String(aspectAt(i)) } as CSSProperties)
              : card
                ? ({ aspectRatio: 'auto' } as CSSProperties)
                : undefined;
          if (card)
            return (
              <li key={i} style={itemFrame}>
                <SiteCard
                  kind={type}
                  data-row={i}
                  role="group"
                  aria-current={here ? 'true' : undefined}
                  aria-label={label}
                  className={['mo-block-carousel__card', ...rowClass].filter(Boolean).join(' ')}
                  media={mediaOf || undefined}
                >
                  {slots}
                  <span className="mo-block-carousel__card-title">
                    {field('title', t.blocks.cards.title, next ? t.blocks.carousel.newItem : t.blocks.cards.title)}
                  </span>
                  {(here || next || String(item.subhead ?? '').trim() !== '') && (
                    <span className="mo-block-carousel__card-subhead">
                      {field('subhead', t.blocks.cards.subhead, t.blocks.cards.subhead)}
                    </span>
                  )}
                  {(here || next || String(item.text ?? '').trim() !== '') && (
                    <span className="mo-block-carousel__card-text">{field('text', t.blocks.cards.text, t.blocks.cards.text)}</span>
                  )}
                  {one?.href && <span className="mo-block-carousel__card-more">{more}</span>}
                  {!one?.href &&
                    item.divider === true &&
                    ((one?.buttons.length ?? 0) > 0 || (here && Array.isArray(item.buttons) && item.buttons.length > 0)) && (
                      <Divider className="mo-block-carousel__card-divider" />
                    )}
                  {here && buttonsOf(i, item)}
                  {!one?.href && !here && (one?.buttons.length ?? 0) > 0 && (
                    <span className="mo-block-carousel__card-actions">
                      <Buttons buttons={one!.buttons} />
                    </span>
                  )}
                </SiteCard>
              </li>
            );
          return (
            <li key={i} style={itemFrame}>
              <div
                data-row={i}
                role="group"
                aria-current={here ? 'true' : undefined}
                aria-label={label}
                className={['mo-block-carousel__item', !(one && hasMedia(one)) && 'mo-has-no-media', ...rowClass].filter(Boolean).join(' ')}
              >
                {slots}
                {mediaOf}
                <span className="mo-block-carousel__item-label">
                  <span className="mo-block-carousel__item-title">
                    {field('title', t.blocks.cards.title, next ? t.blocks.carousel.newItem : t.blocks.cards.title)}
                  </span>
                  {(here || next || String(item.subhead ?? '').trim() !== '') && (
                    <span className="mo-block-carousel__item-subhead">
                      {field('subhead', t.blocks.cards.subhead, t.blocks.cards.subhead)}
                    </span>
                  )}
                  {(here || next || String(item.text ?? '').trim() !== '') && (
                    <span className="mo-block-carousel__item-text">{field('text', t.blocks.cards.text, t.blocks.cards.text)}</span>
                  )}
                </span>
                {here && (
                  <InlineSlot
                    label={(item.href ? t.blocks.cards.linkTo : t.blocks.cards.addLink) as string}
                    pressed={!!item.href}
                    onClick={() => onSettings(i)}
                  >
                    <Icon name={item.href ? 'link' : 'add_link'} size={24} />
                  </InlineSlot>
                )}
              </div>
            </li>
          );
        }}
      />
      {menu && onPick && (
        <ButtonMenu
          anchor={menu.at}
          button={((items[menu.card]?.buttons ?? []) as Button[])[menu.row] ?? {}}
          onChange={(p) => change(menu.card, menu.row, p)}
          onRemove={() => {
            const left = ((items[menu.card]?.buttons ?? []) as Button[]).filter((_, m) => m !== menu.row);
            onChange({
              items: items.map((r, j) =>
                j === menu.card ? (left.length ? { ...r, buttons: left } : (({ buttons: _, ...rest }) => rest)(r)) : r,
              ),
              active: menu.card,
              focus: null,
            });
          }}
          onPick={onPick}
          onIcon={() => pickIcon(menu.card, menu.row)}
          onClose={() => setMenu(null)}
        />
      )}
    </>
  );
}
