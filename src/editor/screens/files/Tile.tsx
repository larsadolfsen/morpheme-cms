import { fileIcons, fileLabel, kindOf } from '../../blocks/preview/FileView';
import { fileKindOf, shownAt } from '../../../images';
import { SiteCard, SiteImageTile } from '../../../themeUi';
import { nameOfSrc } from './files';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import { type Small, ratioOf, Thumb } from './Thumb';
import { useLongPress } from '@theme/behaviors/long-press/longPress';
import Checkbox from '@theme/ui/Checkbox';

function FileTile({ src, selected, ...rest }: { src: string; selected?: boolean; [prop: string]: unknown }) {
  const Icon = fileIcons[fileKindOf(src)!];
  return (
    <SiteCard
      as="button"
      kind="filled"
      selected={selected}
      aria-label={fileLabel(kindOf(src), nameOfSrc(src))}
      aria-pressed={selected}
      {...rest}
    >
      <span className="mo-stack mo-editor-media-file-tile">
        <Icon size={40} className="mo-keep mo-editor-media-muted" />
        <span className="mo-typescale-body-small mo-clamp-2 mo-editor-media-file-name">{nameOfSrc(src)}</span>
      </span>
    </SiteCard>
  );
}

export type TileSelection = ReturnType<typeof useSelection>;

export function Tile({
  src,
  thumbs,
  picked,
  onPick,
  selection,
}: {
  src: string;
  thumbs: Record<string, Small> | null;
  picked?: string | null;
  onPick: (src: string) => void;
  selection?: TileSelection;
}) {
  const made = selection?.row(src);
  const row = made && 'selectable' in made ? made : undefined;
  const selecting = !!selection?.selecting;
  const selected = !!row?.selected;
  const press = useLongPress(row ? () => row.onSelectedChange?.() : undefined, selecting, row?.onSelectDrag);
  const tile = {
    'data-media-tile': '',
    selected: selecting || picked === undefined ? undefined : src === picked,
    ...(selecting ? { role: 'checkbox', 'aria-checked': selected } : {}),
    onClick: () => onPick(src),
    ...press,
    ...(row ? { 'data-selection': row['data-selection'], 'data-selection-key': row['data-selection-key'] } : {}),
  };
  return (
    <li className="mo-editor-media-tile">
      {fileKindOf(src) ? (
        <FileTile src={src} {...tile} />
      ) : (
        <SiteImageTile label={fileLabel('image', nameOfSrc(src))} ratio={ratioOf(thumbs?.[shownAt(src)])} {...tile}>
          <Thumb src={src} thumbs={thumbs} />
        </SiteImageTile>
      )}
      {row && (
        <span className={`mo-editor-media-tile-mark ${selecting ? 'mo-editor-media-tile-mark-on' : 'mo-editor-media-tile-mark-hover'}`}>
          <Checkbox
            label={fileLabel('image', nameOfSrc(src))}
            hideLabel
            tabIndex={-1}
            checked={selected}
            onChange={() => row.onSelectedChange?.()}
          />
        </span>
      )}
    </li>
  );
}
