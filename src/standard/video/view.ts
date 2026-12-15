import { shownAt } from '../../images';
import { player, stillName, videoOf, videoPage, vimeoInfo } from '../../../lib/video-id.mjs';
import { thumbnailAlt, thumbnailOf } from './thumbnail.mjs';
import type { ViewOf } from '../view';

export type VideoView = {
  href: string;
  player: string;
  title: string;
  still: { src: string; srcset?: string; placeholder?: string; alt?: string } | null;
  stillElsewhere?: () => Promise<string | null>;
};

async function theirStill(video: NonNullable<ReturnType<typeof videoOf>>): Promise<string | null> {
  if (video.site === 'youtube') return `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
  try {
    const res = await fetch(vimeoInfo(video, 960));
    return res.ok ? ((await res.json()).thumbnail_url ?? null) : null;
  } catch {
    return null;
  }
}

export const viewOf: ViewOf<VideoView> = (props, data) => {
  const video = videoOf(String(props.url ?? ''));
  const title = String(props.title || 'Video');
  if (!video) return { href: '', player: '', title, still: null };
  const thumbnail = thumbnailOf(props);
  return {
    href: videoPage(video),
    player: player(video),
    title,
    still: thumbnail
      ? { src: shownAt(thumbnail), alt: thumbnailAlt(props, data?.libraryAlt?.(thumbnail)) }
      : { src: `/images/_video/${stillName(video)}-960.webp` },
    ...(thumbnail ? {} : { stillElsewhere: () => theirStill(video) }),
  };
};
