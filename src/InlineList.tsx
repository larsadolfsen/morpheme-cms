import type { MouseEvent } from 'react';
import { buttonClass } from '@theme/ui/Button';
import { expandableListItemColumnSpan, listItemColumnSpan } from '@theme/ui/List';
import { columnSpanStyle } from '@theme/blocks/columnSpan';
import { iconColorOf } from './iconColor';
import { shownAt } from './images';
import { leadingProps } from './standard/list/leading';
import { leadingOf, type ListRowProps } from './standard/list/view';
import { t } from './i18n';
import { SiteButton, SiteList, SiteListItem } from './themeUi';
import { columnSpanOf } from './standard/columnSpan';
import { listRowFields } from './standard/rows/listParts';
import type { Field } from './schema';
import InlineItems, { foldOf, InlineField, InlineIcon, InlineSlot, type Change, type Focus, type Item } from './InlineItems';
import { Icon } from './icon';

export type { Change, Focus };
export type Row = {
  icon?: string;
  iconColor?: string;
  title?: string;
  text?: string;
  href?: string;
  heading?: boolean;
  leading?: string;
  image?: string;
  alt?: string;
  tags?: string[];
  buttons?: { label?: string; href?: string }[];
};

export default function InlineList({
  items,
  props,
  active,
  focus,
  onChange,
  onSettings,
  onIcon,
  show = {},
  onImage,
  onTags,
  kind,
  fold,
  folds,
  onFold,
  onPick,
}: {
  items: Row[];
  props?: Record<string, any>;
  active: number | null;
  focus: Focus | null;
  onChange: (change: Change) => void;
  onSettings: (row: number) => void;
  onIcon: (row: number) => void;
  show?: { icon?: boolean; text?: boolean; href?: boolean; image?: boolean; tags?: boolean };
  onImage?: (row: number) => void;
  onTags?: (row: number) => void;
  kind?: 'standard' | 'segmented';
  fold?: boolean;
  folds?: Record<number, boolean>;
  onFold?: (row: number, open: boolean | null) => void;
  onPick?: (field: Field, value: string, title: string) => Promise<string | null>;
}) {
  const look = kind ?? (props?.design === 'segmented' ? 'segmented' : 'standard');
  const segmented = look === 'segmented';
  const span = columnSpanOf(props ?? {}).columnSpan ?? (fold ? expandableListItemColumnSpan : listItemColumnSpan);
  const li = { style: columnSpanStyle(span) };
  const [withIcon, withText, withHref] = [show.icon !== false, show.text !== false, show.href !== false && !fold];
  const buttonHref = listRowFields({ buttons: true })
    .find((f) => f.name === 'buttons')
    ?.fields?.find((f) => f.name === 'href');
  const setButtons = (i: number, buttons: Row['buttons'], focus = false) =>
    onChange({
      items: items.map((r, j) => (j === i ? (buttons ? { ...r, buttons } : (({ buttons: _, ...rest }) => rest)(r)) : r)) as Item[],
      active: i,
      focus: focus ? { row: i, field: 'row-button' } : null,
    });
  const rowButton = (i: number, r: Row, here: boolean) => {
    const b = r.buttons?.[0];
    if (!here)
      return b?.label ? (
        <div className="mo-block-accordion__row-links">
          <SiteButton kind="text">{b.label}</SiteButton>
        </div>
      ) : null;
    if (!onPick || !buttonHref) return null;
    return (
      <div className="mo-block-accordion__row-links">
        {b ? (
          <span className={[buttonClass('text'), 'mo-editor-inline-button', 'mo-editor-inline-card-button'].join(' ')}>
            <InlineField
              name="row-button"
              value={b.label ?? ''}
              label={t.blocks.expand.rowButtonText}
              placeholder={t.blocks.expand.rowButtonText}
              onType={(v) => setButtons(i, [{ ...b, label: v }])}
              onFocus={() => {}}
              onKeys={(e) => {
                if (e.key === 'Enter') e.preventDefault();
                if (e.key === 'Backspace' && !b.label) {
                  e.preventDefault();
                  setButtons(i, undefined);
                }
              }}
            />
            <InlineSlot
              label={t.blocks.expand.rowButtonPage}
              pressed={Boolean(b.href)}
              onClick={async () => {
                const picked = await onPick(buttonHref, b.href ?? '', t.blocks.list.href);
                if (picked !== null) setButtons(i, [{ ...b, href: picked }]);
              }}
            >
              <Icon name={b.href ? 'link' : 'add_link'} size={18} />
            </InlineSlot>
            <InlineSlot label={t.blocks.expand.removeRowButton} onClick={() => setButtons(i, undefined)}>
              <Icon name="delete" size={18} />
            </InlineSlot>
          </span>
        ) : (
          <SiteButton
            kind="text"
            data-add-button=""
            className="mo-editor-inline-card-next-button"
            onClick={() => setButtons(i, [{ label: '', href: '' }], true)}
          >
            {t.blocks.expand.addRowButton}
          </SiteButton>
        )}
      </div>
    );
  };
  const twoLines = withText && (active !== null || items.some((r) => r.text));
  return (
    <InlineItems
      items={items as Item[]}
      active={active}
      focus={focus}
      fields={['title', 'text']}
      add={t.blocks.list.addRow}
      onChange={onChange}
      paste
      wrap={(rows) =>
        fold ? (
          <SiteList
            expand
            className={[
              'mo-block-accordion mo-editor-inline-segmented',
              span !== 'full' && 'mo-block-accordion--columns',
              segmented && 'mo-is-segmented',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {rows}
          </SiteList>
        ) : (
          <SiteList
            kind={look}
            className={['mo-block-list mo-editor-inline-list', span !== 'full' && 'mo-block-list--columns'].filter(Boolean).join(' ')}
          >
            {rows}
          </SiteList>
        )
      }
      renderItem={({ item, index: i, here, next, field }) => {
        const r = item as Row;
        const leadFor = (row: Row, active: boolean, at: number) => {
          if (!withIcon) return {};
          const lead = leadingOf({ ...row, leading: props?.leading } as ListRowProps, row.title ?? '', (src) => ({ src: shownAt(src) }));
          if (lead.leading)
            return active
              ? {
                  leading: (
                    <InlineSlot label={t.blocks.list.leading} onClick={() => onIcon(at)}>
                      {lead.image || lead.letter ? <Icon name="image" size={24} weight="fill" /> : <Icon name="image" size={24} />}
                    </InlineSlot>
                  ),
                }
              : leadingProps(lead);
          return {
            leading: (
              <InlineIcon
                label={t.blocks.list.icon}
                icon={row.icon}
                here={active}
                iconColor={row.icon ? iconColorOf(row.iconColor) : undefined}
                onClick={() => onIcon(at)}
              />
            ),
          };
        };
        const linkSlot =
          here && withHref ? (
            <InlineSlot label={t.blocks.list.href} onClick={() => onSettings(i)}>
              <Icon name={r.href ? 'link' : 'add_link'} size={24} />
            </InlineSlot>
          ) : undefined;
        if (fold) {
          const open = foldOf(i, here, folds, onFold);
          const row = items.length ? i : 0;
          const select = () => active !== row && onChange({ active: row, focus: null });
          const headerClick = (e: MouseEvent<HTMLElement>) => {
            const target = e.target instanceof Element ? e.target : null;
            if (!target?.closest('.mo-list__item-expand-summary') || target.closest('textarea, input, a, .mo-editor-inline-list-slot'))
              return;
            if (!target.closest('.mo-list__item-expand-button')) open.toggle.onToggle();
            select();
          };
          return (
            <SiteListItem
              key={i}
              li={li}
              expand
              expandOpen={open.open}
              expandToggle={open.toggle}
              expandProps={{
                role: 'group',
                onFocus: open.onFocus,
                onClick: headerClick,
                'data-row': i,
                'aria-current': here ? 'true' : undefined,
                'aria-label': next ? t.blocks.list.newRow : t.blocks.list.rowOf(i + 1, items.length),
                className: [
                  'mo-editor-inline-list-row',
                  here && 'mo-editor-inline-list-row-active',
                  next && 'mo-editor-inline-list-row-next',
                ]
                  .filter(Boolean)
                  .join(' '),
              }}
              {...leadFor(r, here, i)}
              headline={field('title', t.blocks.list.title, next ? t.blocks.list.newRow : t.blocks.list.title)}
              trailing={linkSlot}
            >
              <div className="mo-block-accordion__answer">{withText && field('text', t.blocks.list.text, t.blocks.list.text)}</div>
              {rowButton(i, r, here)}
            </SiteListItem>
          );
        }
        return (
          <SiteListItem
            key={i}
            li={li}
            data-row={i}
            role="group"
            aria-current={here ? 'true' : undefined}
            aria-label={next ? t.blocks.list.newRow : t.blocks.list.rowOf(i + 1, items.length)}
            className={['mo-editor-inline-list-row', here && 'mo-editor-inline-list-row-active', next && 'mo-editor-inline-list-row-next']
              .filter(Boolean)
              .join(' ')}
            {...leadFor(r, here, i)}
            data-icon-color={r.icon ? iconColorOf(r.iconColor) : undefined}
            headline={field('title', t.blocks.list.title, next ? t.blocks.list.newRow : t.blocks.list.title)}
            supporting={
              twoLines || (here && (show.image || show.tags)) ? (
                <>
                  {twoLines && field('text', t.blocks.list.text, t.blocks.list.text)}
                  {here && (show.image || show.tags) && (
                    <span className="mo-editor-inline-card-slots">
                      {show.image && (
                        <InlineSlot label={t.ownList.image} onClick={() => onImage?.(i)}>
                          {r.image ? <Icon name="image" size={24} weight="fill" /> : <Icon name="image" size={24} />}
                        </InlineSlot>
                      )}
                      {show.tags && (
                        <InlineSlot label={t.ownList.tags} onClick={() => onTags?.(i)}>
                          {(r.tags as string[] | undefined)?.length ? (
                            <Icon name="sell" size={24} weight="fill" />
                          ) : (
                            <Icon name="sell" size={24} />
                          )}
                        </InlineSlot>
                      )}
                    </span>
                  )}
                </>
              ) : undefined
            }
            trailing={linkSlot}
            trailingIcon={here || !withHref || !r.href ? undefined : 'keyboard_arrow_right'}
          />
        );
      }}
    />
  );
}

export function RowsFromList({
  rows,
  line,
  empty,
  editList,
  undo,
  parts,
  onPart,
  columnSpan = listItemColumnSpan,
}: {
  rows: Row[];
  columnSpan?: number | 'full';
  line: string;
  empty: boolean;
  editList?: () => void;
  undo?: { note: string; label: string; run: () => void };
  parts?: { part: string; text: string }[];
  onPart?: (part: string) => void;
}) {
  const tapped = (e: MouseEvent<HTMLElement>) => {
    if (!onPart || !(e.target instanceof Element)) return;
    const hit = e.target.closest('.mo-list__item-headline, .mo-list__item-supporting, .mo-list__item-leading, .mo-list__item-trailing');
    if (!hit) return;
    onPart(
      hit.classList.contains('mo-list__item-headline')
        ? 'title'
        : hit.classList.contains('mo-list__item-supporting')
          ? 'text'
          : hit.classList.contains('mo-list__item-leading')
            ? 'icon'
            : 'href',
    );
  };
  return (
    <div className="mo-editor-inline-list-host">
      <p className="mo-editor-inline-list-from">{empty ? `${line}. ${t.blocks.rows.empty}` : line}</p>
      {undo && (
        <p className="mo-editor-inline-list-from">
          {undo.note}{' '}
          <SiteButton kind="text" className="mo-editor-inline-list-edit" onClick={undo.run}>
            {undo.label}
          </SiteButton>
        </p>
      )}
      {editList && (
        <SiteButton kind="text" className="mo-editor-inline-list-edit" onClick={editList}>
          {t.blocks.rows.editList}
        </SiteButton>
      )}
      {parts && onPart && (
        <div className="mo-editor-inline-list-parts" role="group" aria-label={t.blocks.rows.fieldShown}>
          {parts.map((p) => (
            <SiteButton key={p.part} kind="text" className="mo-editor-inline-list-edit" onClick={() => onPart(p.part)}>
              {p.text}
            </SiteButton>
          ))}
        </div>
      )}
      <SiteList
        className={['mo-block-list mo-editor-inline-list', columnSpan !== 'full' && 'mo-block-list--columns'].filter(Boolean).join(' ')}
        onClick={tapped}
      >
        {rows.map((r, i) => (
          <SiteListItem
            key={i}
            li={{ style: columnSpanStyle(columnSpan) }}
            headline={r.title}
            supporting={r.text || undefined}
            leadingIcon={r.icon || undefined}
            trailingIcon={r.href ? 'keyboard_arrow_right' : undefined}
          />
        ))}
      </SiteList>
    </div>
  );
}
