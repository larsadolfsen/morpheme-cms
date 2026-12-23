import { useRef, useState, useEffect } from 'react';
import { shownAt } from '../../../images';
import { safeImageSrc } from '../../../../lib/safe-url.mjs';

export type Small = { width?: number; height?: number; src?: string };

let small: Promise<Record<string, Small>> | null = null;

export const thumbnails = () =>
  (small ??= fetch('/editor/thumbnails.json')
    .then((r) => (r.ok ? (r.json() as Promise<Record<string, Small>>) : {}))
    .catch(() => ({})));

export const ratioOf = (info?: Small) => (info?.width && info.height ? info.width / info.height : 1);

function scrollerOf(el: Element) {
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement)
    if (/auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
  return null;
}

export function Thumb({ src, thumbs }: { src: string; thumbs: Record<string, Small> | null }) {
  const ref = useRef<HTMLImageElement>(null);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const img = ref.current;
    if (!img || !('IntersectionObserver' in window)) return setNear(true);
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { root: scrollerOf(img), rootMargin: '100% 0px' },
    );
    observer.observe(img);
    return () => observer.disconnect();
  }, []);
  const shown = shownAt(src);
  const thumb = !failed && thumbs?.[shown]?.src;
  return (
    <img
      ref={ref}
      src={near && thumbs ? safeImageSrc(thumb || shown) : undefined}
      alt=""
      decoding="async"
      draggable={false}
      className="mo-cover"
      onError={() => thumb && setFailed(true)}
    />
  );
}
