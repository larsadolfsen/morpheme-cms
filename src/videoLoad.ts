import { facadeOf } from '../lib/video.mjs';
import type { videoOf } from '../lib/video-id.mjs';
import { imageOf } from './standard/load';
import type { VideoView } from './video';
import { thumbnailAlt, thumbnailOf } from './videoThumbnail.mjs';

export function facadeWithThumbnail(video: NonNullable<ReturnType<typeof videoOf>>, props: Record<string, any>, title?: string): VideoView {
  const view = facadeOf(video, title);
  const thumbnail = thumbnailOf(props);
  if (!thumbnail) return view;
  const { src, srcset, alt: library } = imageOf(thumbnail);
  const alt = props.alt?.trim() ? thumbnailAlt(props) : (library ?? '');
  return { ...view, still: { src, ...(srcset ? { srcset } : {}), alt } };
}
