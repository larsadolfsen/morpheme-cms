import { useLayoutEffect, useRef } from 'react';
import Tooltip from '@theme/ui/Tooltip';
import { cropIn, movedCrop, type Crop } from '../../../lib/crop.mjs';
import { t } from '../../i18n';
import { drawCrop, postImageOf, PREVIEW_WIDTH } from '../../pagePreview';
import { SiteIconButton } from '../../themeUi';
import { PageToolbar } from '../components/PageToolbar';
import type { Place } from '../hooks/useBeside';

const MAX_ZOOM = 4;
const ZOOM_STEP = 1.25;
const LEAST_CHANGE = 0.001;

type Touch = { x: number; y: number };
type Gesture = { from: Crop; at: Touch; apart: number; frame: DOMRect };

/** The picture's shape on a phone, where its crop is made. */
function compactRatio(frame: HTMLIFrameElement, picture: HTMLElement) {
  const { width } = frame.style;
  frame.style.width = `${PREVIEW_WIDTH.compact}px`;
  const box = picture.getBoundingClientRect();
  frame.style.width = width;
  return box.width / box.height;
}

/** Crops a post's featured image where it stands: drag moves the image in its frame, and a pinch or the buttons zoom. */
export function CropToolbar({
  place,
  frame,
  crop,
  onCrop,
  onDone,
}: {
  place: Place;
  frame: HTMLIFrameElement;
  crop?: Crop;
  onCrop: (crop: Crop) => void;
  onDone: () => void;
}) {
  const ratio = useRef(1);
  const now = useRef({ crop, onCrop });
  now.current = { crop, onCrop };
  const partOf = (img: HTMLImageElement, part?: Crop) => cropIn(ratio.current, img.naturalWidth / img.naturalHeight, part);
  const keep = (img: HTMLImageElement, to: Crop) => {
    const { crop: stored, onCrop: change } = now.current;
    const from = partOf(img, stored);
    if (to.some((n, at) => Math.abs(n - from[at]) > LEAST_CHANGE)) change(to);
    else drawCrop(img, stored);
  };
  const widthIn = (img: HTMLImageElement, width: number) => {
    const [, , most] = partOf(img);
    return Math.min(most, Math.max(most / MAX_ZOOM, width));
  };

  useLayoutEffect(() => {
    const { img, picture } = postImageOf(frame.contentDocument!)!;
    const { aspectRatio } = picture.style;
    ratio.current = compactRatio(frame, picture);
    picture.style.aspectRatio = `${ratio.current}`;
    picture.style.cursor = 'grab';
    picture.style.touchAction = 'none';
    img.draggable = false;
    img.removeAttribute('srcset');
    picture.scrollIntoView({ block: 'center' });

    const touches = new Map<number, Touch>();
    let gesture: Gesture;
    let next: Crop | null = null;
    const middle = () => {
      const [a, b = a] = [...touches.values()];
      return { at: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, apart: Math.hypot(a.x - b.x, a.y - b.y) };
    };
    const restart = () => {
      gesture = { from: next ?? partOf(img, now.current.crop), ...middle(), frame: picture.getBoundingClientRect() };
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || !img.naturalWidth) return;
      picture.setPointerCapture(e.pointerId);
      picture.style.cursor = 'grabbing';
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      restart();
    };
    const move = (e: PointerEvent) => {
      if (!touches.has(e.pointerId)) return;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const { from, at, apart, frame: box } = gesture;
      const to = middle();
      const width = apart && to.apart ? widthIn(img, (from[2] * apart) / to.apart) : from[2];
      next = movedCrop(
        from,
        ((at.x - to.at.x) / box.width) * width,
        ((at.y - to.at.y) / box.height) * ((from[3] * width) / from[2]),
        width,
      );
      drawCrop(img, next);
    };
    const up = (e: PointerEvent) => {
      if (!touches.delete(e.pointerId)) return;
      if (touches.size) return restart();
      picture.style.cursor = 'grab';
      if (next) keep(img, next);
      next = null;
    };
    const listening = new AbortController();
    const { signal } = listening;
    picture.addEventListener('pointerdown', down, { signal });
    picture.addEventListener('pointermove', move, { signal });
    picture.addEventListener('lostpointercapture', up, { signal });
    return () => {
      listening.abort();
      picture.style.aspectRatio = aspectRatio;
      picture.style.cursor = '';
      picture.style.touchAction = '';
      img.draggable = true;
      if (next) drawCrop(img, now.current.crop);
    };
  }, [frame]);

  const zoom = (by: number) => {
    const { img } = postImageOf(frame.contentDocument!)!;
    if (!img.naturalWidth) return;
    const from = partOf(img, now.current.crop);
    keep(img, movedCrop(from, 0, 0, widthIn(img, from[2] / by)));
  };
  return (
    <PageToolbar place={place} frame={frame} label={t.media.crop.title}>
      <Tooltip text={t.media.crop.zoomOut}>
        <SiteIconButton icon="zoom_out" label={t.media.crop.zoomOut} onClick={() => zoom(1 / ZOOM_STEP)} />
      </Tooltip>
      <Tooltip text={t.media.crop.zoomIn}>
        <SiteIconButton icon="zoom_in" label={t.media.crop.zoomIn} onClick={() => zoom(ZOOM_STEP)} />
      </Tooltip>
      <Tooltip text={t.media.crop.done}>
        <SiteIconButton icon="check" label={t.media.crop.done} onClick={onDone} />
      </Tooltip>
    </PageToolbar>
  );
}
