import { buttonClass } from '@theme/ui/Button';
import { useState, type ReactNode } from 'react';
import { Icon, materialIcon } from './icon';
import { t } from './i18n';
import { SiteButton, SiteCard } from './themeUi';
import InlineItems, { editButton, InlineField, InlineSlot, type Item } from './InlineItems';
import type { InlineViewProps } from './inlineViews';
import ButtonMenu, { type ButtonPatch } from './editor/components/ButtonMenu';
import { buttonList, kindOf, type Button } from './buttons';
import type { CardsView } from './standard/cardItems/view';
import { viewOf as cardsViewOf } from './standard/cards/view';
import { viewOf as imageAndTextViewOf } from './standard/imageandtext/view';
import { cardKinds, type CardKind } from '@theme/ui/Card';
import Buttons from '@theme/blocks/Buttons';
import Divider from '@theme/ui/Divider';
import { mediaOf } from '@theme/blocks/CardMedia';
import { columnSpanStyle } from '@theme/blocks/columnSpan';

const kinds = [
  { kind: 'icon', label: t.blocks.cards.mediaIcon, Icon: materialIcon('shapes') },
  { kind: 'image', label: t.blocks.cards.mediaImage, Icon: materialIcon('image') },
  { kind: 'video', label: t.blocks.cards.mediaVideo, Icon: materialIcon('videocam') },
] as const;

export default function InlineCards(block: InlineViewProps) {
  const view = cardsViewOf({ ...block.props, items: block.items }, block.data)!;
  return (
    <InlineCardItems
      {...block}
      view={view}
      kind={cardKinds.find((kind) => kind === view.design) ?? 'outlined'}
      start={3}
      say={{ add: t.blocks.cards.addCard, fresh: t.blocks.cards.newCard, of: t.blocks.cards.cardOf }}
      mediaKinds={kinds}
      onMediaKind={(i, media) => {
        block.onProps({ media });
        block.onIcon(i);
      }}
    />
  );
}

export function InlineImageAndText(block: InlineViewProps) {
  const { items } = block;
  return (
    <InlineCardItems
      {...block}
      view={imageAndTextViewOf({ ...block.props, items }, block.data)!}
      kind="plain"
      start={1}
      say={{ add: t.blocks.carousel.addItem, fresh: t.blocks.carousel.newItem, of: t.blocks.carousel.itemOf }}
      mediaKinds={kinds.filter(({ kind }) => kind !== 'icon')}
      onMediaKind={(i, media) => {
        const rows = i < items.length ? items : [...items, { title: '' }];
        block.onChange({ items: rows.map((item, j) => (j === i ? { ...item, media } : item)), active: i, focus: null });
        block.onIcon(i);
      }}
    />
  );
}

function InlineCardItems({
  items,
  data,
  active,
  focus,
  onChange,
  onSettings,
  onIcon,
  onRow,
  onPick,
  view,
  kind: type,
  start,
  say,
  mediaKinds,
  onMediaKind,
}: InlineViewProps & {
  view: CardsView;
  kind: CardKind | 'plain';
  start: number;
  say: { add: string; fresh: string; of: (n: number, total: number) => string };
  mediaKinds: readonly (typeof kinds)[number][];
  onMediaKind: (item: number, kind: string) => void;
}) {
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
  const { items: cards, more, mediaPlacement, mediaPlacementFrom } = view;
  const plain = type === 'plain';
  const actionsClass = `mo-block-cards__card-actions mo-${type}-card__actions`;
  const colored = view.color ? `mo-block-cards__${view.color} mo-is-colored` : undefined;
  const span = columnSpanStyle(view.columnSpan);
  const over = (shown: ReactNode, i: number) => (
    <div className="mo-editor-inline-card-media-box">
      <div className="mo-editor-inline-card-media-view" inert>
        {shown}
      </div>
      <button
        type="button"
        className="mo-editor-inline-card-media"
        aria-label={t.blocks.cards.media}
        onClick={(e) => {
          e.currentTarget.focus();
          onIcon(i);
        }}
      />
    </div>
  );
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
      <>
        {list.map((b, n) => (
          <span
            key={n}
            role="group"
            aria-label={t.blocks.buttons.buttonOf(n + 1, list.length)}
            className={[buttonClass(kindOf(b)), 'mo-editor-inline-button', 'mo-editor-inline-card-button'].join(' ')}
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
        {list.length === 0 && (
          <InlineSlot label={page ? t.blocks.cards.linkTo : t.blocks.cards.addLink} pressed={page} onClick={() => onSettings(i)}>
            <Icon name={page ? 'link' : 'add_link'} size={24} />
          </InlineSlot>
        )}
        {list.length > 0 && (
          <InlineSlot
            label={t.blocks.cards.dividerOn}
            pressed={row.divider === true}
            onClick={() =>
              onChange({ items: items.map((r, j) => (j === i ? { ...r, divider: r.divider !== true } : r)), active: i, focus: null })
            }
          >
            <Icon name="horizontal_rule" size={24} />
          </InlineSlot>
        )}
      </>
    );
  };
  return (
    <>
      <InlineItems
        items={items}
        active={active}
        focus={focus}
        fields={['title', 'subhead', 'text']}
        start={start}
        add={say.add}
        onChange={onChange}
        paste="text"
        wrap={(list) => <ul className={['mo-block-cards', 'mo-editor-inline-cards', colored].filter(Boolean).join(' ')}>{list}</ul>}
        renderItem={({ item, index: i, here, next, field }) => {
          const card = cards[i];
          const shown = card && mediaOf(card, type, view);
          const icon = card?.icon && <Icon name={card.icon} size={24} className="mo-block-cards__card-icon" iconColor={card.iconColor} />;
          const slots = !shown && !icon && here && (
            <span className="mo-editor-inline-card-slots">
              {mediaKinds.map(({ kind, label, Icon }) => (
                <InlineSlot
                  key={kind}
                  label={label}
                  pressed={(card?.media ?? cards[0]?.media ?? 'icon') === kind}
                  onClick={() => onMediaKind(i, kind)}
                >
                  <Icon size={24} />
                </InlineSlot>
              ))}
            </span>
          );
          const typed = (value: unknown) => here || next || String(value ?? '').trim() !== '';
          const title = field('title', t.blocks.cards.title, next ? say.fresh : t.blocks.cards.title);
          const subhead = typed(item.subhead) && field('subhead', t.blocks.cards.subhead, t.blocks.cards.subhead);
          const text = typed(item.text) && field('text', t.blocks.cards.text, t.blocks.cards.text);
          const moreButton = card?.href && !card.imageOnly && more && <span className={buttonClass('text')}>{more}</span>;
          const madeButtons = card?.href ? [] : (card?.buttons ?? []);
          const divider =
            !card?.href &&
            item.divider === true &&
            (madeButtons.length > 0 || (here && Array.isArray(item.buttons) && item.buttons.length > 0));
          const parts = plain
            ? {
                icon: slots,
                headline: title,
                subhead,
                supporting: text,
                divider,
                actions: (moreButton || here || madeButtons.length > 0) && (
                  <>
                    {moreButton}
                    {here ? buttonsOf(i, item) : <Buttons buttons={madeButtons} />}
                  </>
                ),
              }
            : {
                children: (
                  <>
                    {icon && over(icon, i)}
                    {slots}
                    <span className="mo-block-cards__card-title">{title}</span>
                    {subhead && <span className="mo-block-cards__card-subhead">{subhead}</span>}
                    {text && <span className="mo-block-cards__card-text">{text}</span>}
                    {moreButton && <span className={actionsClass}>{moreButton}</span>}
                    {divider && <Divider className="mo-block-cards__card-divider" />}
                    {here && <span className={`${actionsClass} mo-editor-inline-card-buttons`}>{buttonsOf(i, item)}</span>}
                    {!here && madeButtons.length > 0 && (
                      <span className={actionsClass}>
                        <Buttons buttons={madeButtons} />
                      </span>
                    )}
                  </>
                ),
              };
          return (
            <li key={i} style={span} onClick={here ? undefined : editButton(i, onChange)}>
              <SiteCard
                kind={type}
                media={shown && over(shown, i)}
                mediaPlacement={mediaPlacement}
                mediaPlacementFrom={mediaPlacementFrom}
                {...parts}
                data-row={i}
                role="group"
                aria-current={here ? 'true' : undefined}
                aria-label={next ? say.fresh : say.of(i + 1, items.length)}
                className={[
                  'mo-block-cards__card',
                  'mo-editor-inline-list-row',
                  here && 'mo-editor-inline-list-row-active',
                  next && 'mo-editor-inline-list-row-next',
                ]
                  .filter(Boolean)
                  .join(' ')}
              />
            </li>
          );
        }}
      />
      {menu && onPick && (
        <ButtonMenu
          anchor={menu.at}
          button={((items[menu.card]?.buttons ?? []) as Button[])[menu.row] ?? {}}
          promotions={data.relations.promotions}
          onChange={(patch) => change(menu.card, menu.row, patch)}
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
          onRow={onRow}
          onClose={() => setMenu(null)}
        />
      )}
    </>
  );
}
