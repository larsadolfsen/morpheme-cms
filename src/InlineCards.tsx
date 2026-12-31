import { buttonClass } from '@theme/ui/Button';
import { useState } from 'react';
import { Icon, materialIcon } from './icon';
import { t } from './i18n';
import { SiteButton, SiteCard } from './themeUi';
import InlineItems, { InlineField, InlineSlot, type Item } from './InlineItems';
import type { InlineViewProps } from './inlineViews';
import { sharedIn } from './shared';
import ButtonMenu, { type ButtonPatch } from './editor/components/ButtonMenu';
import { buttonList, type Button } from './standard/buttons/fields';
import { buttonsOf as resolveButtons } from './standard/buttons/view';
import shared from './standard/cards/shared';
import { columnSpanOf } from './standard/columnSpan';
import { ratioProp, shownCards, type LinkCard, type LinkCardProps } from './standard/cards/view';
import { cardKinds, type CardKind } from '@theme/ui/Card';
import Buttons from '@theme/blocks/Buttons';
import Divider from '@theme/ui/Divider';
import { CardMedia } from '@theme/blocks/CardMedia';
import { columnSpanStyle } from '@theme/blocks/columnSpan';

const hasMedia = (card: LinkCard) => !!(card.icon || card.image || card.video);

export default function InlineCards({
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
  const cards = shownCards(items as LinkCardProps[], data, props.media, ratioProp(props));
  const type: CardKind = cardKinds.find((k) => k === props.design) ?? 'outlined';
  const colored = type === 'filled' && props.color ? `mo-block-cards__${props.color} mo-is-colored` : undefined;
  const span = columnSpanStyle(columnSpanOf(props).columnSpan);
  const media = cards[0]?.media ?? 'icon';
  const kinds = [
    { kind: 'icon', label: t.blocks.cards.mediaIcon, Icon: materialIcon('shapes') },
    { kind: 'image', label: t.blocks.cards.mediaImage, Icon: materialIcon('image') },
    { kind: 'video', label: t.blocks.cards.mediaVideo, Icon: materialIcon('videocam') },
  ] as const;
  const more = String(sharedIn(data.site, 'cards', shared.values).more);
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
      <span className={`mo-block-cards__card-actions mo-${type}-card__actions mo-editor-inline-card-buttons`}>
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
      </span>
    );
  };
  return (
    <>
      <InlineItems
        items={items}
        active={active}
        focus={focus}
        fields={['title', 'subhead', 'text']}
        start={3}
        add={t.blocks.cards.addCard}
        onChange={onChange}
        paste="text"
        wrap={(list) => <ul className={['mo-block-cards', 'mo-editor-inline-cards', colored].filter(Boolean).join(' ')}>{list}</ul>}
        renderItem={({ item, index: i, here, next, field }) => {
          const card = cards[i];
          return (
            <li key={i} style={span}>
              <SiteCard
                kind={type}
                data-row={i}
                role="group"
                aria-current={here ? 'true' : undefined}
                aria-label={next ? t.blocks.cards.newCard : t.blocks.cards.cardOf(i + 1, items.length)}
                className={[
                  'mo-block-cards__card',
                  'mo-editor-inline-list-row',
                  here && 'mo-editor-inline-list-row-active',
                  next && 'mo-editor-inline-list-row-next',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {card && hasMedia(card) ? (
                  <div className="mo-editor-inline-card-media-box">
                    <div className="mo-editor-inline-card-media-view" inert>
                      <CardMedia card={card} />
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
                ) : (
                  <>
                    {card && <CardMedia card={card} />}
                    {here && (
                      <span className="mo-editor-inline-card-slots">
                        {kinds.map(({ kind, label, Icon }) => (
                          <InlineSlot
                            key={kind}
                            label={label}
                            pressed={media === kind}
                            onClick={() => {
                              onProps({ media: kind });
                              onIcon(i);
                            }}
                          >
                            <Icon size={24} />
                          </InlineSlot>
                        ))}
                      </span>
                    )}
                  </>
                )}
                <span className="mo-block-cards__card-title">
                  {field('title', t.blocks.cards.title, next ? t.blocks.cards.newCard : t.blocks.cards.title)}
                </span>
                {(here || next || String(item.subhead ?? '').trim() !== '') && (
                  <span className="mo-block-cards__card-subhead">{field('subhead', t.blocks.cards.subhead, t.blocks.cards.subhead)}</span>
                )}
                {(here || next || String(item.text ?? '').trim() !== '') && (
                  <span className="mo-block-cards__card-text">{field('text', t.blocks.cards.text, t.blocks.cards.text)}</span>
                )}
                {card?.href && !card.imageOnly && more && (
                  <span className={`mo-block-cards__card-actions mo-${type}-card__actions`}>
                    <span className={buttonClass('text')}>{more}</span>
                  </span>
                )}
                {!card?.href &&
                  item.divider === true &&
                  ((card?.buttons.length ?? 0) > 0 || (here && Array.isArray(item.buttons) && item.buttons.length > 0)) && (
                    <Divider className="mo-block-cards__card-divider" />
                  )}
                {here && buttonsOf(i, item)}
                {!card?.href && !here && (card?.buttons.length ?? 0) > 0 && (
                  <span className={`mo-block-cards__card-actions mo-${type}-card__actions`}>
                    <Buttons buttons={card!.buttons} />
                  </span>
                )}
              </SiteCard>
            </li>
          );
        }}
      />
      {menu && onPick && (
        <ButtonMenu
          anchor={menu.at}
          button={((items[menu.card]?.buttons ?? []) as Button[])[menu.row] ?? {}}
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
          onClose={() => setMenu(null)}
        />
      )}
    </>
  );
}
