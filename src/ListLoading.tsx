import { useLayoutEffect, useRef, useState } from 'react';
import SkeletonLoader, { SkeletonRegion } from '@theme/ui/SkeletonLoader';
import { ListDetail, useTwoPanes } from './editor/components/ListDetail';
import { t } from './i18n';
import { Group, SearchRowLoading } from './ui';

const PROBE_ROWS = 2;
const PROBE_TILES = 8;
const IMAGE = 'var(--mo-comp-list-item-image-size)';

export function FilesLoading() {
  return <ListDetail list={<ListLoading tiles />} twoPanes={useTwoPanes()} empty={t.media.choose} />;
}

export default function ListLoading({ tiles = false }: { tiles?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(tiles ? PROBE_TILES : PROBE_ROWS);
  useLayoutEffect(() => {
    const list = root.current?.querySelector('ul');
    const first = list?.firstElementChild;
    if (!list || !first) return;
    const a = first.getBoundingClientRect();
    const below = [...list.children].map((e) => e.getBoundingClientRect()).find((r) => r.left === a.left && r.top > a.top);
    if (!below) return;
    const columns = tiles ? Number.parseInt(getComputedStyle(list).columnCount, 10) || 1 : 1;
    setCount(columns * Math.ceil((innerHeight - a.top) / (below.top - a.top)));
  }, [tiles]);
  const items = Array.from({ length: count }, (_, i) => (
    <li key={i}>
      {tiles ? (
        <SkeletonLoader shape="rectangle" ratio={4 / 3} />
      ) : (
        <div className="mo-list__item-container mo-list__item-two-line">
          <span className="mo-list__item-leading mo-list__item-leading-image">
            <SkeletonLoader shape="rectangle" width={IMAGE} height={IMAGE} />
          </span>
          <span className="mo-list__item-content">
            <SkeletonLoader shape="text" width="60%" height="var(--mo-sys-typescale-body-large-line-height)" />
            <SkeletonLoader shape="text" width="40%" height="var(--mo-sys-typescale-body-medium-line-height)" />
          </span>
        </div>
      )}
    </li>
  ));
  return (
    <SkeletonRegion
      loading
      delayed
      skeleton={
        <div ref={root}>
          <SearchRowLoading />
          <Group
            plain={tiles}
            title={<SkeletonLoader shape="text" width="2rem" height="var(--mo-sys-typescale-title-small-line-height)" />}
          >
            {tiles ? <ul className="mo-staggered-grid">{items}</ul> : items}
          </Group>
        </div>
      }
    />
  );
}
