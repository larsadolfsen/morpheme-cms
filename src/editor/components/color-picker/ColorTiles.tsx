import { useRef, useState, type CSSProperties } from 'react';
import { swatchEdge } from './color';
import { contrast } from '../../../../lib/colors';
import { SiteTooltip, SiteIconButton } from '../../../themeUi';
import { t } from '../../../i18n';
import { Icon as MaterialIcon } from '../../../icon';
import { BottomSheet } from '../BottomSheet';
import { ColorSheet } from './ColorSheet';

export type ColorTile = {
  color: string;
  name: string;
  disabled?: boolean;
  locked?: boolean;
  onChange?: (color: string, lock: boolean) => void;
  onLock?: (locked: boolean) => void;
};

export function ColorTiles({ colors, label }: { colors: ColorTile[]; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<{ tile: number; opened: number }>({ tile: 0, opened: 0 });
  const close = () => dialog.current?.close();
  const tile = colors[editing.tile];
  return (
    <>
      <ul
        aria-label={label}
        className={`mo-editor-color-tiles ${swatchEdge}`}
        style={{ gridTemplateColumns: `repeat(${colors.length}, minmax(0, 1fr))` }}
      >
        {colors.map(({ color, name, disabled, locked, onChange, onLock }, i) => {
          const text = contrast(color, '#000000') >= contrast(color, '#ffffff') ? '#000000' : '#ffffff';
          const vars = {
            background: color,
            color: text,
            '--mo-comp-icon-button-standard-icon-color': text,
            '--mo-comp-icon-button-standard-selected-text': text,
          } as CSSProperties;
          return (
            <li key={name} className="mo-stack mo-editor-color-tile" style={vars}>
              <span className="mo-editor-color-tile-name">{name}</span>
              <span className="mo-truncate mo-editor-color-tile-value">{color}</span>
              <span className="mo-editor-color-tile-actions">
                {onChange && (
                  <SiteTooltip text={t.common.pickColor(name)}>
                    <SiteIconButton
                      icon="edit"
                      label={t.common.pickColor(name)}
                      aria-haspopup="dialog"
                      disabled={disabled}
                      onClick={() => {
                        setEditing((e) => ({ tile: i, opened: e.opened + 1 }));
                        dialog.current?.showModal();
                        dialog.current?.focus();
                      }}
                    />
                  </SiteTooltip>
                )}
                {onLock && (
                  <SiteTooltip text={t.common.lockColor(name)}>
                    <SiteIconButton
                      icon={<MaterialIcon name={locked ? 'lock' : 'lock_open'} />}
                      label={t.common.lockColor(name)}
                      selected={!!locked}
                      onClick={() => onLock(!locked)}
                    />
                  </SiteTooltip>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <BottomSheet ref={dialog} tabIndex={-1} aria-label={tile?.name} onClick={(e) => e.target === dialog.current && close()}>
        {editing.opened > 0 && tile?.onChange && (
          <ColorSheet
            key={editing.opened}
            id={`color-tile-${editing.tile}`}
            title={tile.name}
            value={tile.color}
            onChange={(c) => tile.onChange?.(c, false)}
            onLock={tile.onLock && ((c) => tile.onChange?.(c, true))}
            onClose={close}
          />
        )}
      </BottomSheet>
    </>
  );
}
