import large from './icons/text-t-large.svg?raw';
import medium from './icons/text-t-medium.svg?raw';
import small from './icons/text-t-small.svg?raw';
import plainH from './icons/text-h-plain.svg?raw';
import type { IconComponent as Icon } from '../../icon';

const insideOf = (file: string) => file.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

const fromFile = (file: string) =>
  (({ size = 20, className }: { size?: number | string; className?: string }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className={className}
      dangerouslySetInnerHTML={{ __html: insideOf(file) }}
    />
  )) as unknown as Icon;

export const TextLargeIcon = fromFile(large);
export const TextMediumIcon = fromFile(medium);
export const TextSmallIcon = fromFile(small);
export const TextHPlainIcon = fromFile(plainH);
