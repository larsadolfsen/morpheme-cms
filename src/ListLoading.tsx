// What a list screen shows while the site's files load (Pages, Posts, Media): the rows' skeleton (M3's *Skeleton loaders* pattern: placeholders that
// "hint at where content will appear once it's loaded"), as many as fill the window, each as high as a real row so nothing moves when the rows arrive.
// It shows only after --mo-comp-skeleton-delay (M3: a loading state is shown from 200ms), in CSS, so a quick load shows the title and nothing else.
// When the rows arrive the skeleton fades out as they fade in on top of it (editor-screens.css, .mo-editor-list-leaving, [data-list-arrived]).
import { useLayoutEffect, useRef } from 'react';
import { GroupTitle, SkeletonLoader, SkeletonRegion } from './ui';

// A row of the list is 72 dp (two lines with a 56 dp leading image), the next 2 dp under it.
const ROW = 74;
// A tile of the grid is about 131 dp high, four in a row at most.
const TILE = 131;

export default function ListLoading({ tiles = false }: { tiles?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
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
  const count = tiles ? Math.ceil(innerHeight / TILE) * 4 : Math.ceil(innerHeight / ROW);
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
