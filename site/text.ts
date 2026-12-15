import { withoutColors } from '@morphemecms/cms/lib/text-colors.mjs';
import { config } from '@site/config';

const escaped = config.titleEnd.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const END = config.titleEnd ? new RegExp(`\\s+[–-]\\s+${escaped}$`) : null;
export const displayTitle = (title: string) => (END ? title.replace(END, '') : title);

export function openingText(markdown: string | undefined, max = 240) {
  const text = (markdown ?? '')
    .split(/\n{2,}/)
    .filter((p) => !/^\s*(#|!\[|<|\||-|\*\*?[^*]+:\*\*?\s*$)/.test(p))
    .map((p) =>
      withoutColors(p)
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[*_`>]/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((p) => p.length > 40)
    .join(' ');
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  return end > 80 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '...';
}

export const plainText = (markdown: string) =>
  withoutColors(markdown)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|__|[*`]|\b_|_\b/g, '')
    .replace(/\\([!-/:-@[-`{-~])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
