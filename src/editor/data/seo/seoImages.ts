import { decorativeOf } from '../../../../lib/crop.mjs';
import { resolveAlt } from '../../../imageAlt.mjs';
import { blocksIn } from '../../../../lib/blocks.mjs';
import { MARKER_TAG, parseMarker } from '../../../../lib/section-marker.mjs';
import { entryMediaOf } from '../../../standard/cardItems/logic.mjs';
import { thumbnailOf } from '../../../videoThumbnail.mjs';

export const FENCE = /^ {0,3}(`{3,}|~{3,})/;

export function outsideCode(body: string): { line: string; at: number }[] {
  const lines = body.split(/\r?\n/);
  const out: { line: string; at: number }[] = [];
  let fence: string | null = null;
  lines.forEach((line, at) => {
    const opens = FENCE.exec(line)?.[1];
    if (fence) {
      if (opens && opens[0] === fence[0] && opens.length >= fence.length) fence = null;
    } else if (opens) fence = opens;
    else out.push({ line, at });
  });
  return out;
}

function stripped(text: string, pattern: RegExp): string {
  let out = text;
  for (let before = ''; before !== out;) {
    before = out;
    out = out.replace(pattern, '');
  }
  return out;
}

export function plain(markdown: string): string {
  return stripped(markdown.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1'), /<[^>]+>/g)
    .replace(/[*_`~]+/g, '')
    .replace(/\\(.)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function paragraphs(body: string): string[] {
  const kept = new Set(outsideCode(body).map(({ at }) => at));
  return stripped(
    body
      .split(/\r?\n/)
      .map((line, at) => (kept.has(at) ? line : ''))
      .join('\n'),
    /<!--[\s\S]*?-->/g,
  )
    .split(/\n[ \t]*\n/)
    .map((p) => p.replace(/(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g, ''));
}

export const LABEL = String.raw`((?:\\.|[^\\\[\]]|\[(?:\\.|[^\\\[\]])*\])*)`;
export const DEST = String.raw`\(\s*(<[^>\n]*>|(?:\\.|[^\\()\s]|\((?:\\.|[^\\()\s])*\))*)(?:\s+(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\((?:\\.|[^()\\])*\)))?\s*\)`;
const IMAGE = new RegExp(String.raw`(?<!\\)!\[${LABEL}\]${DEST}`, 'g');
const IMG = /(?<!\\)<img\b[^>]*>/gi;
const ALT = /\salt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i;

export const altUseOk = (use: { alt?: string; decorative?: boolean }): boolean => {
  const { alt, decorative } = resolveAlt(use);
  return decorative || !!alt;
};

type ImageUse = { alt: string; decorative: boolean };

const BLOCK_LINE = /<div data-block="[^"]*"[^>]*><\/div>/g;
const MARKER_LINE = new RegExp(MARKER_TAG, 'g');

function textImages(body: string): ImageUse[] {
  return paragraphs(body.replace(BLOCK_LINE, '').replace(MARKER_LINE, '')).flatMap((p) => [
    ...[...p.matchAll(IMAGE)].map((m) => ({
      alt: plain(m[1]),
      decorative: decorativeOf(m[2].replace(/^<(.*)>$/, '$1')).decorative,
    })),
    ...[...p.matchAll(IMG)].map((m) => {
      const attribute = ALT.exec(m[0]);
      const alt = (attribute?.[1] ?? attribute?.[2] ?? attribute?.[3] ?? '').trim();
      return { alt, decorative: !!attribute && !alt };
    }),
  ]);
}

const stringsIn = (value: unknown): string[] =>
  typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(stringsIn) : [];

type Props = Record<string, any>;

const PICTURES: Record<string, (entry: Props, props: Props) => string | undefined> = {
  cards: (entry, props) => (props.media === 'image' ? entry.image : undefined),
  imageandtext: (entry, props) => (entryMediaOf(entry, props.media) === 'image' ? entry.image : undefined),
  carousel: (entry) => ({ image: entry.image, video: thumbnailOf(entry) })[(entry.media || 'image') as string],
  list: (entry, props) => (props.leading ? entry.image : undefined),
  expand: (entry, props) => (props.leading ? entry.image : undefined),
};

const useOf = (address: string | undefined, alt?: string): ImageUse[] =>
  address ? [{ alt: alt ?? '', decorative: decorativeOf(address).decorative }] : [];

const blockImages = (type: string, props: Props): ImageUse[] => {
  if (type === 'video') return useOf(thumbnailOf(props), props.alt);
  const pictureOf = PICTURES[type];
  if (!pictureOf || !Array.isArray(props.items)) return [];
  return props.items.flatMap((entry) => useOf(pictureOf(entry ?? {}, props), entry?.alt));
};

/** The images a page shows: those in its text and blocks, and its featured image, from the fields of its front matter. */
export function images(body: string, { image, imageAlt, imageDecorative }: Props = {}): ImageUse[] {
  const found = [...textImages(body), ...(image ? [{ alt: imageAlt ?? '', decorative: imageDecorative === true }] : [])];
  for (const p of paragraphs(body)) {
    for (const line of p.split('\n')) {
      const marker = parseMarker(line);
      if (marker?.image) found.push({ alt: marker.alt ?? '', decorative: decorativeOf(marker.image).decorative });
    }
    for (const block of blocksIn(p, true)) {
      const props = block.props.entryMode === 'dynamic' ? { ...block.props, items: undefined } : block.props;
      found.push(...stringsIn(props).flatMap(textImages));
      found.push(...blockImages(block.type, props));
    }
  }
  return found;
}
