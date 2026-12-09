// What a list screen shows while the site's files load (Pages, Posts, Media): the rows' skeleton (M3's *Skeleton loaders* pattern: placeholders that
// "hint at where content will appear once it's loaded"), as many as fill the window, each as high as a real row so nothing moves when the rows arrive.
// It shows only after --mo-comp-skeleton-delay (M3: a loading state is shown from 200ms), in CSS, so a quick load shows the title and nothing else.
// When the rows arrive the skeleton fades out as they fade in on top of it (editor-screens.css, .mo-editor-list-leaving, [data-list-arrived]).
import { useLayoutEffect, useRef, useState } from 'react';
import { GroupTitle, SkeletonLoader, SkeletonRegion } from './ui';

// The first draw has a few items; the layout effect measures them (their own height, gap and column count) and draws as many as fill the screen.
const PROBE_ROWS = 2;
// The grid has four columns at most, so this many tiles give every column two.
const PROBE_TILES = 8;

export default function ListLoading({ tiles = false }: { tiles?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(tiles ? PROBE_TILES : PROBE_ROWS);
  // Before the first paint: the step from one row (tile) to the next in its column, and the columns, give the number that fills the screen.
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
  // When the rows arrive and the skeleton was showing, a copy of it stays over them and fades out, and the screen's content fades in.
  useLayoutEffect(() => {
    const node = root.current;
    return () => {
      if (!node || getComputedStyle(node).visibility !== 'visible') return;
      const frame = node.closest('.mo-editor-content');
      const rect = node.getBoundingClientRect();
      const copy = node.cloneNode(true) as HTMLElement;
      copy.classList.add('mo-editor-list-leaving');
      copy.setAttribute('aria-hidden', 'true');
      copy.style.cssText = `top:${rect.top}px;left:${rect.left}px;width:${rect.width}px;height:${rect.height}px`;
      const done = () => {
        copy.remove();
        frame?.removeAttribute('data-list-arrived');
      };
      copy.addEventListener('animationend', done);
      document.body.append(copy);
      frame?.setAttribute('data-list-arrived', '');
    };
  }, []);
  return (
    <div ref={root} className={`mo-editor-list-loading${tiles ? ' mo-editor-list-loading-tiles' : ''}`}>
      <SkeletonRegion
        loading
        skeleton={
          <>
            <div className={tiles ? 'mo-editor-search-row' : 'mo-editor-search-row mo-editor-library-toolbar'}>
              <SkeletonLoader shape="rectangle" className="mo-editor-list-loading-search" />
            </div>
            <section className={tiles ? 'mo-editor-media-group' : 'mo-editor-section'}>
              <GroupTitle>
                <SkeletonLoader shape="text" width="2rem" className="mo-editor-list-loading-group" />
              </GroupTitle>
              {tiles ? (
                <ul className="mo-staggered-grid">
                  {Array.from({ length: count }, (_, i) => (
                    <li key={i}>
                      <SkeletonLoader shape="rectangle" className="mo-editor-list-loading-tile" />
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="mo-list mo-is-not-prose mo-list__segmented mo-list__dividers-none">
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
