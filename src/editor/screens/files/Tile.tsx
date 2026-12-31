import { fileIcons, fileLabel, kindOf } from '../../blocks/preview/FileView';
import { fileKindOf, shownAt } from '../../../images';
import { SiteCard, SiteImageTile } from '../../../themeUi';
import { nameOfSrc } from './files';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import { type Small, ratioOf, Thumb } from './Thumb';
import { useLongPress } from '@theme/behaviors/long-press/longPress';
import type { CardSelection } from '@theme/ui/Card';

function FileTile({
  src,
  label,
  selected,
  ...rest
}: {
  src: string;
  label: string;
  selected?: boolean;
  selection?: CardSelection;
  [prop: string]: unknown;
}) {
  const Icon = fileIcons[fileKindOf(src)!];
  return (
    <SiteCard
      as="button"
      kind="filled"
      icon={<Icon className="mo-center" />}
      supporting={<span className="mo-clamp-2">{nameOfSrc(src)}</span>}
      selected={selected}
      aria-label={label}
      aria-pressed={selected}
      {...rest}
    />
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
  const press = useLongPress(row ? () => row.onSelectedChange?.() : undefined, selecting, row?.onSelectDrag);
  const label = fileLabel(kindOf(src), nameOfSrc(src));
  const tile = {
    label,
    selection: row && {
      label,
      checked: !!row.selected,
      selecting,
      onChange: () => row.onSelectedChange?.(),
    },
    'data-media-tile': '',
    selected: selecting || picked === undefined ? undefined : src === picked,
    onClick: () => onPick(src),
    ...press,
    ...(row ? { 'data-selection': row['data-selection'], 'data-selection-key': row['data-selection-key'] } : {}),
  };
  return (
    <li>
      {fileKindOf(src) ? (
        <FileTile src={src} {...tile} />
      ) : (
        <SiteImageTile ratio={ratioOf(thumbs?.[shownAt(src)])} {...tile}>
          <Thumb src={src} thumbs={thumbs} />
        </SiteImageTile>
      )}
    </li>
  );
}
