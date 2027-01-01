import { decorativeOf } from '../lib/crop.mjs';
import { resolveAlt } from './imageAlt.mjs';

/** @param {Record<string, any>} props */
export const thumbnailOf = (props) => String(props?.thumbnail ?? '').trim();

/**
 * The alternative text the thumbnail is drawn with: the block's own `alt`, and none when this use is decorative (src/imageAlt.mjs).
 * The play button's name is the video's title, not this.
 * @param {Record<string, any>} props
 */
export const thumbnailAlt = (props) =>
  resolveAlt({ alt: String(props?.alt ?? ''), decorative: decorativeOf(thumbnailOf(props)).decorative }).alt;
