import { useRef, useState } from 'react';
import { t } from './i18n';
import { Icon } from './icon';
import ButtonMenu, { type ButtonPatch } from './editor/components/ButtonMenu';
import InlineItems, { InlineIcon, InlineSlot } from './InlineItems';
import type { InlineViewProps } from './inlineViews';
import Buttons from '@theme/blocks/Buttons';
import { buttonClass } from '@theme/ui/Button';
import { buttonGroupClass } from '@theme/ui/ButtonGroup';
import { buttonsOf } from './standard/buttons/view';
import type { Button } from './buttons';

export default function InlineButtons({ items, data, active, focus, onChange, onIcon, onRow, onPick }: InlineViewProps) {
  const own = items as Button[];
  const [menu, setMenu] = useState<{ row: number; at: HTMLElement } | null>(null);
  const latest = useRef(items);
  latest.current = items;
  const change = (row: number, patch: ButtonPatch) =>
    onChange({ items: latest.current.map((r, j) => (j === row ? { ...r, ...patch } : r)), active: row, focus: null });
  const shared = own.length === 0 ? buttonsOf(undefined, data) : [];
  return (
    <>
      <InlineItems
        items={items}
        active={active}
        focus={focus}
        fields={['label']}
        add={t.blocks.buttons.addButton}
        onChange={onChange}
        wrap={(list) => (
          <div role="group" className={`${buttonGroupClass('standard')} mo-editor-inline-buttons`}>
            {list}
          </div>
        )}
        renderItem={({ item, index: i, here, next, editing, field }) => {
          if (next && !editing && shared.length > 0)
            return (
              <div
                key={i}
                className="mo-editor-inline-buttons-shared"
                onClick={() => onChange({ items: [{ label: '' }], active: 0, focus: { row: 0, field: 'label' } })}
              >
                <Buttons buttons={shared} />
              </div>
            );
          const b = buttonsOf([item as Button], data)[0];
          const icon = b?.icon;
          return (
            <span
              key={i}
              data-row={i}
              role="group"
              onPointerDown={(e) => {
                if (e.target !== e.currentTarget) return;
                e.preventDefault();
                e.currentTarget.querySelector<HTMLTextAreaElement>('[data-field="label"]')?.focus();
              }}
              aria-current={here ? 'true' : undefined}
              aria-label={next ? t.blocks.buttons.newButton : t.blocks.buttons.buttonOf(i + 1, items.length)}
              className={[
                buttonClass(b?.kind),
                'mo-editor-inline-list-row',
                'mo-editor-inline-button',
                here && 'mo-editor-inline-list-row-active',
                next && 'mo-editor-inline-list-row-next',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {(here || icon !== 'arrow_forward') && (
                <InlineIcon label={t.blocks.buttons.icon} icon={icon} here={here} size={here ? 24 : 20} onClick={() => onIcon(i)} />
              )}
              {field('label', t.blocks.buttons.text, b?.text || t.blocks.buttons.newButton)}
              {here && !next && onPick && (
                <span onClickCapture={(e) => setMenu({ row: i, at: e.currentTarget })}>
                  <InlineSlot label={t.blocks.buttons.options} onClick={() => {}}>
                    <Icon name="more_vert" size={18} />
                  </InlineSlot>
                </span>
              )}
              {!here && icon === 'arrow_forward' && (
                <InlineIcon label={t.blocks.buttons.icon} icon={icon} here={false} size={18} onClick={() => onIcon(i)} />
              )}
            </span>
          );
        }}
      />
      {menu && onPick && (
        <ButtonMenu
          anchor={menu.at}
          button={own[menu.row] ?? {}}
          onChange={(patch) => change(menu.row, patch)}
          onRemove={() => onChange({ items: items.filter((_, j) => j !== menu.row), active: Math.max(0, menu.row - 1), focus: null })}
          onPick={onPick}
          onIcon={() => onIcon(menu.row)}
          onRow={onRow}
          onClose={() => setMenu(null)}
        />
      )}
    </>
  );
}
