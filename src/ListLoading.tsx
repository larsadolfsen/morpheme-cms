import { useLayoutEffect, useRef, useState } from 'react';
import { useAtLeast } from './editor/hooks/useAtLeast';
import SkeletonLoader, { SkeletonRegion } from '@theme/ui/SkeletonLoader';
import { useSkeletonLeave } from './editor/hooks/useSkeletonLeave';
import { ListDetail, useTwoPanes } from './editor/components/ListDetail';
import { t } from './i18n';

const PROBE_ROWS = 2;
const PROBE_TILES = 8;

export function FilesLoading() {
  return <ListDetail list={<ListLoading tiles />} twoPanes={useTwoPanes()} empty={t.media.choose} />;
}

export default function ListLoading({ tiles = false }: { tiles?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const icon = !useAtLeast('medium');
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
  useSkeletonLeave(root);
  return (
    <div ref={root} className={`mo-editor-list-loading${tiles ? ' mo-editor-list-loading-tiles' : ''}`}>
      <SkeletonRegion
        loading
        skeleton={
          <>
            <div className="mo-editor-search-row">
              <SkeletonLoader
                shape={icon ? 'circle' : 'rectangle'}
                className={icon ? 'mo-editor-list-loading-search-icon' : 'mo-editor-list-loading-search'}
              />
            </div>
            <section className="mo-editor-section">
              <h2 className="mo-typescale-label-large mo-editor-group-title">
                <SkeletonLoader shape="text" width="2rem" className="mo-editor-list-loading-group" />
              </h2>
              {tiles ? (
                <ul className="mo-staggered-grid">
                  {Array.from({ length: count }, (_, i) => (
                    <li key={i}>
                      <SkeletonLoader shape="rectangle" className="mo-editor-list-loading-tile" />
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="mo-list mo-is-not-prose mo-is-segmented mo-list__dividers-none">
                  {Array.from({ length: count }, (_, i) => (
                    <li key={i}>
                      <div className="mo-list__item-container mo-list__item-two-line">
                        <span className="mo-list__item-leading mo-list__item-leading-image">
                          <SkeletonLoader shape="rectangle" className="mo-editor-list-loading-image" />
                        </span>
                        <span className="mo-list__item-content">
                          <SkeletonLoader shape="text" width="60%" className="mo-editor-list-loading-headline" />
                          <SkeletonLoader shape="text" width="40%" className="mo-editor-list-loading-supporting" />
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        }
      />
    </div>
  );
}
